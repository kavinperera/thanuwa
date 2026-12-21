import type { Signal } from '@preact/signals';
import type { ClassListing, Song, SongRequest } from './types';

export type LibraryStatus = 'connecting' | 'slow' | 'offline' | 'online' | 'error';

/** Result of a write to the shared library. `offline` and `refused` fall back to saving on this device. */
export type WriteResult = { ok: true; id: string } | { ok: false; reason: 'offline' | 'refused' };

export type NewSong = Omit<Song, 'id' | 'slug' | 'kind' | 'source' | 'pop' | 'remote' | 'local'>;
export type NewClass = Omit<ClassListing, 'id' | 'local'>;

/**
 * Everything the UI needs from the shared library. Phase 1 ships the offline LocalAdapter;
 * Phase 2 adds a Supabase implementation behind the same interface.
 */
export interface LibraryAdapter {
  status: Signal<LibraryStatus>;
  songs: Signal<Song[]>;
  requests: Signal<SongRequest[]>;
  classes: Signal<ClassListing[]>;
  publishSong(song: NewSong): Promise<WriteResult>;
  likeSong(id: string, currentLikes: number): Promise<boolean>;
  postRequest(title: string): Promise<WriteResult>;
  voteRequest(id: string, currentVotes: number): Promise<boolean>;
  postClass(listing: NewClass): Promise<WriteResult>;
}
