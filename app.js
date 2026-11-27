const track = document.querySelector('.slides');
const controls = document.querySelector('.controls');
const dots = [...controls.querySelectorAll('.dot')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const screening = document.querySelector('.screening');
const player = screening.querySelector('video');
let timer;
let drag;
const previews = [...track.querySelectorAll('.preview')];
let visible = false;
let activePreview;
let current = 0;

function go(index) {
  current = (index + dots.length) % dots.length;
  track.scrollTo({ left: current * track.clientWidth, behavior: motion.matches ? 'instant' : 'smooth' });
  schedule();
}
function schedule() {
  const next = visible && !document.hidden && !screening.open && !motion.matches ? previews[current] : null;
  if (activePreview !== next) {
    activePreview?.pause();
    activePreview = next;
    if (next) {
      if (!next.hasAttribute('src')) next.src = next.dataset.src;
      next.muted = true;
      next.play().catch(() => {});
    }
  }
  clearTimeout(timer);
  if (!screening.open && visible && !document.hidden && !motion.matches && !drag && !track.parentElement.contains(document.activeElement)) {
    if (!activePreview || activePreview.paused || activePreview.readyState < 3) {
      timer = setTimeout(() => go(current + 1), 8500);
    }
  }
}
for (const video of previews) {
  video.addEventListener('playing', () => {
    video.classList.add('ready');
    if (video === activePreview) schedule();
  });
  video.addEventListener('waiting', schedule);
  video.addEventListener('error', () => { video.classList.remove('ready'); schedule(); });
  video.addEventListener('ended', () => {
    if (video !== activePreview) return;
    if (drag || showcase.contains(document.activeElement)) video.play().catch(() => {});
    else go(current + 1);
  });
}
track.addEventListener('scroll', () => {
  current = Math.round(track.scrollLeft / track.clientWidth);
  dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
  schedule();
}, { passive: true });
controls.querySelector('.prev').onclick = () => go(current - 1);
controls.querySelector('.next').onclick = () => go(current + 1);
dots.forEach((dot,i) => dot.onclick = () => go(i));
controls.hidden = false;
const showcase = track.parentElement;
showcase.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  go(current + (e.key === 'ArrowRight' ? 1 : -1));
  dots[current].focus({preventScroll:true});
});
track.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a')) return;
  drag = { x: e.clientX, left: track.scrollLeft, index: current };
  clearTimeout(timer);
  track.classList.add('dragging');
  track.setPointerCapture(e.pointerId);
});
track.addEventListener('pointermove', e => {
  if (drag) track.scrollLeft = drag.left + drag.x - e.clientX;
});
track.addEventListener('pointerup', e => {
  if (!drag) return;
  const dx = drag.x - e.clientX;
  const index = drag.index + (Math.abs(dx) > 35 ? Math.sign(dx) : 0);
  drag = null;
  track.classList.remove('dragging');
  go(index);
});
track.addEventListener('lostpointercapture', () => {
  if (!drag) return;
  drag = null;
  track.classList.remove('dragging');
  schedule();
});
showcase.addEventListener('focusin', () => clearTimeout(timer));
showcase.addEventListener('focusout', () => requestAnimationFrame(schedule));
document.addEventListener('visibilitychange',schedule);
motion.addEventListener('change',schedule);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(track);

document.querySelectorAll('.watch').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clearTimeout(timer);
    document.querySelector('#screening-title').textContent = link.dataset.game + ' · 实机视频';
    player.src = link.href;
    screening.showModal();
    schedule();
    player.play().catch(() => {});
  });
});
screening.querySelector('button').onclick = () => screening.close();
screening.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
  schedule();
});
