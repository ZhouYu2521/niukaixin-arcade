// Echo passes half of the actual healed HP once. Ice movement is integrated over the fixed oriented strip.
const laprasArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive),allies=as=>['A','F'].map(k=>as[k]).filter(alive),hurt=b=>alive(b)&&b.hp<100;
 function sheet(api,k,t,x,y,sx=1,sy=1,angle=0){if(t<0||t>1)return;const im=api.image('move-art/lapras-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/244,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.scale(sx,sy);c.sprite(im,f%cols*244,Math.floor(f/cols)*108,244,108,-58,-56,244,108);c.restore();}
 function layout(as,plan){const {S,E,B,C,A,F}=as;Object.assign(S,{x:76,y:108});
  if(A)Object.assign(A,{x:156,y:108});if(F)Object.assign(F,{x:120,y:122});
  if(E)Object.assign(E,{x:plan.branch&&plan.slot==='trait'?148:169,y:108});if(B)Object.assign(B,{x:plan.branch?141:170,y:plan.branch?87:123});
  if(C)Object.assign(C,{x:plan.branch?142:57,y:87});for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function damage(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function restore(b,n){if(!hurt(b)||n<=0)return 0;const max=b.maxHp||100,gain=Math.min((100-b.hp)*max/100,n);b.hp=Math.min(100,b.hp+gain*100/max);return gain;}
 function droplet(api,k,t,from,to,lift){sheet(api,k,t,mix(from[0],to[0],t),mix(from[1],to[1],t)-Math.sin(t*Math.PI)*lift);}
 function water(as,source,b,p,live,fx,api,own){const s=as.S,at=.48,echo=.72;
  if(own)b=allies(as).filter(a=>hurt(a)&&dist(s,a)<=150).sort((u,v)=>u.hp-v.hp||dist(s,u)-dist(s,v))[0];
  if(!hurt(b)||(!own&&(!allies(as).includes(b)||!alive(source))))return;
  const canEcho=alive(s)&&(own||dist(s,b)<=60),other=canEcho?[s,...allies(as)].filter(a=>a!==b&&hurt(a)&&dist(b,a)<=60).sort((u,v)=>u.hp-v.hp||dist(b,u)-dist(b,v))[0]:null;
  const gain=p>=at?restore(b,own?24:16):0;if(p>=echo&&gain&&other)restore(other,gain/2);
  if(!live)return;source.face=Math.sign(b.x-source.x)||source.face;
  if(own)pose(source,p<.15?36:p<.31?38:p<.56?39:44);else source.frame=api.cel(source,p,at,true);
  fx.push(()=>{
   if(p>=.17&&p<at)droplet(api,'dew',ramp(p,.17,at),source.head,b.body,10);
   if(p>=at&&p<.66)sheet(api,'heal',ramp(p,at,.66),...b.body);
   if(other&&gain&&p>=at&&p<echo)droplet(api,'echo',ramp(p,at,echo),b.body,other.body,5);
   if(other&&gain&&p>=echo&&p<.94)sheet(api,'heal',ramp(p,echo,.94),...other.body,.76,.76);
  });
 }
 function voice(as,a,b,p,live,fx,api){
  const d=alive(b)?dist(a,b):0,ux=d?(b.x-a.x)/d:a.face,uy=d?(b.y-a.y)/d:0,angle=Math.atan2(uy,ux);
  a.face=Math.sign(ux)||a.face;if(live){pose(a,p<.12?36:p<.29?38:p<.6?39:42);if(p>.12&&p<.78)fx.push(()=>sheet(api,'voice',ramp(p,.12,.78),...a.head,1,1,angle));}
  for(const e of foes(as)){const dx=e.x-a.x,dy=e.y-a.y,r=Math.hypot(dx,dy);if(r>125||ux*dx+uy*dy<r*Math.cos(.69)-1e-8)continue;
   const t=.12+.66*clamp((r-3)/121);if(p<t)continue;damage(e,12);if(live&&p<t+.16)fx.push(()=>sheet(api,'chime',ramp(p,t,t+.16),...e.body));}
 }
 function shot(as,a,b,p,live,fx,api,dt,beam){
  if(!alive(b)||dist(a,b)>(beam?150:140))return;const d=dist(a,b)||1,ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,angle=Math.atan2(uy,ux),at=beam?.53:.55,from=a.lapStart+at*dt;
  a.face=Math.sign(ux)||a.face;
  if(p>=at){if(beam)a.lapLane={x:a.x,y:a.y,ux,uy,from,end:from+2550};
   else{damage(b,14);if(!b.slowImmune&&b.canSlow!==false){b.lapSlowFrom=from;b.lapSlowEnd=from+1600;}}}
  if(!live)return;pose(a,p<.17?36:p<.34?39:p<.66?41:44);
  fx.push(()=>{const pt=a.head;if(beam)sheet(api,'beam',p,...pt,1,1,angle);
   else if(p>=.22&&p<at)droplet(api,'shard',ramp(p,.22,at),pt,b.body,3);
   if(!beam&&p>=at&&p<.81)sheet(api,'frost',ramp(p,at,.81),...b.body,a.face);});
 }
 function clip(l,a,dx,dy){let lo=-Infinity,hi=Infinity;
  const x=a.x-l.x,y=a.y-l.y;
  for(const [pos,dir,min,max] of [[x*l.ux+y*l.uy,dx*l.ux+dy*l.uy,0,150],[-x*l.uy+y*l.ux,-dx*l.uy+dy*l.ux,-12,12]]){
   if(Math.abs(dir)<1e-9){if(pos<min||pos>max)return null;continue;}
   const v=(min-pos)/dir,w=(max-pos)/dir;lo=Math.max(lo,Math.min(v,w));hi=Math.min(hi,Math.max(v,w));}
  return hi>=lo?[lo,hi]:null;}
 function inLane(s,b){const l=s.lapLane;return l&&s.lapClock>=l.from&&s.lapClock<l.end&&!!clip(l,b,0,0);}
 function move(as,a,p,live,dt,diag){const s=as.S,l=s.lapLane,start=s.lapStart,end=s.lapClock,ox=a.x,oy=a.y;
  const dx=diag?.92:1,dy=diag?.391918:0;
  const times=[start,end,l?.from,l?.end,a.lapSlowFrom,a.lapSlowEnd].filter(t=>t>=start&&t<=end).sort((u,v)=>u-v);
  for(let j=1;j<times.length;j++){
   const t=times[j-1];let left=(times[j]-t)*.028;if(left<=0)continue;
   const immun=a.slowImmune||a.canSlow===false,ice=l&&t>=l.from&&t<l.end&&!immun?clip(l,a,dx,dy):null,direct=!immun&&a.lapSlowFrom<=t&&t<a.lapSlowEnd;
   let len=0;for(const cut of [...(ice||[]).filter(v=>v>1e-8),Infinity]){
    const inIce=ice&&len+.0001>=ice[0]&&len+.0001<ice[1],rate=direct||inIce?.47:1;
    const step=Math.min(cut-len,left*rate);len+=step;left-=step/rate;if(left<1e-8)break;}
   a.x+=dx*len;a.y+=dy*len;
  }
  const len=Math.hypot(a.x-ox,a.y-oy);a.lapStride=(a.lapStride||0)+len;if(live&&len){a.walk=a.lapStride;a.face=Math.sign(dx)||a.face;}
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==131)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(group=>group.includes(e))??[e];
  if(g[0]===e){s.lapStart=s.lapClock||0;s.lapClock=s.lapStart+dt*p;}const word=e.word;if(!alive(a))return true;
  if(word==='=')a.hp=e.n;
  else if(word==='水滴'||word==='外疗')water(as,a,b,p,live,fx,api,word==='水滴');
  else if(word==='歌声')voice(as,a,b,p,live,fx,api);
  else if(word==='冰砾'||word==='寒光')shot(as,a,b,p,live,fx,api,dt,word==='寒光');
  else if(word==='前进'||word==='斜进')move(as,a,p,live,dt,word==='斜进');
  else if(word==='靠近'){const x=a.x;a.x=mix(x,s.x+37,p);a.face=Math.sign(s.x+37-x)||a.face;if(live)a.walk=Math.abs(a.x-x);}
  else if(word!=='旁观')return false;return true;
 }
 function floor(as,time,api){const s=as.S,l=s.lapLane;if(l&&s.lapClock>=l.from&&s.lapClock<l.end)sheet(api,'lane',time%950/950,l.x,l.y,1,1,Math.atan2(l.uy,l.ux));}
 function status(as,time,api){const s=as.S,t=time%700/700;for(const b of foes(as)){if(!b.body||b.slowImmune||b.canSlow===false)continue;
  if(b.lapSlowFrom<=s.lapClock&&s.lapClock<b.lapSlowEnd||inLane(s,b))sheet(api,'chill',t,b.x,b.y-2);}
 }
 return {apply,layout,floor,status};
})();
