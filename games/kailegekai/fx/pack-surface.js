/* Pack-local foil damage: the same pose is used to store and draw blade contacts. */
(() => {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const damage=p=>clamp(1-(p.hp??1)/(p.maxHp||1),0,1);
  const stage=p=>{const d=damage(p);return d===0?0:d<.4?1:d<.78?2:3;};
  function pose(p,time=0){if(p.boss)return{angle:p.angle||0,scale:1};return {angle:(p.angle||0)+(p.kkWob||0)*.02,scale:(1+.06*(p.kkPop||0))*(stage(p)===3?1.07+.02*Math.sin(time*18):1)};}
  function local(p,v,time){const t=pose(p,time),c=Math.cos(t.angle),s=Math.sin(t.angle),x=v.x-p.x,y=v.y-p.y;return{x:(x*c+y*s)/t.scale,y:(-x*s+y*c)/t.scale};}
  function apply(ctx,p,time=0){const t=pose(p,time);ctx.translate(p.x,p.y);ctx.rotate(t.angle);ctx.scale(t.scale,t.scale);return t;}
  function world(p,v,time=0){const t=pose(p,time),c=Math.cos(t.angle),s=Math.sin(t.angle);return{x:p.x+(v.x*c-v.y*s)*t.scale,y:p.y+(v.x*s+v.y*c)*t.scale};}
  function bounds(p,time=0){const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>world(p,{x:x*p.w,y:y*p.h},time)),xs=corners.map(v=>v.x),ys=corners.map(v=>v.y);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};}
  function clipBody(ctx,p){ctx.beginPath();ctx.rect(-p.w*.48,-p.h*.48,p.w*.96,p.h*.96);ctx.clip();}
  function openingPose(e,t){return{x:e.x,y:e.y-Math.min(1,t/.2)*12,angle:e.angle,scale:(e.scale||1)*(1+.08*Math.sin(Math.min(1,t/.2)*Math.PI))};}
  function clip(a,b,w,h){let lo=0,hi=1;for(const [o,d,e]of[[a.x,b.x-a.x,w/2],[a.y,b.y-a.y,h/2]]){if(Math.abs(d)<1e-8){if(Math.abs(o)>e)return null;}else{let l=(-e-o)/d,r=(e-o)/d;if(l>r)[l,r]=[r,l];lo=Math.max(lo,l);hi=Math.min(hi,r);if(lo>hi)return null;}}return [{x:a.x+(b.x-a.x)*lo,y:a.y+(b.y-a.y)*lo},{x:a.x+(b.x-a.x)*hi,y:a.y+(b.y-a.y)*hi}];}
  // Damage and foil marks consume the same contact, captured before hit recoil changes the pose.
  function contact(p,start,end,time=0,width=0){
    if(!(p.w>0&&p.h>0)||![start?.x,start?.y,end?.x,end?.y,width].every(Number.isFinite))return null;
    const a=local(p,start,time),b=local(p,end,time),w=p.w*.94,h=p.h*.94,hw=w/2,hh=h/2,r=Math.max(0,width)/pose(p,time).scale;
    let segment=clip(a,b,w,h);
    if(!segment&&r>0){
      const project=v=>({x:clamp(v.x,-hw,hw),y:clamp(v.y,-hh,hh)}),dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
      let nearest=Infinity;
      for(const v of [a,b]){const q=project(v);nearest=Math.min(nearest,Math.hypot(v.x-q.x,v.y-q.y));}
      for(const x of [-hw,hw])for(const y of [-hh,hh]){const k=clamp(((x-a.x)*dx+(y-a.y)*dy)/(len||1),0,1);nearest=Math.min(nearest,Math.hypot(a.x+dx*k-x,a.y+dy*k-y));}
      if(nearest>r+1e-8)return null;
      const expanded=clip(a,b,w+r*2,h+r*2);if(!expanded)return null;segment=expanded.map(project);
    }
    if(!segment)return null;
    return {a:{x:segment[0].x/p.w,y:segment[0].y/p.h},b:{x:segment[1].x/p.w,y:segment[1].y/p.h},direction:{x:b.x-a.x,y:b.y-a.y}};
  }
  function scar(p,angle=-.6,impact,time=0,intensity=1){
    if(!(p.w>0&&p.h>0))return false;
    let touch=impact?.contact;
    if(!touch){let a=impact?.a,b=impact?.b;if(!a||!b){const l=Math.hypot(p.w,p.h),c=Math.cos(angle),s=Math.sin(angle);a={x:p.x-c*l,y:p.y-s*l};b={x:p.x+c*l,y:p.y+s*l};}touch=contact(p,a,b,time,impact?.width||0);}
    if(!touch)return false;
    const dealt=Math.max(0,Number(impact?.damage)||0),mark={a:{...touch.a},b:{...touch.b},at:time,intensity,damage:dealt,depth:clamp(dealt/(p.maxHp||1),0,1)};
    if(dealt>0)p.lastCut={...mark,a:{...mark.a},b:{...mark.b},direction:touch.direction?{...touch.direction}:undefined,angle,pose:{...(impact?.pose||pose(p,time))}};
    const marks=p.foilScars??=[];const old=marks.find(m=>Math.hypot((m.a.x-mark.a.x)*p.w,(m.a.y-mark.a.y)*p.h)<3&&Math.hypot((m.b.x-mark.b.x)*p.w,(m.b.y-mark.b.y)*p.h)<3);
    const tail=marks.at(-1),dx=(mark.b.x-mark.a.x)*p.w,dy=(mark.b.y-mark.a.y)*p.h,tx=tail?(tail.b.x-tail.a.x)*p.w:0,ty=tail?(tail.b.y-tail.a.y)*p.h:0;
    if(tail&&time-tail.at<.16&&Math.hypot((tail.b.x-mark.a.x)*p.w,(tail.b.y-mark.a.y)*p.h)<3&&dx*tx+dy*ty>.92*Math.hypot(dx,dy)*Math.hypot(tx,ty)){tail.b=mark.b;tail.at=time;tail.damage=(tail.damage||0)+dealt;tail.depth=clamp((tail.depth||0)+mark.depth,0,1);}else if(old){const depth=clamp((old.depth||0)+mark.depth,0,1),damage=(old.damage||0)+dealt;Object.assign(old,mark,{depth,damage});}else marks.push(mark);if(marks.length>12)marks.shift();return true;
  }
  const grooveGeometry=new WeakMap();
  function geometry(p,m,pixel){
    let cached=grooveGeometry.get(m);if(cached&&cached.w===p.w&&cached.h===p.h&&cached.ax===m.a.x&&cached.ay===m.a.y&&cached.bx===m.b.x&&cached.by===m.b.y&&cached.sourceDepth===m.depth)return cached;
    const ax=m.a.x*p.w,ay=m.a.y*p.h,dx=(m.b.x-m.a.x)*p.w,dy=(m.b.y-m.a.y)*p.h,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,steps=Math.max(1,Math.ceil(len/pixel)),depth=Math.cbrt(clamp(m.depth||0,0,1)),thickness=pixel*(.3+3*depth),points=[];
    for(let i=0;i<=steps;i++){const t=i/steps,x=ax+dx*t,y=ay+dy*t,w=thickness*(.2+.8*Math.sin(Math.PI*t));points.push([Math.round(x/pixel)*pixel-w*.5,Math.round(y/pixel)*pixel-w*.5,w+pixel*.45,x-w*.17,y-w*.17,w*.34+pixel*.3,Math.round((x+nx*thickness*.55)/pixel)*pixel,Math.round((y+ny*thickness*.55)/pixel)*pixel]);}
    cached={w:p.w,h:p.h,ax:m.a.x,ay:m.a.y,bx:m.b.x,by:m.b.y,sourceDepth:m.depth,depth,points};grooveGeometry.set(m,cached);return cached;
  }
  function paintGroove(ctx,g,pixel,fresh,opacity=1){
    const {depth,points}=g;
    for(let i=0;i<points.length;i++){const v=points[i];
      ctx.globalAlpha=opacity*(.18+.78*depth);ctx.fillStyle=depth>.3?'#10191c':'#8c8980';ctx.fillRect(v[0],v[1],v[2],v[2]);
      if(depth>.64){ctx.globalAlpha=opacity*(depth-.4);ctx.fillStyle=i%3?'#e7ddbd':'#7d7766';ctx.fillRect(v[3],v[4],v[5],v[5]);}
      ctx.globalAlpha=opacity*(.16+.58*depth+.15*fresh);ctx.fillStyle=fresh>0?'#fff5cd':'#d8d3b7';ctx.fillRect(v[6],v[7],pixel*.7,pixel*.7);
    }
  }
  const scarFrames=new Map(),scarCandidates=new WeakSet(),scarStats={renders:0,hits:0};
  function release(p){scarCandidates.delete(p);const cached=scarFrames.get(p);if(cached){cached.canvas.width=cached.canvas.height=0;scarFrames.delete(p);}}
  function drawGrooves(ctx,p,time=0){
    if(!p.foilScars?.length)return;
    const opacity=ctx.globalAlpha??1,pixel=Math.max(.65,Math.min(p.w/30,p.h/44)*.35);
    ctx.save();clipBody(ctx,p);
    for(const m of p.foilScars)paintGroove(ctx,geometry(p,m,pixel),pixel,clamp(1-(time-m.at)/.18,0,1),opacity);
    ctx.restore();
  }
  function draw(ctx,p,time=0,options={}){
    if(!p.foilScars?.length)return;
    // Fresh cuts still animate. Stable foil damage needs one cached image rather
    // than hundreds of tiny rotated rectangles on the software canvas each frame.
    const cache=options.cache!==false&&globalThis.KaikaRuntime?.software2D&&p.w>0&&p.h>0&&p.w<=192&&p.h<=256&&p.foilScars.every(m=>time-m.at>=.18);
    if(!cache){drawGrooves(ctx,p,time);return;}
    // Do not allocate a cache for a pack that is drawn once and immediately opens.
    if(!scarCandidates.has(p)){scarCandidates.add(p);drawGrooves(ctx,p,time);return;}
    const key=p.w+':'+p.h+':'+p.foilScars.map(m=>[m.a.x,m.a.y,m.b.x,m.b.y,m.depth].join(',')).join(';');
    let entry=scarFrames.get(p);
    if(!entry||entry.key!==key){
      if(!entry){if(scarFrames.size>=64)release(scarFrames.keys().next().value);entry={canvas:document.createElement('canvas')};scarFrames.set(p,entry);}
      const c=entry.canvas;c.width=Math.ceil(p.w);c.height=Math.ceil(p.h);const g=c.getContext('2d',globalThis.KaikaRuntime?.canvas2D);g.translate(c.width/2,c.height/2);drawGrooves(g,p,time);entry.key=key;scarStats.renders++;
    }else scarStats.hits++;
    ctx.drawImage(entry.canvas,-entry.canvas.width/2,-entry.canvas.height/2);
  }

  function split(p){
    const last=p.lastCut||p.foilScars?.at(-1),a=last?{x:last.a.x*p.w,y:last.a.y*p.h}:{x:-p.w*.5,y:0},b=last?{x:last.b.x*p.w,y:last.b.y*p.h}:{x:p.w*.5,y:0},mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    let dx=last?.direction?.x??b.x-a.x,dy=last?.direction?.y??b.y-a.y,length=Math.hypot(dx,dy);if(length<1e-5){const angle=(last?.angle??0)-(last?.pose?.angle??p.angle??0);dx=Math.cos(angle);dy=Math.sin(angle);length=1;}dx/=length;dy/=length;
    const normal={x:-dy,y:dx},rect=[{x:-p.w/2,y:-p.h/2},{x:p.w/2,y:-p.h/2},{x:p.w/2,y:p.h/2},{x:-p.w/2,y:p.h/2}],original=mid.x*normal.x+mid.y*normal.y;
    const polygonsAt=offset=>[1,-1].map(sign=>{const result=[],distance=v=>(v.x*normal.x+v.y*normal.y-offset)*sign;for(let i=0;i<rect.length;i++){const from=rect[i],to=rect[(i+1)%rect.length],da=distance(from),db=distance(to);if(da>=-1e-8)result.push({...from});if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);result.push({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t});}}return result;});
    const area=poly=>Math.abs(poly.reduce((sum,v,i)=>{const next=poly[(i+1)%poly.length];return sum+v.x*next.y-next.x*v.y;},0))/2,minimum=p.w*p.h*.24;
    let offset=original,polygons=polygonsAt(offset),adjusted=false;
    // A grazing hit must not produce a sub-pixel sliver and one apparently intact pack.
    // Keep the original direction and use the nearest parallel cut with two visible pieces.
    if(Math.min(...polygons.map(area))<minimum){let lo=0,hi=Math.abs(original);for(let i=0;i<32;i++){const middle=(lo+hi)/2,pieces=polygonsAt(Math.sign(original)*middle);if(Math.min(...pieces.map(area))>=minimum)lo=middle;else hi=middle;}offset=Math.sign(original)*lo;polygons=polygonsAt(offset);adjusted=true;}
    const shift=offset-original,center={x:mid.x+normal.x*shift,y:mid.y+normal.y*shift},reach=Math.hypot(p.w,p.h)*2,line=clip({x:center.x-dx*reach,y:center.y-dy*reach},{x:center.x+dx*reach,y:center.y+dy*reach},p.w,p.h);
    return{a:line?.[0]||a,b:line?.[1]||b,normal,polygons,adjusted};
  }
  function fallbackDamage(ctx,p){const d=damage(p);if(!d)return;ctx.save();ctx.beginPath();ctx.rect(-p.w*.48,-p.h*.48,p.w*.96,p.h*.96);ctx.clip();ctx.fillStyle='#182022';const count=Math.ceil(d*7);for(let i=0;i<count;i++){const x=(i%3-1)*p.w*.21,y=(Math.floor(i/3)-1)*p.h*.22;ctx.fillRect(x,y,2+d*4,p.h*(.07+d*.1));ctx.fillStyle='#e7ddbc';ctx.fillRect(x+2+d*4,y,2,p.h*(.07+d*.1));ctx.fillStyle='#182022';}ctx.restore();}
  function status(ctx,p,time=0,options={}){
    const s=p.effects||{};if(!(s.frozen>0||s.slow>0||s.burn>0||s.poison>0||s.marks>0||options.silk))return;
    ctx.save();if(options.transform!==false)apply(ctx,p,time);
    if(globalThis.PackStatusFX)PackStatusFX.draw(ctx,p,time,options);
    else if(options.silk&&globalThis.KaikaWeaponFX){KaikaWeaponFX.drawWrap(ctx,p,options.colors?.silk||{shadow:'#594558',base:'#e7bacb',light:'#fff4e5'});}
    else if(options.silk){
      const c=options.colors?.silk||{shadow:'#594558',base:'#e7bacb',light:'#fff4e5'},w=p.w,h=p.h;
      ctx.save();clipBody(ctx,p);ctx.lineCap='round';ctx.lineJoin='round';
      const threads=()=>{ctx.beginPath();for(const [a,b]of [[-.28,-.18],[-.06,.06],[.18,.28]]){ctx.moveTo(-w*.49,h*a);ctx.bezierCurveTo(-w*.15,h*(a+.11),w*.12,h*(b-.1),w*.49,h*b);}};
      for(const [color,width,alpha]of [[c.shadow,3.8,.5],[c.base,2.2,.95],[c.light,.8,1]]){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;threads();ctx.stroke();}
      ctx.restore();
      // A small thread knot stays attached to the foil's right edge as it rotates.
      ctx.globalAlpha=.95;ctx.strokeStyle=c.light;ctx.lineWidth=1.1;const x=w*.43,y=h*.06,r=Math.min(w,h)*.045;
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-r*2,y-r*3,x+r*2,y-r*3,x,y);ctx.bezierCurveTo(x-r*2,y+r*3,x+r*2,y+r*3,x,y);ctx.moveTo(x,y);ctx.lineTo(x+r*1.4,y+r*2);ctx.stroke();ctx.fillStyle=c.base;ctx.fillRect(x-1.2,y-1.2,2.4,2.4);
    }
    ctx.restore();
  }
  globalThis.PackSurface={damage,stage,pose,apply,world,bounds,clipBody,openingPose,local,clip,contact,scar,draw,split,fallbackDamage,status,release,scarStats,get scarCacheSize(){return scarFrames.size;}};
})();
