// Every discharge owns its cooldown, source enemy and single retreat reduction.
const jolteonArt=(()=>{
 const native=[[-13,-19,14,6,-1,-6,11,-7,7,2],[-12,-27,14,-4,-1,-14,11,-16,2,-7],[-12,-33,14,-10,-1,-20,11,-22,2,-13],[-12,-37,14,-14,-1,-24,11,-26,2,-17],[-12,-38,14,-15,-1,-25,11,-27,2,-18],[-13,-39,15,-16,0,-28,11,-23,8,-20],[-13,-38,15,-15,0,-27,11,-22,8,-19],[-13,-35,15,-12,0,-24,11,-19,8,-16],[-13,-29,15,-6,0,-18,11,-13,8,-10],[-13,-17,15,6,0,-6,11,-1,8,2]];if(moveAnchors[135][1].length===63)moveAnchors[135][1].push(...native);
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0,foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,ang=0){if(t<0||t>1)return;const im=api.image('move-art/jolteon-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/172,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.rotate(ang);c.scale(sx,sy);
  c.sprite(im,f%cols*172,Math.floor(f/cols)*80,172,80,-32,-41,172,80);c.restore();}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:104,y:107,jRoute:plan.branch});
  if(E)Object.assign(E,{x:plan.slot==='trait'&&!plan.branch?130:188,y:108});
  if(B)Object.assign(B,{x:plan.slot==='trait'?193:183,y:82});if(C)Object.assign(C,{x:202,y:125});for(const a of Object.values(as))a.cleanHud=true;}
 function wound(b,n){if(!alive(b))return;const blocked=Math.min(n,Math.max(0,b.shield||0));b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-(n-blocked));}
 function choose(as,a){const valid=foes(as).filter(e=>dist(a,e)<=135).sort((b,c)=>dist(a,b)-dist(a,c));
  let used=a.jUsed||[],target=valid.find(e=>!used.includes(e.key));if(!target){used=[];target=valid[0];}if(target)a.jUsed=[...used,target.key];return target;}
 function spine(a,b,p,live,fx,api,kind,react=false){if(!alive(b))return;const at=react?.83:.60,release=react?.62:.31,wind=react?.51:.11;
  if(p>=at)wound(b,react?11:kind==='needle'?15:12);
  if(!live)return;a.face=Math.sign(b.x-a.x)||a.face;
  if(!react)pose(a,p<.13?49:p<release?50:p<.52?52:p<.72?53:58);
  fx.push(()=>{const from=[a.body[0]-a.face*2,a.body[1]-6],to=b.body;
   if(p>=wind&&p<release+.07)sheet(api,'bristle',ramp(p,wind,release+.07),...from,a.face);
   if(p>=release&&p<at){const u=ramp(p,release,at),dx=to[0]-from[0],dy=to[1]-from[1];sheet(api,kind,u,mix(from[0],to[0],u),mix(from[1],to[1],u),1,1,Math.atan2(dy,dx));}
   if(p>=at&&p<at+.17)sheet(api,'prick',ramp(p,at,at+.17),...to);
  });}
 function attack(as,a,b,p,live,fx,api,melee){if(!alive(b)||dist(a,b)>(melee?40:125))return;
  const at=.48;if(p>=at)wound(b,6);if(live){a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,at,!melee);
   if(!melee&&p>.18&&p<at)fx.push(()=>{const u=ramp(p,.18,at);sheet(api,'needle',u,mix(a.head[0],b.body[0],u),mix(a.head[1],b.body[1],u),a.face*.75,.75);});
   if(p>=at&&p<.64)fx.push(()=>sheet(api,'prick',ramp(p,at,.64),...b.body,.62,.62));}
  if(melee&&b===as.S&&b.jRoute===0&&alive(b)&&foes(as).includes(a)&&p>=at)spine(b,a,p,live,fx,api,'quill',true);}
 function discharge(a,b,p,live,fx,api,dt,ground){if(!ground)a.jCanHop=false;
  if(!alive(b)||dist(a,b)>(ground?120:145)||(!ground&&a.jStart<(a.jEnd||0)))return;
  const shot=.22,at=.46;if(!ground&&p>=shot){a.jFired=a.jStart+dt*shot;a.jEnd=a.jFired+6000;a.jReduced=false;a.jOrigin=b.key;a.jLast={x:b.x,y:b.y};a.jCanHop=true;}
  if(p>=at)wound(b,ground?14:19);
  if(!live)return;a.face=Math.sign(b.x-a.x)||a.face;pose(a,p<.12?36:p<shot?38:p<.36?39:p<.54?41:p<.71?45:48);
  fx.push(()=>{const from=ground?[a.hand[0],a.y-1]:a.head,to=ground?[b.x,b.y-1]:b.body,dx=to[0]-from[0],dy=to[1]-from[1];
   if(p>=shot&&p<.75)sheet(api,ground?'ground':'arc',ramp(p,shot,.75),...from,Math.hypot(dx,dy)/104,1,Math.atan2(dy,dx));
   if(p>=at&&p<.72)sheet(api,ground?'prick':'jolt',ramp(p,at,.72),...to);});}
 function retreat(as,a,p,live,fx,api,dt,hop){if(hop&&!a.jCanHop)return;const enemy=as[a.jOrigin],b=alive(enemy)?enemy:a.jLast;if(!b)return;
  if(hop&&p>=.8)a.jCanHop=false;
  const d=dist(a,b);if(d<.001)return;const dx=(a.x-b.x)/d,dy=(a.y-b.y)/d,progress=ramp(p,.16,.80);
  const px=a.x,py=a.y;a.x=Math.max(21,Math.min(296,px+dx*(hop?34:13)*progress));a.y=Math.max(72,Math.min(132,py+dy*(hop?34:13)*progress));
  const moved=Math.hypot(a.x-px,a.y-py),clock=a.jStart+p*dt;
  if(moved>2&&!a.jReduced&&a.jEnd>clock&&dist(a,b)>d+2){a.jReduced=true;a.jEnd=Math.max(clock,a.jEnd-3000);a.jPulse=clock-(progress-2/(hop?34:13))*.64*dt;}
  if(!live)return;a.face=hop?(Math.sign(-dx)||a.face):(Math.sign(dx)||a.face);
  if(hop){const i=Math.min(9,Math.floor(progress*10));pose(a,63+i);a.flying=6-native[i][3];}
  else if(progress<1&&progress>0){a.walk=moved;a.spriteOffsetX=0;}
  if(a.jPulse!==undefined&&clock>=a.jPulse&&clock-a.jPulse<350)fx.push(()=>sheet(api,'recover',clamp((clock-a.jPulse)/350),...a.body,a.face));}
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==135)return false;const a=as[e.from],s=as.S,b=as[e.to],g=plan.beats?.find(v=>v.includes(e))??[e];
  if(g[0]===e){s.jStart=s.jClock||0;s.jClock=s.jStart+p*dt;}if(!alive(a))return true;
  switch(e.word){
   case '抓':case '远射':attack(as,a,b,p,live,fx,api,e.word==='抓');break;
   case '飞针':spine(a,choose(as,a),p,live,fx,api,'quill');break;
   case '电针':if(alive(b)&&dist(a,b)<=120)spine(a,b,p,live,fx,api,'needle');break;
   case '电弧':case '地面闪电':discharge(a,b,p,live,fx,api,dt,e.word==='地面闪电');break;
   case '后跃':case '后撤':retreat(as,a,p,live,fx,api,dt,e.word==='后跃');break;
   case '旁观':break;default:return false;
  }return true;}
 function status(as,time,api){const a=as.S;if(!alive(a)||!a.jRoute||a.jEnd===undefined||!a.body)return;
  const left=Math.max(0,a.jEnd-a.jClock),t=time%780/780;sheet(api,left>3000?'low':left>0?'mid':'ready',t,a.body[0]-a.face*2,a.body[1]-5,a.face);}
 return {apply,layout,status};
})();
