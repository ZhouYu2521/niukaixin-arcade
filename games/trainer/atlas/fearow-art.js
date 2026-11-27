// Selection uses encounter geometry. Character movement and pixelfx contact flashes use the selected target.
const fearowArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(a=>a&&a.hp>0);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;const im=api.image('move-art/fearow-'+name+'.png');if(!im.naturalWidth)return;
  const layers=api.layers,w=104,h=82,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25);
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-56,-48,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,B,A}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:113,y:107});Object.assign(E,{x:139,y:113});Object.assign(B,{x:226,y:103});
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:111,y:108});Object.assign(E,{x:144,y:108});
   actors.B={...E,key:'B',id:16,x:170,y:92};
  }else if(plan.branch===0){
   Object.assign(S,{x:113,y:107});Object.assign(E,{x:145,y:108});
  }else if(plan.slot==='trait'){
   Object.assign(S,{x:147,y:111});Object.assign(A,{x:120,y:111,face:1});
   Object.assign(E,{x:175,y:113});Object.assign(B,{id:19,x:185,y:90});
  }else if(plan.slot==='skill'){
   Object.assign(S,{x:164,y:102});Object.assign(A,{x:98,y:126,face:1});Object.assign(B,{id:19,x:80,y:112});
   actors.E={...B,key:'E',id:27,x:181,y:105};
  }else{Object.assign(S,{x:128,y:106});Object.assign(E,{x:159,y:105});}
  for(const b of Object.values(actors))b.cleanHud=true;
 }
 function peckTarget(actors){
  const a=actors.S,valid=foes(actors).filter(b=>dist(a,b)<=85).sort((b,c)=>dist(a,b)-dist(a,c));
  const front=valid[0];if(!front)return;
  const dx=front.x-a.x,dy=front.y-a.y,length=dist(a,front)||1;
  return valid.slice(1).find(b=>{
   const x=b.x-front.x,y=b.y-front.y;
   return (x*dx+y*dy)/length>5&&Math.abs(x*dy-y*dx)/length<=19;
  })??front;
 }
 function behind(b,ally){
  return ally&&(b.x-ally.x)*ally.face<0&&dist(b,ally)<=54;
 }
 function flankTarget(actors,limit,flankOnly){
  const a=actors.S,list=foes(actors).filter(b=>dist(a,b)<=limit).sort((b,c)=>dist(a,b)-dist(a,c));
  const allies=[actors.A,actors.F].filter(Boolean);
  const intruder=list.find(b=>allies.some(ally=>behind(b,ally)));
  if(intruder)return intruder;
  return flankOnly?list.find(b=>Math.abs(b.y-a.y)>=12):list[0];
 }
 function pose(a,f){
  a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];
 }
 function edge(dir,b){return [dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
 function damage(b,p,at,n,live){
  if(p<at)return;
  b.hp=Math.max(0,b.hp-n);if(live&&p<at+.11)b.hit=ramp(p,at,at+.11);
 }
 function lock(a,b,t,fx,api){
  if(!b)return;fx.push(()=>{sheet(api,'sight',t,...a.head);sheet(api,'mark',t,...b.body);});
 }
 function peck(a,b,p,live,fx,api,drill,first=true,last=true){
  if(!b||dist(a,b)>(drill?45:85))return;
  const dir=Math.sign(b.x-a.x)||a.face,at=drill?.44:.53;
  const forward=first?ease(ramp(p,.11,at)):1;
  const thrust=forward*(last?1-ease(ramp(p,at+.15,.92)):1);
  const travel=Math.max(0,Math.abs(b.x-a.x)-23);
  a.x+=dir*travel*thrust;a.y=mix(a.y,b.y,thrust);a.face=dir;
  damage(b,p,at,drill?7:14,live);if(!live)return;
  if(drill&&!first)pose(a,last&&p>.77?63:p<at?57:59);
  else pose(a,p<.12?49:p<.23?51:p<.35?53:p<.43?54:p<.70?55:p<.79||!last?60:63);
  fx.push(()=>{
   const [tx,ty]=edge(dir,b);
   if(drill){
    if((!first||p>.20)&&(!last||p<.82))sheet(api,'drill',.06+.88*ramp(p,first?.20:0,last?.82:1),tx,ty,dir);
   }else if(p>at-.18&&p<at+.13)sheet(api,'beak',ramp(p,at-.18,at+.13),tx,ty,dir);
   if(p>=at&&p<at+.23)sheet(api,'peckhit',ramp(p,at,at+.23),tx,ty,dir);
  });
 }
 function wing(a,b,p,live,fx,api,flight){
  if(!b)return;
  const dir=Math.sign(b.x-a.x)||a.face,at=flight?.73:.54;
  const u=ease(ramp(p,.05,at-.13));a.face=dir;
  a.x=mix(a.x,b.x-dir*18,u);a.y=mix(a.y,b.y,u);
  if(flight)a.flying=15*Math.sin(Math.PI*u);
  damage(b,p,at,flight?18:14,live);if(!live)return;
  pose(a,p<.13?24:p<.29?25:p<at-.09?26:p<at+.09?39:44);
  fx.push(()=>{
   if(flight&&p>.13&&p<at-.11)sheet(api,'wake',ramp(p,.13,at-.11),...a.body,dir);
   const [x,y]=edge(dir,b);
   if(p>at-.11&&p<at+.22)sheet(api,'slash',ramp(p,at-.11,at+.22),x-2*dir,y-2,dir);
   if(p>=at&&p<at+.2)sheet(api,'winghit',ramp(p,at,at+.20),x,y,dir);
  });
 }
 function move(a,x,y,p,live,arc=0){
  const old=a.x;a.x=mix(a.x,x,p);a.y=mix(a.y,y,p)-arc*Math.sin(Math.PI*p);
  a.face=Math.sign(x-old)||a.face;if(live)a.walk=Math.abs(old-a.x);
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==22)return false;
  const {from,to,word}=event,a=actors[from],b=actors[to];
  if(word==='入第二排'){move(a,157,102,ease(p),live);return true;}
  if(word==='守后')return true;
  if(word==='绕后'){move(a,actors.A.x-13,actors.A.y-12,ease(p),live,24);return true;}
  if(word==='锁定'){
   const chosen=plan.branch===0?peckTarget(actors):flankTarget(actors,55,false);
   if(live&&chosen){a.face=Math.sign(chosen.x-a.x)||1;lock(a,chosen,p,fx,api);}
   return true;
  }
  if(word==='长啄'||word==='啄'){peck(a,peckTarget(actors),p,live,fx,api,false);return true;}
  if(word==='钻啄'||word==='快啄'){
   const last=plan.beats?.at(-1)?.includes(event)??false;
   peck(a,b,p,live,fx,api,true,word==='钻啄',last);return true;
  }
  if(word==='翼斩'||word==='俯冲'){
   const flight=word==='俯冲';
   wing(a,flankTarget(actors,flight?120:55,flight),p,live,fx,api,flight);return true;
  }
  if(word==='抓'){
   const d=Math.sign(b.x-a.x)||a.face;
   const reach=Math.sin(Math.PI*ramp(p,.24,.82));
   a.x=mix(a.x,b.x-d*11,reach);a.y=mix(a.y,b.y-4,reach);
   a.face=d;damage(b,p,.54,10,live);
   if(live){a.frame=api.cel(a,p,.54,false);if(p>=.54&&p<.77)fx.push(()=>sheet(api,'claw',ramp(p,.54,.77),...edge(d,b),d));}
   return true;
  }
  return false;
 }
 return {layout,apply};
})();
