import type { MusicCredit } from './showTypes';

export const MUSIC_CREDIT: MusicCredit = {
  title: 'Deck the Halls A',
  artist: 'Kevin MacLeod (incompetech.com)',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100263',
  isStandIn: true,
  standInFor: 'Pasko Na Naman',
  note: 'Royalty-free instrumental stand-in — not "Pasko Na Naman".',
};

export const MUSIC_URL = `${import.meta.env.BASE_URL}christmas-instrumental.mp3`;
export const VOICE_URL = `${import.meta.env.BASE_URL}namamasko.mp3`;

export const MUSIC_LEVEL = 0.46;
export const MUSIC_DUCKED = 0.11;
export const VOICE_LEVEL = 1;
export const MUSIC_FADE_IN_SECONDS = 2.8;
