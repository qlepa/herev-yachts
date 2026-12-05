// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { saveConsent } from './consent';
import { addViewed, clearViewed, parseViewed, readViewed, recordView, VIEWED_STORAGE_KEY } from './viewed';

const item = (n: number) => ({ key: `y${n}`, name: `Yacht ${n}` });

beforeEach(() => localStorage.clear());

describe('viewed yachts (P17)', () => {
  test('newest first, no duplicates, at most 10', () => {
    let list = [item(1), item(2)];
    list = addViewed(list, item(2));
    expect(list.map((i) => i.key)).toEqual(['y2', 'y1']);
    for (let n = 3; n <= 14; n++) list = addViewed(list, item(n));
    expect(list).toHaveLength(10);
    expect(list[0]!.key).toBe('y14');
  });

  test('nothing is stored or read without the "viewed" consent', () => {
    recordView(item(1));
    expect(localStorage.getItem(VIEWED_STORAGE_KEY)).toBeNull();
    saveConsent(true, false);
    recordView(item(1));
    expect(localStorage.getItem(VIEWED_STORAGE_KEY)).toBeNull();

    saveConsent(false, true);
    recordView(item(1));
    recordView(item(2));
    expect(readViewed().map((i) => i.key)).toEqual(['y2', 'y1']);

    saveConsent(false, false);
    expect(readViewed()).toEqual([]); // stored list ignored once consent is gone
    clearViewed();
    expect(localStorage.getItem(VIEWED_STORAGE_KEY)).toBeNull();
  });

  test('malformed storage reads as empty', () => {
    expect(parseViewed('{x')).toEqual([]);
    expect(parseViewed(JSON.stringify([{ key: 'a' }, { key: 'b', name: 'B' }, 3]))).toEqual([{ key: 'b', name: 'B' }]);
  });
});
