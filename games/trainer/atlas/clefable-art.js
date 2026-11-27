// Batched healing, target priority and Gravity's status use the actor state reconstructed by the atlas.
const clefableArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a));
 const mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(b=>b&&!b.hidden&&b.hp>0);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;const im=api.image('move-art/clefable-'+name+'.png');if(!im.naturalWidth)return;
  const layers=api.layers,w=132,h=104,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25);
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-62,-63,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,A,F,E,B}=actors;
  if(plan.branch===0&&plan.slot!=='basic'){
   Object.assign(S,{x:72,y:109});Object.assign(A,{x:160,y:108});Object.assign(F,{x:200,y:99});
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:67,y:108});Object.assign(E,{x:173,y:105});Object.assign(B,{x:268,y:105});
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:71,y:104});Object.assign(E,{x:164,y:107});Object.assign(B,{x:180,y:99});
   actors.C={...B,key:'C',id:27,x:285,y:111};
  }else{Object.assign(S,{x:78,y:105});Object.assign(E,{x:197,y:106});}
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function injury(b){return b&&!b.hidden&&b.hp>0&&b.hp<100;}
 function lowest(allies){return allies.filter(injury).sort((a,b)=>a.hp-b.hp)[0];}
 function aim(actors){
  const a=actors.S,live=foes(actors);
  return live.filter(b=>b.lunarSlow&&dist(a,b)<=180).sort((b,c)=>dist(a,b)-dist(a,c))[0]??
   (live.includes(actors.E)&&dist(a,actors.E)<=140?actors.E:undefined);
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function comet(api,name,t,from,to,arch=0,size=1){
  const [x,y]=from,[tx,ty]=to;sheet(api,name,t,mix(x,tx,t),mix(y,ty,t)-arch*Math.sin(Math.PI*t),(Math.sign(tx-x)||1)*size,size);
 }
 function raise(a,p){pose(a,p<.12?42:p<.27?44:p<.7?45:48);}
 function heal(actors,p,live,fx,api,skill){
  const a=actors.S,b=lowest([actors.A,actors.F]);if(!b)return;
  const at=.48,radius=skill?50:60;
  const other=lowest([actors.A,actors.F,a].filter(c=>c&&c!==b&&dist(c,b)<=radius));
  if(p>=at)b.hp=Math.min(100,b.hp+(skill?26:28));
  if(other&&p>=.81)other.hp=Math.min(100,other.hp+14);
  if(!live)return;
  a.face=Math.sign(b.x-a.x)||1;raise(a,p);
  fx.push(()=>{
   if(p<.30)sheet(api,'wish',ramp(p,0,.30),...a.hand);
   if(p>=.20&&p<at)comet(api,'moon',ramp(p,.20,at),a.hand,b.body,9,.8);
   if(p>=at&&p<.90)sheet(api,'heal',ramp(p,at,.90),...b.body);
   if(other){
    if(p>.54&&p<.81)comet(api,'moon',ramp(p,.54,.81),b.body,other.body,8,.67);
    if(p>=.81)sheet(api,'heal',ramp(p,.81,1),...other.body,.84,.84);
   }
  });
 }
 function shot(a,b,p,live,fx,api,lunar){
  if(!b||b.hidden||b.hp<=0||dist(a,b)>(lunar?150:b.lunarSlow?180:140))return;
  const at=.61,dir=Math.sign(b.x-a.x)||1;
  if(p>=at)b.hp=Math.max(0,b.hp-14);
  if(!live)return;
  a.face=dir;raise(a,p);
  if(p>=at&&p<.75)b.hit=ramp(p,at,.75);
  fx.push(()=>{
   const x=dir>0?b.bounds[0]+2:b.bounds[2]-2,y=b.body[1];
   if(p<.29)sheet(api,lunar?'wish':'focus',ramp(p,.03,.29),...a.hand);
   if(p>=.25&&p<at)comet(api,lunar?'moon':'orb',ramp(p,.25,at),a.hand,[x,y],lunar?5:0);
   if(p>=at&&p<.84)sheet(api,lunar?'moonhit':'mindhit',ramp(p,at,.84),x,y,dir);
  });
 }
 function crossings(a,r,b,s){
  const d=dist(a,b);if(!d||d>r+s||d<Math.abs(r-s))return [];
  const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,k=(r*r-s*s+d*d)/(2*d),h=Math.sqrt(Math.max(0,r*r-k*k));
  return [-h,h].map(v=>({x:a.x+k*dx-v*dy,y:a.y+k*dy+v*dx}));
 }
 function fieldCenter(actors){
  const a=actors.S,bs=foes(actors),centers=[],edges=[];
  for(const [i,b] of bs.entries()){
   edges.push(...crossings(a,145,b,50));
   for(const c of bs.slice(i+1)){
    centers.push({x:(c.x+b.x)/2,y:(c.y+b.y)/2});edges.push(...crossings(b,50,c,50));
   }
  }
  let best=null,count=0;
  for(const c of [...centers,...bs,...edges]){
   if(dist(a,c)>145.000001)continue;
   const n=bs.filter(b=>dist(b,c)<=50.000001).length;if(n>count){best=c;count=n;}
  }
  return best;
 }
 function gravity(actors,p,live,fx,api){
  const a=actors.S,c=fieldCenter(actors);if(!c)return;
  for(const b of foes(actors)){
   if(p<.53||dist(b,c)>50.000001||b.slowImmune||b.canSlow===false)continue;
   if(!b.clefableGravity)b.slowBeforeGravity=Boolean(b.lunarSlow);
   b.clefableGravity=true;b.lunarSlow=true;
  }
  if(!live)return;
  a.face=Math.sign(c.x-a.x)||1;raise(a,p);
  a.lunarField={...c,phase:ramp(p,.28,.98)};
  fx.push(()=>{
   if(p<.3)sheet(api,'focus',ramp(p,0,.3),...a.hand);
   if(p>=.27&&p<=.98)sheet(api,'drop',ramp(p,.27,.98),c.x,c.y-5);
  });
 }
 function advance(actors,p,live,restore){
  for(const b of foes(actors)){
   if(restore&&b.clefableGravity){b.lunarSlow=b.slowBeforeGravity;b.clefableGravity=false;}
   const d=-(b.lunarSlow?7:19)*p;b.x+=d;b.face=-1;if(live)b.walk=Math.abs(d);
  }
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==36)return false;
  const {word,from,to,n}=event,a=actors[from],b=actors[to];
  if(word==='='){a.hp=n;return true;}
  if(word==='压区参照')return true;
  if(word==='@预置减速'){a.lunarSlow=true;return true;}
  if(word==='缓行入射程'){a.x-=34*p;a.face=-1;if(live)a.walk=34*p;return true;}
  if(word==='锁定'||word==='蓄势'){
   const chosen=plan.branch===0?lowest([actors.A,actors.F]):aim(actors);
   if(live&&chosen){a.face=Math.sign(chosen.x-a.x)||1;raise(a,p);fx.push(()=>{
    sheet(api,plan.branch===0?'wish':'focus',p,...a.hand);
    sheet(api,plan.branch===0?'wish':'focus',p,chosen.body[0],chosen.body[1]-6,.7,.7);});}return true;
  }
  if(word==='月光'||word==='祈愿'){heal(actors,p,live,fx,api,word==='祈愿');return true;}
  if(word==='月光束'){shot(a,b,p,live,fx,api,true);return true;}
  if(word==='念球'||word==='念束'){shot(a,aim(actors),p,live,fx,api,false);return true;}
  if(word==='重力波'){gravity(actors,p,live,fx,api);return true;}
  if(word==='敌群前进'||word==='敌群复速'){advance(actors,p,live,word==='敌群复速');return true;}
  return false;
 }
 function floor(actors,time,api){
  const f=actors.S.lunarField;if(f)sheet(api,'floor',f.phase,f.x,f.y);
 }
 function status(actors,time,api){
  for(const b of foes(actors))if(b.lunarSlow&&b.body)sheet(api,'slow',(time%830)/830,b.body[0],b.y-1);
 }
 return {layout,apply,floor,status};
})();
