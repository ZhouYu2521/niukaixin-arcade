// Directional corrosion, standing nectar collection and the short-range movement aura have separate state.
const gloomArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a));
 const mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const alive=a=>a&&!a.hidden&&a.hp>0,foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
 function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
  if(t<0||t>1)return;const im=api.image('move-art/gloom-'+name+'.png');if(!im.naturalWidth)return;
  const w=180,h=174,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.transform(sx,slope,0,sy,0,0);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-44,-87,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,B,A,F}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:125,y:103});Object.assign(E,{x:207,y:105});Object.assign(B,{x:254,y:127});
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:82,y:106});Object.assign(E,{x:157,y:115});Object.assign(B,{x:180,y:88});
   actors.C={...B,key:'C',id:27,x:109,y:134};
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:91,y:112});Object.assign(A,{x:145,y:112});Object.assign(F,{x:209,y:89});Object.assign(E,{id:7,x:244,y:112});
  }else if(plan.branch===1&&plan.slot==='basic'){
   Object.assign(S,{x:91,y:107});Object.assign(A,{x:137,y:110});Object.assign(E,{x:194,y:110});
   actors.B={...E,key:'B',id:27,x:126,y:87};
  }else if(plan.slot==='basic'){
   Object.assign(S,{x:90,y:109});Object.assign(E,{x:178,y:105});
  }else{Object.assign(S,{x:139,y:110});}
  S.gloomOdor=plan.branch===0;S.gloomStores=plan.branch===1;
  for(const b of Object.values(actors))b.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function blossom(a){return [a.body[0],a.bounds[1]+3];}
 function edge(dir,b){return [dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
 function shot(a,b,p,live,fx,api){
  if(!alive(b)||dist(a,b)>100)return;
  const impact=.59,dir=Math.sign(b.x-a.x)||1;
  if(p>=impact)b.hp=Math.max(0,b.hp-(b.gloomCorroded?18:14));
  if(!live)return;a.face=dir;pose(a,p<.12?54:p<.24?55:p<.55?56:63);
  if(p>=impact&&p<.70)b.hit=ramp(p,impact,.70);
  fx.push(()=>{
   const [x,y]=a.head,[tx,ty]=edge(dir,b),u=ramp(p,.23,impact);
   if(p>=.23&&p<impact)sheet(api,'acid',u,mix(x,tx,u),mix(y,ty,u)-3*Math.sin(Math.PI*u),dir);
   if(p>=impact&&p<.83)sheet(api,'acidHit',ramp(p,impact,.83),tx,ty,dir);
  });
 }
 function spray(actors,p,live,fx,api){
  const a=actors.S,dir=a.face;
  if(live){pose(a,p<.15?54:p<.28?55:p<.71?56:63);fx.push(()=>sheet(api,'spray',p,a.x,a.y-10,dir));}
  for(const b of foes(actors)){
   const dx=(b.x-a.x)*dir,dy=b.y-a.y,r=Math.hypot(dx,dy);
   if(dx<=0||r>115||Math.abs(Math.atan2(dy,dx))>35*Math.PI/180)continue;
   const at=.10+.55*(.5-Math.sin(Math.asin(1-2*clamp(r/115))/3));
   if(p<at)continue;
   b.gloomCorroded=true;
   if(live&&p<at+.20)fx.push(()=>sheet(api,'acidHit',ramp(p,at,at+.20),...edge(dir,b),dir));
  }
 }
 function drift(actors,a,dir,p,live){
  if(!alive(a))return;
  const s=actors.S,ox=a.x,budget=50*p,dy=a.y-s.y;
  const half=alive(s)&&s.gloomOdor&&Math.abs(dy)<=60?Math.sqrt(3600-dy*dy):0;
  const center=(s.x-ox)*dir,entry=Math.max(0,center-half),exit=center+half;
  let travel=budget;
  if(!a.slowImmune&&a.canSlow!==false&&exit>entry&&budget>entry){
   const cost=(exit-entry)/.40,after=budget-entry;
   travel=entry+Math.min(after,cost)*.40+Math.max(0,after-cost);
  }
  a.face=dir;a.x+=dir*travel;if(live)a.walk=travel;
 }
 function allies(actors){return [actors.A,actors.F].filter(alive);}
 // Every elapsed beat contributes exactly once, including beats that only move an enemy.
 const honeyFillMs=1100;
 function clockHoney(s,event,p,plan,beatMs){
  if(!alive(s)||!(s.gloomStores||plan.branch===1))return;
  const group=plan.beats?.find(g=>g.includes(event))??[event];
  if(event!==group[0])return;
  const moving=!s.gloomRooted&&group.some(e=>e.from==='S'&&['移步','前进','走近臭花','走出臭花'].includes(e.word));
  s.honeyStart=Boolean(s.gloomHoney);s.honeyStartMs=s.honeyRestMs??0;
  s.honeyMoving=moving;s.honeySpent=false;
  s.honeyRestMs=moving?0:s.honeyStartMs+p*beatMs;
  s.gloomHoney=s.honeyStart||s.honeyRestMs>=honeyFillMs;
 }
 function feed(actors,b,before,p,at,live,fx,api,beatMs){
  const s=actors.S;
  const readyAtHit=s.honeyStart||(!s.honeyMoving&&(s.honeyStartMs??0)+at*beatMs>=honeyFillMs);
  if(!alive(s)||!allies(actors).includes(b)||!(b.hp<before)||!readyAtHit||s.honeySpent||dist(s,b)>60)return;
  s.honeySpent=true;s.honeyRestMs=s.honeyMoving?0:(p-at)*beatMs;s.gloomHoney=s.honeyRestMs>=honeyFillMs;
  if(p>=at+.25)b.hp=Math.min(100,b.hp+14);
  if(!live)return;
  fx.push(()=>{
   const [x,y]=blossom(s),[tx,ty]=b.body,u=ramp(p,at,at+.25);
   if(p<at+.25)sheet(api,'honey',u,mix(x,tx,u),mix(y,ty,u)-6*Math.sin(Math.PI*u));
   else if(p<at+.53)sheet(api,'heal',ramp(p,at+.25,at+.53),tx,ty);
  });
 }
 function allyShot(actors,a,b,p,live,fx,api,beatMs){
  if(!alive(a)||!alive(b))return;
  const at=.49,dir=Math.sign(b.x-a.x)||1,hp=b.hp;
  if(p>=at){b.hp=Math.max(0,b.hp-18);feed(actors,b,hp,p,at,live,fx,api,beatMs);}
  if(!live)return;a.face=dir;a.frame=api.cel(a,p,.18,false);
  if(p>=at&&p<.60)b.hit=ramp(p,at,.60);
  fx.push(()=>{const [x,y]=a.head,[tx,ty]=edge(dir,b),u=ramp(p,.18,at);
   if(p>=.18&&p<at)sheet(api,'water',u,mix(x,tx,u),mix(y,ty,u),dir);
   if(p>=at&&p<.64)sheet(api,'lashHit',ramp(p,at,.64),tx,ty,dir*.67,.67);});
 }
 function whip(actors,p,live,fx,api){
  const a=actors.S,dir=a.face,front=allies(actors).sort((b,c)=>(c.x-b.x)*dir)[0];if(!front)return;
  const b=foes(actors).filter(b=>(b.x-front.x)*dir>0&&dist(a,b)<=105&&Math.abs(b.y-front.y)<20).sort((b,c)=>dist(front,b)-dist(front,c))[0];
  if(!b)return;
  if(p>=.52)b.hp=Math.max(0,b.hp-14);
  if(!live)return;pose(a,p<.13?36:p<.3?38:p<.70?42:46);
  fx.push(()=>{const [x,y]=a.hand,[tx,ty]=edge(dir,b);sheet(api,'whip',p,x,y,(tx-x)/100,1,(ty-y)/100);
   if(p>=.52&&p<.74)sheet(api,'lashHit',ramp(p,.52,.74),tx,ty,dir);});
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==44)return false;
  const {from,to,word,n}=event,a=actors[from],b=actors[to];clockHoney(actors.S,event,p,plan,beatMs);if(!alive(a))return true;
  if(a.gloomRooted&&['移步','前进','走近臭花','走出臭花'].includes(word))return true;
  if(word==='='){a.hp=n;return true;}
  if(word==='走近臭花'||word==='走出臭花'){drift(actors,a,word==='走近臭花'?-1:1,p,live);return true;}
  if(word==='喷洒'){spray(actors,p,live,fx,api);return true;}
  if(word==='酸液'){shot(a,b,p,live,fx,api);return true;}
  if(word==='移步'){if(!a.gloomRooted){a.x+=15*p;if(live)a.walk=15*p;}return true;}
  if(word==='停留')return true;
  if(word==='水弹'){allyShot(actors,a,b,p,live,fx,api,beatMs);return true;}
  if(word==='扎根'){
   a.rootGrowth=ramp(p,.13,.8);if(p>=.49)a.gloomRooted=true;
   if(live)pose(a,p<.22?0:p<.55?28:29);return true;
  }
  if(word==='根治疗'){
   if(!a.gloomRooted)return true;
   if(p>=.48)a.hp=Math.min(100,a.hp+12);
   if(live){pose(a,28+Math.floor(p*4)%4);fx.push(()=>{if(p>.25&&p<.72)sheet(api,'heal',ramp(p,.25,.72),a.x,a.y-3,.85,.75);
    if(p>.48&&p<.87)sheet(api,'heal',ramp(p,.48,.87),...a.body);});}
   return true;
  }
  if(word==='前进'){a.x+=a.face*12*p;if(live)a.walk=12*p;return true;}
  if(word==='长鞭'){whip(actors,p,live,fx,api);return true;}
  if(word==='旁观')return true;
  return false;
 }
 function floor(actors,time,api){
  const a=actors.S;if(!alive(a)||!(a.rootGrowth>0||a.gloomRooted))return;
  const done=a.rootGrowth>=1;sheet(api,done?'roots':'rooting',done?(time%1000)/1000:a.rootGrowth,a.x,a.y);
 }
 function status(actors,time,api){
  const s=actors.S,phase=(time%930)/930;
  if(alive(s)&&s.body){if(s.gloomOdor)sheet(api,'scent',phase,...blossom(s));if(s.gloomStores){
   const fill=s.gloomHoney?1:clamp((s.honeyRestMs??0)/honeyFillMs);
   if(fill>.12)sheet(api,'honey',phase,...blossom(s),fill,fill);
  }}
  for(const b of foes(actors)){
   if(!b.body)continue;
   b.gloomSlowed=Boolean(alive(s)&&s.gloomOdor&&dist(s,b)<=60&&!b.slowImmune&&b.canSlow!==false);
   if(b.gloomSlowed)sheet(api,'slow',phase,b.body[0],b.y-1);
   if(b.gloomCorroded)sheet(api,'corrode',phase,b.body[0]+3,b.body[1]+2);
  }
 }
 return {apply,layout,floor,status};
})();
