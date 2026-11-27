(() => {
  'use strict';
  function portrait(id) {
    const color=PackBoss.STAGES.find(s=>s.id===id)?.color||'#e9ae82';
    return '<svg viewBox="0 0 110 125" aria-hidden="true"><path d="m17 25 14-20 23 17L78 5l15 20v87H17Z" fill="'+color+'"/><path d="M22 29h66v76H22Z" fill="#f3e9d4"/><path d="m27 59 11-5 9 6m16 0 10-6 11 5" fill="none" stroke="#422b2b" stroke-width="3"/><path d="M36 83q19 22 40 0" fill="none" stroke="#a3413d" stroke-width="5"/><circle cx="55" cy="73" r="7" fill="#b24843"/><circle cx="32" cy="6" r="5" fill="#f3e9d4"/><circle cx="78" cy="6" r="5" fill="#f3e9d4"/>'+(id==='king'?'<path d="m40 29-4-14 13 6 6-13 7 13 12-6-4 14Z" fill="#c28d38"/>':'')+'</svg>';
  }
  function draw(ctx,run,W,H,time) {
    ctx.fillStyle='#2b1a171f';ctx.fillRect(0,0,W,H);
    const p=run.position,x=p.x*W,y=p.y*H,w=W*.15,h=H*.27;
    ctx.save();ctx.translate(x,y);
    if(run.warning>0) {
      ctx.globalAlpha=.5+Math.sin(time*20)*.25;ctx.strokeStyle=run.stage.color;ctx.lineWidth=2;
      ctx.setLineDash([5,5]);ctx.strokeRect(-w*.55,-h*.55,w*1.1,h*1.1);ctx.setLineDash([]);
      ctx.fillStyle=run.stage.color;ctx.font='500 12px Inter, sans-serif';ctx.textAlign='center';ctx.fillText('小丑即将现身',0,5);ctx.restore();
    } else {
      ctx.rotate(Math.sin(run.age*2)*.045);ctx.fillStyle=run.flash>0?'#fff8e7':run.stage.color;
      ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,5);ctx.fill();
      ctx.fillStyle='#f4e8d4';ctx.fillRect(-w*.4,-h*.39,w*.8,h*.76);
      ctx.strokeStyle='#785c4c';ctx.lineWidth=1;
      for(const side of [-1,1])for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(side*w*.45,-h*.39+i*h*.13);ctx.lineTo(side*w*.39,-h*.33+i*h*.13);ctx.stroke();}
      ctx.fillStyle=run.stage.color;ctx.beginPath();ctx.moveTo(-w*.44,-h*.38);ctx.lineTo(-w*.32,-h*.64);ctx.lineTo(0,-h*.39);ctx.lineTo(w*.32,-h*.64);ctx.lineTo(w*.44,-h*.38);ctx.closePath();ctx.fill();
      const dot=Math.max(3,Math.min(w,h)*.04);ctx.fillStyle='#f4e8d4';for(const side of [-1,1]){ctx.beginPath();ctx.arc(side*w*.32,-h*.64,dot,0,Math.PI*2);ctx.fill();}
      if(run.id==='king'){ctx.fillStyle='#a77826';ctx.beginPath();ctx.moveTo(-w*.24,-h*.34);ctx.lineTo(-w*.28,-h*.51);ctx.lineTo(-w*.1,-h*.43);ctx.lineTo(0,-h*.59);ctx.lineTo(w*.1,-h*.43);ctx.lineTo(w*.28,-h*.51);ctx.lineTo(w*.24,-h*.34);ctx.closePath();ctx.fill();}
      ctx.strokeStyle='#4b3430';ctx.lineWidth=Math.max(1.5,w*.018);ctx.lineCap='round';
      for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.12,-h*.08);ctx.lineTo(side*w*.25,-h*.13);ctx.lineTo(side*w*.32,-h*.09);ctx.stroke();}
      ctx.fillStyle='#b24e46';ctx.beginPath();ctx.arc(0,h*.035,Math.max(4,Math.min(w,h)*.075),0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#b24e46';ctx.lineWidth=Math.max(2,w*.035);ctx.beginPath();ctx.ellipse(0,h*.12,w*.23,h*.13,0,.1,Math.PI-.1);ctx.stroke();
      ctx.fillStyle='#5d4036';ctx.font='600 '+Math.max(7,Math.min(w*.095,h*.085))+'px Inter, sans-serif';ctx.textAlign='center';ctx.fillText(run.rage?'FINAL ACT':run.id==='twins'?'DOUBLE TROUBLE':'BOMB CLUB',0,h*.39);
      if(run.id==='twins'){ctx.globalAlpha=.35;ctx.strokeStyle=run.stage.color;ctx.lineWidth=2;ctx.strokeRect(w*.15,-h*.44,w*.45,h*.85);ctx.globalAlpha=1;}
      ctx.restore();
    }
    for(const bomb of run.bombs) {
      const bx=bomb.x*W,by=bomb.y*H,rx=bomb.rx*W,ry=bomb.ry*H;
      ctx.save();ctx.translate(bx,by);ctx.rotate(Math.sin(bomb.age*3)*.14);
      ctx.fillStyle='#292b29';ctx.strokeStyle='#e9b480';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#e9b480';ctx.fillRect(-rx*.3,-ry*1.12,rx*.6,ry*.2);
      ctx.beginPath();ctx.moveTo(0,-ry*1.12);ctx.quadraticCurveTo(rx*.8,-ry*1.65,rx*.7,-ry*1.1);ctx.stroke();
      ctx.fillStyle='#f3d8a5';ctx.beginPath();ctx.arc(rx*.7,-ry*1.1,2.5,0,Math.PI*2);ctx.fill();
      ctx.font='600 '+Math.max(11,Math.min(rx,ry)*.9)+'px Inter, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,1);ctx.restore();
    }
    if(run.penaltyFlash>0){ctx.globalAlpha=run.penaltyFlash*.7;ctx.strokeStyle='#e08a72';ctx.lineWidth=7;ctx.strokeRect(3,3,W-6,H-6);ctx.globalAlpha=1;}
  }
  globalThis.PackBossArt={portrait,draw};
})();
