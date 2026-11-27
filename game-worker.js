import {openStorage, read} from './game-storage.js';
const prefix = new URL('games/', self.registration.scope).pathname;
const db = openStorage();
const indexes = new Map();
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(prefix) || url.searchParams.has('download')) return;
  event.respondWith(serve(req, url));
});
async function serve(req, url) {
  try {
    const parts = decodeURIComponent(url.pathname.slice(prefix.length)).split('/');
    const game = parts.shift();
    const name = parts.join('/').replace(/(^|\/)$/, '$1index.html');
    const storage = await db;
    // A new game navigation may follow an update in another tab.
    if (!indexes.has(game) || req.mode === 'navigate') {
      const files = await read(storage, 'games', game);
      if (files) indexes.set(game, files);
    }
    const entry = indexes.get(game)?.[name];
    if (Array.isArray(entry)) {
      const [hash, offset, size, type] = entry;
      const blob = await read(storage, 'parts', hash);
      if (blob) {
        const headers = {'Content-Type':type, 'Content-Length':String(size), 'Accept-Ranges':'bytes'};
        const range = req.headers.get('Range');
        if (!range) return new Response(blob.slice(offset, offset + size), {headers});
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match && (match[1] || match[2])) {
          const start = match[1] ? Number(match[1]) : Math.max(0,size - Number(match[2]));
          const end = match[1] && match[2] ? Math.min(size-1,Number(match[2])) : size-1;
          if (start > end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
          headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+size;
          headers['Content-Length'] = String(end-start+1);
          return new Response(blob.slice(offset+start,offset+end+1),{status:206,headers});
        }
      }
    }
  } catch { /* A browser may evict local storage. Use the original online file. */ }
  return fetch(req);
}
