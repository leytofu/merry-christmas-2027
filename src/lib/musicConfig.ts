import type { MusicCredit } from './showTypes';

export const MUSIC_CREDIT: MusicCredit = {
  title: 'Pasko Na Naman (custom recording)',
  artist: 'Provided by site owner',
  license: 'Owner-supplied',
  licenseUrl: '',
  sourceUrl: '',
  isStandIn: false,
  note: 'Converted and mastered from local video efcde76a-5a14-4ec5-9a0b-f4414a09c625.mp4.',
};

export const MUSIC_URL = `${import.meta.env.BASE_URL}pasko-na-naman.mp3`;
export const VOICE_URL = `${import.meta.env.BASE_URL}namamasko.mp3`;

export const MUSIC_LEVEL = 0.65;
export const MUSIC_DUCKED = 0.11;
export const VOICE_LEVEL = 1;
export const MUSIC_FADE_IN_SECONDS = 0.4;
