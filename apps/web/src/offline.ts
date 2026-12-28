const SHELL = 'accentio-shell';
const CLIPS = 'accentio-clips';

/** Keeps the page and its files, so the app opens without a connection. */
export async function keepApp(): Promise<void> {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  await navigator.serviceWorker.register('./sw.js');
  const files = [...document.querySelectorAll<HTMLElement>('script[src], link[href]')]
    .map((el) => el.getAttribute('src') ?? el.getAttribute('href')!);
  const page = location.href.split(/[?#]/)[0]!;
  const urls = [page, ...files].map((f) => new URL(f, location.href).href);
  const cache = await caches.open(SHELL);
  await cache.addAll(urls);
  for (const old of await cache.keys()) if (!urls.includes(old.url)) await cache.delete(old);
}

export async function fetchClip(url: string): Promise<ArrayBuffer> {
  const cache = 'caches' in globalThis ? await caches.open(CLIPS) : null;
  const hit = await cache?.match(url);
  if (hit) return hit.arrayBuffer();
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}`);
  await cache?.put(url, response.clone()).catch(() => undefined); // Storage may be full. The clip still plays.
  return response.arrayBuffer();
}

export async function keepClips(urls: string[], onProgress: (share: number) => void): Promise<void> {
  let next = 0;
  let done = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < urls.length) {
      await fetchClip(urls[next++]!);
      onProgress(++done / urls.length);
    }
  }));
}
