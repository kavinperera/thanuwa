import type { CityId } from '../content/cities';

export type LangId = 'si' | 'en' | 'ta' | 'instrumental';
/** How a song is labelled on its card: lyrics + chords, chords only, or a community upload. */
export type SongKind = 'lyrics' | 'chords' | 'community';
export type SongSource = 'starter' | 'editorial' | 'community';

export interface Song {
  id: string;
  slug: string;
  title: string;
  artist: string;
  lang: LangId;
  key: string;
  capo: number;
  tempo: number;
  /** Strum pattern id, see content/practice.ts. */
  pattern: string;
  kind: SongKind;
  source: SongSource;
  /** Popularity used for "Popular first" sorting. */
  pop: number;
  by?: string;
  vid?: string;
  body: string;
  created?: number;
  likes?: number;
  /** Comes from the shared library. */
  remote?: boolean;
  /** Saved on this device only. */
  local?: boolean;
}

export type ClassMode = 'physical' | 'online' | 'both';
export type ClassLevel = 'beginner' | 'all' | 'intermediate' | 'advanced';

export interface ClassListing {
  id: string;
  name: string;
  city: CityId;
  mode: ClassMode;
  level: ClassLevel;
  fee: number;
  contact: string;
  about: string;
  created: number;
  local?: boolean;
}

export interface SongRequest {
  id: string;
  title: string;
  votes: number;
  remote?: boolean;
}
