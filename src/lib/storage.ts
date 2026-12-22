// Remembers the last registration on this phone, so a student who comes back
// sees their group link again instead of filling the form twice.

const KEY = 'ict-last-registration';

import type { Programme } from '../types';

export interface SavedRegistration {
  name: string;
  grade: number;
  link: string | null;
  programme?: Programme;
}

export function saveRegistration(r: SavedRegistration): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* private mode etc. – not important */
  }
}

export function loadRegistration(): SavedRegistration | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as SavedRegistration;
    // Records saved by the old site used 'seminar' / 'classes'.
    if (saved.programme !== 'al' && saved.programme !== 'ol') saved.programme = saved.grade >= 12 ? 'al' : 'ol';
    return saved;
  } catch {
    return null;
  }
}

export function clearRegistration(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
