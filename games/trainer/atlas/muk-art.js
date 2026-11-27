// Body-contact retaliation, timed attack reduction and poison resolved from real mudball impacts.
const mukArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const alive=a=>a&&!a.hidden&&a.hp>0,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/muk-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/180,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*180,Math.floor(f/cols)*106,180,106,-63,-60,180,106);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:99,y:108,mukBranch:plan.branch});if(E)Object.assign(E,{x:plan.branch?202:114,y:108});
  if(B)Object.assign(B,{x:plan.slot==='skill'?150:161,y:119});if(C)Object.assign(C,{x:218,y:89});for(const a of Object.values(as))a.cleanHud=true;}
 const contactRows={"19":[[-7,5],[-8,5],[-9,4],[-9,9],[-8,8],[-7,9],[-8,10],[-8,11],[-9,10],[-9,8],[-10,7],[-10,6],[-10,5],[-10,3],[-10,2],[-10,-6],[-10,-6],[-9,-7]],"16":[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]],"27":[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],"89":[[-6,2],[-7,5],[-10,6],[-11,7],[-12,7],[-13,6],[-13,7],[-12,7],[-11,7],[-11,7],[-10,6],[-10,5],[-9,7],[-9,8],[-9,8],[-9,7],[-8,7],[-8,6],[-7,5],[-7,5],[-6,4],[-5,3],[-3,1]]};
 function contact(a,b){
  if(!alive(b))return false;
  const ar=contactRows[a.id],br=contactRows[b.id];if(!ar||!br)return false;
  const ay=Math.round(a.y),by=Math.round(b.y);
  for(let y=Math.min(ay,by);y>Math.max(ay-ar.length,by-br.length);y--){
   const u=ar[ay-y],v=br[by-y];if(!u.length||!v.length)continue;
   const ax=Math.round(a.x),bx=Math.round(b.x);
   const [al,ah]=a.face<0?[ax-u[1]-1,ax-u[0]-1]:[ax+u[0],ax+u[1]];
   const [bl,bh]=b.face<0?[bx-v[1]-1,bx-v[0]-1]:[bx+v[0],bx+v[1]];
   if(al<=bh+1&&bl<=ah+1)return true;
  }
  return false;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function edge(a,b){return [b.bounds[b.x>=a.x?0:2],b.body[1]];}
 function wound(b,dmg){const block=Math.min(dmg,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-dmg+block);}
 function poisoned(b,t){return ((b.poisonSince??-Infinity)<=t&&t<b.poisonUntil)||b.capVenom||b.mark==='中毒'||b.poisoned===true||b.nidoPoison||b.venomUntil>t||Object.values(b.poisons||{}).some(until=>until>t)||b.mukPoisonUntil>t;}
 function resolvePoison(as,t){for(const b of foes(as)){
  while(b.mukNextTick&&b.mukNextTick<=t&&b.mukNextTick<=b.mukPoisonUntil&&alive(b)){const hp=b.hp;wound(b,3);if(b.hp<hp)b.poisonTickAt=b.mukNextTick;b.mukNextTick+=800;}
 }}
 function inflict(b,t){if(!alive(b)||b.poisonImmune||b.canPoison===false)return;
  if(!(b.mukPoisonUntil>t))b.mukNextTick=t+800;b.mukPoisonUntil=t+2400;}
 function projectile(as,a,b,p,live,fx,api,dt,skill){
  if(!alive(b)||dist(a,b)>140)return;
  const at=.60,when=as.S.mukStart+at*dt,boost=skill&&poisoned(b,when),dir=Math.sign(b.x-a.x)||1;a.face=dir;
  if(p>=at){resolvePoison(as,when);if(!alive(b))return;wound(b,skill?(boost?25:16):11);
   if(!skill){a.mukSeed=(a.mukSeed??33)*16807%2147483647;if(a.mukSeed%100<30)inflict(b,when);}}
  if(!live)return;pose(a,p<.14?46:p<.30?47:p<.50?49:p<.72?52:55);
  fx.push(()=>{const start=a.hand,end=edge(a,b);
   if(p<.30)sheet(api,'bead',ramp(p,.02,.30),...start,dir);
   if(p>=.24&&p<at){const t=ramp(p,.24,at);sheet(api,skill?'venom':'ball',t,mix(start[0],end[0],t),mix(start[1],end[1],t)-(skill?5:12)*Math.sin(Math.PI*t),dir);}
   if(p>=at&&p<.89)sheet(api,boost?'corrode':'splash',ramp(p,at,.89),...end,dir*(boost?1.35:1),boost?1.35:1);
  });
 }
 function slap(a,b,p,live,fx,api){if(!alive(b)||!contact(a,b))return;const at=.50,dir=Math.sign(b.x-a.x)||1;a.face=dir;
  if(p>=at)wound(b,16);if(live){pose(a,p<.16?46:p<.35?48:p<.62?51:55);fx.push(()=>{
   const [tx,ty]=edge(a,b),[x,y]=a.body;
   if(p>.19&&p<.81)sheet(api,'palm',ramp(p,.19,.81),x,y+2,(tx-x)/38,1,(ty-y-2)/38);
   if(p>=at&&p<.74)sheet(api,'splash',ramp(p,at,.74),tx,ty,dir);
  });}
 }
 function spill(as,p,live,fx,api,dt){
  const a=as.S,exp=ramp(p,.19,.69);
  if(live){pose(a,p<.14?36:p<.24?38:p<.65?41:44);if(exp>0&&exp<1)fx.push(()=>sheet(api,'wave',exp,a.x,a.y,60/56,1));}
  for(const b of foes(as)){const d=dist(a,b);if(d>60||p<.19+.50*d/60)continue;
   const trigger=.19+.50*d/60,age=(p-trigger)*dt;
   b.mukWeakUntil=as.S.mukStart+dt*trigger+2200;
   if(live&&age<210)fx.push(()=>sheet(api,'splash',age/210,...b.body));}
 }
 function incoming(as,a,b,p,live,fx,api,dt,melee,n){
  if(!alive(b)|| (melee?!contact(a,b):dist(a,b)>150))return;
  const at=.50,when=as.S.mukStart+dt*at,dmg=n??14,dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  if(p>=at){wound(b,a.mukWeakUntil>when?dmg*.5:dmg);if(melee&&b===as.S&&as.S.mukBranch===0&&alive(a)&&contact(a,b)&&a.canSlow!==false&&!a.slowImmune)a.mukStickyUntil=when+2100;}
  if(!live)return;a.frame=api.cel(a,p,at,false);
  fx.push(()=>{const start=a.hand,end=edge(a,b);
   if(!melee&&p>.18&&p<at){const t=ramp(p,.18,at);sheet(api,'bead',t,mix(start[0],end[0],t),mix(start[1],end[1],t),dir);}
   if(p>=at&&p<.71){sheet(api,'splash',ramp(p,at,.71),...end,dir,.69);if(melee)sheet(api,'bead',ramp(p,at,.71),...a.hand);}
  });
 }
 function walk(as,a,p,live,dt){const start=as.S.mukStart,elapsed=p*dt;
  const slowMs=Math.min(elapsed,Math.max(0,(a.mukStickyUntil||0)-start));const travel=(slowMs*.42+elapsed-slowMs)*.029;
  a.x+=travel;a.face=1;a.mukStride=(a.mukStride||0)+travel;if(live&&travel>0)a.walk=a.mukStride;
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==89)return false;const {from,to,word,n}=e,a=as[from],b=as[to],s=as.S,g=plan.beats?.find(group=>group.includes(e))??[e];
  if(g[0]===e){s.mukStart=s.mukClock||0;s.mukClock=s.mukStart+dt*p;}
  if(alive(a)){
   if(word==='泥团'||word==='毒液冲击')projectile(as,a,b,p,live,fx,api,dt,word==='毒液冲击');
   else if(word==='泥臂')slap(a,b,p,live,fx,api);
   else if(word==='倾泻')spill(as,p,live,fx,api,dt);
   else if(word==='拳'||word==='远射')incoming(as,a,b,p,live,fx,api,dt,word==='拳',n);
   else if(word==='前行')walk(as,a,p,live,dt);
   else if(word!=='旁观')return false;
  }
  if(g.at(-1)===e)resolvePoison(as,s.mukClock);return true;
 }
 function status(as,time,api){const s=as.S,t=time%760/760;
  for(const b of foes(as)){if(!b.body)continue;
   if(b.mukStickyUntil>s.mukClock)sheet(api,'sole',t,b.x,b.y-1);
   if(b.mukWeakUntil>s.mukClock)sheet(api,'coat',t,b.body[0]+2*b.face,b.body[1]-1);
  }
 }
 return {layout,apply,status};
})();
