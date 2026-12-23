import { describe, expect, it } from 'vitest';
import { sniffAudioPayload } from './audioProbe';

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => new TextEncoder().encode(text);

describe('sniffAudioPayload', () => {
  it('rejects Vite HTML fallbacks even when status is 200', () => {
    expect(sniffAudioPayload('text/html; charset=utf-8', ascii('<!doctype html><html>'))).toBe(false);
  });

  it('rejects HTML mislabeled as audio or octet-stream', () => {
    expect(sniffAudioPayload('audio/mpeg', ascii('  <!DOCTYPE html>'))).toBe(false);
    expect(sniffAudioPayload('application/octet-stream', ascii('<html>'))).toBe(false);
  });

  it('rejects JSON and empty payloads', () => {
    expect(sniffAudioPayload('application/json', ascii('{"error":404}'))).toBe(false);
    expect(sniffAudioPayload('audio/mpeg', new Uint8Array())).toBe(false);
  });

  it('accepts MP3 from an audio content type', () => {
    expect(sniffAudioPayload('audio/mpeg', bytes(0x49, 0x44, 0x33, 0x04))).toBe(true);
  });

  it('accepts MP3 magic when the server sends octet-stream', () => {
    expect(sniffAudioPayload('application/octet-stream', bytes(0x49, 0x44, 0x33, 0x04))).toBe(true);
    expect(sniffAudioPayload('application/octet-stream', bytes(0xff, 0xfb, 0x90, 0x64))).toBe(true);
    expect(sniffAudioPayload(null, bytes(0xff, 0xf3, 0x44, 0xc4))).toBe(true);
  });

  it('accepts OGG, WAV, FLAC and M4A containers', () => {
    expect(sniffAudioPayload('application/octet-stream', ascii('OggS....'))).toBe(true);
    expect(sniffAudioPayload('application/octet-stream', ascii('RIFF....WAVE'))).toBe(true);
    expect(sniffAudioPayload('application/octet-stream', ascii('fLaC....'))).toBe(true);
    expect(sniffAudioPayload('application/octet-stream', ascii('\0\0\0\x20ftypM4A '))).toBe(true);
  });

  it('rejects octet-stream that is not a known audio container', () => {
    expect(sniffAudioPayload('application/octet-stream', ascii('not audio at all'))).toBe(false);
  });
});
