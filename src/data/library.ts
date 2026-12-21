import { computed } from '@preact/signals';
import { POPULAR_SONGS, STARTER_SONGS } from '../content/songs';
import { persisted } from '../state/storage';
import { createLocalAdapter } from './local-adapter';
import type { ClassListing, Song, SongRequest } from './types';

/** The active shared-library connection (offline until Phase 2). */
export const library = createLocalAdapter();

// Device-only data, same tz- keys as the prototype.
export const mySongs = persisted<Song[]>('tz-mysongs', []);
export const myClasses = persisted<ClassListing[]>('tz-classes', []);
export const myRequests = persisted<SongRequest[]>('tz-reqs', []);
export const favourites = persisted<string[]>('tz-fav', []);
export const recent = persisted<string[]>('tz-recent', []);
export const liked = persisted<string[]>('tz-liked', []);
export const voted = persisted<string[]>('tz-voted', []);

export const CURATED_COUNT = POPULAR_SONGS.length + STARTER_SONGS.length;

/** Remote community songs, then songs saved on this device, then curated songs (prototype order). */
export const allSongs = computed<Song[]>(() => [
  ...library.songs.value,
  ...mySongs.value,
  ...POPULAR_SONGS,
  ...STARTER_SONGS,
]);
export const favSet = computed(() => new Set(favourites.value));

export const findSong = (idOrSlug: string): Song | undefined =>
  allSongs.value.find((s) => s.slug === idOrSlug) ?? allSongs.value.find((s) => s.id === idOrSlug);

export const allClasses = computed(() =>
  library.status.value === 'online' ? [...library.classes.value, ...myClasses.value] : myClasses.value,
);
export const allRequests = computed(() =>
  library.status.value === 'online' ? library.requests.value : myRequests.value,
);

export function markRecent(id: string) {
  recent.value = [id, ...recent.value.filter((x) => x !== id)].slice(0, 6);
}
export function toggleFavourite(id: string): boolean {
  const f = new Set(favourites.value);
  const added = !f.has(id);
  if (added) f.add(id);
  else f.delete(id);
  favourites.value = [...f];
  return added;
}
