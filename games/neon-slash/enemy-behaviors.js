import {pacedMobProfile} from './enemy-attack-timing.js?v=attack-pacing-30';
import {MELEE_REACTION,managedMelee,meleeReadiness,observeMeleeTarget,clearMeleeReadiness,meleeTargetHeading,alignMeleeHeading,prepareMeleeAttack} from './enemy-melee-readiness.js?v=melee-reaction-2';
import {emitCombatSound} from './combat-audio-events.js?v=combat-audio-1';
import {rangedPursuitTarget} from './enemy-pursuit.js?v=pursuit-1';
import {boundedWorldX} from './world-bounds.js?v=corner-hit-1';
import {finishEnemyLocomotion} from './enemy-locomotion.js?v=enemy-free-roam2-melee-reaction-1-attack-pacing-30';
import {spacedMobDestination,retreatDestination,meleeApproachDestination} from './enemy-movement.js?v=enemy-free-roam2-stall-28';
import {mobFormationTarget} from './enemy-formation.js?v=enemy-free-roam2';
import {enemyAttachment,enemyEmitter,enemyEmitterName,projectileVisualHeight} from './enemy-attachments.js?v=enemy-free-roam2-attack-pacing-30';
import {tacticProfile,tacticalState,chooseTactic} from './enemy-tactics.js';
import {arenaBounds,canStartThreat,threatClass} from './enemy-director.js?v=enemy-free-roam2';
// Gameplay abilities reuse the current baked poses with a shared playback map:
// readable anticipation, then faster release. Source event frames stay fixed.
// Added projectile/heal/area effects are gameplay timings, not art acceptance.
export const MOB_BEHAVIORS = {
 pipe:{role:'近战压迫',speed:108,range:176,preferred:150,cooldown:.85,attacks:[
  {name:'钢管直击',kind:'melee',duration:4/3,times:[.4],range:182,lane:34,damage:12},
  {name:'横扫封路',kind:'melee',duration:4/3,times:[.5],range:195,lane:65,damage:16}]},
 dual:{role:'侧翼连击',speed:158,range:175,preferred:135,cooldown:1.15,attacks:[
  {name:'贴身快切',kind:'melee',duration:4/3,times:[.4],range:178,lane:36,damage:10},
  {name:'反手追斩',kind:'melee',duration:4/3,times:[.5],range:190,lane:43,damage:14}]},
 shield:{role:'正面防守',speed:78,range:175,preferred:155,cooldown:1.3,attacks:[
  {name:'盾击反压',kind:'melee',duration:1.1667,times:[.53],range:185,lane:45,damage:16},
  {name:'警棍反击',kind:'melee',duration:1.3333,times:[.43],range:190,lane:36,damage:18}]},
 charger:{role:'直线冲撞',speed:126,range:440,preferred:190,cooldown:1.8,attacks:[
  {name:'锁线冲撞',kind:'charge',duration:1.3667,times:[.4],range:100,lane:33,damage:22,prep:.55,move:[.1,.4,300]},
  {name:'蓄力重拳',kind:'melee',duration:2.4,times:[.8],range:175,lane:42,damage:25}]},
 gunner:{role:'远程点射 / 连射',speed:100,range:640,preferred:420,minRange:260,cooldown:1.4,attacks:[
  {name:'瞄准点射',kind:'bullet',duration:26/30,times:[1/3],lock:.16,damage:14,speed:570},
  {name:'三发压制',kind:'bullet',duration:2,times:[1.03,1.2,1.37],lock:.8,damage:10,speed:520}]},
 drone:{role:'侧移火力',speed:132,range:590,preferred:350,minRange:200,cooldown:1.65,attacks:[
  {name:'扇形散射',kind:'fan',duration:26/30,times:[1/3],lock:.16,damage:10,speed:390},
  {name:'锁线脉冲',kind:'beam',duration:2,times:[1.13],lock:.75,damage:22,range:650,lane:24}]},
 hammer:{role:'范围重击',speed:70,range:235,preferred:175,cooldown:2,attacks:[
  {name:'重锤横扫',kind:'melee',duration:1.3333,times:[.47],range:235,lane:65,damage:22},
  {name:'震地冲击',kind:'slam',duration:1.3333,times:[.47],radius:200,lane:60,damage:26}]},
 bomber:{role:'抛物线区域封锁',speed:94,range:650,preferred:440,minRange:280,cooldown:2.1,attacks:[
  {name:'定点手雷',kind:'bomb',duration:2.7,times:[1.1],lock:.72,damage:25,radius:100,flight:.72,fuse:.45},
  {name:'散布投弹',kind:'bombs',duration:5/3,times:[.6],lock:.5,damage:18,radius:72,flight:.8,fuse:.55}]},
 hook:{role:'中距离控制',speed:95,range:410,preferred:285,cooldown:1.8,attacks:[
  {name:'链钩横扫',kind:'melee',duration:4/3,times:[.43],range:225,lane:50,damage:16},
  {name:'抛钩拖拽',kind:'hook',duration:4/3,times:[.43],lock:.25,damage:14,speed:660,range:430}]},
 repair:{role:'治疗支援',speed:104,range:135,preferred:280,minRange:200,cooldown:1.6,attacks:[
  {name:'扳手自卫',kind:'melee',duration:1.3333,times:[.33],range:160,lane:38,damage:10},
  {name:'维修同伴',kind:'heal',duration:1.3333,times:[.33,.65,.95],range:240,heal:.05}]},
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*2);
export function attackProfile(e){const cfg=MOB_BEHAVIORS[e.type];return cfg&&pacedMobProfile(e,tacticProfile(e.type,e.ai?.tactic,cfg)??cfg.attacks[Number((e.ai?.action??e.action).slice(-1))-1],e.ai?.timing?.sourceDuration);}
export function cancelMobAbility(e){const s=tacticalState(e);clearMeleeReadiness(e,true);if(e.ai||s.pendingFollow){s.recover=Math.max(s.recover,.55);s.guardDelay=.25;e.wait=Math.max(e.wait??0,.55);}s.pendingFollow=false;e.ai=null;e.guard=false;}
export function startMobAttack(b,e,action,target=null,{chain=false,tactic=null}={}){
 const raw=tacticProfile(e.type,tactic,MOB_BEHAVIORS[e.type])??MOB_BEHAVIORS[e.type].attacks[Number(action.slice(-1))-1],p=pacedMobProfile(e,raw,b.atlas[e.type]?.clips[action]?.duration),s=tacticalState(e);
 clearMeleeReadiness(e,true);
 s.approachLane=null;s.blockedApproach=0;
 e.facing=(target?.x??b.x)>=e.x?1:-1;
 const [left,right]=arenaBounds(b,e),motion=b.mobDirector?.motion;
 const lead=p.predict?clamp((motion?.vx??0)*p.predict,-95,95):0;
 e.ai={action,tactic,timing:p.timing??null,attackFacing:e.facing,events:[],aimX:clamp(target?.x??b.x+lead,left,right),aimY:target?.y??b.y,targetId:target?.id??null,prep:p.prep??0,prepTotal:p.prep??0,chain,originX:e.x,originY:e.y,didHit:false,threatClass:threatClass(p),lastRelease:p.times.at(-1)};
 if(e.type==='gunner'&&b.enemyMark&&!b.enemyMark.consumerId){e.ai.aimX=b.enemyMark.x;e.ai.aimY=b.enemyMark.y;e.ai.usingMark=true;b.enemyMark.consumerId=e.id;}
 if(tactic){s.cooldowns[tactic]=p.cooldown;s.repeats=s.last===tactic?s.repeats+1:1;s.last=tactic;}
 if(p.kind==='charge'){e.ai.advanceLeft=Math.min(p.move[2],Math.max(0,Math.abs(e.ai.aimX-e.x)-65));e.ai.advanceSpeed=MOB_BEHAVIORS[e.type].speed;}
 s.state=e.ai.prep>0?'prepare':'commit';s.queueAge=0;s.pendingFollow=false;
 if(p.kind==='heal')e.repairCooldown=p.cooldown??6;
 e.action=e.ai.prep>0||e.ai.advanceLeft>0?'walk':action;e.t=0;e.guard=false;e.attackDone=false;e.attackN++;
}
function moveTo(b,e,x,y,speed,dt){
 const [left,right]=arenaBounds(b,e);x=clamp(x,left,right);
 const dx=x-e.x,dy=y-e.y,length=Math.hypot(dx,dy*2)||1;
 if(Math.abs(dx)+Math.abs(dy)>.5)e.locomoting=true;
 e.x=boundedWorldX(e.x,dx/length*Math.min(speed*dt,length));
 e.y=clamp(e.y+dy/length*Math.min(speed*dt,length),520,638);
 // Heading belongs to the caller's turn controller. A small X correction
 // during a depth step must not bypass its deadzone or delayed turn.
}
function injuredAlly(b,e){return b.living.filter(a=>a!==e&&!a.boss&&a.hp<a.maxHP*.85&&dist(a,e)<650).sort((a,z)=>a.hp/a.maxHP-z.hp/z.maxHP||a.id-z.id)[0];}
function melee(b,e,p,oldX=e.x){
 const dx=(b.x-e.x)*e.facing,cross=(b.x-oldX)*e.facing,g=meleeGeometry(e,p);
 if((b.y>g.top&&b.y<g.bottom&&b.x>=g.left&&b.x<=g.right)||Math.abs(b.y-e.y)<p.lane&&p.kind==='charge'&&cross>=0&&dx<=0){const hit=b.hurt(p.damage+b.stageIndex*1.5,e.x-e.facing*5);if(e.ai)e.ai.didHit||=hit;}
}
export function projectileVectors(e,p,index=null){
 const ai=e.ai,source=enemyEmitter(e,p.kind),x=source.x,y=e.y,dx=ai.aimX-x,dy=ai.aimY-y,angle=Math.atan2(dy,dx),speed=p.speed??1;
 if(p.kind==='fan')return [-1,0,1].map(n=>({x,y,sourceY:source.y,vx:Math.cos(angle+n*(p.fanAngle??.15))*speed,vy:Math.sin(angle+n*(p.fanAngle??.15))*speed}));
 if(p.spreadLanes)return (index===null?p.spreadLanes:[p.spreadLanes[index]]).map(offset=>{const a=Math.atan2(ai.aimY+offset-y,dx);return {x,y,sourceY:source.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed};});
 return [{x,y,sourceY:source.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed}];
}
export function bombTargets(b,e,p){const [left,right]=arenaBounds(b,e);return (p.kind==='bombs'?(p.offsets??[-120,0,120]):[0]).map(offset=>({x:clamp(e.ai.aimX+offset,left,right),y:clamp(e.ai.aimY+(offset?Math.sign(offset)*22:0),515,643),radius:p.radius,laneRadius:p.radius*.48}));}
export function meleeGeometry(e,p,travel=false){
 const origin=travel&&p.kind==='charge'?e.ai.originX:e.x,reach=p.range+(travel&&p.kind==='charge'?Math.min(p.move[2],Math.max(0,Math.abs(e.ai.aimX-e.ai.originX)-65)):0);
 const a=origin-e.facing*25,z=origin+e.facing*reach;return {left:Math.min(a,z),right:Math.max(a,z),top:e.y-p.lane,bottom:e.y+p.lane};
}
function fire(b,e,p,index=0){
 const vectors=projectileVectors(e,p,index),ground=p.kind==='wave';
 for(const v of vectors){
  const launchHeight=ground?8:e.y-v.sourceY,targetHeight=ground?8:95;
  b.projectiles.push({kind:p.kind==='hook'?'hook':ground?'groundWave':e.type==='drone'?'pulse':'bullet',enemy:true,ownerId:e.id,x:v.x,y:ground?e.y-8:v.sourceY,start:v.x,startY:ground?e.y-8:v.sourceY,vx:v.vx,vy:v.vy,damage:p.damage+b.stageIndex*1.5,range:p.range??850,traveled:0,life:2.4,hit:[],floorY:v.y,startFloorY:v.y,visualAge:0,height:targetHeight,launchHeight,targetHeight,aimDistance:Math.hypot(e.ai.aimX-v.x,e.ai.aimY-v.y),threatClass:threatClass(p),pull:p.pull,slow:p.slow});
 }
 if(!ground&&p.kind!=='hook'){
  const source=enemyEmitter(e,p.kind);b.fx.push({kind:'enemyMuzzle',ownerId:e.id,action:e.action,socket:'muzzle',x:source.x,y:source.y,life:.08});
 }
 if(ground){const source=enemyEmitter(e,p.kind);b.fx.push({kind:'enemyImpact',x:source.x,y:source.y,life:.14});}
}
function toss(b,e,p,target){
 const source=enemyEmitter(e,p.kind);
 b.projectiles.push({kind:'grenade',enemy:true,ownerId:e.id,x:source.x,y:source.y,startX:source.x,startY:source.y,targetX:target.x,targetY:target.y,age:0,flight:p.flight,life:p.flight+.1,damage:p.damage+b.stageIndex*1.5,radius:p.radius,fuse:p.fuse,mine:p.kind==='mine',threatClass:'heavy'});
}
export function addEnemyArea(b,options){
 const delay=options.delay??0;
 b.hazards.push({kind:'blast',age:0,life:delay+.32,delay,done:false,laneRadius:60,color:'#ff985a',...options});
}
function repairEffect(e,ally,life,color){
 const source=enemyEmitter(e,'heal'),target=enemyAttachment(ally,'torso');
 return {kind:'repairBeam',ownerId:e.id,action:e.action,socket:'emitter',targetId:ally.id,targetSocket:'torso',x:source.x,y:source.y,endX:target.x,endY:target.y,life,color};
}
function deliver(b,e,p,index=0){
 const cue=['bullet','fan','beam'].includes(p.kind)?'gun':['melee','hook','wave'].includes(p.kind)?'enemySwing':p.kind==='slam'?'heavySwing':null;if(cue)emitCombatSound(b,cue,{x:e.x,gain:.8});
 if(p.kind==='melee')melee(b,e,p);
 if(['bullet','hook','fan','wave'].includes(p.kind))fire(b,e,p,index);
 if(['bomb','bombs','mine'].includes(p.kind))for(const target of bombTargets(b,e,p))toss(b,e,p,target);
 if(p.kind==='slam'){const source=enemyEmitter(e,p.kind);addEnemyArea(b,{kind:'shockwave',x:source.x,y:e.y,radius:p.radius,laneRadius:p.lane,delay:.3,damage:p.damage+b.stageIndex*1.5,sourceX:e.x,ownerId:e.id});b.fx.push({kind:'enemyImpact',x:source.x,y:source.y,life:.14});}
 if(p.kind==='beam'){
  const source=enemyEmitter(e,p.kind),x=source.x,y=e.y,dx=e.ai.aimX-x,dy=e.ai.aimY-y,len=Math.hypot(dx,dy)||1,ex=x+dx/len*p.range,ey=y+dy/len*p.range;
  const targetHeight=95,sourceHeight=e.y-source.y,endHeight=sourceHeight+(targetHeight-sourceHeight)*p.range/len;
  b.fx.push({kind:'enemyBeam',ownerId:e.id,action:e.action,socket:'muzzle',x,y:source.y,endX:ex,endY:ey-endHeight,life:.22,color:'#ff729c'});
  if(sweptContact({x,y},{x:ex,y:ey},{x:b.x,y:b.y},30,p.lane))b.hurt(p.damage+b.stageIndex*1.5,e.x);
 }
 if(p.kind==='mark'){b.enemyMark={x:e.ai.aimX,y:e.ai.aimY,life:2.5,sourceId:e.id,consumerId:null};for(const g of b.living.filter(g=>g.type==='gunner'&&!g.ai))g.wait=Math.min(g.wait,.25);}
 if(p.kind==='barrier'){const ally=b.living.find(a=>a.id===e.ai.targetId&&!a.boss&&a!==e);if(ally&&dist(ally,e)<240){ally.barrier=Math.max(ally.barrier??0,ally.maxHP*p.shield);ally.barrierTime=4;ally.repairLock=2;b.fx.push(repairEffect(e,ally,.4,'#8cdfff'));}}
 if(p.kind==='heal'){
  const ally=b.living.find(a=>a.id===e.ai.targetId&&!a.boss&&a!==e);
  if(ally&&dist(ally,e)<p.range){const amount=Math.min(ally.maxHP-ally.hp,ally.maxHP*p.heal);if(amount<=0)return;ally.hp+=amount;ally.repairLock=2;b.fx.push(repairEffect(e,ally,.3,'#8fffba'),{kind:'number',x:ally.x,y:ally.y-150,text:'+'+Math.round(amount),life:.8,color:'#8fffba'});}
 }
}
export function stepMob(b,e,dt){
 const fromX=e.x,fromY=e.y,fromFacing=e.facing;
 try{return stepMobAI(b,e,dt);}finally{finishEnemyLocomotion(e,dt,fromX,fromY,fromFacing);}
}
function stepMobAI(b,e,dt){
 const cfg=MOB_BEHAVIORS[e.type];if(!cfg)return;
 const s=tacticalState(e);meleeReadiness(e);e.locomoting=false;e.repairCooldown=Math.max(0,(e.repairCooldown??0)-dt);
 if(e.ai&&e.ai.action!==e.action&&!(e.ai.prep>0||e.ai.advanceLeft>0))cancelMobAbility(e);
 if(e.action.startsWith('attack')||e.ai?.prep>0||e.ai?.advanceLeft>0){
  if(!e.ai){const t=e.t;startMobAttack(b,e,e.action);e.t=t;}
  const p=attackProfile(e),ai=e.ai;
  if(ai.prep>0){
   const used=Math.min(dt,ai.prep),direction=ai.attackFacing??e.facing;if(p.retreat)e.x=boundedWorldX(e.x,-direction*p.retreat*used/ai.prepTotal);
   ai.prep=Math.max(0,ai.prep-dt);e.t=0;s.state='prepare';if(ai.prep===0){e.action=ai.advanceLeft>0?'walk':ai.action;e.facing=direction;}return;
  }
  if(ai.advanceLeft>0&&e.action==='walk'){
   // Use the existing full walking cycle for the approach, then play the
   // original attack at its native timing from the planted position.
   const before=e.x,direction=ai.attackFacing??e.facing;
   e.x=boundedWorldX(e.x,direction*Math.min(ai.advanceLeft,ai.advanceSpeed*dt));
   ai.advanceLeft=Math.max(0,ai.advanceLeft-Math.abs(e.x-before));e.t=0;e.facing=direction;s.state='advance';
   if(ai.advanceLeft<1e-6||Math.abs(e.x-before)<1e-9){ai.advanceLeft=0;e.action=ai.action;}
   return;
  }
  s.state=p.lock!==undefined&&e.t<p.lock?'aim':'commit';
  if(p.lock!==undefined&&e.t<p.lock&&!p.predict&&!ai.usingMark&&(b.x-e.x)*e.facing>30){ai.aimX=b.x;ai.aimY=b.y;}
  for(let i=0;i<p.times.length;i++)if(e.t+1e-9>=p.times[i]&&!ai.events.includes(i)){ai.events.push(i);if(p.kind==='charge')melee(b,e,p);else deliver(b,e,p,i);if(b.mobDirector&&threatClass(p)!=='support')b.mobDirector.lastRelease={time:b.mobDirector.time,group:threatClass(p)};}
  e.attackDone=ai.events.filter(v=>Number.isInteger(v)).length===p.times.length;
  const duration=p.timing?p.duration:b.atlas[e.type]?.clips[e.action]?.duration??p.duration;
  if(e.t>=duration){
   const follow=e.type==='dual'&&e.action==='attack1'&&!ai.chain&&Math.abs(b.x-e.x)<180&&Math.abs(b.y-e.y)<32&&(b.x-e.x)*e.facing>0;
   s.missed=!ai.didHit;s.state='recover';s.recover=threatClass(p)==='heavy'?.85:.3;s.guardDelay=.3;
   if(e.type==='gunner'){s.shots++;if(s.shots%3===0)s.reload=1.1;}
   if(e.type==='dual'||e.type==='drone'||e.type==='gunner'&&s.reload>0){s.reposition=.65;s.repositionX=e.x-e.facing*(e.type==='dual'?60:75);s.repositionY=clamp(e.y+s.flankSide*35,520,638);}
   e.ai=null;e.guard=false;e.action='walk';e.t=0;e.wait=cfg.cooldown+b.run.random()*.35+(s.missed&&threatClass(p)==='heavy'?.3:0);
   if(follow){s.pendingFollow=true;s.reposition=0;s.followUntil=(b.mobDirector?.time??0)+.55;s.comboFacing=e.facing;e.wait=0;s.recover=0;}
  }
  return;
 }
 const dx=b.x-e.x,distance=Math.abs(dx),lane=Math.abs(b.y-e.y),side=managedMelee(e)?meleeTargetHeading(e,b.x):dx>=0?1:-1;
 observeMeleeTarget(b,e,cfg,dt);
 e.wait-=dt;e.guard=false;
 if(s.recover>0||s.reload>0){clearMeleeReadiness(e);s.state=s.reload>0?'reload':'recover';return;}
 if(s.reposition>0&&managedMelee(e)&&(distance>cfg.range+70||lane>75||(b.x-e.x)*e.facing<-40&&distance>100))s.reposition=0;
 if(s.reposition>0){clearMeleeReadiness(e);const heading=Math.abs(s.repositionX-e.x)>12?Math.sign(s.repositionX-e.x):e.facing,available=alignMeleeHeading(e,heading,dt);s.reposition-=available;if(available>0){s.state='reposition';moveTo(b,e,s.repositionX,s.repositionY,cfg.speed,available);if(!managedMelee(e))e.facing=side;}return;}
 // Shield faces the player while defending; other melee turn toward their
 // actual movement route below, so a flank doesn't request two opposite turns.
 if(e.type==='shield'){
  const available=alignMeleeHeading(e,side,dt);if(available<=1e-9)return;dt=available;
  e.guard=e.toughness>0&&s.guardDelay<=0&&distance<380;
 }else if(!managedMelee(e))e.facing=side;
 // Keep a selected rear ally while crossing its X coordinate. Dropping cover
 // at exact equality made the shield alternate cover / pursuit every frame.
 const rear=a=>a!==e&&['gunner','bomber','repair'].includes(a.type);
 const behind=b.living.find(a=>a.id===s.coverId&&rear(a)&&Math.abs(a.x-e.x)<650&&(a.x-b.x)*side< -80)
  ??b.living.find(a=>rear(a)&&Math.abs(a.x-e.x)<420&&(a.x-e.x)*side< -20);
 s.coverId=e.type==='shield'?behind?.id:null;
 const formation=mobFormationTarget(b,e,cfg),selfDefense=distance<90&&lane<24,rejoinX=rangedPursuitTarget(b,e,cfg);
 let plan=rejoinX!==null||formation?.routing&&formation.state!=='surround-close'&&!selfDefense?null:chooseTactic(b,e,cfg);
 if(e.type==='dual'&&s.pendingFollow&&!formation?.routing){
  if((b.mobDirector?.time??0)>s.followUntil||lane>32||distance>180||(b.x-e.x)*s.comboFacing<=0)s.pendingFollow=false;
  else plan={id:'follow',score:20,target:null};
 }
 if(e.wait<=0&&plan){const raw=tacticProfile(e.type,plan.id,cfg),p=pacedMobProfile(e,raw,b.atlas[e.type]?.clips[raw.clip]?.duration);s.state='queue';s.queueAge+=dt;
  if(managedMelee(e)&&['melee','charge','slam','wave','hook'].includes(p.kind)&&!prepareMeleeAttack(e,plan.id,side,dt))return;
  if(canStartThreat(b,e,p,attackProfile)){startMobAttack(b,e,p.clip,plan.target,{tactic:plan.id,chain:plan.id==='follow'});return;}
  if(managedMelee(e)&&['melee','charge','slam','wave','hook'].includes(p.kind)){
   const space=spacedMobDestination(b,e,e.x,e.y);
   if(Math.abs(space.x-e.x)>12){clearMeleeReadiness(e);s.reposition=.65;s.repositionX=e.x;s.repositionY=clamp(e.y+(e.y>615?-1:e.y<545?1:e.id%2?1:-1)*32,520,638);}
   return;
  }
 }
 clearMeleeReadiness(e);
 if(managedMelee(e)&&distance<=MELEE_REACTION.headingDeadzone&&lane<18){alignMeleeHeading(e,e.facing,dt);s.state='watch';return;}
 const preferred=e.type==='charger'&&distance<225?145:e.type==='shield'?140:cfg.preferred;
 let targetX=b.x-side*preferred,targetY=clamp(b.y+((e.id%3)-1)*20,520,638);s.state=plan?'queue':'approach';
 const ranged=cfg.minRange!==undefined;
 if(e.type==='dual'&&!formation){
  const desiredSide=s.flankSide,flankY=clamp(b.y+desiredSide*48,520,638),behindX=b.x-b.facing*150;
  if(!s.flankStage&&distance>220)s.flankStage='around';
  if(s.flankStage==='around'){
   s.state='flank';targetX=behindX;targetY=flankY;
   if(Math.abs(e.x-behindX)<45)s.flankStage='align';
  }
  if(s.flankStage==='align'||distance<=220&&s.flankStage!=='around'){s.state='align';targetY=clamp(b.y+desiredSide*12,520,638);if(lane<24)s.flankStage=null;}
 }
 if(e.type==='shield'&&behind){s.state='cover';targetX=behind.x+side*185;targetX=side<0?Math.max(targetX,b.x+140):Math.min(targetX,b.x-140);targetY=clamp(behind.y,520,638);}
 if(e.type==='repair'&&s.supportId){const ally=b.living.find(a=>a.id===s.supportId);if(ally){s.state='support';targetX=ally.x-side*185;targetX=side<0?Math.max(targetX,b.x+270):Math.min(targetX,b.x-270);targetY=ally.y;}}
 if(e.type==='drone'){s.state='strafe';targetY=clamp(b.y+s.flankSide*45,520,638);if(Math.abs(e.y-targetY)<8)s.flankSide*=-1;}
 const retreatX=ranged?retreatDestination(e,distance,e.type==='drone'?230:cfg.minRange,b.x,side):null;
 if(retreatX!==null){s.state='retreat';targetX=retreatX;}
 else if(ranged&&distance>cfg.minRange&&distance<cfg.range-60&&s.state!=='support')targetX=e.x;
 if(e.type==='hook'){const withdrawX=retreatDestination(e,distance,160,b.x,side);if(withdrawX!==null){s.state='withdraw';targetX=withdrawX;}}
 if(e.type==='repair'&&!b.living.some(a=>a!==e&&!a.boss)){targetX=b.x-side*125;targetY=b.y;s.state='self-defense';}
 if(formation&&!(e.type==='shield'&&behind&&!formation.routing)){targetX=formation.x;targetY=formation.y;if(formation.routing||!plan)s.state=formation.state;}
 if(rejoinX!==null){targetX=rejoinX;s.state='pursue';}
 const [left,right]=arenaBounds(b,e);
 if(ranged&&(targetX<left+10||targetX>right-10)){targetX=clamp(targetX,left+10,right-10);targetY=clamp(b.y+s.flankSide*55,520,638);s.state='side-escape';}
 ({x:targetX,y:targetY}=managedMelee(e)&&!plan
  ?meleeApproachDestination(b,e,targetX,targetY,dt,!!formation?.routing):spacedMobDestination(b,e,targetX,targetY));
 if(Math.abs(targetX-e.x)>12||Math.abs(targetY-e.y)>(s.approachLane?2:8)){const facing=e.facing,backward=(targetX-e.x)*facing<0,heading=Math.abs(targetX-e.x)>12?Math.sign(targetX-e.x):facing;
  const available=e.type==='shield'?dt:alignMeleeHeading(e,heading,dt);if(available<=1e-9)return;
  moveTo(b,e,targetX,targetY,cfg.speed*(1+b.stageIndex*.015),available);if(e.type==='shield'){e.facing=facing;if(backward&&e.locomoting)e.guard=false;}else if(!managedMelee(e))e.facing=side;
 }else if(managedMelee(e)&&e.type!=='shield')alignMeleeHeading(e,side,dt);
}
export function sweptContact(from,to,target,rx=30,ry=24){
 const vx=(to.x-from.x)/rx,vy=(to.y-from.y)/ry,tx=(target.x-from.x)/rx,ty=(target.y-from.y)/ry;
 const t=clamp((tx*vx+ty*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(tx-vx*t,ty-vy*t)<=1;
}
export function stepEnemyProjectile(b,p,dt){
 if(p.life<=0)return;
 if(p.kind==='grenade'){
  p.age+=dt;const t=clamp(p.age/p.flight,0,1);p.x=p.startX+(p.targetX-p.startX)*t;p.y=p.startY+(p.targetY-p.startY)*t-Math.sin(t*Math.PI)*155;p.life-=dt;
  if(t>=1){p.life=0;addEnemyArea(b,{kind:p.mine?'mine':'blast',x:p.targetX,y:p.targetY,radius:p.radius,laneRadius:p.radius*.48,delay:p.fuse,armDelay:p.fuse,triggered:false,life:p.mine?4:p.fuse+.32,damage:p.damage,sourceX:p.startX,ownerId:p.ownerId});}return;
 }
 if(p.kind==='hook'&&!b.living.some(e=>e.id===p.ownerId&&e.action==='attack2'&&e.stun<=0)){p.life=0;return;}
 p.visualAge=(p.visualAge??0)+dt;
 const speed=Math.hypot(p.vx,p.vy),remaining=Math.max(0,p.range-(p.traveled??Math.abs(p.x-p.start))),used=Math.min(dt,p.life,remaining/(speed||1));
 const from={x:p.x,y:p.floorY};p.x+=p.vx*used;p.floorY+=p.vy*used;p.life-=dt;p.traveled=(p.traveled??0)+speed*used;p.y=p.floorY-projectileVisualHeight(p);
 if(used>0&&sweptContact(from,{x:p.x,y:p.floorY},{x:b.x,y:b.y},30,p.kind==='groundWave'?23:24)){
  const hit=b.hurt(p.damage,from.x);p.life=0;
  if(hit&&p.kind==='hook'){const owner=b.living.find(e=>e.id===p.ownerId);if(owner&&b.run.hp>0){
   if((p.pull??105)>0){const distance=Math.min(p.pull??105,Math.max(0,Math.abs(owner.x-b.x)-100));b.enemyPull={x:b.x+Math.sign(owner.x-b.x)*distance,y:b.y,life:distance/500};}
   if(p.slow)b.enemySlow=p.slow;
  }}
 }
 if(p.traveled+1e-8>=p.range)p.life=0;
}
export function stepEnemyAreas(b,dt){
 for(const h of b.hazards){h.age+=dt;h.life-=dt;
  if(h.kind==='mine'&&!h.triggered){if(h.age>=h.armDelay&&Math.hypot((b.x-h.x)/h.radius,(b.y-h.y)/h.laneRadius)<=1){h.triggered=true;h.delay=h.age+.55;h.life=.87;}else continue;}
  if(h.damage!==undefined&&!h.done&&h.age+1e-9>=h.delay){h.done=true;emitCombatSound(b,h.kind==='shockwave'?'heavyHit':'explosion',{x:h.x});if(Math.hypot((b.x-h.x)/h.radius,(b.y-h.y)/h.laneRadius)<=1)b.hurt(h.damage,h.sourceX??h.x);}
 }b.hazards=b.hazards.filter(h=>h.life>0);
}
