import {
  MUSIC_DUCKED,
  MUSIC_FADE_IN_SECONDS,
  MUSIC_LEVEL,
  MUSIC_URL,
  VOICE_LEVEL,
  VOICE_URL,
} from './musicConfig';

type GainKey = 'music' | 'voice' | 'master';

interface AudioEngineOptions {
  musicUrl?: string;
  musicLevel?: number;
  musicDucked?: number;
  onVoiceEnd?: () => void;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Two media elements routed through Web Audio gain nodes. iOS Safari ignores
 * HTMLMediaElement.volume, so gain nodes are what make fade-in, ducking and mute real there.
 */
export class AudioEngine {
  readonly music: HTMLAudioElement;
  readonly musicLevel: number;
  readonly musicDucked: number;

  private voice: HTMLAudioElement | null = null;
  private voiceUrl: string | null = null;
  private ctx: AudioContext | null = null;
  private graphFailed = false;
  private musicSource: MediaElementAudioSourceNode | null = null;
  private voiceSource: MediaElementAudioSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private masterGain: GainNode | null = null;

  private readonly values: Record<GainKey, number> = { music: 0, voice: VOICE_LEVEL, master: 1 };
  private readonly frames = new Map<GainKey, number>();
  private muted = false;
  private musicStarted = false;
  private hidden = false;
  private wasMusicPlaying = false;
  private wasVoicePlaying = false;
  private onVoiceEnd?: () => void;

  constructor(options: AudioEngineOptions = {}) {
    this.musicLevel = options.musicLevel ?? MUSIC_LEVEL;
    this.musicDucked = options.musicDucked ?? MUSIC_DUCKED;
    this.onVoiceEnd = options.onVoiceEnd;
    this.music = new Audio(options.musicUrl ?? MUSIC_URL);
    this.music.loop = true;
    this.music.preload = 'auto';
  }

  setOnVoiceEnd(callback: (() => void) | undefined): void {
    this.onVoiceEnd = callback;
  }

  get usesWebAudio(): boolean {
    return Boolean(this.ctx && this.musicGain);
  }

  get isMuted(): boolean {
    return this.muted;
  }

  get isMusicStarted(): boolean {
    return this.musicStarted;
  }

  /** Attach the optional user voice clip. Safe to call before or after unlock. */
  setVoice(url: string | null): void {
    if (!url) {
      this.voice?.pause();
      this.voice = null;
      this.voiceUrl = null;
      return;
    }
    if (this.voice && this.voiceUrl === url) return;
    this.voice?.pause();
    this.voiceUrl = url;
    const voice = new Audio(url);
    voice.preload = 'auto';
    voice.addEventListener('ended', this.handleVoiceEnded);
    this.voice = voice;
    if (this.ctx && this.musicGain) this.connectVoice();
  }

  hasVoice(): boolean {
    return Boolean(this.voice && this.voiceUrl);
  }

  /**
   * Call synchronously inside the user tap gesture so mobile browsers unlock AudioContext
   * and HTMLAudioElement while staying completely silent until the star opens.
   */
  primeMusic(): void {
    this.ensureGraph();
    void this.resumeContext();
    this.setImmediate('music', 0);
    if (!this.usesWebAudio) this.music.volume = 0;

    // Unlock Web Audio with a silent 1-sample buffer (iOS Safari requirement).
    if (this.ctx) {
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch {
        // Ignore if context cannot buffer yet
      }
    }

    // Unlock the media element silently so deferred playback at star-open is never blocked.
    if (!this.musicStarted && this.music.paused) {
      const attempt = this.music.play();
      if (attempt) {
        attempt
          .then(() => {
            if (!this.musicStarted) {
              this.music.pause();
              try {
                this.music.currentTime = 0;
              } catch {
                // Ignore pre-metadata seek
              }
            }
          })
          .catch(() => {
            // Will retry when startMusic() runs at star-open
          });
      }
    }
  }

