// The poison cloud and its residue share an immutable footprint. Ability boosts are separated from other statuses.
const weezingArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/weezing-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/124,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*124,Math.floor(f/cols)*80,124,80,-42,-48,124,80);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:plan.branch===0&&plan.slot==='skill'?155:88,y:108});
  if(E)Object.assign(E,{x:plan.branch===0&&plan.slot==='skill'?218:147,y:108});
  if(B)Object.assign(B,{x:plan.branch===0?(plan.slot==='skill'?97:169):169,y:113});
  if(C)Object.assign(C,{x:plan.branch===0&&plan.slot==='skill'?153:239,y:84});
  if(plan.branch&&plan.slot==='skill'&&B){B.x=168;B.y=84;}
  for(const a of Object.values(as))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function vents(a){const [x,y]=a.body,d=a.face;return [[x+7*d,y-3],[x-6*d,y+1]];}
 function wound(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function travel(api,k,t,start,end){sheet(api,k,t,mix(start[0],end[0],t),mix(start[1],end[1],t)-1.7*Math.sin(t*Math.PI),end[0]<start[0]?-1:1);}
 function patch(a,x,y,r,from){(a.gasZones??=[]).push({x,y,r,from,thin:from+820,end:from+1910});}
 function exposure(a,b,z,dt,end){
  const l=Math.max(a.gasStart,z.from),h=Math.min(end,z.end);if(h<l||l>=z.end)return null;
  const path=b.gasPath?.beat===a.gasStart?b.gasPath:{x:b.x,y:b.y,dx:0,dy:0};
  const x=path.x-z.x,y=path.y-z.y,A=path.dx**2+path.dy**2,cc=x*x+y*y-z.r*z.r;
  if(A<1e-9)return cc<=0?[l,h]:null;
  const B=2*(x*path.dx+y*path.dy),dis=B*B-4*A*cc;if(dis<0)return null;
  const lo=Math.max(l,a.gasStart+dt*(-B-Math.sqrt(dis))/(2*A)),hi=Math.min(h,a.gasStart+dt*(-B+Math.sqrt(dis))/(2*A));
  return lo<=hi&&lo<z.end?[lo,hi]:null;
 }
 function poisonTicks(b,to){while(alive(b)&&b.gasNextTick&&b.gasNextTick<=to&&b.gasNextTick<=b.gasPoisonEnd){const hp=b.hp;wound(b,4);if(b.hp<hp)b.poisonTickAt=b.gasNextTick;b.gasNextTick+=490;}}
 function environment(as,dt){const a=as.S;
  for(const b of foes(as)){
   if(!b.poisonImmune&&b.canPoison!==false){
    const spans=(a.gasZones||[]).map(z=>exposure(a,b,z,dt,a.gasClock)).filter(Boolean).sort((x,y)=>x[0]-y[0]);
    for(const [from,to] of spans){poisonTicks(b,from);if(!(b.gasPoisonEnd>=from))b.gasNextTick=from+490;
     b.gasPoisonEnd=Math.max(b.gasPoisonEnd||0,to+850);b.poisonSince=b.poisonUntil>=from?b.poisonSince:from;b.poisonUntil=Math.max(b.poisonUntil||0,b.gasPoisonEnd);}
   }
   poisonTicks(b,a.gasClock);
  }
 }
 function emit(as,a,b,p,live,fx,api,dt,dual){
  if(!dual&&(!alive(b)||dist(a,b)>100))return;const at=.46,from=a.gasStart+dt*at;
  if(!dual)a.face=Math.sign(b.x-a.x)||a.face;
  if(dual){for(const dir of [-1,1])for(const d of [15,32,49,66,84]){const release=.17+.38*d/88;
   if(p>=release)patch(a,a.x+dir*d,a.y,16,a.gasStart+dt*release);}}
  else if(p>=at)patch(a,b.x,b.y,17,from);
  if(!live)return;pose(a,p<.12?36:p<.29?39:p<.61?42:47);
  fx.push(()=>{for(const side of dual?[0,1]:[0]){
   const pt=vents(a)[side],dst=dual?[a.x+(side?-1:1)*a.face*88,a.y-5]:[b.x,b.y-5];
   const arrive=dual?.55:at;if(p>=.17&&p<arrive)travel(api,'gas',ramp(p,.17,arrive),pt,dst);
  }});
 }
 const timedBoosts=['psyBoostUntil','gravelBuffUntil','rageUntil','attackBuffUntil','defenseBuffUntil','speedBuffUntil'];
 const stageKeys=['attackStage','defenseStage','speedStage','spAttackStage','spDefenseStage','accuracyStage','evasionStage'];
 function enhanced(b,t){return ['statStages','boosts','buffs'].some(k=>b[k]&&typeof b[k]==='object'&&Object.values(b[k]).some(v=>typeof v==='number'&&v>0))||stageKeys.some(k=>b[k]>0)||timedBoosts.some(k=>b[k]>t)||b.mark==='强化'||b.mark==='攻击强化';}
 function dispel(b,t){if(!enhanced(b,t))return false;
  for(const k of ['statStages','boosts','buffs'])if(b[k]&&typeof b[k]==='object')for(const name of Object.keys(b[k]))if(typeof b[k][name]==='number'&&b[k][name]>0)b[k][name]=0;
  for(const k of stageKeys)if(b[k]>0)b[k]=0;for(const k of timedBoosts)if(b[k]>t)b[k]=t;
  if(b.mark==='强化'||b.mark==='攻击强化')b.mark='';b.gasGraceUntil=t+1120;return true;}
 function shoot(as,a,b,p,live,fx,api,dt,clean){const at=.55,now=a.gasStart+at*dt;
  if(clean){const reach=foes(as).filter(e=>dist(a,e)<=100),boosted=reach.filter(e=>enhanced(e,now)),pool=boosted.length?boosted:reach;
   b=pool.includes(b)?b:pool.sort((u,v)=>dist(a,u)-dist(a,v))[0];}
  if(!alive(b)||dist(a,b)>100)return;const hits=clean?[at]:[.39,.65],dir=Math.sign(b.x-a.x)||1;a.face=dir;
  if(live)pose(a,p<.19?50:p<.34?52:p<.53?55:p<.72?57:60);
  hits.forEach((hit,i)=>{if(!alive(b))return;let cleared=false;
   if(p>=hit){wound(b,clean?18:7);if(clean&&alive(b))cleared=dispel(b,now);}
   if(!live)return;fx.push(()=>{
    const pt=vents(a)[i],target=b.body;
    if(clean){
     const launch=.25,finish=.75;
     if(p>=launch&&p<finish){
      const im=api.image('move-art/weezing-cleansingJet.png');
      if(im.naturalWidth){
       const f=Math.round(ramp(p,launch,finish)*25),cols=im.naturalWidth/124,c=api.layers;
       const dx=target[0]-pt[0],dy=target[1]-pt[1],len=Math.hypot(dx,dy)||1;
       c.save();c.translate(...pt);c.transform(dx/72,dy/72,-dy/len,dx/len,0,0);
       c.sprite(im,f%cols*124,Math.floor(f/cols)*80,124,80,-42,-48,124,80);c.restore();
      }
     }
     if(p>=hit&&p<hit+.29)sheet(api,'wash',ramp(p,hit,hit+.29),...target,dir);
     if(cleared&&p<hit+.33)sheet(api,'disjoin',ramp(p,hit,hit+.33),target[0],b.bounds[1]-2);
    }else{
     if(p>=hit-.27&&p<hit)travel(api,'gas',ramp(p,hit-.27,hit),pt,target);
     if(p>=hit&&p<hit+.19)sheet(api,'hit',ramp(p,hit,hit+.19),...target,dir);
    }
   });
  });
 }
 function incoming(as,a,b,p,live,fx,api,dt){if(!alive(b)||dist(a,b)>140)return;const t=as.S.gasStart+.5*dt,guard=enhanced(a,t)||a.gasGraceUntil>t,at=.5;a.face=Math.sign(b.x-a.x)||-1;
  if(p>=at)wound(b,guard?8:16);if(live){a.frame=api.cel(a,p,at,false);fx.push(()=>{
   if(p>.20&&p<at)travel(api,'clean',ramp(p,.20,at),a.head,b.body);
   if(p>=at&&p<.74)sheet(api,guard?'absorb':'hit',ramp(p,at,.74),...b.body,a.face);});}}
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==110)return false;const {word}=e,a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(x=>x.includes(e))??[e];if(g[0]===e){s.gasStart=s.gasClock||0;s.gasClock=s.gasStart+dt*p;}
  if(alive(a)){
   if(word==='泄漏'||word==='双囊')emit(as,a,b,p,live,fx,api,dt,word==='双囊');
   else if(word==='双孔'||word==='清除烟')shoot(as,a,b,p,live,fx,api,dt,word==='清除烟');
   else if(word==='酸弹')incoming(as,a,b,p,live,fx,api,dt);
   else if(word==='增防'){if(p>=.33){a.statStages??={};a.statStages.defense=1;}}
   else if(word==='踏入'||word==='离开'){const ox=a.x,dest=word==='踏入'?as.E.x:190;
    a.gasPath={beat:s.gasStart,x:ox,y:a.y,dx:dest-ox,dy:0};a.x=mix(ox,dest,p);a.face=Math.sign(dest-ox)||a.face;if(live)a.walk=Math.abs(a.x-ox);}
   else if(word!=='旁观')return false;
  }
  if(g.at(-1)===e)environment(as,dt);return true;
 }
 function floor(as,time,api){const a=as.S;for(const z of a.gasZones||[]){if(a.gasClock<z.from||a.gasClock>=z.end)continue;const age=a.gasClock-z.from;
  if(a.gasClock<z.thin){const scale=.6+.4*clamp(age/170);sheet(api,'fog',((age+z.x*5)%830)/830,z.x,z.y-3,scale,scale);}
  else{const u=(a.gasClock-z.thin)/(z.end-z.thin);sheet(api,'residue',u,z.x,z.y);}}}
 function status(as,time,api){const a=as.S,t=time%780/780;for(const b of foes(as)){if(!b.body)continue;
  if(enhanced(b,a.gasClock))sheet(api,'sigil',t,b.body[0],b.bounds[1]-2);
  if(b.gasGraceUntil>a.gasClock)sheet(api,'clean',t,b.body[0]+4*b.face,b.body[1]-1,.65,.65);}
 }
 return {layout,apply,floor,status};
})();
