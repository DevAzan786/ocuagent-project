"""FP32 inference using the notebook architecture and validation preprocessing."""

import hashlib
from functools import lru_cache
from pathlib import Path
from threading import Lock

from app.core.config import settings
from app.core.errors import AppException

inference_lock = Lock()
ODIR = ["Normal", "Diabetes", "Glaucoma", "Cataract", "AMD", "Hypertension", "Myopia", "Other"]


def unavailable():
    return AppException(
        503,
        "RETINAL_MODEL_UNAVAILABLE",
        "Retinal model unavailable",
        "Configure a trusted exported state dictionary before image analysis.",
    )


@lru_cache(maxsize=1)
def load_model(filename, modified, device, expected_digest=""):
    import timm
    import torch
    from torch import nn

    class Network(nn.Module):
        def __init__(self):
            super().__init__()
            self.backbone = timm.create_model("efficientnet_b4", pretrained=False, num_classes=0)
            self.dropout = nn.Dropout(0.3)
            self.head_dr = nn.Linear(self.backbone.num_features, 5)
            self.head_odir = nn.Linear(self.backbone.num_features, 8)
            self.head_glaucoma = nn.Linear(self.backbone.num_features, 1)

        def forward(self, x):
            features = self.dropout(self.backbone(x))
            return {
                "dr_logits": self.head_dr(features),
                "odir_logits": self.head_odir(features),
                "glaucoma_logits": self.head_glaucoma(features).squeeze(-1),
            }

    with Path(filename).open("rb") as artifact:
        digest = hashlib.file_digest(artifact, "sha256").hexdigest()
        if expected_digest and digest != expected_digest.lower():
            raise unavailable()
        artifact.seek(0)
        weights = torch.load(artifact, map_location="cpu", weights_only=True)
    model = Network()
    model.load_state_dict(weights, strict=True)
    model = model.float().to(device).eval()
    if not all(torch.isfinite(p).all() for p in model.state_dict().values()):
        raise unavailable()
    return model, digest


def analyse_image(path: Path, overlay_path: Path):
    import cv2
    import numpy as np
    import torch
    from PIL import Image

    model_path = Path(settings.RETINAL_MODEL_PATH)
    if not settings.RETINAL_MODEL_PATH or not model_path.is_file():
        raise unavailable()
    with inference_lock:
        try:
            model, digest = load_model(
                str(model_path.resolve()),
                model_path.stat().st_mtime_ns,
                settings.RETINAL_DEVICE,
                settings.RETINAL_MODEL_SHA256,
            )
            rgb = np.array(Image.open(path).convert("RGB"))
            rgb = cv2.resize(rgb, (380, 380), interpolation=cv2.INTER_CUBIC)
            lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)
            lab[:, :, 0] = cv2.createCLAHE(2.0, (8, 8)).apply(lab[:, :, 0])
            rgb = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
            array = rgb.astype(np.float32) / 255 - np.array([0.485, 0.456, 0.406], dtype=np.float32)
            array /= np.array([0.229, 0.224, 0.225], dtype=np.float32)
            tensor = (
                torch.from_numpy(array.transpose(2, 0, 1).copy())
                .unsqueeze(0)
                .to(settings.RETINAL_DEVICE)
            )
            activations = []
            hook = model.backbone.conv_head.register_forward_hook(
                lambda m, i, o: activations.append(o)
            )
            try:
                outputs = model(tensor)
                if not all(torch.isfinite(v).all() for v in outputs.values()):
                    raise unavailable()
                dr = outputs["dr_logits"].softmax(-1)[0]
                grade = int(dr.argmax())
                gradients = torch.autograd.grad(outputs["dr_logits"][0, grade], activations[0])[0]
                cam = (gradients.mean((2, 3), keepdim=True) * activations[0]).sum(1).relu()[0]
                cam = cam.detach().cpu().numpy()
                cam = (cam - cam.min()) / max(float(cam.max() - cam.min()), 1e-8)
                heat = cv2.applyColorMap(
                    (cv2.resize(cam, (380, 380)) * 255).astype(np.uint8), cv2.COLORMAP_JET
                )
                overlay = cv2.addWeighted(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR), 0.6, heat, 0.4, 0)
                overlay_path.parent.mkdir(parents=True, exist_ok=True)
                if not cv2.imwrite(str(overlay_path), overlay):
                    raise unavailable()
                return {
                    "dr_grade": grade,
                    "dr_probabilities": dr.detach().cpu().tolist(),
                    "odir_probabilities": dict(
                        zip(ODIR, outputs["odir_logits"].sigmoid()[0].detach().cpu().tolist())
                    ),
                    "glaucoma_probability": float(outputs["glaucoma_logits"].sigmoid()[0].detach()),
                    "model_sha256": digest,
                    "gradcam_head": "dr",
                    "gradcam_class": grade,
                    "interpretation": "Model predictions for clinician review; not lesion detection.",
                }
            finally:
                hook.remove()
        except AppException:
            raise
        except Exception as exc:
            raise unavailable() from exc
