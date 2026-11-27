const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'blob:']);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const DEFAULT_MAX_BYTES = 15 * 1024 * 1024; // 15 MB

export function sanitizeImageUrl(rawUrl, { allowDataImage = false } = {}) {
  if (typeof rawUrl !== 'string') {
    throw new Error('Image URL must be a string.');
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Image URL cannot be empty.');
  }

  if (allowDataImage && /^data:image\/(png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  let parsed;
  try {
    parsed = new URL(trimmed, window.location.origin);
  } catch {
    throw new Error('Invalid image URL.');
  }

  if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }

  return parsed.href;
}

function hasValidImageMagicBytes(bytes) {
  if (bytes.length < 12) return false;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return true;
  }

  // GIF: "GIF87a" or "GIF89a"
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return true;
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }

  // AVIF / ISO BMFF: .... "ftyp"
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    return true;
  }

  return false;
}

export async function validateImageFile(file, { maxBytes = DEFAULT_MAX_BYTES } = {}) {
  if (!(file instanceof File)) {
    throw new Error('Invalid file input.');
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please select a JPEG, PNG, WebP, GIF, or AVIF file.');
  }

  if (file.size <= 0 || file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Image file must be under ${maxMb} MB.`);
  }

  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const headerBytes = new Uint8Array(headerBuffer);
  if (!hasValidImageMagicBytes(headerBytes)) {
    throw new Error('File contents do not match a valid raster image signature.');
  }

  return file;
}

export function clampColourCount(value, fallback = 8) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(2, Math.min(20, parsed));
}