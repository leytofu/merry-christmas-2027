import type { VoiceAssetState } from './showTypes';

const startsWith = (bytes: Uint8Array, needle: number[], offset = 0) =>
  needle.every((value, index) => bytes[offset + index] === value);

const ascii = (text: string) => Array.from(text).map((char) => char.charCodeAt(0));

function looksLikeMarkup(bytes: Uint8Array): boolean {
  const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, 48)).trimStart().toLowerCase();
  return head.startsWith('<') || head.startsWith('{') || head.startsWith('[');
}

function hasAudioMagic(bytes: Uint8Array): boolean {
  const mp3Frame = bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  const m4a = bytes.length >= 8 && startsWith(bytes, ascii('ftyp'), 4);
  return (
    startsWith(bytes, [0x49, 0x44, 0x33]) ||
    mp3Frame ||
    startsWith(bytes, ascii('OggS')) ||
    (startsWith(bytes, ascii('RIFF')) && bytes.length >= 12 && startsWith(bytes, ascii('WAVE'), 8)) ||
    startsWith(bytes, ascii('fLaC')) ||
    m4a
  );
}

/**
 * Decide whether a probe response is really audio. Vite's dev fallback answers missing
 * public files with 200 + index.html, so status and even content-type alone are not enough.
 */
export function sniffAudioPayload(contentType: string | null, bytes: Uint8Array): boolean {
  if (bytes.length === 0) return false;

  const type = (contentType ?? '').split(';')[0].trim().toLowerCase();
  if (type.startsWith('text/') || type === 'application/json' || type === 'application/xhtml+xml') return false;
  if (looksLikeMarkup(bytes)) return false;

  if (type.startsWith('audio/')) return true;
  return hasAudioMagic(bytes);
}

export const VOICE_CLIP_NAME = 'namamasko.mp3';

/** Probe the optional user voice clip once; missing or fake responses become "absent". */
export async function probeVoiceClip(url: string): Promise<VoiceAssetState> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return { status: 'absent', reason: `HTTP ${response.status}` };
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (!sniffAudioPayload(response.headers.get('content-type'), bytes.subarray(0, 64))) {
      return { status: 'absent', reason: 'not an audio payload' };
    }
    return {
      status: 'ready',
      objectUrl: URL.createObjectURL(new Blob([buffer], { type: 'audio/mpeg' })),
      bytes: buffer.byteLength,
    };
  } catch (error) {
    return { status: 'absent', reason: error instanceof Error ? error.message : 'probe failed' };
  }
}
