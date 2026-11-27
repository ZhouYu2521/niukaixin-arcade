// Blue PMD vine tips, timed roots, a fixed slowing patch and source-specific ranged basic protection.
const tangelaArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive),allies=as=>['A','F'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/tangela-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/172,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*172,Math.floor(f/cols)*110,172,110,-55,-57,172,110);c.restore();}
 function layout(as,plan){const {S,E,B,C,A}=as;Object.assign(S,{x:86,y:107,tangleRoute:plan.branch});
  if(E)Object.assign(E,{x:plan.branch?(plan.slot==='trait'?197:167):(plan.slot==='skill'?149:120),y:108});
  if(B)Object.assign(B,{x:plan.branch?(plan.slot==='skill'?226:124):plan.slot==='skill'?119:148,y:plan.branch?116:122});
  if(C)Object.assign(C,{x:plan.branch?270:187,y:85});if(A)Object.assign(A,{x:157,y:112});
  for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function damage(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function bind(b,start,duration){if(!alive(b)||b.rootImmune||b.canRoot===false)return;b.tangleRootFrom=b.tangleRootEnd>start?b.tangleRootFrom:start;b.tangleRootEnd=Math.max(b.tangleRootEnd||0,start+duration);}
 function vine(as,a,b,p,live,fx,api,dt,skill){
  if(skill){const dir=a.face;b=foes(as).filter(e=>dist(a,e)<=85).sort((u,v)=>(u.x-v.x)*dir||dist(a,u)-dist(a,v))[0];}
  if(!alive(b)||dist(a,b)>(skill?85:75))return;
  const at=.50,when=a.tangleStart+dt*at,dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  if(p>=at){
   if(skill)bind(b,when,1450);
   else{damage(b,10);if(a.tangleLast===b.key&&a.tangleCount===1){bind(b,when,710);a.tangleCount=0;}
    else a.tangleCount=1;a.tangleLast=b.key;}
  }
  if(!live)return;pose(a,p<.14?43:p<.28?45:p<.55?48:p<.70?50:53);
  fx.push(()=>{const [x,y]=a.hand,[tx,ty]=skill?[b.x,b.y-2]:b.body;
   if(p>.24&&p<.76)sheet(api,'lash',ramp(p,.24,.76),x,y,(tx-x)/83,1,(ty-y)/83);
   if(p>=at&&p<.72)sheet(api,skill?'knot':'hit',ramp(p,at,.72),tx,ty,dir);});
 }
 function seed(a,b,p,live,fx,api){if(!alive(b)||dist(a,b)>120)return;const at=.57,dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  if(p>=at)damage(b,13);if(!live)return;pose(a,p<.12?43:p<.28?46:p<.53?48:51);
  fx.push(()=>{const [x,y]=a.hand,end=b.body;if(p<.30)sheet(api,'knot',ramp(p,0,.30),x,y);
   if(p>=.24&&p<at){const u=ramp(p,.24,at);sheet(api,'seed',u,mix(x,end[0],u),mix(y,end[1],u)-6*Math.sin(Math.PI*u),dir);}
   if(p>=at&&p<.8)sheet(api,'hit',ramp(p,at,.8),...end,dir);});}
 function area(a,b,p,live,fx,api,dt){if(!alive(b)||dist(a,b)>130)return;const at=.46;
  if(p>=at){const t=a.tangleStart+at*dt;a.tangleArea={x:b.x,y:b.y,from:t,end:t+2550};}
  if(!live)return;pose(a,p<.10?36:p<.29?38:p<.55?40:42);
  fx.push(()=>{const [x,y]=a.hand;if(p>.16&&p<at){const u=ramp(p,.16,at);
   sheet(api,'seed',u,mix(x,b.x,u),mix(y,b.y-2,u)-8*Math.sin(Math.PI*u),a.face);}
   if(p>=at&&p<.65)sheet(api,'knot',ramp(p,at,.65),b.x,b.y-1);});
 }
 function inside(a,b,t){const z=a.tangleArea;return z&&t>=z.from&&t<z.end&&dist(z,b)<=45;}
 function walk(as,a,dir,p,live,dt){
  const s=as.S,start=s.tangleStart,end=start+p*dt,old=a.x,z=s.tangleArea;
  const edges=[start,a.tangleRootFrom,a.tangleRootEnd,z?.from,z?.end,end].filter(t=>t>=start&&t<=end).sort((x,y)=>x-y);
  for(let j=1;j<edges.length;j++){const t=edges[j-1],next=edges[j];if(t===next||a.tangleRootFrom<=t&&t<a.tangleRootEnd)continue;
   let left=(next-t)*.032;const dy=z?a.y-z.y:0,zone=z&&t>=z.from&&t<z.end&&Math.abs(dy)<=45;
   const r=zone?Math.sqrt(2025-dy*dy):0,cuts=zone?[z.x-r,z.x+r].map(x=>(x-a.x)*dir).filter(v=>v>1e-8).sort((x,y)=>x-y):[];
   let traveled=0;for(const cut of [...cuts,Infinity]){const x=a.x+dir*(traveled+.001),rate=zone&&Math.abs(x-z.x)<r?.45:1;
    const step=Math.min(cut-traveled,left*rate);traveled+=step;left-=step/rate;if(left<1e-8)break;}a.x+=dir*traveled;
  }
  const step=Math.abs(a.x-old);a.tangleStride=(a.tangleStride||0)+step;
  if(live&&step>0){a.walk=a.tangleStride;a.face=dir;}
 }
 function incoming(as,a,b,p,live,fx,api,word){const s=as.S,close=word==='爪击',range=close?25:140;if(!alive(b)||dist(a,b)>range)return;
  const guard=word==='箭'&&s.tangleRoute===1&&alive(s)&&allies(as).includes(b)&&dist(s,b)<=60;
  const at=.53,dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  if(p>=at)damage(b,guard?8:16);if(!live)return;a.frame=api.cel(a,p,at,false);
  fx.push(()=>{const [x,y]=a.hand,[tx,ty]=b.body;if(!close&&p>=.20&&p<at){
   const u=ramp(p,.20,at);sheet(api,'arrow',u,mix(x,tx-dir*4,u),mix(y,ty,u),dir);}
   if(guard&&p>.36&&p<.78){sheet(api,'mesh',ramp(p,.36,.78),tx-dir*4,ty,dir);if(p>=at&&s.hand)sheet(api,'knot',ramp(p,at,.78),...s.hand);}
   if(p>=at&&p<.75)sheet(api,'hit',ramp(p,at,.75),tx-dir*(guard?4:1),ty,dir*(guard?.65:1),guard?.65:1);});
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==114)return false;const s=as.S,a=as[e.from],b=as[e.to],g=plan.beats?.find(group=>group.includes(e))??[e],word=e.word;
  if(g[0]===e){s.tangleStart=s.tangleClock||0;s.tangleClock=s.tangleStart+p*dt;}
  if(!alive(a))return true;
  if(word==='藤抽'||word==='束缚')vine(as,a,b,p,live,fx,api,dt,word==='束缚');
  else if(word==='藤籽')seed(a,b,p,live,fx,api);
  else if(word==='铺藤')area(a,b,p,live,fx,api,dt);
  else if(word==='前进'||word==='折返')walk(as,a,word==='前进'?1:-1,p,live,dt);
  else if(word==='靠近'){const x=a.x;a.x=mix(x,s.x+34,p);a.face=Math.sign(s.x+34-x)||a.face;if(live)a.walk=Math.abs(a.x-x);}
  else if(['箭','远招','爪击'].includes(word))incoming(as,a,b,p,live,fx,api,word);
  else if(word!=='旁观')return false;return true;
 }
 function floor(as,time,api){const a=as.S,z=a.tangleArea;if(z&&z.from<=a.tangleClock&&a.tangleClock<z.end){
  const growth=Math.min(1,.15+(a.tangleClock-z.from)/145);sheet(api,'band',time%800/800,z.x,z.y,growth,growth);}}
 function status(as,time,api){const a=as.S,t=time%760/760;
  if(alive(a)&&a.tangleRoute===1)for(const b of allies(as))if(b.body&&dist(a,b)<=60)sheet(api,'knot',t,b.body[0]-2*b.face,b.body[1]+1);
  for(const b of foes(as)){if(!b.body)continue;if(b.tangleRootFrom<=a.tangleClock&&a.tangleClock<b.tangleRootEnd)sheet(api,'coil',t,b.x,b.y-1);
   else if(inside(a,b,a.tangleClock))sheet(api,'knot',t,b.x,b.y-1);}}
 return {apply,layout,floor,status};
})();
