import {basicBodyContact} from './forest-combat.js';
import {addTerrainTrail} from './forest-branch-terrain.js';
import {positionDistance,skillDirection,offsetSkillPoint,skillTargetable,withinSkillShape} from './forest-skill-targets.js';

const shieldPools=['branchShield','shield','oathShield','escapeShield','chaliceShield','brokenShield','flexibleShield','foresightShield','clearShield','shellPool'];
const boosts=['attackStage','defenseStage','speedStage','accuracyStage','critStage'];
const timedBoosts=['branchBoostUntil','branchGuardUntil','branchHasteUntil'];
const living=units=>units.filter(skillTargetable);

export function safeRetreatPoint(actor,enemies,position){
  const start=position(actor),direction=actor.enemy?1:-1;
  const width=actor.view?.el?.parentElement?.offsetWidth||1200;
  const foes=living(enemies);
  if(!foes.some(u=>basicBodyContact(actor,u)))return null;
  const candidates=[0,35,-35].map(dy=>({
    x:Math.max(20,Math.min(width-20,start.x+direction*155)),
    y:Math.max(407,Math.min(574,start.y+dy))
  }));
  return candidates.find(p=>positionDistance(p,start)>=30&&foes.every(u=>!basicBodyContact(actor,u,p)&&positionDistance(p,position(u))>48))??null;
}
export function resolveSpecialBranch({key,hit,actor:a,target:t,clock,world,ops,schedule,pulse,position,targets,heal,basicStrike}){
 const enemies=living(a.enemy?world.team:world.foes),p=position(a),q=position(t);
 const dir=skillDirection(p,q,a.enemy?-1:1);
 const allies=living(a.enemy?world.foes:world.team);
 switch(key){
 case '2a':
   if(!t.boss)ops.relocate(t,offsetSkillPoint(p,dir,18),clock,true);
   pulse(hit,t,clock);return true;
 case '2b':
   t.seed={actor:a,allied:!a.enemy,next:clock+10,remaining:6,transferred:false};return true;
 case '61b':a.branchWetUntil=clock+40;return true;
 case '91b':
   a.branchHasteUntil=clock+40;a.branchExposedUntil=clock+40;return true;
 case '103a':
 case '135a':{
   const pool=[t,...enemies.filter(v=>v!==t&&positionDistance(p,position(v))<=hit.move.castRange)];
   for(let i=0;i<3;i++){const victim=pool[i%pool.length];schedule(clock,i*1.5,time=>pulse(hit,victim,time,{scale:1/3}),a);}
   return true;
 }
 case '113b':
   for(const ally of allies)if(positionDistance(p,position(ally))<=hit.move.geometry.area&&ally.condition)ops.clearStatus(ally,clock,ally.condition);
   return true;
 case '114b':addTerrainTrail(a,'dust',q,q,clock,35,45);return true;
 case '126a':
 case '144a':{
   const radius=hit.move.geometry.area||55;
   for(let i=0;i<4;i++)schedule(clock,8*i,time=>{
     for(const u of enemies.filter(v=>skillTargetable(v)&&positionDistance(q,position(v))<=radius)){
       pulse(hit,u,time,{scale:.25});
       if(key==='126a')ops.inflict(a,u,'burn',time,true);
     }
   },a);
   return true;
 }
 case '126b':
   pulse(hit,t,clock);
   for(const v of enemies)if(v!==t&&(position(v).x-q.x)*dir.x>0&&positionDistance(q,position(v))<=40)pulse(hit,v,clock,{scale:.5});
   return true;
 case '131b':
   for(const u of targets)pulse(hit,u,clock);
   addTerrainTrail(a,'ice',p,q,clock,35,18);return true;
 case '135b':
   pulse(hit,t,clock);ops.relocate(a,offsetSkillPoint(p,dir,-40),clock);
   if(positionDistance(position(a),q)>positionDistance(p,q))a.skillReady=Math.max(clock,(a.skillReady??clock)-15);
   return true;
 case '136b':{
   const center=position(a.branchPartner&&skillTargetable(a.branchPartner)?a.branchPartner:a);
   addTerrainTrail(a,'hoof',center,center,clock,35,45);return true;
 }
 case '143a':
   a.branchRestUntil=clock+30;a.sleepUntil=a.branchRestUntil;
   for(const offset of [10,20,30])schedule(clock,offset,time=>heal(a,a,a.max*.12,time),a);
   return true;
 case '143b':
   if(!a.branchDrummed&&a.hp>a.max/2){
     a.hp=Math.max(1,a.hp-Math.ceil(a.max/4));a.attackStage=Math.min(6,(a.attackStage||0)+3);a.branchDrummed=true;
   }
   return true;
 case '144b':
   for(const v of allies)if(v!==a&&(position(v).x-p.x)*(a.view?.facing??1)<=0&&positionDistance(p,position(v))<=90)v.branchHasteUntil=clock+40;
   return true;
 case '145a':
   pulse(hit,t,clock);
   if(a.familyWeather?.kind==='rain'&&a.familyWeather.until>clock){
     for(const u of enemies.filter(v=>v!==t&&positionDistance(q,position(v))<=75).slice(0,2))pulse(hit,u,clock,{scale:.5});
   }
   return true;
 case '146b':
 case '148a':
   for(const u of [...world.team,...world.foes])u.familyWeather={kind:key==='148a'?'rain':'sun',until:clock+80,owner:a,id:a.id};
   return true;
 case '148b':{
   const center=skillTargetable(a.branchPartner)?position(a.branchPartner):p;
   for(const u of enemies)if(positionDistance(center,position(u))<=65){pulse(hit,u,clock);ops.pushAt(u,a,26,center,clock);}
   return true;
 }
 case '149b':
   ops.relocate(a,offsetSkillPoint(q,dir,-8),clock);
   t.branchShield=Math.max(t.branchShield||0,Math.round(t.max*.22));return true;
 case '151a':{
   const friend=a.branchPartner;
   if(!skillTargetable(friend))return true;
   let passed=false;
   for(const stat of boosts)if(a[stat]>0){
     friend[stat]=Math.min(6,(friend[stat]||0)+a[stat]);a[stat]=0;passed=true;
   }
   a.branchPassedBoosts=true;
   if(!passed){friend.next=clock;friend.branchBonusBasic=true;}
   return true;
 }
 case '112a':
 case '136a':
 case '146a':
   for(const u of targets)pulse(hit,u,clock);
   ops.relocate(a,offsetSkillPoint(q,dir,-12),clock);
   if(key==='112a')basicStrike(t,clock);
   return true;

 case '17a':
   if(t!==a){t.branchHasteUntil=clock+35;t.next=clock+Math.max(0,t.next-clock)/1.35;}
   return true;
 case '24a':{
   const g=hit.move.geometry;
   const victims=enemies.filter(u=>!u.condition&&((p.x-position(u).x)*(u.view?.facing??(u.enemy?-1:1))>=0)&&withinSkillShape(position(u),p,q,dir,{kind:'cone',length:g.length||hit.move.castRange,angleDegrees:g.degrees||90}));
   victims.sort((x,y)=>positionDistance(p,position(x))-positionDistance(p,position(y)));
   for(const v of victims.slice(0,2))ops.inflict(a,v,'paralysis',clock,true);
   return true;
 }
 case '24b':
   for(let i=0;i<3;i++){const strike=time=>pulse(hit,t,time,{scale:.55});if(i)schedule(clock,8*i,strike,a);else strike(clock);}
   return true;
 case '34a':
   if(pulse(hit,t,clock)&&!t.boss)ops.pushAt(t,a,24,p,clock);
   return true;
 case '49b':{
   for(const u of enemies)if(withinSkillShape(position(u),p,q,dir,{kind:'cone',length:hit.move.castRange,angleDegrees:70}))pulse(hit,u,clock);
   ops.relocate(a,{x:p.x+(a.enemy?1:-1)*(hit.move.geometry.length||40)*2.5,y:p.y},clock);
   addTerrainTrail(a,'dust',p,position(a),clock,22,15);
   return true;
 }
 case '76b':
   pulse(hit,t,clock);a.next=Math.max(a.next||0,clock+15);
   return true;
 case '77b':
   ops.relocate(a,offsetSkillPoint(q,dir,-12),clock);
   pulse(hit,t,clock);addTerrainTrail(a,'hoof',p,p,clock,25,17);
   return true;
 case '78b':
   a.branchHasteUntil=clock+35;a.branchMoveSpeedUntil=clock+35;
   return true;
 case '89b':pulse(hit,t,clock,{scale:t.condition==='poison'?1.5:1});return true;
 case '101b':a.branchMeleeGuardUntil=clock+35;return true;
 case '105b':
   pulse(hit,t,clock);
   schedule(clock,2,time=>pulse(hit,t,time),a);
   schedule(clock,4,time=>{if(pulse(hit,t,time)&&!t.boss)t.rootedUntil=time+12;},a);
   return true;
 case '65b':{
   const safe=safeRetreatPoint(a,enemies,position);
   if(safe)ops.relocate(a,safe,clock);else a.skillReady=clock;
   return true;
 }
 case '67b':{
   if(!pulse(hit,t,clock))return true;
   let extra=Math.max(1,Math.round(a.attack*.5));
   for(const pool of shieldPools)if(t[pool]>0&&extra>0){const loss=Math.min(t[pool],extra);t[pool]-=loss;extra-=loss;}
   return true;
 }
 case '107b':{
   const last=a.branchLastHurt;
   if(last?.actor===t&&pulse(hit,t,clock)&&skillTargetable(t))pulse(hit,t,clock,{fixed:last.amount});
   return true;
 }
 case '110b':
   if(!pulse(hit,t,clock))return true;
   if(boosts.some(k=>t[k]>0)||timedBoosts.some(k=>t[k]>clock))t.branchBuffClearedUntil=clock+15;
   for(const k of boosts)if(t[k]>0)t[k]=0;
   for(const k of timedBoosts)if(t[k]>clock)t[k]=clock;
   return true;
 case '122a':{
   const front={x:t.view?.facing??(t.enemy?-1:1),y:0},point=offsetSkillPoint(q,front,12);
   t.skillWall?.view?.remove();
   const across={x:-front.y,y:front.x},origin=offsetSkillPoint(point,across,-45);
   const view=ops.drawZone?.({cast:hit,began:clock,origin,aim:point,direction:across,shape:{kind:'line',length:90,width:5},rule:{status:'wall'}});
   schedule(clock,40,()=>view?.remove());
   t.skillWall={point,direction:front,until:clock+40,view};
   return true;
 }
 case '127b':{
   const other=enemies.filter(u=>u!==t&&positionDistance(q,position(u))<=(hit.move.geometry.area||70)).sort((x,y)=>positionDistance(q,position(x))-positionDistance(q,position(y)))[0];
   if(other&&!t.boss&&!t.knockbackImmune&&!t.statue){
     const landing=position(other);
     ops.relocate(t,landing,clock,true);pulse(hit,other,clock);
   }
   pulse(hit,t,clock);return true;
 }
 default:return false;
 }
}
