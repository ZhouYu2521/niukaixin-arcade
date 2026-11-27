// All extra targets, damage bonuses and shadow hands are selected from combat state.
const gengarArt=(()=>{
 const alive=a=>a&&!a.hidden&&a.hp>0,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/gengar-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/96,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*96,Math.floor(f/cols)*92,96,92,-48,-57,96,92);c.restore();}
 function layout(as,plan){const {S,E,B,C,F}=as;Object.assign(S,{x:86,y:108});if(E)Object.assign(E,{x:190,y:108,attack:82});
  if(B)Object.assign(B,{x:plan.branch===0?(plan.slot==='trait'?253:210):plan.slot==='skill'?187:126,y:plan.branch===0?116:119,attack:73});
  if(C)Object.assign(C,{x:plan.branch&&plan.slot==='trait'?51:plan.branch?200:257,y:91,attack:51});
  if(F)Object.assign(F,{x:75,y:89});if(plan.branch===1&&plan.slot==='skill'&&E)E.sleepUntil=4800;
  for(const a of Object.values(as))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function asleep(b,t){return b.mark==='睡眠'||b.asleep===true||b.butterSleep||((b.sleepSince??-Infinity)<=t&&(b.sleepEnd>t||b.sleepUntil>t||b.powderSleepUntil>t));}
 function confused(b,t){return b.mark==='混乱'||b.confused===true||b.batConfusion||b.waveConfusion||b.confusedUntil>t;}
 function abnormal(b,t){return asleep(b,t)||confused(b,t)||['中毒','冰冻','冰封','冻伤','灼伤','麻痹','减速','禁足','紧束','攻击下降','攻速下降'].includes(b.mark)
  ||b.poisoned||b.capVenom||b.nidoPoison||b.mukPoisonUntil>t||b.venomUntil>t||Object.values(b.poisons||{}).some(until=>until>t)||((b.poisonSince??-Infinity)<=t&&b.poisonUntil>t)
  ||b.burned||b.emberBurn||b.arcanineBurn||b.burnUntil>t||b.frozen||b.freezeUntil>t||b.paralyzed||b.paralysisUntil>t;}
 function wound(b,amount){if(!alive(b))return;const block=Math.min(amount,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-amount+block);}
 function fly(api,k,p,a,b,h,scale=1){const t=clamp(p);sheet(api,k,t,mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(Math.PI*t)*h,scale,scale);}
 function shadow(as,a,b,p,live,fx,api,dt,orb){
  if(!alive(b)||dist(a,b)>150)return;const at=.55,impact=a.ghostStart+at*dt,boost=!orb&&abnormal(b,impact),dir=Math.sign(b.x-a.x)||1;
  const extra=foes(as).filter(e=>e!==b&&dist(e,b)<=35).sort((u,v)=>dist(u,b)-dist(v,b))[0];
  a.face=dir;if(p>=at){wound(b,orb?18:boost?22:12);if(orb&&alive(b)&&!b.confusionImmune&&b.canConfuse!==false)b.confusedUntil=impact+1500;}
  if(p>=.69&&extra)wound(extra,7);
  if(!live)return;pose(a,p<.14?36:p<.30?39:p<.52?41:p<.69?43:46);
  fx.push(()=>{const src=a.hand,end=b.body;
   if(p<.32)sheet(api,'focus',ramp(p,0,.32),...src,dir);
   if(p>=.23&&p<at)fly(api,orb?'orb':'hex',ramp(p,.23,at),src,end,orb?5:2,boost?1.3:1);
   if(p>=at&&p<.80)sheet(api,orb||boost?'surge':'hit',ramp(p,at,.80),...end,dir);
   if(extra&&p>=at&&p<.69)fly(api,'hex',ramp(p,at,.69),end,extra.body,2,.8);
   if(extra&&p>=.69&&p<.89)sheet(api,'hit',ramp(p,.69,.89),...extra.body,dir,.8);
  });
 }
 function palms(as,a,b,p,live,fx,api,dt){
  if(!alive(b)||dist(a,b)>140)return;
  const time=a.ghostStart+.18*dt,count=1+Math.min(2,foes(as).filter(e=>dist(a,e)<=60&&asleep(e,time)).length);
  const xs=count===1?[0]:count===2?[-5,5]:[-7,0,7],hits=[.46,.58,.70];a.face=Math.sign(b.x-a.x)||a.face;
  if(live){pose(a,p<.12?48:p<.30?51:p<.59?54:57);if(p<.29)fx.push(()=>sheet(api,'focus',ramp(p,0,.29),...a.hand));}
  xs.forEach((x,i)=>{if(!alive(b))return;const hit=hits[i];
   if(p>=hit)wound(b,i===0?13:6);if(!live||p<hit-.21||p>hit+.25)return;
   fx.push(()=>{sheet(api,'hand',ramp(p,hit-.21,hit+.25),b.x+x,b.y,i%2?-1:1,i===0?1:.89);
    if(p>=hit&&p<hit+.15)sheet(api,'hit',ramp(p,hit,hit+.15),b.x+x,b.body[1],i%2?-.65:.65,.65);});
  });
 }
 function hypnosis(as,a,b,p,live,fx,api,dt,ally){
  const start=as.S.ghostStart,attack=b=>b.attack??baseProfiles[b.id][0][1];
  const eligible=b=>alive(b)&&!asleep(b,start)&&!b.sleepImmune&&b.canSleep!==false&&dist(a,b)<=135;
  const t=ally?(eligible(b)?b:null):foes(as).filter(eligible).sort((x,y)=>attack(y)-attack(x)||dist(a,x)-dist(a,y))[0];
  if(!t)return;const hit=.53;a.face=Math.sign(t.x-a.x)||a.face;
  if(p>=hit)t.sleepUntil=start+dt*hit+(ally?5000:2200);
  if(live){if(ally)a.frame=api.cel(a,p,hit,true);else pose(a,p<.18?36:p<.40?39:p<.59?41:45);
   fx.push(()=>{if(p<.3)sheet(api,'focus',ramp(p,.01,.30),...a.head);
    if(p>=.18&&p<hit)fly(api,'mist',ramp(p,.18,hit),a.head,t.head,4);
    if(p>=hit&&p<.82)sheet(api,'sleep',ramp(p,hit,.82),t.body[0],t.bounds[1]-2);});}
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==94)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(x=>x.includes(e))??[e];if(g[0]===e){s.ghostStart=s.ghostClock||0;s.ghostClock=s.ghostStart+p*dt;}
  if(alive(a)){
   const word=e.word;
   if(word==='暗影球'||word==='祸不单行')shadow(as,a,b,p,live,fx,api,dt,word==='暗影球');
   else if(word==='影掌')palms(as,a,b,p,live,fx,api,dt);
   else if(word==='催眠'||word==='催眠曲')hypnosis(as,a,b,p,live,fx,api,dt,word==='催眠曲');
   else if(word==='靠近'){const x=a.x;a.x=mix(x,as.E.x+20,p);a.face=-1;if(live)a.walk=Math.abs(a.x-x);}
   else if(word!=='旁观')return false;
  }
  if(live)for(const t of foes(as))if(asleep(t,s.ghostClock))t.frame=28+Math.floor(s.ghostClock/260)%4;return true;
 }
 function status(as,time,api){const s=as.S,t=time%800/800;
  for(const b of foes(as)){if(!b.body)continue;if(asleep(b,s.ghostClock))sheet(api,'sleep',t,b.body[0],b.bounds[1]-3);
   if(confused(b,s.ghostClock))sheet(api,'confuse',t,b.body[0],b.bounds[1]-3);}
 }
 return {apply,layout,status};
})();