  /** Start (or restart from 0:00) the background music right on cue (e.g. star open). */
  startMusic(): void {
    this.musicStarted = true;
    this.ensureGraph();
    void this.resumeContext();
    try {
      this.music.currentTime = 0;
    } catch {
      // Ignore pre-metadata seek
    }
    this.setImmediate('music', 0);
    this.startMusicElement();
    this.fade('music', this.musicLevel, MUSIC_FADE_IN_SECONDS);
  }

  /** Stop and rewind music silently (used on replay before the star opens again). */
  stopMusic(): void {
    this.musicStarted = false;
    this.music.pause();
    try {
      this.music.currentTime = 0;
    } catch {
      // Ignore pre-metadata seek
    }
    this.setImmediate('music', 0);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.fade('master', muted ? 0 : 1, muted ? 0.18 : 0.28);
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /** Lower the music only when there is actually a voice clip to play. */
  duckForVoice(): void {
    if (!this.hasVoice()) return;
    this.fade('music', this.musicDucked, 0.55);
  }

  restoreMusic(): void {
    if (!this.musicStarted) return;
    this.fade('music', this.musicLevel, 1.1);
    if (!this.hidden && this.music.paused) this.startMusicElement();
  }

  /** Rewind and restart the background track from 0:00 on show replay. */
  restartMusic(): void {
    if (!this.musicStarted) {
      this.startMusic();
      return;
    }
    try {
      this.music.currentTime = 0;
    } catch {
      // Ignore if metadata not yet loaded
    }
    this.fade('music', this.musicLevel, MUSIC_FADE_IN_SECONDS);
    if (!this.hidden && this.music.paused) this.startMusicElement();
  }

  playVoice(): boolean {
    const voice = this.voice;
    if (!voice) return false;
    this.ensureGraph();
    void this.resumeContext();
    try {
      voice.pause();
      voice.currentTime = 0;
    } catch {
      // Some browsers reject currentTime before metadata is ready; play() from 0 still works.
    }
    this.setImmediate('voice', VOICE_LEVEL);
    if (!this.usesWebAudio) voice.volume = clamp01(VOICE_LEVEL * (this.muted ? 0 : 1));
    const result = voice.play();
    if (result) {
      result.catch(() => {
        this.restoreMusic();
        this.onVoiceEnd?.();
      });
    }
    return true;
  }

  stopVoice(): void {
    if (!this.voice) return;
    this.voice.pause();
    try {
      this.voice.currentTime = 0;
    } catch {
      // ignore pre-metadata seeks
    }
    this.restoreMusic();
  }

  pauseForHide(): void {
    this.hidden = true;
    this.wasMusicPlaying = !this.music.paused;
    this.wasVoicePlaying = Boolean(this.voice && !this.voice.paused);
    if (!this.music.paused) this.music.pause();
    if (this.voice && !this.voice.paused) this.voice.pause();
    void this.ctx?.suspend().catch(() => undefined);
  }

  resumeForShow(): void {
    if (!this.hidden) return;
    this.hidden = false;
    void this.resumeContext();
    if (this.wasMusicPlaying) this.startMusicElement();
    if (this.wasVoicePlaying) void this.voice?.play().catch(() => undefined);
    this.wasMusicPlaying = false;
    this.wasVoicePlaying = false;
  }

  dispose(): void {
    for (const frame of this.frames.values()) cancelAnimationFrame(frame);
    this.frames.clear();
    this.voice?.removeEventListener('ended', this.handleVoiceEnded);
    this.voice?.pause();
    this.music.pause();
    this.musicSource?.disconnect();
    this.voiceSource?.disconnect();
    this.musicSource = null;
    this.voiceSource = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }

  private readonly handleVoiceEnded = () => {
    this.restoreMusic();
    this.onVoiceEnd?.();
  };

  private startMusicElement(): void {
    this.ensureGraph();
    void this.resumeContext();
    const result = this.music.play();
    if (result) {
      result.catch(() => {
        // Autoplay rejection or decode failure: the visual show still runs.
      });
    }
  }

  private ensureGraph(): void {
    if (this.ctx || this.graphFailed) return;
    if (typeof window === 'undefined') {
      this.graphFailed = true;
      return;
    }
    const AudioCtor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) {
      this.graphFailed = true;
      return;
    }
    try {
      const ctx = new AudioCtor({ latencyHint: 'playback' });
      const musicGain = ctx.createGain();
      const voiceGain = ctx.createGain();
      const masterGain = ctx.createGain();
      musicGain.gain.value = this.values.music;
      voiceGain.gain.value = this.values.voice;
      masterGain.gain.value = this.values.master;

      const musicSource = ctx.createMediaElementSource(this.music);
      musicSource.connect(musicGain);
      musicGain.connect(masterGain);
      voiceGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.musicGain = musicGain;
      this.voiceGain = voiceGain;
      this.masterGain = masterGain;
      this.musicSource = musicSource;
      this.music.volume = 1;
      this.connectVoice();
    } catch {
      // Fall back to element.volume fades; scenes and controls keep working.
      this.graphFailed = true;
      this.ctx = null;
      this.applyFallbackVolumes();
    }
  }

