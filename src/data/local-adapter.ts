import { signal } from '@preact/signals';
import type { LibraryAdapter } from './adapter';
import type { ClassListing, Song, SongRequest } from './types';

/** No shared library: every write is reported as offline so the UI saves on this device. */
export function createLocalAdapter(): LibraryAdapter {
  return {
    status: signal('offline'),
    songs: signal<Song[]>([]),
    requests: signal<SongRequest[]>([]),
    classes: signal<ClassListing[]>([]),
    publishSong: async () => ({ ok: false, reason: 'offline' }),
    likeSong: async () => false,
    postRequest: async () => ({ ok: false, reason: 'offline' }),
    voteRequest: async () => false,
    postClass: async () => ({ ok: false, reason: 'offline' }),
  };
}
