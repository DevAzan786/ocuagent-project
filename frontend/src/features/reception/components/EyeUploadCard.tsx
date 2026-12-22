import { useEffect, useRef, useState } from 'react';
import { prepareImage, PreparedImage } from '../../../services/imageService';
import { useDialog } from '../../../components/common/useDialog';

export function EyeUploadCard({ eye, onChange, locked = false, uploaded = false }: {
  eye: 'OD' | 'OS';
  onChange: (ready: boolean, hasFile: boolean, prepared?: PreparedImage) => void;
  locked?: boolean;
  uploaded?: boolean;
}) {
  const [image, setImage] = useState<PreparedImage>();
  const [file, setFile] = useState<File>();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [zoom, setZoom] = useState(false);
  const controller = useRef<AbortController>();
  const currentUrl = useRef<string>();
  const input = useRef<HTMLInputElement>(null);
  const dialog = useDialog(zoom, () => setZoom(false));
  const eyeName = eye === 'OD' ? 'Right eye' : 'Left eye';

  useEffect(() => () => {
    controller.current?.abort();
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
  }, []);

  const select = async (next: File) => {
    controller.current?.abort();
    const task = new AbortController();
    controller.current = task;
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = undefined;
    setZoom(false); setImage(undefined); setFile(next); setBusy(true); setError(false);
    setStatus('Preparing image preview…'); setProgress(0); onChange(false, true, undefined);
    try {
      const result = await prepareImage(next, task.signal, value => {
        if (controller.current === task) setProgress(value);
      });
      if (controller.current !== task) { if (result.url) URL.revokeObjectURL(result.url); return; }
      currentUrl.current = result.url;
      setImage(result);
      setStatus(result.format === 'TIFF' ? 'TIFF selected. A browser preview is not available.' : 'Image selected. Preview available.');
      onChange(true, true, result);
    } catch (e) {
      if (controller.current === task) {
        setError(true);
        setStatus((e as Error).name === 'AbortError' ? 'Preparation interrupted. Retry or replace the file.' : (e as Error).message);
      }
    } finally { if (controller.current === task) setBusy(false); }
  };

  const remove = () => {
    controller.current?.abort(); controller.current = undefined;
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = undefined;
    setZoom(false); setImage(undefined); setFile(undefined); setStatus('Image removed.');
    setBusy(false); setError(false); setProgress(0); onChange(false, false, undefined);
  };

  return <section className="fundus-eye-card" aria-labelledby={`eye-title-${eye}`}>
    <header className="fundus-eye-header">
      <div className="fundus-eye-identity"><span className="fundus-eye-code">{eye}</span><div><h2 id={`eye-title-${eye}`}>{eyeName}</h2><p>Fundus photograph</p></div></div>
      <span className={`fundus-eye-state ${image ? 'is-selected' : ''}`}>{uploaded ? 'Uploaded' : busy ? 'Preparing' : image ? 'Selected' : error ? 'Needs attention' : 'Awaiting image'}</span>
    </header>
    <input ref={input} id={`upload-${eye}`} type="file" accept="image/jpeg,image/png,image/tiff,.tif,.tiff" className="sr-only" tabIndex={-1} disabled={locked} aria-label={`Select ${eyeName.toLowerCase()} image`} onChange={e => {
      const next = e.target.files?.[0]; if (next) void select(next); e.target.value = '';
    }} />
    <div className={`fundus-dropzone ${dragging ? 'is-dragging' : ''} ${image?.url ? 'has-preview' : ''}`}
      onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDragging(true); }}
      onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
      onDrop={event => {
        event.preventDefault(); setDragging(false);
        if (locked) return;
        if (event.dataTransfer.files.length !== 1) { setError(true); setStatus('Choose one image for this eye at a time.'); return; }
        void select(event.dataTransfer.files[0]);
      }}>
      {image?.url ? <>
        <img src={image.url} alt={`${eye} selected fundus preview`} className="fundus-image-preview" />
        <span className="fundus-preview-eye">{eyeName} · {eye}</span>
      </> : <div className="fundus-drop-content">
        <svg className="fundus-eye-illustration" viewBox="0 0 160 96" fill="none" aria-hidden="true">
          <ellipse cx="80" cy="48" rx="43" ry="43" stroke="currentColor" opacity=".12" />
          <path d="M12 48S38 17 80 17s68 31 68 31-26 31-68 31S12 48 12 48Z" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="80" cy="48" r="23" stroke="currentColor" strokeWidth="1.5" /><circle cx="80" cy="48" r="11" fill="currentColor" opacity=".12" />
          <circle cx="80" cy="48" r="5" fill="currentColor" /><path d="M80 6v12m0 60v12M26 48H6m128 0h20" stroke="currentColor" opacity=".4" />
        </svg>
        <h3>{busy ? 'Preparing your image' : image ? 'TIFF image selected' : `Add the ${eyeName.toLowerCase()} image`}</h3>
        <p>{busy ? 'Please wait while the preview is prepared.' : image ? 'Use Replace to choose a different image.' : 'Drag an image here or choose a file.'}</p>
        {!busy && !image && !locked && <button type="button" className="fundus-select-button" onClick={() => input.current?.click()}><span className="material-symbols-outlined" aria-hidden="true">upload</span>Select image<span className="sr-only"> for {eyeName.toLowerCase()}</span></button>}
      </div>}
      {dragging && <div className="fundus-drop-overlay">Drop to {file ? 'replace' : 'add'} {eyeName.toLowerCase()} image</div>}
    </div>
    <div className="fundus-card-bottom">
      {file ? <div className="fundus-file-row"><span className="material-symbols-outlined" aria-hidden="true">image</span><div><p className="fundus-filename" title={file.name}>{file.name}</p><p className="fundus-file-meta">{(file.size / 1024 / 1024).toFixed(2)} MB · {image?.format ?? 'Selected file'} · {eye}</p></div></div> : <p className="fundus-file-help">JPEG, PNG or TIFF <span aria-hidden="true">·</span> Up to 25 MB per image</p>}
      {busy && <progress aria-label={`${eye} local preparation progress`} max={100} value={progress} />}
      <p role="status" className={`fundus-status ${error ? 'is-error' : ''}`}>{status}</p>
      {file && <div className="fundus-image-actions">
        {image?.url && <button type="button" onClick={() => setZoom(true)} aria-label={`Toggle ${eye} image zoom`}><span className="material-symbols-outlined" aria-hidden="true">zoom_in</span>Zoom</button>}
        {uploaded && <span role="status">Stored against this encounter.</span>}
        {busy ? <button type="button" onClick={() => controller.current?.abort()}>Cancel preparation</button> : !locked && <>
          <button type="button" onClick={() => input.current?.click()} aria-label={`Replace ${eye} image`}><span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>Replace</button>
          {!image && <button type="button" onClick={() => void select(file)}>Retry</button>}
        </>}
        {!locked && <button type="button" className="fundus-remove" onClick={remove} aria-label={`Remove ${eye} image`}><span className="material-symbols-outlined" aria-hidden="true">delete</span>Remove</button>}
      </div>}
    </div>
    {zoom && image?.url && <div className="fundus-zoom-backdrop" onClick={event => { if (event.target === event.currentTarget) setZoom(false); }}>
      <div {...dialog} className="fundus-zoom-dialog" aria-label={`${eyeName} image preview`}>
        <header><div><h2>{eyeName} <span>{eye}</span></h2><p>{file?.name}</p></div><button type="button" aria-label="Close image preview" onClick={() => setZoom(false)}><span className="material-symbols-outlined" aria-hidden="true">close</span></button></header>
        <img src={image.url} alt={`${eyeName} enlarged fundus preview`} />
      </div>
    </div>}
  </section>;
}
