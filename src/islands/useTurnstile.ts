import { useEffect, useRef } from 'react';

/**
 * Cloudflare Turnstile for the islands' forms (enquiry, newsletter): the
 * script loads only once the visitor starts filling in the form, the widget
 * shows only when Cloudflare needs an interaction. Not a component — a hook
 * shared by the form islands (no client:* of its own).
 */
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
    };
  }
}

const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    const script = existing ?? document.createElement('script');
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('turnstile script')), { once: true });
    if (!existing) {
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

export function useTurnstile(siteKey: string | undefined, lang: string) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const tokenRef = useRef<string | undefined>(undefined);
  const waiters = useRef<Array<(t: string | undefined) => void>>([]);
  const started = useRef(false);

  const setToken = (t: string | undefined) => {
    tokenRef.current = t;
    if (t) {
      waiters.current.forEach((w) => w(t));
      waiters.current = [];
    }
  };

  /** Call on first interaction (focus) with the form. */
  const start = () => {
    if (started.current || !siteKey) return;
    started.current = true;
    loadTurnstile()
      .then(() => {
        if (!widgetRef.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widgetRef.current, {
          sitekey: siteKey,
          appearance: 'interaction-only',
          language: lang,
          callback: (t: string) => setToken(t),
          'expired-callback': () => setToken(undefined),
          'error-callback': () => setToken(undefined),
        });
      })
      .catch(() => {
        started.current = false;
      });
  };

  useEffect(() => () => waiters.current.forEach((w) => w(undefined)), []);

  /** The token for a submit; undefined without a site key or after 15 s. */
  const waitForToken = (): Promise<string | undefined> => {
    if (!siteKey) return Promise.resolve(undefined);
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    start();
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(undefined), 15_000);
      waiters.current.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  };

  /** A token is single-use: reset after a rejected or failed submit. */
  const reset = () => {
    setToken(undefined);
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  };

  return { widgetRef, start, waitForToken, reset };
}
