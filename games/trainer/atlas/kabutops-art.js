// First contact is recorded per opponent. Siphon measures HP actually lost after shields.
const kabutopsArt=(()=>{
 const native=[[-11,-19,12,7,-3,-6,10,-10,9,-5],[-12,-28,13,-3,-1,-15,11,-19,-8,-25],[-12,-34,13,-9,-1,-21,11,-25,-8,-31],[-12,-38,13,-13,-1,-25,11,-29,-8,-35],[-12,-39,13,-14,-1,-26,11,-30,-8,-36],[-14,-40,13,-16,-1,-28,11,-31,-11,-36],[-14,-39,13,-15,-1,-27,11,-30,-11,-35],[-14,-35,13,-11,-1,-23,11,-26,-11,-31],[-14,-29,13,-5,-1,-17,11,-20,-11,-25],[-11,-19,12,7,-3,-6,10,-10,9,-5],[-11,-19,12,7,-3,-6,10,-10,9,-5],[-6,-23,16,3,3,-9,10,-11,13,-6],[0,-24,23,0,11,-14,11,-12,2,-7],[5,-23,27,3,17,-9,10,-11,7,-6],[9,-18,32,8,23,-5,10,-9,11,-4],[6,-12,28,12,19,-2,8,-9,19,1],[2,-10,23,16,12,1,12,-5,20,5],[-6,-12,16,12,2,-2,13,-9,2,1],[-11,-19,12,7,-3,-6,10,-10,9,-5]];if(moveAnchors[141][1].length===64)moveAnchors[141][1].push(...native);
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0,foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,angle=0){if(t<0||t>1)return;const im=api.image('move-art/kabutops-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/164,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.scale(sx,sy);c.sprite(im,f%cols*164,Math.floor(f/cols)*92,164,92,-82,-47,164,92);c.restore();}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:130,y:108});if(E)Object.assign(E,{x:plan.branch?156:plan.slot==='skill'?202:160,y:108});
  if(B)Object.assign(B,{x:plan.branch?82:184,y:plan.branch?117:97});if(C)Object.assign(C,{x:205,y:120});
  if(plan.branch&&plan.slot==='trait'&&E)E.shield=18;for(const a of Object.values(as))a.cleanHud=true;}
 function wound(b,n){if(!alive(b))return 0;const unit=(b.maxHp||100)/100,blocked=Math.min(n,Math.max(0,b.shield||0)),lost=Math.min(b.hp*unit,n-blocked);
  b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-lost/unit);return lost;}
 function heal(a,amount){const gain=Math.min(amount,(100-a.hp)*(a.maxHp||100)/100);a.hp=Math.min(100,a.hp+gain*100/(a.maxHp||100));return gain;}
 function target(as,a,range){return foes(as).filter(e=>dist(a,e)<=range).sort((b,c)=>Number(!!a.kMet?.includes(b.key))-Number(!!a.kMet?.includes(c.key))||dist(a,b)-dist(a,c))[0];}
 function close(a,b,p,begin,end,gap){const d=dist(a,b);if(!d)return 0;const amount=Math.max(0,d-gap)*ramp(p,begin,end);
  a.face=Math.sign(b.x-a.x)||a.face;a.x+=(b.x-a.x)/d*amount;a.y+=(b.y-a.y)/d*amount;return amount;}
 function returnLight(api,p,at,a,b,index){const end=at+.18,from=b.body,to=a.body;if(p>=at&&p<end){const u=ramp(p,at,end);sheet(api,'bead',u,mix(from[0],to[0],u),mix(from[1],to[1],u)-Math.sin(Math.PI*u)*(4+index*2));}
  if(p>=end&&p<end+.15)sheet(api,'heal',ramp(p,end,end+.15),...to);}
 function strike(as,a,b,p,live,fx,api,kind){const leap=kind==='leap',reap=kind==='cut',range=leap?95:reap?55:75;
  if(!reap)b=target(as,a,range);if(!alive(b)||dist(a,b)>range||(reap&&(b.x-a.x)*a.face<0))return;
  const hit=leap?.64:.54,first=!reap&&!a.kMet?.includes(b.key),moved=close(a,b,p,leap?.16:0,leap?.44:.25,leap?19:23);
  let gain=0;if(p>=hit){const lost=wound(b,(reap?18:leap?21:12)*(first?1.65:1));if(!reap)a.kMet=[...(a.kMet||[]),b.key];if(reap)gain=Math.min((100-a.hp)*(a.maxHp||100)/100,lost*.33);}
  if(p>=hit+.18&&gain)heal(a,gain);
  if(!live)return;if(leap&&p>=.16&&p<.44&&moved){const i=Math.min(9,Math.floor(ramp(p,.16,.44)*10));pose(a,64+i);a.flying=Math.max(0,native[0][3]-native[i][3]);}
  else if(!leap&&moved&&p<.25){a.walk=moved;a.spriteOffsetX=0;}
  else if(leap)pose(a,p<.16?38:p<.49?0:p<hit?75:Math.min(82,79+Math.floor(ramp(p,hit,.82)*3)));
  else if(reap)pose(a,p<.28?0:p<.43?75:p<hit?77:Math.min(82,79+Math.floor(ramp(p,hit,.80)*3)));
  else pose(a,p<.29?0:p<.43?46:p<hit?48:p<.66?50:54);
  fx.push(()=>{if(p>=hit-.13&&p<hit+.20){const u=ramp(p,hit-.13,hit+.20);sheet(api,leap?'double':reap?'cut':'needle',u,...a.hand,a.face);}
   if(p>=hit&&p<hit+.21)sheet(api,first?'first':'spark',ramp(p,hit,hit+.21),...b.body);
   if(gain)returnLight(api,p,hit,a,b,0);});}
 function sweep(as,a,p,live,fx,api){
  const enemies=foes(as).filter(b=>dist(a,b)<=65);
  if(live){
   a.frame=0;
   if(p>.06&&p<.79)a.crossSickle=p<.13?0:p<.22?1:p<.31?2:p<.385?3:p<.44?4:p<.48?5:p<.52?6:p<.55?7:p<.63?8:p<.69?9:10;
   if(p>.12&&p<.24)fx.push(()=>sheet(api,'nick',ramp(p,.12,.24),a.x+8*a.face,a.y-23,.46,.46));
   if(p>=.20&&p<.79)fx.push(()=>sheet(api,'wide',ramp(p,.20,.79),...a.body));
  }
  enemies.forEach((b,i)=>{
   // Invert the blade's smoothstep so damage lands as the widening edge reaches this enemy.
   const side=(b.x-a.x)*a.face>=0?1:-1;
   const radius=clamp((dist(a,b)-12)/53);
   const u=.5-Math.sin(Math.asin(1-2*radius)/3);
   const hit=.20+.59*((side>0?.18:.43)+.38*.77*u);
   if(p<hit)return;
   wound(b,17);
   const launch=hit+.045,arrive=launch+.24+i*.055;
   const gain=Math.min(6,(100-a.hp)*(a.maxHp||100)/100);
   if(p>=arrive&&gain)heal(a,gain);
   if(!live)return;
   if(p<hit+.14)b.hit=ramp(p,hit,hit+.14);
   fx.push(()=>{
    if(p<hit+.14)sheet(api,'nick',ramp(p,hit,hit+.14),...b.body,side,1);
    if(!gain)return;
    if(p>=launch&&p<arrive){
     const t=ramp(p,launch,arrive),dir=Math.sign(a.x-b.x)||1;
     for(const lag of [.16,0]){
      const v=Math.max(0,t-lag),size=lag?.52:1;
      sheet(api,'siphon',v,mix(b.body[0],a.body[0],v),mix(b.body[1],a.body[1],v)-Math.sin(Math.PI*v)*(9+i*4),dir*size,size);
     }
    }
    if(p>=arrive&&p<arrive+.14)sheet(api,'heal',ramp(p,arrive,arrive+.14),...a.body);
   });
  });
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==141)return false;const a=as[e.from],b=as[e.to];if(!alive(a))return true;
  switch(e.word){case '镰刺':strike(as,a,b,p,live,fx,api,'thrust');break;case '伏斩':strike(as,a,b,p,live,fx,api,'leap');break;
   case '回镰':strike(as,a,b,p,live,fx,api,'cut');break;case '横割':sweep(as,a,p,live,fx,api);break;
   case '旁观':break;default:return false;}return true;}
 return {apply,layout};
})();
