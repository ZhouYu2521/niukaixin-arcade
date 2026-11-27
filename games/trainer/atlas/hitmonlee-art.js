// Target selection, kicking conditions and status durations are evaluated at the physical contact frame.
const hitmonleeArt=(()=>{
 const alive=a=>a&&a.hp>0&&!a.hidden,clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/hitmonlee-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/176,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*176,Math.floor(f/cols)*100,176,100,-65,-58,176,100);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:87,y:108});
  if(E)Object.assign(E,{x:113,y:108});if(B)Object.assign(B,{x:plan.branch===0?(plan.slot==='skill'?220:158):123,y:plan.branch===0?107:120});
  if(C)Object.assign(C,{x:plan.branch===0?250:64,y:94});
  for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function wound(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function rear(as,locked){
  const a=as.S,reach=foes(as).filter(b=>dist(a,b)<=85),dir=alive(locked)?Math.sign(locked.x-a.x)||a.face:a.face;
  const front=reach.filter(b=>(b.x-a.x)*dir>=0);
  const behind=front.filter(b=>front.some(e=>{if(b===e)return false;const d=dist(a,b);if(d<1)return false;
   const ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,dx=e.x-a.x,dy=e.y-a.y,v=dx*ux+dy*uy;
   return v>0&&v<d-1&&Math.abs(dx*uy-dy*ux)<=9;}));
  if(behind.length)return behind.includes(locked)?locked:behind.sort((b,c)=>dist(a,b)-dist(a,c))[0];
  return front.includes(locked)?locked:front.sort((b,c)=>dist(a,b)-dist(a,c))[0];
 }
 function leg(as,b,p,live,fx,api){const a=as.S,t=rear(as,b);if(!t)return;const at=.5,dir=Math.sign(t.x-a.x)||a.face;a.face=dir;
  if(p>=at)wound(t,14);if(!live)return;pose(a,p<.15?36:p<.36?38:p<.64?42:45);
  fx.push(()=>{const x=a.body[0]+3*dir,y=a.body[1]+5,tx=t.bounds[dir>0?0:2],ty=t.body[1];
   if(p>.23&&p<.77)sheet(api,'leg',ramp(p,.23,.77),x,y,(tx-x)/70,1,(ty-y)/70);
   if(p>=at&&p<.74)sheet(api,'hit',ramp(p,at,.74),tx,ty,dir);});
 }
 function leap(as,p,live,fx,api){const a=as.S,b=foes(as).filter(e=>dist(a,e)<=150&&e.reachable!==false).sort((x,y)=>dist(a,y)-dist(a,x))[0];if(!b)return;
  const d=dist(a,b),dir=Math.sign(b.x-a.x)||a.face,u=ramp(p,.13,.56),travel=Math.max(0,d-15)*u;
  if(d){a.x+=(b.x-a.x)*travel/d;a.y+=(b.y-a.y)*travel/d;}a.face=dir;a.flying=21*Math.sin(u*Math.PI);
  if(p>=.56)wound(b,23);if(!live)return;pose(a,p<.13?37:p<.38?45:p<.57?41:p<.69?42:46);
  fx.push(()=>{if(p>.31&&p<.61)sheet(api,'knee',ramp(p,.31,.61),...a.body,dir);
   if(p>=.56&&p<.82)sheet(api,'heavy',ramp(p,.56,.82),...b.body,dir);});
 }
 function movement(as,a,now){const v=a.leeMove;if(!v||v.beat!==as.S.leeStart)return {x:a.x,y:a.y};
  const dt=now-as.S.leeStart,slow=Math.max(0,Math.min(now,a.leeSlowEnd??0)-Math.max(as.S.leeStart,a.leeSlowFrom??Infinity));
  const len=(dt-.55*slow)*v.speed;return {x:v.x+len*v.dx,y:v.y+len*v.dy};
 }
 function kick(as,b,p,live,fx,api,dt){
  if(!alive(b))return;const a=as.S,at=.5,when=a.leeStart+dt*at,pt=movement(as,b,when);if(dist(a,pt)>55)return;
  const moving=b.leeMove?.beat===a.leeStart&&b.leeMove.speed>0;
  const dir=Math.sign(pt.x-a.x)||a.face;a.face=dir;
  if(p>=at){wound(b,14);if(alive(b)&&!b.slowImmune&&b.canSlow!==false){const start=b.leeSlowEnd>when?b.leeSlowFrom:when;b.leeSlowFrom=start;b.leeSlowEnd=Math.max(b.leeSlowEnd||0,when+(moving?1950:950));}}
  if(!live)return;pose(a,p<.16?36:p<.38?38:p<.57?40:p<.77?42:45);fx.push(()=>{
   if(p>.26&&p<.66)sheet(api,'sweep',ramp(p,.26,.66),a.body[0],a.body[1]+5,dir*Math.max(.25,dist(a,pt)/49),.55);
   if(p>=at&&p<.75)sheet(api,'hit',ramp(p,at,.75),b.body[0],b.y-3,dir);});
 }
 function fan(as,b,p,live,fx,api,dt){const a=as.S;if(!alive(b))return;
  const d=dist(a,b),ux=d?(b.x-a.x)/d:a.face,uy=d?(b.y-a.y)/d:0,dir=Math.sign(ux)||a.face,at=.48;
  a.face=dir;
  if(live){pose(a,p<.19?36:p<.36?38:p<.60?40:43);if(p>.20&&p<.74)fx.push(()=>sheet(api,'sweep',ramp(p,.20,.74),a.body[0],a.y-4,dir*65/49,1,uy*.75));}
  if(p<at)return;for(const e of foes(as)){const pt=movement(as,e,a.leeStart+at*dt),x=pt.x-a.x,y=pt.y-a.y,r=Math.hypot(x,y);
   if(r>65||x*ux+y*uy<r*Math.SQRT1_2-1e-8||e.attackSlowImmune||e.canSlowAttack===false)continue;
   e.leeRateFrom=a.leeStart+dt*at;e.leeRateEnd=e.leeRateFrom+2050;
   if(live&&p<.73)fx.push(()=>sheet(api,'hit',ramp(p,at,.73),e.body[0],e.y-4,dir*.75,.75));}
 }
 function volley(as,a,b,p,live,fx,api,dt){
  if(!alive(b))return;const s=as.S,now=s.leeStart+dt*p;let t=Math.max(s.leeStart,a.leeReady||0),last=-Infinity;
  while(t<=now&&alive(b)){wound(b,3);a.leeFired=(a.leeFired||0)+1;last=t;t+=a.leeRateFrom<=t&&t<a.leeRateEnd?780:385;}
  a.leeReady=t;if(live&&now-last<150){const q=(now-last)/150;a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,.5+q*.25,.5,false);
   fx.push(()=>sheet(api,'hit',q,...b.body,a.face*.6,.6));}
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==106)return false;
  const {from,to,word}=e,a=as[from],b=as[to],s=as.S,g=plan.beats?.find(x=>x.includes(e))??[e];
  if(g[0]===e){s.leeStart=s.leeClock||0;s.leeClock=s.leeStart+p*dt;for(const k of g.filter(k=>k.word==='行走')){const actor=as[k.from];
    actor.leeMove={beat:s.leeStart,x:actor.x,y:actor.y,dx:1,dy:0,speed:alive(actor)?.019:0};}}
  if(alive(a)){
   if(word==='长腿')leg(as,b,p,live,fx,api);
   else if(word==='飞膝')leap(as,p,live,fx,api);
   else if(word==='扫踢')kick(as,b,p,live,fx,api,dt);
   else if(word==='下盘踢')fan(as,b,p,live,fx,api,dt);
   else if(word==='连击')volley(as,a,b,p,live,fx,api,dt);
   else if(word!=='行走'&&word!=='旁观')return false;
  }
  if(g.at(-1)===e)for(const k of g.filter(k=>k.word==='行走')){const actor=as[k.from],pt=movement(as,actor,s.leeClock);
   const traveled=dist(pt,actor);actor.leeStride=(actor.leeStride||0)+traveled;
   if(live&&traveled>0)actor.walk=actor.leeStride;actor.x=pt.x;actor.y=pt.y;actor.face=1;}
  return true;
 }
 function status(as,time,api){const s=as.S,t=time%740/740;for(const b of foes(as)){if(!b.body)continue;
  if(b.leeSlowFrom<=s.leeClock&&s.leeClock<b.leeSlowEnd)sheet(api,'slow',t,b.x,b.y-1);
  if(b.leeRateFrom<=s.leeClock&&s.leeClock<b.leeRateEnd)sheet(api,'tired',t,b.body[0],b.body[1]-1);}}
 return {apply,layout,status};
})();
