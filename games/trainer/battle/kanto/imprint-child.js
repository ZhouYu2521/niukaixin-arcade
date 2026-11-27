// Four frames of the joey. The bottom of the visible foot is the attachment point.
function placeKangaskhanChild(node, t, pouchX, pouchY, hitX, hitY, scale=1) {
  node.hidden = t <= 0 || t >= 1;
  if (node.hidden) return;
  const facing = hitX >= pouchX ? 1 : -1;
  const travel = Math.min(1, t / .52, (1 - t) / .36);
  const frame = t < .13 ? 0 : t < .48 ? 1 : t < .64 ? 2 : 3;
  const x = pouchX + (hitX - pouchX - facing * 9 * scale) * travel;
  const y = pouchY + (hitY - pouchY) * travel - Math.sin(travel * Math.PI) * 10 * scale;
  Object.assign(node.style, {
    position: 'absolute', left: '0px', top: '0px', width: '24px', height: '24px',
    pointerEvents: 'none', backgroundRepeat: 'no-repeat', backgroundSize: '96px 24px',
    backgroundPosition: -24 * frame + 'px 0px', imageRendering: 'pixelated',
    transformOrigin: '0 0',
    transform: 'translate('+Math.round(x)+'px,'+Math.round(y)+'px) scale('+(facing*scale)+','+scale+') translate(-12px,-20px)'
  });
}

export {placeKangaskhanChild};
