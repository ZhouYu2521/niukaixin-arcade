/* Five knife languages: stored cut, tensioned silk, spring launch, draw-cut and feather cleave.
   Drawing is deterministic and consumes neither gameplay RNG nor combat state. */
(() => {
  'use strict';
  const clamp=n=>Math.max(0,Math.min(1,n));
  const poly=(ctx,points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fill();};
  const line=(ctx,points,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.stroke();};
  const colors=profile=>profile?.colors||profile||{base:'#8c7b9a',light:'#eee2c4',shadow:'#3d3347',accent:'#ba6368',secondary:'#8c7b9a',ink:'#302532'};
  function drawStrike(ctx,a,b,profile,phase,options={}){
    const c=colors(profile),p=clamp(phase),age=1-p,len=Math.hypot(b.x-a.x,b.y-a.y);if(len<.05||p<=0)return;
    const weapon=options.weapon,weak=options.power<.99,charge=clamp(options.charge||0),w=Math.min(6,Math.max(1.5,options.halfWidth||2)),fade=Math.pow(p,.7);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha*=fade*(weak?.48:1);
    const reach=Math.min(len,len*(.35+age*6));
    if(weapon==='reverse'){
      const start=len-reach;
      poly(ctx,[[start,0],[len*.68,-w],[len,-.7],[len*.78,w*.8]],c.shadow);
      line(ctx,[[start,0],[len,0]],c.accent,2.6);line(ctx,[[start,0],[len,0]],c.light,1);
      ctx.strokeStyle=c.accent;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(start+11,-w);ctx.quadraticCurveTo(start-3,-w*2,start,0);ctx.stroke();
      for(const sign of[-1,1])line(ctx,[[start+7,sign*3],[start,0],[start+4,-sign]],c.accent,1);
    }else if(weapon==='silk'){
      const gap=6*Math.pow(p,2),end=Math.min(len,len*(.5+age*5));
      for(const sign of[-1,1]){ctx.strokeStyle=sign>0?c.accent:(c.secondary||c.binding||c.light);ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(0,sign*gap);ctx.bezierCurveTo(end*.3,-sign*gap,end*.65,sign*gap,end,0);ctx.stroke();}
      line(ctx,[[0,0],[end,0]],c.light,1.6*p);const x=end*.72,d=3+age*6;
      for(const sign of[-1,1]){ctx.strokeStyle=c.accent;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(end*.35,0);ctx.quadraticCurveTo(end*.46,sign*(gap+3),end*.56,0);ctx.stroke();}
      line(ctx,[[x-3,-d],[x,-d*.4],[x+3,-d*1.4]],c.accent,.9);line(ctx,[[x-2,d],[x+1,d*.3],[x+4,d*1.2]],c.light,.8);
    }else if(weapon==='katana'){
      poly(ctx,[[0,0],[reach*.7,-w*.7],[reach,0],[reach*.68,w*.3]],c.shadow);
      line(ctx,[[0,-.8],[reach,-.8]],c.accent,1.7);line(ctx,[[0,0],[reach,0]],c.light,1.4+charge*.9);
      if(!weak){line(ctx,[[reach*.18,-w*1.2],[reach*.38,-w*.7]],c.secondary||c.base,.8);line(ctx,[[reach*.61,w*.7],[reach*.79,w]],c.accent,.8);}
      for(let i=0;i<(charge>.65?3:1);i++){const x=reach*(.58+i*.13),d=(2+age*6)*(i%2?-1:1);line(ctx,[[x,0],[x+4,d]],i%2?c.accent:c.light,.8);}
    }else if(weapon==='finisher'){
      const feather=weak?1.5:5;
      poly(ctx,[[0,0],[reach*.22,-w],[reach*.55,-w*.6],[reach*.76,-w-feather],[reach,0],[reach*.65,w*.45],[reach*.25,w*.7]],c.shadow);
      for(let i=0;i<3;i++){const x=reach*(.24+i*.2);poly(ctx,[[x,-w*.3],[x+8,-w-feather],[x+13,-w*.8],[x+7,0]],c.secondary||c.binding||c.base);}
      line(ctx,[[0,0],[reach,0]],c.light,weak?1:2.6);ctx.fillStyle=c.accent;ctx.fillRect(reach*.48,-1,2,2);
      if(!weak)line(ctx,[[reach*.48,-3],[reach*.48,3]],c.light,1);
      if(!weak)for(let i=0;i<4;i++){const x=len*(.24+i*.16)+age*5,y=(i%2?1:-1)*(3+age*9);poly(ctx,[[x,y],[x+3,y-2],[x+6,y],[x+2,y+1]],i%2?c.light:(c.secondary||c.base));}
    }else if(weapon==='jumpLaunch'){
      const d=4+age*12;for(const sign of[-1,1])line(ctx,[[0,sign*5],[d,sign*3],[d+4,0]],c.accent,1.2);line(ctx,[[0,0],[reach,0]],c.light,1);
    }else if(weapon==='jumpTrail'){
      poly(ctx,[[0,0],[reach*.2,-1.2],[reach,0],[reach*.2,1.2]],c.base);line(ctx,[[reach*.3,0],[reach,0]],c.light,.65);
    }
    ctx.restore();
  }
  function drawStored(ctx,p,mark,profile,time=0,reduced=false){
    if(!mark||p.hp<=0)return;const c=colors(profile),a={x:mark.a.x*p.w,y:mark.a.y*p.h},b={x:mark.b.x*p.w,y:mark.b.y*p.h},len=Math.hypot(b.x-a.x,b.y-a.y);if(len<.1)return;
    ctx.save();globalThis.PackSurface?.apply(ctx,p,time);globalThis.PackSurface?.clipBody(ctx,p);ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));ctx.globalAlpha*=.72;
    // Discrete stitches preview a recorded contact; no tear or damage groove is drawn yet.
    for(let i=0;i<Math.min(12,Math.ceil(len/7));i++){const x=Math.min(len-1,i*7);line(ctx,[[x,0],[Math.min(len,x+3),0]],c.accent,.9);}
    for(const [x,d]of[[0,1],[len,-1]])line(ctx,[[x+d*3,-3],[x,-3],[x,3],[x+d*3,3]],c.light,.8);
    ctx.restore();
  }
  function drawTether(ctx,a,b,profile,time=0,reduced=false){
    const c=colors(profile),len=Math.hypot(b.x-a.x,b.y-a.y);if(len<2)return;const sag=Math.min(13,len*.06);
    ctx.save();ctx.globalAlpha*=.66;ctx.lineCap='round';ctx.strokeStyle=c.secondary||c.binding||c.accent;ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2+sag,b.x,b.y);ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.55;ctx.stroke();
    if(!reduced){const q=(time*.8)%1,x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q+2*sag*q*(1-q);ctx.fillStyle=c.accent;ctx.fillRect(x-.7,y-.7,1.4,1.4);}ctx.restore();
  }
  function drawWrap(ctx,p,c,tension=1){
    const w=p.w,h=p.h;ctx.save();globalThis.PackSurface?.clipBody(ctx,p);ctx.lineCap='round';ctx.lineJoin='round';
    const bands=()=>{ctx.beginPath();for(const [a,b]of[[-.27,-.12],[-.04,.12],[.19,.30]]){ctx.moveTo(-w*.49,h*a);ctx.bezierCurveTo(-w*.1,h*(a+.08),w*.17,h*(b-.08),w*.49,h*b);}};
    for(const [color,width,alpha]of[[c.shadow,2.8,.42],[c.base,1.6,.9],[c.light,.6,.95]]){ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;bands();ctx.stroke();ctx.globalAlpha/=alpha;}
    ctx.restore();ctx.save();ctx.lineCap='round';ctx.globalAlpha*=.9;const x=w*.43,y=h*.12,r=Math.min(w,h)*.037;
    ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-r*2,y-r*3,x+r*1.5,y-r*2.7,x,y);ctx.bezierCurveTo(x-r*1.7,y+r*2.3,x+r*1.5,y+r*2.7,x,y);ctx.moveTo(x,y);ctx.lineTo(x+r*1.4,y+r*2.5);ctx.stroke();ctx.fillStyle=c.base;ctx.fillRect(x-1,y-1,2,2);ctx.restore();
  }
  function drawMount(ctx,x,y,inward,recoil,profile,options={}){
    const c=colors(profile);ctx.save();ctx.translate(x,y);ctx.scale(inward,1);ctx.lineJoin='miter';ctx.globalAlpha*=.9;
    poly(ctx,[[0,-15],[8,-15],[12,-10],[12,10],[8,15],[0,15]],c.shadow);
    line(ctx,[[3,-11],[7,-11],[10,-7],[10,7],[7,11],[3,11]],c.grip||c.accent,1.5);
    const d=4*recoil;line(ctx,[[8,0],[12-d,-3],[16-d,3],[20-d,-3],[24-d,0]],c.grip||c.accent,1.4);
    ctx.fillStyle=options.next&&!options.weak?c.accent:(c.binding||c.shadow);ctx.fillRect(4,-7,2,3);ctx.fillRect(4,4,2,3);ctx.restore();
  }
  function drawCue(ctx,point,profile,options={}){
    if(!point)return;const c=colors(profile),weapon=options.weapon,q=clamp(options.charge||0),full=options.full!==false;
    ctx.save();ctx.translate(point.x,point.y);ctx.rotate(Number.isFinite(point.angle)?point.angle:-Math.PI*.29);ctx.lineCap='round';ctx.globalAlpha*=full?.85:.35;
    if(weapon==='reverse'&&options.dragging){for(const x of[-28,-36])line(ctx,[[x+3,-11],[x,-8],[x+3,-5]],c.accent,1);}
    else if(weapon==='silk'&&options.marked){line(ctx,[[-42,-3],[-46,-1],[-43,2]],c.accent,.9);ctx.fillStyle=c.light;ctx.fillRect(-45,-2,1,1);}
    else if(weapon==='jump'){for(const side of[-1,1]){line(ctx,[[side*5,-6],[side*8,-6],[side*8,-3]],c.accent,.9);line(ctx,[[side*5,6],[side*8,6],[side*8,3]],c.base,.9);}}
    else if(weapon==='katana'){
      for(let i=0;i<3;i++){const active=full&&q>i/3;line(ctx,[[-56+i*6,6],[-52+i*6,6]],active?c.accent:c.shadow,1.3);}
      if(full&&q>.98){line(ctx,[[-25,-4],[-14,-4]],c.light,.8);line(ctx,[[-16,-6],[-16,-2]],c.light,.8);}
    }else if(weapon==='finisher'){
      for(const sign of[-1,1])poly(ctx,[[-45,sign*6],[-40,sign*9],[-38,sign*6],[-43,sign*4]],full?(c.secondary||c.base):c.shadow);
      ctx.fillStyle=full?c.accent:c.shadow;ctx.fillRect(-42,-1,2,2);
    }
    ctx.restore();
  }
  globalThis.KaikaWeaponFX={drawStrike,drawStored,drawTether,drawWrap,drawMount,drawCue};
})();
