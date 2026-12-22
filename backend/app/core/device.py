"""CUDA / Hardware Acceleration detection and diagnostics for OcuAgent ML Inference."""

from typing import Any


def get_acceleration_info() -> dict[str, Any]:
    """Inspects and returns PyTorch CUDA hardware acceleration information."""
    try:
        import torch

        cuda_available = torch.cuda.is_available()
        info: dict[str, Any] = {
            "torch_version": torch.__version__,
            "cuda_available": cuda_available,
            "device": "cuda" if cuda_available else "cpu",
        }
        if cuda_available:
            info.update(
                {
                    "device_name": torch.cuda.get_device_name(0),
                    "device_count": torch.cuda.device_count(),
                    "cuda_version": torch.version.cuda,
                    "cudnn_version": torch.backends.cudnn.version(),
                    "allocated_vram_mb": round(torch.cuda.memory_allocated(0) / (1024 * 1024), 2),
                    "reserved_vram_mb": round(torch.cuda.memory_reserved(0) / (1024 * 1024), 2),
                }
            )
        return info
    except ImportError:
        return {
            "torch_version": None,
            "cuda_available": False,
            "device": "cpu",
            "error": "PyTorch is not installed.",
        }
