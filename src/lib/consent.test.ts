// @vitest-environment jsdom
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { LOCALES } from './i18n';

// loadAnalytics guards with a module-level flag — fresh module per test.
async function load() {
  vi.resetModules();
  return import('./consent');
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '';
  window.dataLayer = [];
  window.gtag = vi.fn();
});

describe('stored choice', () => {
  test('round-trips and rejects malformed or old-version values', async () => {
    const c = await load();
    expect(c.readConsent()).toBeNull();
    c.saveConsent(true, false, new Date('2026-11-20T10:00:00Z'));
    expect(c.readConsent()).toEqual({ v: 2, analytics: true, viewed: false, at: '2026-11-20T10:00:00.000Z' });
    expect(c.parseConsent('{nope')).toBeNull();
    // A version-1 choice (analytics only) is asked again: the "viewed" category is new.
    expect(c.parseConsent(JSON.stringify({ v: 1, analytics: true, at: 'x' }))).toBeNull();
    expect(c.parseConsent(JSON.stringify({ v: 2, analytics: 'yes', viewed: true, at: 'x' }))).toBeNull();
    expect(c.parseConsent(JSON.stringify({ v: 2, analytics: true, at: 'x' }))).toBeNull();
  });
});

describe('analytics', () => {
  test('gtag.js is injected once, after granting analytics storage', async () => {
    const c = await load();
    c.loadAnalytics('G-TEST123');
    c.loadAnalytics('G-TEST123');
    const scripts = document.head.querySelectorAll('script[src*="googletagmanager.com"]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0].getAttribute('src')).toContain('id=G-TEST123');
    expect(window.gtag).toHaveBeenNthCalledWith(1, 'consent', 'update', { analytics_storage: 'granted' });
  });

  test('events are dropped without consent, sent with it', async () => {
    const c = await load();
    c.trackEvent('generate_lead', { lead_source: 'home' });
    expect(window.gtag).not.toHaveBeenCalled();
    c.saveConsent(false, true);
    c.trackEvent('generate_lead');
    expect(window.gtag).not.toHaveBeenCalled();
    c.saveConsent(true, false);
    c.trackEvent('generate_lead', { lead_source: 'home' });
    expect(window.gtag).toHaveBeenCalledWith('event', 'generate_lead', { lead_source: 'home' });
  });

  test('revoking denies storage and removes GA cookies', async () => {
    const c = await load();
    document.cookie = '_ga=GA1.1.1; path=/';
    document.cookie = '_ga_ABC=GS1; path=/';
    document.cookie = 'other=1; path=/';
    c.revokeAnalytics();
    expect(window.gtag).toHaveBeenCalledWith('consent', 'update', { analytics_storage: 'denied' });
    expect(document.cookie).toBe('other=1');
  });
});

test('banner texts exist for every locale', async () => {
  const c = await load();
  for (const l of LOCALES) {
    const flat = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : flat(v as object)));
    for (const v of flat(c.consentStrings[l])) expect(v.trim()).not.toBe('');
  }
});
