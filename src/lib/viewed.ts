import { readConsent } from './consent';

/**
 * Yachts the visitor viewed (P17): kept in localStorage only with the
 * "remember viewed yachts" consent, shown in the enquiry form (each can be
 * removed) and sent with the lead so the advisor knows what they looked at.
 */
export const VIEWED_STORAGE_KEY = 'herev-viewed';
const MAX_ITEMS = 10;

export interface ViewedItem {
  /** translationKey of the model or stock unit. */
  key: string;
  /** Display name, e.g. "GALEON 420 FLY". */
  name: string;
}

/** Newest first, no duplicates, at most 10. */
export function addViewed(list: readonly ViewedItem[], item: ViewedItem): ViewedItem[] {
  return [item, ...list.filter((i) => i.key !== item.key)].slice(0, MAX_ITEMS);
}

export function parseViewed(raw: string | null): ViewedItem[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return [];
    return list
      .filter((i): i is ViewedItem => typeof i?.key === 'string' && typeof i?.name === 'string' && i.key !== '' && i.name !== '')
      .slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function readViewed(): ViewedItem[] {
  if (readConsent()?.viewed !== true) return [];
  try {
    return parseViewed(localStorage.getItem(VIEWED_STORAGE_KEY));
  } catch {
    return [];
  }
}

/** Records a page view — a no-op without consent. */
export function recordView(item: ViewedItem): void {
  if (readConsent()?.viewed !== true) return;
  try {
    localStorage.setItem(VIEWED_STORAGE_KEY, JSON.stringify(addViewed(readViewed(), item)));
  } catch {
    // Storage blocked: nothing to remember.
  }
}

/** Withdrawal of consent (or the visitor removing the list) wipes it. */
export function clearViewed(): void {
  try {
    localStorage.removeItem(VIEWED_STORAGE_KEY);
  } catch {
    // ignore
  }
}
