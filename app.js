const frames = [...document.querySelectorAll('.frame')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let timer;
function updatePlayback() {
  clearInterval(timer);
  if (motion.matches || document.hidden) return;
  timer = setInterval(() => {
    frames[current].classList.remove('active');
    current = (current + 1) % frames.length;
    frames[current].classList.add('active');
  }, 8500);
}
motion.addEventListener('change', updatePlayback);
document.addEventListener('visibilitychange', updatePlayback);
updatePlayback();
