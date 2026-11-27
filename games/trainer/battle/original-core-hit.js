// ../宝可梦老虎机/src/game/OriginalCoreBarGeometry.ts
function originalCoreInventoryContains(r, x, y, alpha) {
  if (r.hidden) return false;
  const sx = Math.max(Math.abs(r.sx), Math.abs(r.baseSx ?? 0)), sy = Math.max(Math.abs(r.sy), Math.abs(r.baseSy ?? 0)), bx = Math.abs(r.baseSx ?? sx), by = Math.abs(r.baseSy ?? sy), cx = r.cx, cy = r.cy, rx = r.restCX ?? cx, ry = r.restCY ?? cy, pad = Math.max(0, r.hitSlopPx ?? 0), hw = r.iw * sx * 0.5 + pad, hh = r.ih * sy * 0.5 + pad;
  if (x < Math.min(cx, rx) - hw || x >= Math.max(cx, rx) + hw || y < Math.min(cy, ry) - hh || y >= Math.max(cy, ry) + hh) return false;
  const pose = (scaleX, scaleY, centerX, centerY) => {
    if (scaleX <= 0 || scaleY <= 0) return false;
    const px = (x - centerX) / scaleX + r.iw * 0.5, py = (y - centerY) / scaleY + r.ih * 0.5, ex = Math.ceil(pad / scaleX), ey = Math.ceil(pad / scaleY);
    for (let yy = Math.max(0, Math.floor(py) - ey); yy <= Math.min(r.ih - 1, Math.floor(py) + ey); yy++) for (let xx = Math.max(0, Math.floor(px) - ex); xx <= Math.min(r.iw - 1, Math.floor(px) + ex); xx++) {
      if (alpha(xx, yy) <= 0.05) continue;
      const dx = px < xx ? xx - px : px > xx + 1 ? px - (xx + 1) : 0, dy = py < yy ? yy - py : py > yy + 1 ? py - (yy + 1) : 0;
      if ((dx * scaleX) ** 2 + (dy * scaleY) ** 2 <= pad ** 2) return true;
    }
    return false;
  };
  return pose(sx, sy, cx, cy) || pose(bx, by, rx, ry);
}
export {
  originalCoreInventoryContains
};
