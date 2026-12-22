import { ServiceError } from '../domain/clinical';
import { api, type ImageAssetDto } from './api/endpoints';
export interface PreparedImage { file: File; url?: string; format: 'JPEG' | 'PNG' | 'TIFF'; }
/** Local preparation only. No server validation, upload or clinical quality inference. */
export async function prepareImage(file: File, signal: AbortSignal, progress: (percent: number) => void): Promise<PreparedImage> {
  if (!file.size || file.size > 25 * 1024 * 1024) throw new ServiceError('VALIDATION', 'Select a nonempty image up to 25 MB for this browser preview.');
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    const abort = () => reader.abort(); signal.addEventListener('abort', abort, { once: true });
    reader.onprogress = e => progress(e.lengthComputable ? Math.round(e.loaded / e.total * 90) : 0);
    reader.onerror = () => reject(new ServiceError('UNAVAILABLE', 'This file could not be read. Select it again or retry.'));
    reader.onabort = () => reject(new DOMException('Local preparation interrupted', 'AbortError'));
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onloadend = () => signal.removeEventListener('abort', abort);
    if (signal.aborted) { reject(new DOMException('Interrupted', 'AbortError')); return; }
    reader.readAsArrayBuffer(file);
  });
  const b = new Uint8Array(buffer);
  const jpeg = b[0] === 255 && b[1] === 216 && b[2] === 255;
  const png = [137,80,78,71,13,10,26,10].every((v,i) => b[i] === v);
  const tiff = (b[0] === 73 && b[1] === 73 && b[2] === 42 && b[3] === 0) || (b[0] === 77 && b[1] === 77 && b[2] === 0 && b[3] === 42);
  if (!jpeg && !png && !tiff) throw new ServiceError('VALIDATION', 'The file contents are not a supported JPEG, PNG or TIFF image.');
  if (signal.aborted) throw new DOMException('Interrupted', 'AbortError');
  if (tiff) {
    const view = new DataView(buffer);
    const littleEndian = b[0] === 73;
    const offset = b.length >= 8 ? view.getUint32(4, littleEndian) : 0;
    if (offset < 8 || offset + 2 > b.length) throw new ServiceError('VALIDATION', 'The TIFF header is incomplete. Choose another file.');
    const entries = view.getUint16(offset, littleEndian);
    if (!entries || offset + 2 + entries * 12 + 4 > b.length) throw new ServiceError('VALIDATION', 'The TIFF directory is incomplete. Choose another file.');
    progress(100); return { file, format: 'TIFF' };
  }
  const url = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => { const image = new Image(); image.onload = () => resolve(); image.onerror = () => reject(new ServiceError('VALIDATION', 'The image cannot be decoded. Choose another file.')); image.src = url; });
    if (signal.aborted) throw new DOMException('Interrupted', 'AbortError');
    progress(100); return { file, url, format: jpeg ? 'JPEG' : 'PNG' };
  } catch (e) { URL.revokeObjectURL(url); throw e; }
}

/** Upload prepared fundus image to backend quarantine and verify asset */
export async function uploadFundusImage(
  encounterId: string,
  laterality: 'OD' | 'OS',
  prepared: PreparedImage,
  signal?: AbortSignal,
  onUploadProgress?: (percent: number) => void
): Promise<ImageAssetDto> {
  const mimeType = prepared.format === 'JPEG' ? 'image/jpeg' : prepared.format === 'PNG' ? 'image/png' : 'image/tiff';
  if (signal?.aborted) throw new DOMException('Upload cancelled', 'AbortError');
  const fileBytes = await prepared.file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', fileBytes);
  const checksum = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (signal?.aborted) throw new DOMException('Upload cancelled', 'AbortError');

  if (onUploadProgress) onUploadProgress(10);

  const intent = await api.requestUploadIntent(encounterId, {
    laterality,
    mime_type: mimeType,
    file_size_bytes: prepared.file.size,
    checksum_sha256: checksum,
  });

  if (onUploadProgress) onUploadProgress(40);
  await api.uploadQuarantineAsset(intent.asset_id, prepared.file, mimeType, signal);

  if (onUploadProgress) onUploadProgress(85);

  const asset = await api.completeUpload(intent.asset_id, encounterId, laterality);
  if (onUploadProgress) onUploadProgress(100);
  return asset;
}

