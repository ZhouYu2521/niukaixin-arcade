// Blade tiers follow actual hits. Wing cadence integrates time while the current target is hurting a nearby ally.
const scytherArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive),allies=as=>['A','F'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/scyther-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/164,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*164,Math.floor(f/cols)*118,164,118,-81,-62,164,118);c.restore();}
 function layout(as,plan){const {S,E,B,C,A}=as;Object.assign(S,{x:102,y:108});
  if(E)Object.assign(E,{x:129,y:107});if(B)Object.assign(B,{x:plan.branch===1&&plan.slot==='skill'?57:143,y:118});
  if(C)Object.assign(C,{x:plan.slot==='basic'?78:188,y:105});if(A)Object.assign(A,{x:116,y:113});
  for(const a of Object.values(as))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function wound(b,n){if(!alive(b))return 0;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;
  const loss=Math.min(b.hp,n-block);b.hp-=loss;return loss;}
 function blades(a){return [a.hand,[a.body[0]-4*a.face,a.body[1]+3]];}
 function edge(a,b){return [b.bounds[b.x>=a.x?0:2],b.body[1]];}
 function cut(a,b,p,live,fx,api,dt){if(!alive(b)||dist(a,b)>55)return;const at=.51,tier=a.scyTarget===b.key?Math.min(3,(a.scyTier||0)+1):1,boost=a.swordBuffUntil>a.scyStart+at*dt;
  const dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  if(p>=at){wound(b,[0,12,18,24][tier]*(boost?1.5:1));a.scyTarget=b.key;a.scyTier=tier;}
  if(!live)return;
  if(p<.1||p>.83)a.frame=0;
  else pose(a,p<.24?58:p<.37?59:p<at?60:p<.63?61:p<.70?62:65);
  if(p>=at&&p<at+.13)b.hit=ramp(p,at,at+.13);
  fx.push(()=>{
   const [x,y]=a.hand,t=edge(a,b),u=ramp(p,.22,at);if(p>.22&&p<.73)sheet(api,['','cut','deep','keen'][tier],ramp(p,.22,.73),mix(x,t[0],u),mix(y,t[1],u),dir);
   if(p>=at&&p<.76)sheet(api,boost||tier===3?'heavy':'hit',ramp(p,at,.76),...t,dir);});
 }
 function dance(a,p,live,fx,api,dt){if(p>=.45)a.swordBuffUntil=a.scyStart+.45*dt+1580;
  if(!live)return;if(p>.08&&p<.79){a.frame=0;a.spinCel=Math.round(8*ramp(p,.08,.79));}else a.frame=0;
  if(p>.13&&p<.77)fx.push(()=>sheet(api,'dance',ramp(p,.13,.77),...a.body,a.face));
 }
 function whirlwind(as,p,live,fx,api){
  const a=as.S,begin=.22,end=.76,q=ramp(p,begin,end);
  if(live){
   if(p<begin)pose(a,p<.09?0:p<.15?58:59);
   else if(p<end){a.frame=0;a.spinCel=Math.round(8*q);a.spinPhase=q;}
   else pose(a,p<.83?62:p<.89?65:0);
   if(p>.085&&p<begin)fx.push(()=>sheet(api,'shine',ramp(p,.085,begin),...a.hand,a.face));
   if(p>=begin&&p<end)fx.push(()=>sheet(api,'wheel',q,a.x,a.y-13,a.face));
  }
  for(const b of foes(as)){
   if(dist(a,b)>70)continue;
   const angle=Math.atan2((b.y-a.y)/.58,(b.x-a.x)*a.face);
   const radial=Math.hypot(b.x-a.x,(b.y-a.y)/.58);
   const hookLag=.94*(1-ramp(radial,19,64));
   const turn=((angle+1.22+hookLag)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
   const hit=begin+(end-begin)*(turn%Math.PI)/(2*Math.PI);
   if(p<hit)continue;
   wound(b,16);
   if(live&&p<hit+.16){
    b.hit=ramp(p,hit,hit+.16);
    fx.push(()=>sheet(api,'notch',b.hit,...b.body,Math.sign(b.x-a.x)||1));
   }
  }
 }
 function battle(as,g,live,fx,api,dt){
  const s=as.S,active=g.find(e=>e.from==='S'&&e.word==='翼扫'),main=active&&as[active.to],normal=620,fast=330;
  const chasing=g.filter(e=>e.word==='袭击').map(e=>[as[e.from],as[e.to]]).filter(([a,b])=>alive(a)&&alive(b)&&dist(a,b)<=40);
  const start=s.scyStart,end=s.scyClock;let cursor=start,level=s.scySwing??.4,last,enemyHit;
  const schedule=[];for(const [a,b] of chasing){for(let t=start+80;t<=end;t+=430)schedule.push({t,a,b});}schedule.sort((x,y)=>x.t-y.t);
  s.scyGuarded=null;const vulnerable=new Map();
  while(cursor<=end){
   const valid=alive(s)&&alive(main)&&dist(s,main)<=60,ally=vulnerable.get(main),guard=valid&&alive(ally)&&allies(as).includes(ally)&&dist(s,ally)<=60,period=guard?fast:normal;
   const clash=valid?cursor+(1-level)*period:Infinity,enemy=schedule[0]?.t??Infinity,next=Math.min(end,clash,enemy);
   if(valid)level+=(next-cursor)/period;cursor=next;
   if(enemy<=next+1e-7){const incoming=schedule.shift(),{a,b}=incoming;if(alive(a)&&alive(b)){
    const lost=wound(b,4);if(lost>0)vulnerable.set(a,b);enemyHit=incoming;}}
   if(clash<=next+1e-7&&valid){const dir=Math.sign(main.x-s.x)||s.face;s.face=dir;const victims=foes(as).filter(b=>(b.x-s.x)*dir>=0&&dist(s,b)<=60);
    for(const b of victims)wound(b,9);level=0;s.scyCount=(s.scyCount||0)+1;last={t:next,dir,victims,fast:guard};}
   if(cursor>=end-1e-7){const ally=vulnerable.get(main);if(alive(main)&&alive(ally)&&allies(as).includes(ally)&&dist(s,main)<=60&&dist(s,ally)<=60)s.scyGuarded={main,ally};break;}
  }
  s.scySwing=level;
  if(!live)return;
  if(alive(main)&&dist(s,main)<=60){s.face=Math.sign(main.x-s.x)||s.face;pose(s,level>.88?40:level>.62?39:level<.24?41:37);}
  if(enemyHit&&end-enemyHit.t<170){const q=(end-enemyHit.t)/170,att=enemyHit.a,b=enemyHit.b;att.face=Math.sign(b.x-att.x)||att.face;att.frame=api.cel(att,.46+q*.3,.5,false);
   fx.push(()=>sheet(api,'hit',q,...b.body,att.face*.68,.68));}
  if(last&&end-last.t<200){const q=(end-last.t)/200;fx.push(()=>{sheet(api,'wing',.18+.78*q,s.body[0]+3*last.dir,s.body[1],last.dir*1.49);
   for(const b of last.victims)if(b.body)sheet(api,last.fast?'heavy':'hit',q,...edge(s,b),last.dir*.8,.8);});}
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==123)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(group=>group.includes(e))??[e];
  if(g[0]===e){s.scyStart=s.scyClock||0;s.scyClock=s.scyStart+p*dt;s.scyGuarded=null;}
  if(g.some(o=>o.word==='翼扫'||o.word==='袭击')){if(e===g[0])battle(as,g,live,fx,api,dt);return true;}
  if(!alive(a))return true;const word=e.word;
  if(word==='劈开')cut(a,b,p,live,fx,api,dt);
  else if(word==='剑舞')dance(a,p,live,fx,api,dt);
  else if(word==='旋风刀')whirlwind(as,p,live,fx,api);
  else if(word==='远离'){const x=a.x;a.x=mix(x,164,p);a.face=Math.sign(164-x)||a.face;if(live)a.walk=Math.abs(a.x-x);}
  else if(word!=='旁观')return false;return true;
 }
 function status(as,time,api){const a=as.S,t=time%760/760;if(!alive(a)||!a.body)return;
  if(a.swordBuffUntil>a.scyClock)for(const pt of blades(a))sheet(api,'shine',t,...pt,a.face);
  if(a.scyGuarded){const {main,ally}=a.scyGuarded;if(!main.body||!ally.body)return;
   sheet(api,'ready',t,a.body[0]-6*a.face,a.body[1]-4,a.face);sheet(api,'ready',t,ally.body[0],ally.bounds[1]-3,.65,.65);}
 }
 return {apply,layout,status};
})();
