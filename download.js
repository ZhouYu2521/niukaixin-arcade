import {openStorage, read, save} from './game-storage.js';

const games = new Map([
  ['neon-slash', ['霓虹斩击', '?intro=1', 'games/neon-slash/assets/share/chapter-1.png']],
  ['trainer', ['赌狗训练师', '', 'games/trainer/ui/camp.webp']],
  ['kailegekai', ['开了个开', '', 'art/kailegekai-fox.png']],
  ['city-void', ['城市黑洞', '?level=8', 'art/city-void.jpg']]
]);
const id = new URL(location.href).searchParams.get('game');
const game = games.get(id);
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');

const controller = new AbortController();
addEventListener('pagehide', () => controller.abort(), {once:true});
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
retry.onclick = () => location.reload();

async function install() {
  if (!game) { status.textContent = '请从游戏库选择游戏'; return; }
  document.querySelector('h1').textContent = game[0];
  document.body.style.setProperty('--art', 'url("' + game[2] + '")');
  const root = new URL('./games/' + id + '/', location.href);
  const destination = new URL(root.href + game[1]);
  const requested = new URL(location.href).searchParams.get('return');
  if (requested?.startsWith('/')) {
    const target = new URL(requested, location.origin);
    if (target.origin === root.origin && target.pathname.startsWith(root.pathname)) {
      destination.href = target.href;
    }
  }
  if (!navigator.serviceWorker) throw new Error('此浏览器无法保存游戏资源');
  await navigator.serviceWorker.register('./game-worker.js', {type:'module'});
  await navigator.serviceWorker.ready;
  const db = await openStorage();
  const manifestResponse = await fetch('./downloads/' + id + '.json', {cache:'no-cache', signal:controller.signal});
  if (!manifestResponse.ok) throw new Error('未能读取游戏清单');
  const {batches, files} = await manifestResponse.json();
  const total = batches.reduce((sum, batch) => sum + batch[2], 0);
  let loaded = 0;
  let frame = 0;
  function draw() {
    frame = 0;
    const n = Math.min(99, Math.floor(loaded / total * 100));
    document.querySelector('progress').value = n;
    document.querySelector('#percent').textContent = n + '%';
    document.querySelector('#amount').textContent = (loaded / 1048576).toFixed(1) + ' / ' + (total / 1048576).toFixed(1) + ' MiB';
  }
  function advance(bytes) { loaded += bytes; if (!frame) frame = requestAnimationFrame(draw); }
  const todo = [];
  status.textContent = '正在检查已下载资源';
  for (const batch of batches) {
    if (await read(db, 'parts', batch[1], true)) advance(batch[2]);
    else todo.push(batch);
  }
  status.textContent = '正在下载';
  async function worker() {
    while (todo.length && !controller.signal.aborted) {
      const [path, hash, size] = todo.pop();
      const url = new URL(path, location.href);
      url.searchParams.set('download', hash);
      const response = await fetch(url, {signal:controller.signal});
      if (!response.ok) throw new Error('资源下载失败');
      const reader = response.body.getReader();
      const chunks = [];
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        chunks.push(value); advance(value.byteLength);
      }
      const blob = new Blob(chunks);
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
      if (blob.size !== size || Array.from(digest, b => b.toString(16).padStart(2,'0')).join('') !== hash)
        throw new Error('文件校验失败，请重试');
      await save(db, 'parts', hash, blob);
    }
  }
  await Promise.all(Array.from({length:5}, worker));
  await save(db, 'games', id, files);
  if (frame) cancelAnimationFrame(frame);
  draw();
  document.querySelector('progress').value = 100;
  document.querySelector('#percent').textContent = '100%';
  status.textContent = '下载完成，正在进入游戏';
  location.replace(destination.href);
}
install().catch(error => {
  controller.abort();
  status.textContent = error.name === 'QuotaExceededError' ? '设备存储空间不足' : '下载未完成，请重试';
  retry.hidden = false;
});
