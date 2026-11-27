const track = document.querySelector('.slides');
const controls = document.querySelector('.controls');
const dots = [...controls.querySelectorAll('.dot')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let timer;
let drag;
let visible = true;
let current = 0;

function go(index) {
  current = (index + dots.length) % dots.length;
  track.scrollTo({ left: current * track.clientWidth, behavior: motion.matches ? 'instant' : 'smooth' });
  schedule();
}
function schedule() {
  clearTimeout(timer);
  if (visible && !document.hidden && !motion.matches && !drag && !track.parentElement.contains(document.activeElement)) {
    timer = setTimeout(() => go(current + 1), 8500);
  }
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