  private connectVoice(): void {
    if (!this.ctx || !this.voice || !this.voiceGain || this.voiceSource) return;
    try {
      const source = this.ctx.createMediaElementSource(this.voice);
      source.connect(this.voiceGain);
      this.voiceSource = source;
      this.voice.volume = 1;
    } catch {
      // voice falls back to its element volume if routing fails
    }
  }

  private async resumeContext(): Promise<void> {
    try {
      if (this.ctx && this.ctx.state !== 'running') await this.ctx.resume();
    } catch {
      // Keep going; the next user gesture can resume.
    }
  }

  private setImmediate(key: GainKey, value: number): void {
    const frame = this.frames.get(key);
    if (frame) cancelAnimationFrame(frame);
    this.frames.delete(key);
    this.values[key] = clamp01(value);
    this.apply(key);
  }

  private fade(key: GainKey, target: number, seconds: number): void {
    const frame = this.frames.get(key);
    if (frame) cancelAnimationFrame(frame);
    const to = clamp01(target);
    if (seconds <= 0) {
      this.setImmediate(key, to);
      return;
    }
    const from = this.values[key];
    const start = performance.now();
    const duration = seconds * 1000;
    const step = (now: number) => {
      const t = clamp01((now - start) / duration);
      const eased = t * t * (3 - 2 * t);
      this.values[key] = from + (to - from) * eased;
      this.apply(key);
      if (t < 1) {
        this.frames.set(key, requestAnimationFrame(step));
      } else {
        this.frames.delete(key);
      }
    };
    this.frames.set(key, requestAnimationFrame(step));
  }

  private apply(key: GainKey): void {
    const value = this.values[key];
    if (this.usesWebAudio) {
      const node = key === 'music' ? this.musicGain : key === 'voice' ? this.voiceGain : this.masterGain;
      if (node) node.gain.value = value;
      return;
    }
    if (key === 'master') this.applyFallbackVolumes();
    else if (key === 'music') this.music.volume = clamp01(value * this.values.master);
    else if (this.voice) this.voice.volume = clamp01(value * this.values.master);
  }

  private applyFallbackVolumes(): void {
    const master = this.muted ? 0 : this.values.master;
    this.music.volume = clamp01(this.values.music * master);
    if (this.voice) this.voice.volume = clamp01(this.values.voice * master);
  }
}

let sharedEngine: AudioEngine | null = null;

/** One engine per page: media elements can only be bound to one AudioContext. */
export function getAudioEngine(options: AudioEngineOptions = {}): AudioEngine {
  if (!sharedEngine) {
    sharedEngine = new AudioEngine({ ...options, musicUrl: options.musicUrl ?? MUSIC_URL });
  }
  return sharedEngine;
}

export const defaultVoiceUrl = VOICE_URL;
