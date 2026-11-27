(() => {
'use strict';
const TYPES = PackProgression.PACKS;
  function packSVG(index) {
    if(globalThis.ReferencePackArt)return ReferencePackArt.packHTML(index);
    const t = TYPES[index];
    let symbol = index === 0 ? '<path d="M31 87C8 59 43 35 48 28c20 20 20 49-17 59Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="m27 91 20-49m-9 30-11-7m17-7 12-5" fill="none" stroke="currentColor" stroke-width="2"/>' : index === 1 ? '<circle cx="40" cy="61" r="21" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="40" cy="61" rx="31" ry="11" transform="rotate(-35 40 61)" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="61" r="8" fill="currentColor"/>' : '<path d="m40 29 5 18 16-9-10 17 18 6-18 6 10 17-16-9-5 18-5-18-16 9 10-17-18-6 18-6-10-17 16 9Z" fill="currentColor"/><circle cx="40" cy="61" r="9" fill="'+t.color+'"/>';
    return '<svg class="mini-pack" viewBox="0 0 80 115" aria-hidden="true" style="color:'+t.dark+'"><path d="M3 2h74v111H3z" fill="'+t.color+'"/><path d="M3 12h74M3 103h74M10 2v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9M10 104v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9m8-9v9" stroke="currentColor" opacity=".5"/>'+symbol+'<path d="M13 22h32M13 96h53" stroke="currentColor" stroke-width="2"/></svg>';
  }


function createRenderer(ctx, getView) {
const format = PackProgression.format;
  function drawStar(x, y, size, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? size * .17 : size; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function drawPack(p, decorative = false) {
    if(globalThis.ReferencePackArt){ReferencePackArt.drawPack(ctx,p,decorative,getView().time);return;}
    const { W, H } = getView();
    const t = p.golden?{...TYPES[p.type],color:'#e8b74b',dark:'#714916'}:TYPES[p.type], w = p.w, h = p.h;
    ctx.save(); if(globalThis.PackSurface)PackSurface.apply(ctx,p,getView().time??0);else{ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(p.flash>0)ctx.translate(Math.sin(p.flash*150)*3,0);}
    ctx.fillStyle = '#080c0650'; ctx.fillRect(-w / 2 + 7, -h / 2 + 10, w, h);
    ctx.fillStyle = p.flash > 0 ? '#eff6df' : t.color;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) ctx.lineTo(-w / 2 + i * w / 16, -h / 2 + (i % 2 ? 2 : 0));
    ctx.lineTo(w / 2, h / 2);
    for (let i = 16; i >= 0; i--) ctx.lineTo(-w / 2 + i * w / 16, h / 2 - (i % 2 ? 2 : 0));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = t.dark; ctx.globalAlpha = .08; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = t.dark; ctx.lineWidth = .6;
    for (let i = 0; i < 3; i++) { const y = h / 2 - 5 - i * 3; ctx.beginPath(); ctx.moveTo(-w / 2 + 3, y); ctx.lineTo(w / 2 - 3, y); ctx.moveTo(-w / 2 + 3, -y); ctx.lineTo(w / 2 - 3, -y); ctx.stroke(); }
    ctx.globalAlpha = .35; ctx.lineWidth = .7; ctx.strokeRect(-w / 2 + 10, -h / 2 + 17, w - 20, h - 34); ctx.globalAlpha = 1;
    ctx.fillStyle = t.dark; ctx.textAlign = 'left'; ctx.font = '600 '+ Math.max(5, w * .055)+'px Inter, sans-serif'; ctx.fillText('OPEN THE UNEXPECTED', -w / 2 + 15, -h / 2 + 30);
    ctx.font = '800 ' + w * .17 + 'px Inter, sans-serif'; ctx.fillText(p.type === 0 ? 'FOREST' : p.type === 1 ? 'DEEP' : 'SOLAR', -w / 2 + 14, -h / 2 + 51);
    ctx.font = '800 ' + w * .17 + 'px Inter, sans-serif'; ctx.fillText(p.type === 0 ? 'ARCHIVE' : p.type === 1 ? 'BLUE.' : 'LEGEND', -w / 2 + 14, -h / 2 + 70);
    ctx.save(); ctx.translate(0, h * .08); const s = w * .31;
    ctx.lineWidth = 1.5; ctx.strokeStyle = t.dark;
    if (p.type === 0) {
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(i * 1.256); ctx.beginPath(); ctx.ellipse(0, -s * .53, s * .27, s * .7, .3, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(0, 0, s * .18, 0, Math.PI * 2); ctx.fill();
    } else if (p.type === 1) {
      ctx.beginPath(); ctx.arc(0, 0, s * .8, 0, Math.PI * 2); ctx.stroke();
      ctx.save(); ctx.rotate(-.55); ctx.beginPath(); ctx.ellipse(0, 0, s * 1.18, s * .35, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, s * .3, 0, Math.PI * 2); ctx.fill();
    } else {
      for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, -s * .6); ctx.lineTo(0, -s); ctx.stroke(); ctx.restore(); }
      ctx.beginPath(); ctx.arc(0, 0, s * .4, 0, Math.PI * 2); ctx.stroke();
      drawStar(0, 0, s * .25, Math.PI / 4);
    }
    ctx.restore(); ctx.textAlign = 'center'; ctx.font = '500 '+w * .052+'px Inter, sans-serif'; ctx.fillText('COLLECTOR’S EDITION  /  00'+(p.type+1), 0, h / 2 - 24);
    if(p.golden){ctx.fillStyle='#fff1b0';ctx.fillRect(-w*.42,-h*.23,8,2);ctx.fillRect(-w*.42+3,-h*.23-3,2,8);ctx.fillRect(w*.34,h*.18,7,2);ctx.fillRect(w*.34+3,h*.18-3,2,8);}
    if(!decorative&&p.foilScars?.length&&globalThis.PackSurface)PackSurface.draw(ctx,p,getView().time??0);
    ctx.restore();
    // Keep the fallback free of health bars and health/level labels too.
  }

  function drawBackdrop() {
    if(globalThis.ReferencePackArt){ReferencePackArt.drawBackdrop(ctx,getView());return;}
    const { W, H, state, time } = getView();
    ctx.fillStyle = '#1b1d1a'; ctx.fillRect(0, 0, W, H);
    // A printed orbit, a dotted field and serial marks belong to the pack artwork.
    ctx.fillStyle = '#667353';
    for (let x = 20; x < W; x += 25) for (let y = 24; y < H; y += 25) { ctx.globalAlpha = .12; ctx.fillRect(x, y, 1, 1); }
    ctx.globalAlpha = 1; ctx.strokeStyle = '#71805b20'; ctx.lineWidth = 1;
    const cx = W * .68, cy = H * .49;
    for (const r of [H * .23, H * .37, H * .51]) { ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.08, r, -.4, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = '#a5b58738';
    for (const [x, y] of [[W * .47, H * .19], [W * .9, H * .34], [W * .65, H * .79]]) { ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke(); }
    if (state === 'ready') {
      const small = W < 600, scale = small ? .66 : Math.min(W / 850, 1.2);
      const cx = W * (small ? .72 : .71), cy = H * (small ? .70 : .51);
      const display = [{type:1,x:cx-83*scale,y:cy-17*scale,angle:-.27,w:128*scale,h:185*scale}, {type:2,x:cx+91*scale,y:cy-31*scale,angle:.29,w:128*scale,h:185*scale}, {type:0,x:cx+4*scale,y:cy+34*scale,angle:-.09,w:151*scale,h:218*scale}];
      display.forEach((p,i) => drawPack({...p, y:p.y + Math.sin(time * 1.25 + i) * 6, hp:TYPES[p.type].hp,maxHp:TYPES[p.type].hp,flash:0},true));
      ctx.fillStyle = '#c6e58a'; drawStar(cx - 143 * scale, cy + 62 * scale, 11 * scale, .2); drawStar(cx + 140 * scale, cy - 127 * scale, 8 * scale, -.1);
      ctx.save(); ctx.translate(cx + 95 * scale, cy + 130 * scale); ctx.rotate(-.13); ctx.fillStyle = '#c6e58a'; ctx.fillRect(-42 * scale, -12 * scale, 84 * scale, 24 * scale); ctx.fillStyle = '#28311c'; ctx.font = '600 '+9 * scale+'px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SLICE FOR SURPRISE', 0, 3 * scale); ctx.restore();
    }
  }


return {drawPack, drawBackdrop, drawStar};
}
globalThis.PackArt = {packSVG, createRenderer};
})();
