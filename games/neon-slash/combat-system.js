import {newRegionEncounters,validRegionEncounters,regionSnapshot,reachedRegions,updateRegionEncounters} from './region-encounters.js?v=region-trigger-34';
import {offscreenReentryPoint,ENEMY_REENTRY} from './enemy-offscreen-reentry.js?v=offscreen-reentry-33';
import {beginSlashHitSlow,combatWorldDelta,validSlashHitSlow,restoreSlashHitSlow} from './slash-hit-slow.js?v=hit-feedback-short-1';
import {WORLD_BOUNDS} from './world-bounds.js?v=all-chapters-free-1';
import {stepBasicSlashProjectile} from './basic-slash-projectile.js?v=basic-projectile-1-slash-hit-slow-1';
import {createChapterWorld,chapterSnapshot,validChapterSnapshot,interactChapterEntity,strikeChapterProps,stepChapterWorld} from './chapter-one-world.js?v=chapter-one-world-18';
import {emitCombatSound,clearCombatSounds} from './combat-audio-events.js?v=combat-audio-1';
import {clearParryFeedback,beginParryFeedback,markParryCounterHit,stepParryFeedback} from './parry-feedback.js?v=parry-impact-17';
import {playerDeathLocked,deathDialogReady,beginPlayerDeath,beginPlayerRevival,stepPlayerDeath,validPlayerDeath} from './player-death.js?v=death-reverse3-slash-hit-slow-1-hurt-screen-32';
import {resetPlayerRun,coastingRunInput,playerMovementFrame} from './player-run-motion.js?v=run-coast-15-all-chapters-free-1';
import {PLAYER_PARRY,PARRY_ACTIONS,isParryAction,sampleParryPose,parryCovers,validParrySlow} from './player-parry.js?v=parry-priority2';
import {PLAYER_JUMP,stepPlayerJump,resetPlayerJump,validPlayerJumpSnapshot} from './player-jump.js?v=combat-audio-1-jump-hover-16';
import {stepTiequan,tiequanTargetable,syncTiequanDamage,resetTiequanOnRevive,tiequanSnapshot,validTiequanSnapshot} from './tiequan-campaign.js?v=tiequan-entry-hit1-corner-hit-1-region-trigger-34';
import {PLAYER_KNOCKDOWN,startPlayerImpact,stepPlayerImpact,validPlayerImpact} from './player-impact.js?v=impact17';
import {planEnemyEntrance,stepEnemyEntrance,validateEnemyEntrance,enemyEntranceTargetable,interruptEnemyEntrance} from './enemy-entrances.js?v=entry-hit1';
import {startPlayerHitFeedback,stepPlayerHitFeedback} from './player-hit-feedback.js?v=hurt-screen-32';
import {beginMobFrame,THREAT_RULES,hasHeavyThreat} from './enemy-director.js?v=enemy-free-roam2';
import {tickTacticalState,tacticalState,tacticSnapshot} from './enemy-tactics.js';
import {waveEnemies,enemySpawnPoint} from './enemy-encounters.js?v=enemy-spread2';
import {stepMob,cancelMobAbility,stepEnemyProjectile,stepEnemyAreas} from './enemy-behaviors.js?v=combat-audio-1-enemy-free-roam2-melee-reaction-2-pursuit-1-corner-hit-1-stall-28-attack-pacing-30-offscreen-reentry-33-turn-flicker-35';
import {Progression} from './progression.js?v=20261023-level-attributes-1-share-2-parry-dash2-jump-energy3';
import {ACTIVE,BY_ID,MOB_TYPES,SCENE_ORDER,BALANCE} from './data.js';
import {SKILLS,sampleSkill} from './hero/skill-library.js';
import {BASIC_ATTACK,BASIC_CONTROL,basicRecoveryReady,basicMovementLocked,basicForwardOffset,sampleBasicPose,sampleBasicActionPose} from './basic-attack.js?v=hit-feedback-short-1-parry-impact-17-first-hand-align-25-first-hand-lower-26-first-hand-lower-26-basic-finish-29-basic-speed-30-34';
import {ENEMY_HIT_FLASH_DURATION} from './enemy-hit-flash.js';
import {createDamageNumber} from './damage-numbers.js';
import {enemyDisplay} from './enemy-display.js';
import {enemyDamageNumberCeiling} from './enemy-bars.js';
import {HIT_STOP} from './hit-stop.js?v=hit-feedback-short-1';
import {newEnemyToughness,restoreEnemyToughness,damageEnemyToughness,tickEnemyToughness,canInterruptEnemy} from './enemy-toughness.js?v=minion-poise-minus1-1-boss-poise20-38';
import {startEnemyKnockback,stepEnemyKnockback} from './enemy-knockback.js?v=corner-hit-1';
import {startEnemyHitDeformation,stepEnemyHitDeformation} from './enemy-hit-deformation.js';
import {ENEMY_EXPERIENCE,enemyDeathDuration,createExperienceOrb,restoreExperienceOrbs} from './enemy-experience.js';
import {createExperienceToast} from './experience-toast.js';
import {addEnemyHitPixels} from './enemy-hit-pixels.js?v=parry-impact-17';
import {HEAVY_ATTACK,sampleHeavyPose} from './heavy-attack.js?v=heavy-recovery-1';
import {DASH_ATTACK,sampleDashPose} from './dash-attack.js?v=parry-dash2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SWORD_ACTIONS=new Set(['basic','heavyStrike','dash','runAttack','chargedSlash','sakuraSlash','nineSlash']);
const OWN_CD={heavyStrike:0,dash:0,shieldParry:0,runAttack:2.5,parryCounter:0};
const actionConfig=id=>id==='heavyStrike'?HEAVY_ATTACK:id==='dash'?DASH_ATTACK:PARRY_ACTIONS[id]??SKILLS[id];
const actionPose=(id,time)=>id==='heavyStrike'?sampleHeavyPose(time):id==='dash'?sampleDashPose(time):isParryAction(id)?sampleParryPose(id,time):sampleSkill(id,time);
export class Battle{
 constructor(run=new Progression(),atlas={}){this.run=run;this.atlas=atlas;this.resetStage();}
 resetStage(){clearCombatSounds(this);clearParryFeedback(this);resetPlayerRun(this);this.deathSequence=null;this.x=360;this.y=585;this.facing=1;this.camera=0;this.action=null;this.reaction=null;this.playerImpact=null;this.moving=false;this.running=false;this.lastMovementInput={dx:0,dy:0,sprint:false};this.walkTime=0;this.enemies=[];this.experienceOrbs=[];this.projectiles=[];this.fx=[];this.hazards=[];this.waveStarted=false;this.regionEncounters=null;this.run.wave=0;this.clear=false;this.invulnerable=1;this.idleTime=0;this.travel=0;this.comboIndex=0;this.lastAttack=-99;resetPlayerJump(this);this.jumpState=null;this.notify=[];this.eventLog=[];this.nextEnemy=0;this.run.cooldowns={};this.run.buff=0;this.run.combo=0;this.run.comboTimer=0;this.hitStop=0;this.enemyPull=null;this.enemySlow=0;this.enemyMark=null;this.mobDirector=null;this.enemyEntranceDoors={};this.playerHitFeedback=null;this.playerHitCount=0;this.parrySlow=null;this.slashHitSlow=null;this.worldTimeScale=1;this.chapterWorld=createChapterWorld(this.run.scene);}
 stopRunning(){resetPlayerRun(this);this.running=false;this.moving=false;this.lastMovementInput={dx:0,dy:0,sprint:false};}
 // A campaign has one revival total, shared across every stage and saved game.
 revive(){const r=this.run;if(r.mode!=='dead'||r.revives>=1||!deathDialogReady(this))return false;r.revives++;r.hp=r.stats().maxHP;r.energy=PLAYER_JUMP.maxEnergy;r.energyRegenDelay=0;r.mode='playing';clearParryFeedback(this);beginPlayerRevival(this);resetPlayerJump(this);this.moving=false;this.running=false;this.parrySlow=null;this.slashHitSlow=null;this.worldTimeScale=1;this.enemyPull=null;this.enemySlow=0;this.enemyMark=null;this.playerHitFeedback=null;this.playerImpact=null;this.action=null;this.reaction=null;this.invulnerable=3;this.projectiles=this.projectiles.filter(p=>!p.enemy);for(const e of this.living){cancelMobAbility(e);e.knockback=null;e.hitDeformation=null;e.stun=1.5;e.action='walk';e.t=0;e.wait=1.5;resetTiequanOnRevive(this,e);}emitCombatSound(this,'revive');this.message('唯一复活已使用 · 3 秒保护');return true;}
 message(text){this.notify.push(text);this.eventLog.push({time:this.run.time,text});if(this.eventLog.length>50)this.eventLog.shift();}
 get stageIndex(){return SCENE_ORDER.indexOf(this.run.scene);}
 get limit(){return WORLD_BOUNDS.right;}
 get living(){return this.enemies.filter(e=>e.hp>0&&!e.entry);}
 get targetable(){return this.enemies.filter(e=>e.hp>0&&enemyEntranceTargetable(e)&&(e.type!=='tiequan'||tiequanTargetable(e)));}
 spawnWave(wave=this.run.wave){
  if(this.clear||!Number.isInteger(wave)||wave<0||wave>=6)return;
  this.regionEncounters??=newRegionEncounters(this.run.wave);
  if(this.regionEncounters.activated[wave])return;
  this.regionEncounters.activated[wave]=true;
  const progress=this.run.wave,stage=this.stageIndex,base=wave*2044;
  // Entrance planners read the source sector. Other still-living sectors must
  // not change this new group's door, wall, aircraft or spacing assignment.
  this.run.wave=wave;
  try{
  const roster=waveEnemies(stage,wave);roster.forEach((type,i)=>{const point=enemySpawnPoint(type,i,base);const e=this.spawn(type,point.x,point.y,{spawnGrace:.65,encounterWave:wave});e.entry=planEnemyEntrance(this,type,i,point,{ambush:stage>=0&&stage<4,staggered:stage>=0&&stage<4,street:stage>=0&&stage<4&&i===roster.length-1,streetSide:(stage+wave)%2?'left':'right'});});
  if(wave===5&&stage===3)this.spawnReinforcement('tiequan',base+1100,590,{boss:true,name:'铁拳',hp:1350,encounterWave:wave});
  if(wave===5&&stage===7)this.spawnReinforcement('kuangju',base+1100,590,{boss:true,name:'狂锯',hp:2400,encounterWave:wave});
  if(wave===5&&stage===11)this.spawnReinforcement('hammer',base+1150,585,{boss:true,name:'桥头重锤队长',hp:2900,encounterWave:wave});
  if(wave===5&&stage===15)this.spawnReinforcement('shield',base+1100,580,{boss:true,name:'赤鬼禁卫长',hp:4200,encounterWave:wave});
  }finally{this.run.wave=progress;}
  this.waveStarted=true;
 }
 activateRegions(){
  if(this.clear)return;
  // Standalone hand-authored battle previews have no campaign region ledger.
  if(!this.regionEncounters){if(this.waveStarted||this.x<this.run.wave*2044+250)return;this.regionEncounters=newRegionEncounters(this.run.wave);}
  for(const wave of reachedRegions(this.regionEncounters,this.x))this.spawnWave(wave);
 }
 spawnReinforcement(type,x,y,options={}){
  const e=this.spawn(type,x,y,options);e.entry=planEnemyEntrance(this,type,this.enemies.filter(a=>a.hp>0).length-1,{x,y},options);if(type==='tiequan')e.entry.speed=42*1.3/(1440/1280);return e;
 }
 spawn(type,x,y,options={}){
  const stage=this.stageIndex,rank=1+stage*.2,hp=(options.hp??Math.round((type==='shield'||type==='hammer'?120:75)*rank))*BALANCE.enemyHealthMultiplier;
  const e={id:++this.nextEnemy,type,x,y,hp,maxHP:hp,boss:false,name:this.atlas[type]?.name??type,facing:-1,action:'walk',t:0,wait:.7+this.run.random()*.9,flash:0,stun:0,knockback:null,hitDeformation:null,deadTime:0,experienceReward:0,mark:0,held:0,attackDone:false,attackN:0,...(this.regionEncounters?{encounterWave:this.run.wave}:{}),...options,hp,maxHP:hp};Object.assign(e,newEnemyToughness(type,e.boss));this.enemies.push(e);return e;
 }
 trigger(id,movement=null){
  const r=this.run;if(r.mode!=='playing'||r.hp<=0||this.reaction||playerDeathLocked(this))return false;
  const requestedMovement=movement??this.lastMovementInput??{dx:0,dy:0,sprint:false};
  const attackMovement=!(requestedMovement.dx||requestedMovement.dy)?coastingRunInput(this)??requestedMovement:requestedMovement;
  const runningAttack=id==='basic'&&!this.action&&attackMovement.sprint&&!!(attackMovement.dx||attackMovement.dy);
  if(runningAttack)id='dash';
  let attackFacing=runningAttack&&attackMovement.dx?Math.sign(attackMovement.dx):this.facing;
  if(id==='basic'&&!this.action&&r.time-this.lastAttack>BASIC_CONTROL.comboGrace)this.comboIndex=0;
  let entryPose=null;
  if(id==='basic'){
   if(this.action?.id==='flyingSlash'){if(this.action.t-(this.action.lastShot??-1)>.22){this.action.lastShot=this.action.t;this.shot('air',this.x+this.facing*65,this.y-120,this.facing*400,180,this.attackPower()*1.15*(1+.45*((r.actives.flyingSlash??1)-1)),650);}return true;}
   if(this.action){
    if(isParryAction(this.action.id)){const q=this.action.resumeBasic??={combo:this.comboIndex,count:0};q.count=Math.min(BASIC_ATTACK.maxQueued,q.count+1);return false;}
    if(this.action.id!=='basic')return false;
    if(this.action.pendingAction)return false;
    if(!this.action.recovering){this.action.queuedCount=Math.min(BASIC_ATTACK.maxQueued,(this.action.queuedCount??0)+1);this.action.queued=true;return false;}
    entryPose=sampleBasicActionPose(this.action);this.action=null;
   }
  }else{
   if(!SKILLS[id]||(!(id in OWN_CD)&&!r.actives[id])||(OWN_CD[id]!==0&&(r.cooldowns[id]??0)>0))return false;
   if(this.action){
    if(this.action.id!=='basic')return false;
    if(id==='dash'&&!basicMovementLocked(this.action)&&this.hitStop<=0){this.action=null;this.comboIndex=0;}
    else{const a=this.action;if(a.pendingAction?.id===id)return false;
     a.pendingAction={id,movement:{dx:attackMovement.dx??0,dy:attackMovement.dy??0,sprint:false},released:false};
     a.queuedCount=0;a.queued=false;
     if(a.recovering)this.startBufferedAction(a);return true;
    }
   }
  }
  if(id==='shieldParry'){this.hitStop=0;if(attackMovement.dx)attackFacing=Math.sign(attackMovement.dx);}
  if(id==='flyingSlash')resetPlayerJump(this);
  if(id==='basic'||id==='dash')this.moving=false;
  if(id==='basic'&&attackMovement.dx)attackFacing=Math.sign(attackMovement.dx);
  const combo=id==='basic'?this.comboIndex:0,pose=id==='basic'?sampleBasicPose(0,combo):actionPose(id,0);
  resetPlayerRun(this);this.running=false;this.facing=attackFacing;
  this.action={id,t:0,prev:0,combo,facing:this.facing,originX:this.x,originY:this.y,startPoseX:pose.x??0,events:new Set(),queued:false,targets:[],chargeReleased:id!=='chargedSlash',heldTime:0};
  if(id==='basic')Object.assign(this.action,{queuedCount:0,recovering:false,recoveryTime:0,entryPose,moveAtStart:{dx:attackMovement.dx??0,dy:attackMovement.dy??0},moveReleased:false});
  if(id!=='basic'){const def=ACTIVE.find(s=>s.id===id),level=r.actives[id]??1;r.cooldowns[id]=(def?.cooldown??OWN_CD[id])*(1-.12*(level-1));}
  return true;
 }
 releaseCharge(){if(this.action?.id==='chargedSlash')this.action.chargeReleased=true;else if(this.action?.pendingAction?.id==='chargedSlash')this.action.pendingAction.released=true;}
 interactScenery(){return interactChapterEntity(this);}
 attackPower(){const r=this.run,s=r.stats();return s.attack*s.buffAttack;}
 strike(range,lane,mult=1,{center=false,knockdown=false,sword=false,targets=null,hitTargets=null,slash=SWORD_ACTIONS.has(this.action?.id),origin=this.x,facing=this.action?.facing??this.facing,hitEffect=null,hitPause=knockdown?HIT_STOP.heavy:HIT_STOP.light}={}){
  let total=0;for(const e of targets??this.targetable){const dx=(e.x-origin)*facing;if(e.hp<=0||(center?Math.abs(dx)>range:dx< -55||dx>range)||Math.abs(e.y-this.y)>lane)continue;this.damage(e,this.attackPower()*mult*(sword?this.run.stats().swordMultiplier:1),{knockdown,hitPause,hitEffect,slash,pushDirection:center?(Math.sign(e.x-origin)||facing):facing});hitTargets?.push(e);total++;}strikeChapterProps(this,range,lane,mult,{center,origin,facing});return total;
 }
 damage(e,amount,{knockdown=false,hitEffect=null,slash=false,feedbackSource=null,hitPause=knockdown?HIT_STOP.heavy:HIT_STOP.light,pushDirection=this.action?.facing??this.facing,sourceX=this.x}={}){
  if(e.hp<=0||!enemyEntranceTargetable(e)||e.type==='tiequan'&&!tiequanTargetable(e))return 0;
  interruptEnemyEntrance(this,e);
  const r=this.run;let dmg=amount*(e.guard&&(sourceX-e.x)*e.facing>=0?.55:1)*(e.mark>0?1.3+.1*((r.actives.soulGrip??1)-1):1);
  if(r.charged){dmg*=1+.5*r.stacks('charge');r.charged=false;}
  const executed=!e.boss&&r.stacks('hunter')>0&&e.hp/e.maxHP<.1;
  if(executed)dmg=e.hp;dmg=Math.max(1,Math.round(dmg));const absorbed=Math.min(e.barrier??0,dmg);e.barrier=Math.max(0,(e.barrier??0)-absorbed);dmg-=absorbed;if(absorbed)this.fx.push({kind:'number',text:'护盾 −'+Math.round(absorbed),x:e.x,y:e.y-150,life:.65,color:'#a9edff'});if(e.type==='shield')tacticalState(e).hitMemory=1;const actual=Math.min(e.hp,dmg);e.hp=Math.max(0,e.hp-dmg);r.damageDealt+=actual;r.hit();e.flash=ENEMY_HIT_FLASH_DURATION;
  const sequence=e.damageNumberSequence??0,display=enemyDisplay(e.type,e.boss),height=display.barOffset-(e.boss?38:25);
  addEnemyHitPixels(this.fx,e,{direction:pushDirection,heavy:knockdown,sequence,counter:hitEffect==='parryCounter'});
  if(dmg>0)this.fx.push(createDamageNumber(dmg,e.x,e.y-height*.82-(e.held>0?85:0),sequence,{targetId:e.id,ceilingY:enemyDamageNumberCeiling(e)}));e.damageNumberSequence=sequence+1;
  // A travelling attack can touch another enemy on a later frame. Its
  // contact effects still play, but the same attack must not restart time.
  if(!feedbackSource||!feedbackSource.contactFeedbackDone){
   if(feedbackSource)feedbackSource.contactFeedbackDone=true;
   this.hitStop=Math.min(HIT_STOP.max,Math.max(this.hitStop,hitPause));
   if(slash&&actual>0)beginSlashHitSlow(this);
  }
  if(hitEffect!=='parryCounter')emitCombatSound(this,e.guard||absorbed>0?'armor':knockdown?'heavyHit':'hit',{x:e.x});
  const interrupt=damageEnemyToughness(e,knockdown);
  startEnemyHitDeformation(e,pushDirection,{broken:interrupt,heavy:knockdown});
  if(interrupt&&!e.held){cancelMobAbility(e);if(this.enemyMark?.sourceId===e.id&&!this.enemyMark.consumerId)this.enemyMark=null;e.stun=Math.max(e.stun,knockdown?1.1:this.atlas[e.type]?.clips.hit?.duration??.3);if(knockdown){e.action='death';e.t=0;}else if(e.action!=='death'){e.action='hit';e.t=0;}startEnemyKnockback(e,pushDirection,knockdown);}
  if(!e.hp){emitCombatSound(this,'break',{x:e.x,gain:e.boss?1.3:1});cancelMobAbility(e);e.action='death';e.t=0;e.deadTime=0;e.held=0;r.kills++;e.experienceReward=e.boss?160+this.stageIndex*20:14+Math.floor(this.stageIndex*1.5);
   for(let i=0;i<r.stacks('killHeal');i++)if(r.random()<.2)this.heal(r.stats().maxHP*.1);
   if(executed)for(let i=0;i<r.stacks('hunter');i++)if(r.random()<.5)r.hunterAttack++;
  }
  syncTiequanDamage(this,e);return actual;
 }
 heal(amount){const n=this.run.heal(amount);if(n>1)this.fx.push({kind:'number',x:this.x,y:this.y-160,life:.8,text:'+'+Math.round(n),color:'#a8f59b'});}
 interruptAction(){
  resetPlayerRun(this);
  for(const e of this.action?.targets??[])e.held=0;
  this.action=null;this.moving=false;this.running=false;this.walkTime=0;this.travel=0;this.idleTime=0;
  this.comboIndex=0;this.lastAttack=-99;resetPlayerJump(this);
 }
 hurt(amount,sourceX,impact={}){
  const a=this.action,r=this.run;if(r.mode!=='playing'||playerDeathLocked(this)||this.invulnerable>0||this.jump>50||this.reaction?.id==='knockdown')return false;
  const cfg=a&&actionConfig(a.id),t=a?.t??0;
  if(a?.id==='nineSlash'&&t>.25&&t<2.4||cfg?.invulnerable&&t>=cfg.invulnerable[0]&&t<cfg.invulnerable[1])return false;
  const front=(sourceX-this.x)*this.facing>=0;
  if(parryCovers(this,a,sourceX)){beginParryFeedback(this,a);const resume=a.resumeBasic;this.action=null;this.hitStop=0;this.trigger('parryCounter');this.action.resumeBasic=resume;this.parrySlow={remaining:PLAYER_PARRY.slowDuration,scale:PLAYER_PARRY.slowScale};this.worldTimeScale=PLAYER_PARRY.slowScale;this.message('盾反成功 · 时缓反击');this.invulnerable=.7;return false;}
  let damage=Math.max(1,Math.round(amount*(front?1-r.stats().frontReduction:1)));if(this.practiceProtection)damage=Math.min(damage,Math.max(0,r.hp-1));r.hp=Math.max(0,r.hp-damage);startPlayerHitFeedback(this,damage,sourceX);if(this.mobDirector)this.mobDirector.controlGrace=THREAT_RULES.controlGrace;r.damageTaken+=damage;r.combo=0;r.comboTimer=0;this.invulnerable=.65;
  this.fx.push({kind:'number',x:this.x,y:this.y-150,life:.7,text:damage?'−'+damage:'受击',color:'#ff9c8c'});
  this.enemyPull=null;this.interruptAction();this.reaction=r.hp>0?{id:'hit',t:0,facing:this.facing}:null;this.playerImpact=null;if(r.hp>0)startPlayerImpact(this,impact,sourceX);
  emitCombatSound(this,r.hp<=0?'death':'hurt');
  if(r.hp<=0){r.mode='dead';beginPlayerDeath(this,sourceX);this.message('机体失联');}return true;
 }
 shot(kind,x,y,vx,vy,damage,range,{enemy=false}={}){emitCombatSound(this,enemy?'gun':kind==='air'?'slash3':'energy',{x});this.projectiles.push({kind,x,y,start:x,vx,vy,damage,range,enemy,hit:[],life:4});}
 actionEvents(a){
  const r=this.run,id=a.id,l=r.actives[id]??1,up=1+.45*(l-1),cfg=actionConfig(id);
  const once=(key,time,fn)=>{if(a.t+1e-9>=time&&!a.events.has(key)){a.events.add(key);if(id==='burst'&&key==='buff')emitCombatSound(this,'energy');if(id==='soulGrip'&&key==='pull')emitCombatSound(this,'energy');if(id==='destructionCannon'&&key==='beam0')emitCombatSound(this,'energy');if(id==='nineSlash'&&key.startsWith('cut'))emitCombatSound(this,key==='cut8'?'heavySwing':'slash3');if(id==='sakuraSlash'&&(key==='slash'||key.startsWith('petal')))emitCombatSound(this,key==='slash'?'slash2':'slash3');if(id==='siphonSlash'&&key==='impale')emitCombatSound(this,'slash3');fn();}};
  const audioOnce=(key,time,fn)=>{if(a.t+1e-9>=time&&!(a.audioMarkers??=new Set()).has(key)){a.audioMarkers.add(key);fn();}};
  if(id==='basic'){const segment=BASIC_ATTACK.segments[a.combo];if(!a.recovering)audioOnce('audioSwing',Math.max(0,segment.hit-BASIC_CONTROL.swingLead),()=>emitCombatSound(this,'slash'+(a.combo+1)));}
  else if(id==='dash')audioOnce('audioSwing',cfg.travel[0],()=>emitCombatSound(this,'dash'));
  else if(['heavyStrike','chargedSlash','runAttack','thunder'].includes(id))audioOnce('audioSwing',Math.max(0,(cfg.hit??.45)-.09),()=>emitCombatSound(this,id==='thunder'?'thunder':id==='runAttack'?'dash':'heavySwing'));
  if(['chargedSlash','burst','lightCannon','destructionCannon','soulGrip'].includes(id))audioOnce('audioCharge',.03,()=>emitCombatSound(this,'charge'));
  if(id==='basic'){
   if(a.recovering)return;const hit=BASIC_ATTACK.segments[a.combo];
   once('slash'+a.combo,hit.hit,()=>{this.strike(235,49,hit.multiplier,{knockdown:hit.knockdown,hitPause:hit.hitPause});if(r.random()<Math.min(.85,r.stacks('sword')*.15))this.shot('wave',this.x,this.y-85,a.facing*850,0,this.attackPower()*.9*r.stats().swordMultiplier,650);});return;
  }
  if(id==='burst'){once('buff',.58,()=>{r.buff=6+2*(l-1);this.message('暴气 · 攻击与速度提升');});return;}
  if(id==='shieldParry')return;
  if(id==='parryCounter'){once('hit',PLAYER_PARRY.counterHit,()=>{const target=this.targetable.find(e=>{const x=(e.x-this.x)*a.facing;return x>=-55&&x<=PLAYER_PARRY.counterRange&&Math.abs(e.y-this.y)<=PLAYER_PARRY.counterLane;});if(this.strike(PLAYER_PARRY.counterRange,PLAYER_PARRY.counterLane,2.5,{hitPause:HIT_STOP.parryCounter,hitEffect:'parryCounter'})>0)markParryCounterHit(this,target);});return;}
  if(id==='dash'){
   const [begin,end]=cfg.travel;
   if(a.t>=begin&&a.prev<end){
    const position=t=>clamp(a.originX+((sampleSkill(id,t).x??0)-a.startPoseX)*.205*a.facing,100,this.limit);
    const from=position(Math.max(begin,a.prev))*a.facing,to=position(Math.min(end,a.t))*a.facing;
    const near=Math.min(from,to)-45,far=Math.max(from,to)+115;
    for(const e of this.targetable){const key='dash:'+e.id,x=e.x*a.facing;
     if(a.events.has(key)||x<near||x>far||Math.abs(e.y-this.y)>60)continue;
     a.events.add(key);this.damage(e,this.attackPower()*1.4,{pushDirection:a.facing,slash:true,feedbackSource:a});
    }
   }
   return;
  }
  if(id==='soulGrip'){
   once('pull',.6,()=>{a.targets=this.targetable.filter(e=>(e.x-this.x)*a.facing>0&&(e.x-this.x)*a.facing<750&&Math.abs(e.y-this.y)<100).sort((e,f)=>Math.abs(e.x-this.x)-Math.abs(f.x-this.x)).slice(0,l);for(const e of a.targets){const interrupt=canInterruptEnemy(e);if(interrupt){e.knockback=null;e.x=this.x+a.facing*150;e.y=this.y;}e.mark=10;this.damage(e,this.attackPower()*.5*up,{pushDirection:0});if(interrupt&&e.hp>0)e.stun=1;}});return;
  }
  if(id==='crossSlash'||id==='lightCannon'){
   once('projectile',cfg.hit,()=>{this.shot(id==='crossSlash'?'cross':'orb',this.x+a.facing*65,this.y-100,a.facing*(id==='crossSlash'?650:900),0,this.attackPower()*BY_ID[id].damage*up*(id==='crossSlash'?r.stats().swordMultiplier:1),BY_ID[id].range);});return;
  }
  if(id==='destructionCannon'){
   for(let i=0;i<15;i++)once('beam'+i,.75+i*.15,()=>this.strike(1200,62,.38*up,{hitPause:HIT_STOP.continuous}));return;
  }
  if(id==='flyingSlash')return;
  if(id==='sakuraSlash'){
   once('slash',.45,()=>{a.targets=this.targetable.filter(e=>(e.x-this.x)*a.facing>=-55&&(e.x-this.x)*a.facing<280&&Math.abs(e.y-this.y)<55);this.strike(280,55,1.6*up,{targets:a.targets});});
   for(let i=0;i<6;i++)once('petal'+i,1.35+i*.16,()=>{const e=a.targets.find(e=>e.hp>0)??(a.targets.length?this.targetable.find(e=>Math.abs(e.x-this.x)<600):null);if(e)this.damage(e,this.attackPower()*.4*up,{hitPause:HIT_STOP.continuous,slash:true});});return;
  }
  if(id==='nineSlash'){
   [.48,.72,.96,1.2,1.44,1.68,1.92,2.16,2.7].forEach((t,i)=>once('cut'+i,t,()=>this.strike(i===8?520:360,70,(i===8?2.2:.65)*up,{knockdown:i===8,center:true})));return;
  }
  if(id==='siphonSlash'){
   once('impale',.7,()=>{const e=this.targetable.find(e=>(e.x-this.x)*a.facing>0&&(e.x-this.x)*a.facing<250&&Math.abs(e.y-this.y)<55);if(e){a.targets=[e];if(canInterruptEnemy(e))e.held=3.1;this.damage(e,this.attackPower()*.6*up);}});
   [1.3,1.65,2,2.35,2.7,3.05,3.4].forEach((t,i)=>once('drain'+i,t,()=>{const e=a.targets[0];if(e?.hp>0){this.damage(e,this.attackPower()*.5*up,{hitPause:HIT_STOP.continuous});this.heal(12*up);}}));return;
  }
  once('hit',cfg.hit??.45,()=>{if(id==='thunder')this.strike(440,65,2.8*up,{origin:a.originX,sword:false});else this.strike(id==='chargedSlash'?370:250,60,(id==='chargedSlash'?3.8:id==='parryCounter'?2.5:id==='runAttack'?1.4:2)*up,{knockdown:id==='heavyStrike'||id==='chargedSlash',sword:id==='chargedSlash'});});
 }
 startBufferedAction(a){
  const pending=a.pendingAction;if(!pending)return;
  this.action=null;this.comboIndex=0;
  if(!this.trigger(pending.id,pending.movement))return;
  // Only fresh J presses made during the new parry may queue a later cut.
  if(pending.id==='shieldParry')this.action.resumeBasic={combo:(a.combo+1)%BASIC_ATTACK.segments.length,count:0};
  if(pending.id==='chargedSlash'&&pending.released)this.action.chargeReleased=true;
 }
 cancelBasicForMovement(){const a=this.action;this.comboIndex=basicRecoveryReady(a)?(a.combo+1)%BASIC_ATTACK.segments.length:a.combo;this.lastAttack=this.run.time;this.action=null;}
 stepBasicAction(dt,input={}){
  let remaining=dt*this.run.stats().animation;
  while(remaining>1e-10&&this.action?.id==='basic'&&this.run.mode==='playing'){
   const a=this.action,s=BASIC_ATTACK.segments[a.combo];
   if(a.pendingAction&&basicRecoveryReady(a)){this.startBufferedAction(a);break;}
   const move=!a.pendingAction&&!!(input.dx||input.dy);
   if(move&&basicRecoveryReady(a)){this.cancelBasicForMovement();break;}
   if(a.recovering){const used=Math.min(remaining,BASIC_ATTACK.recoveryDuration-a.recoveryTime);a.recoveryTime+=used;remaining-=used;
    // Keep the advanced landing point throughout recovery; never snap back to origin.
    this.x=clamp(a.originX+basicForwardOffset(a.combo,s.duration)*a.facing,100,this.limit);
    if(a.recoveryTime+1e-9>=BASIC_ATTACK.recoveryDuration){this.action=null;this.comboIndex=0;}continue;
   }
   // Both movement and buffered attacks wait for the complete source segment.
   const end=s.duration;
   // Stop exactly at contact so damage uses the contact position, even with a large dt.
   const boundary=a.t<s.hit-1e-9&&!a.events.has('slash'+a.combo)?Math.min(end,s.hit):end;
   const used=Math.max(0,Math.min(remaining,boundary-a.t));a.prev=a.t;a.t+=used;remaining-=used;
   this.x=clamp(a.originX+basicForwardOffset(a.combo,a.t)*a.facing,100,this.limit);this.actionEvents(a);
   if(a.t+1e-9>=s.duration){this.comboIndex=(a.combo+1)%BASIC_ATTACK.segments.length;this.lastAttack=this.run.time;
    if(a.pendingAction){this.startBufferedAction(a);break;}
    if(move){this.cancelBasicForMovement();break;}
    const queued=a.queuedCount??Number(a.queued);if(queued>0&&this.run.mode==='playing'){this.action=null;this.trigger('basic',input);this.action.queuedCount=queued-1;this.action.queued=queued>1;}
    else{a.recovering=true;a.recoveryTime=0;a.queued=false;a.queuedCount=0;}
   }
  }
 }
 stepAction(dt,input){
  const a=this.action;if(!a||this.reaction)return;
  if(a.id==='basic'){this.stepBasicAction(dt,input);return;}
  let rate=isParryAction(a.id)?1:this.run.stats().animation;
  if(!isParryAction(a.id)&&a.id!=='basic'&&a.t<(actionConfig(a.id).hit??.4))rate*=1+this.run.stacks('charge')*.05;
  a.prev=a.t;
  if(a.id==='chargedSlash'&&!a.chargeReleased&&a.t>=.25&&a.t<1.05){a.heldTime+=dt;if(a.heldTime<2.5)a.t=.25;else a.chargeReleased=true;}
  else a.t+=dt*rate;
  const pose=actionPose(a.id,a.t);
  const desired=a.originX+((pose.x??0)-a.startPoseX)*.205*a.facing;
  this.x=clamp(desired,100,this.limit);
  if(a.id==='siphonSlash'&&a.targets[0]?.hp>0&&a.targets[0].held>0){const e=a.targets[0];e.x=this.x+a.facing*125;e.y=this.y;}
  this.actionEvents(a);
  const duration=a.id==='soulGrip'?2:actionConfig(a.id).duration;
  if(a.t+1e-9>=duration){for(const e of a.targets)e.held=0;this.action=null;
   if(isParryAction(a.id)){const q=a.resumeBasic;if(q?.count>0){this.comboIndex=q.combo;this.lastAttack=this.run.time;this.trigger('basic',{dx:0,dy:0,sprint:false});this.action.queuedCount=q.count-1;this.action.queued=q.count>1;}else this.comboIndex=0;}
  }
 }
 stepEnemies(dt){
  beginMobFrame(this,dt);if(this.enemyMark){this.enemyMark.life-=dt;if(this.enemyMark.life<=0||!this.living.some(e=>e.id===this.enemyMark.sourceId))this.enemyMark=null;}
  this.enemySlow=Math.max(0,(this.enemySlow??0)-dt);
  for(const e of this.enemies){
   if(e.hp>0){
    const progress=this.run.wave;this.run.wave=e.encounterWave??progress;
    try{if(stepEnemyEntrance(this,e,dt))continue;}finally{this.run.wave=progress;}
   }
   e.reentryCooldown=Math.max(0,(e.reentryCooldown??0)-dt);
   const arrival=offscreenReentryPoint(this,e);
   if(arrival){
    Object.assign(e,{x:arrival.x,y:arrival.y,facing:Math.sign(this.x-arrival.x)||e.facing,t:0,walkTime:0,locomoting:false,formation:null,mobMotion:null,tactical:tacticSnapshot(e),guard:false,reentryCooldown:ENEMY_REENTRY.cooldown,offscreenReentries:(e.offscreenReentries??0)+1});
    e.wait=Math.max(e.wait,ENEMY_REENTRY.grace);e.spawnGrace=Math.max(e.spawnGrace??0,ENEMY_REENTRY.grace);
    for(const key of Object.keys(this.mobDirector.queues))this.mobDirector.queues[key]=this.mobDirector.queues[key].filter(id=>id!==e.id);
   }
   e.flash=Math.max(0,e.flash-dt);e.mark=Math.max(0,e.mark-dt);e.t+=dt;e.spawnGrace=Math.max(0,(e.spawnGrace??0)-dt);if(!e.boss)tickTacticalState(e,dt);
   stepEnemyHitDeformation(e,dt);
   const pushed=stepEnemyKnockback(e,dt);
   if(e.hp<=0){e.deadTime+=dt;if(e.deadTime>=enemyDeathDuration(e,this.atlas)&&e.experienceReward>0){this.experienceOrbs.push(createExperienceOrb(e.x,e.y-26,e.experienceReward));e.experienceReward=0;}continue;}
   if(e.type==='tiequan'){stepTiequan(this,e,dt,pushed);continue;}
   if(e.held>0){cancelMobAbility(e);e.held-=dt;e.action='hit';e.t=Math.min(e.t,.2);continue;}
   if(e.stun>0){e.stun=Math.max(0,e.stun-dt);continue;}
   if(pushed)continue;
   if(e.action==='hit'||e.action==='death'){cancelMobAbility(e);e.action='walk';e.t=0;}
   if(!e.boss){stepMob(this,e,dt);continue;}
   const distance=Math.abs(this.x-e.x),lane=Math.abs(this.y-e.y),ranged=['gunner','drone','bomber'].includes(e.type),reach=ranged?540:e.boss?210:e.type==='hook'?240:120;
   if(e.action.startsWith('attack')){
    const duration=this.atlas[e.type]?.clips[e.action]?.duration??1.3,hit=duration*.45;
    if(!e.attackDone&&e.t>=hit){e.attackDone=true;
     if(ranged)this.shot(e.type==='bomber'?'bomb':'bullet',e.x+e.facing*45,e.y-85,e.facing*(e.type==='bomber'?320:510),0,14+this.stageIndex*2,800,{enemy:true});
     else if(e.boss&&e.action==='attack2'){this.hazards.push({x:e.x,y:e.y,radius:250,life:.4,age:0,color:'#ff985a'});if(distance<250&&lane<92)this.hurt(30+this.stageIndex*3,e.x);}
     else if(distance<reach+30&&lane<60&&(this.x-e.x)*e.facing>=-25)this.hurt((e.boss?28:12)+this.stageIndex*1.5,e.x);
    }
    if(e.t>=duration){e.action='walk';e.t=0;e.wait=e.boss?.7:1+this.run.random()*.8;}continue;
   }
   e.facing=this.x>=e.x?1:-1;e.wait-=dt;
   if(distance<reach&&lane<45&&e.wait<=0&&!hasHeavyThreat(this)){e.attackN++;e.action='attack'+(e.boss&&this.atlas[e.type]?.clips.attack3?(e.attackN%3+1):(e.attackN%2+1));e.t=0;e.attackDone=false;continue;}
   if(distance>reach*.78||lane>32){const speed=(e.type==='charger'?145:e.boss?95:110)*(1+this.stageIndex*.015);if(distance>reach*.78)e.x+=e.facing*speed*dt;if(lane>18)e.y+=Math.sign(this.y-e.y)*speed*.45*dt;e.y=clamp(e.y,520,638);e.action='walk';}
  }
  this.enemies=this.enemies.filter(e=>e.hp>0||e.deadTime<enemyDeathDuration(e,this.atlas));
 }
 stepExperience(dt){
  if(this.run.mode!=='playing')return;
  const end=ENEMY_EXPERIENCE.formDuration+ENEMY_EXPERIENCE.flightDuration;
  for(const orb of [...this.experienceOrbs]){
   if(this.run.mode!=='playing')break;
   orb.age=Math.min(end,orb.age+dt);
   if(orb.age<end)continue;
   // Remove the pickup before granting XP so a save cannot replay it.
   this.experienceOrbs.splice(this.experienceOrbs.indexOf(orb),1);
   this.fx.push({kind:'xpAbsorb',x:this.x,y:this.y-105,life:ENEMY_EXPERIENCE.absorbDuration});
   const toast=this.fx.find(f=>f.kind==='xp'),next=createExperienceToast(this.x,this.y-246);
   if(toast)Object.assign(toast,next);else this.fx.push(next);
   emitCombatSound(this,'pickup');this.run.gainXP(orb.value);
  }
 }
 stepProjectiles(dt){
  for(const p of this.projectiles){
   if(stepBasicSlashProjectile(this,p,dt))continue;
   if(p.enemy&&(p.floorY!==undefined||p.kind==='grenade')){stepEnemyProjectile(this,p,dt);continue;}
   const oldX=p.x;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
   const between=x=>x>=Math.min(oldX,p.x)-35&&x<=Math.max(oldX,p.x)+35;
   if(p.enemy){if(between(this.x)&&Math.abs((this.y-85)-p.y)<55){this.hurt(p.damage,p.x-Math.sign(p.vx)*30);p.life=0;}}
   else for(const e of this.targetable){if(!p.hit.includes(e.id)&&between(e.x)&&Math.abs(e.y-90-p.y)<(p.kind==='air'?120:60)){p.hit.push(e.id);this.damage(e,p.damage,{pushDirection:Math.sign(p.vx),sourceX:oldX,slash:['wave','air','cross'].includes(p.kind),feedbackSource:p});if(p.kind==='orb')p.life=0;}}
   if(Math.abs(p.x-p.start)>p.range)p.life=0;
  }
  this.projectiles=this.projectiles.filter(p=>p.life>0);
 }
 step(dt,input={}){
  if(stepPlayerDeath(this,dt))return;
  if(this.run.mode!=='playing')return;
  const realDt=dt,held=Math.min(dt,this.hitStop),actionDt=dt-held;
  this.hitStop=Math.max(0,this.hitStop-held);stepParryFeedback(this,realDt);
  // 卡肉按真实秒消费；冻结部分与恢复部分分别积分时缓，反击只获得剩余真实时间。
  const heldWorld=held>0?combatWorldDelta(this,held):0;
  dt=heldWorld+combatWorldDelta(this,actionDt);this.worldTimeScale=realDt>0?dt/realDt:1;
  this.lastMovementInput={dx:input.dx??0,dy:input.dy??0,sprint:!!input.sprint};
  this.run.tick(dt);stepPlayerHitFeedback(this,dt,realDt);this.invulnerable=Math.max(0,this.invulnerable-dt);
  if(!this.action&&this.run.time-this.lastAttack>BASIC_CONTROL.comboGrace)this.comboIndex=0;
  for(const e of this.enemies)tickEnemyToughness(e,dt);
  for(const fx of this.fx)fx.life-=fx.kind==='hitPixels'&&fx.counter?realDt:dt;this.fx=this.fx.filter(f=>f.life>0);
  this.stepExperience(dt);if(this.run.mode!=='playing')return;
  if(actionDt<=1e-9)return;dt-=heldWorld;
  stepChapterWorld(this,dt);stepEnemyAreas(this,dt);if(this.run.mode!=='playing')return;
  if(this.enemyPull){const pull=this.enemyPull;this.x=clamp(this.x+clamp(pull.x-this.x,-500*dt,500*dt),100,this.limit);this.y=clamp(this.y+clamp(pull.y-this.y,-160*dt,160*dt),515,643);pull.life-=dt;if(pull.life<=0)this.enemyPull=null;}
  stepPlayerImpact(this,dt);
  if(this.reaction){const duration=this.reaction.id==='knockdown'?PLAYER_KNOCKDOWN.duration:SKILLS.hit.duration;this.reaction.t=Math.min(duration,this.reaction.t+dt);if(this.reaction.t+1e-9>=duration)this.reaction=null;}
  const dx=input.dx??0,dy=input.dy??0,wasMoving=this.moving,wasRunning=this.running;
  if(this.action?.id==='basic'){
   const a=this.action;
   if(!a.pendingAction&&(dx||dy)&&basicRecoveryReady(a))this.cancelBasicForMovement();
  }
  const motion=playerMovementFrame(this,dt,input);this.moving=motion.moving;this.running=motion.running;
  if(motion.animationTime>0){const old=this.x;this.x+=motion.x;this.y+=motion.y;if(motion.x)this.facing=Math.sign(motion.x);this.travel+=Math.abs(this.x-old);
   const duration=this.running?SKILLS.run.duration:.9;
   if(!wasMoving)this.walkTime=0;
   else if(wasRunning!==this.running){const previous=wasRunning?SKILLS.run.duration:.9;this.walkTime=(this.walkTime%previous)/previous*duration;}
   this.walkTime=(this.walkTime+motion.animationTime*this.run.stats().animation)%duration;this.idleTime=0;
  }
  else{this.idleTime+=dt;if(wasMoving&&this.run.stacks('phantom')&&this.travel>30){this.strike(Math.min(450,150+this.travel*.15),70,Math.min(3,this.travel/500)*this.run.stacks('phantom'));this.fx.push({kind:'phantom',x:this.x,y:this.y-95,life:.4,facing:this.facing,color:'#99dfff'});}this.travel=0;if(!this.action&&!this.reaction&&this.idleTime>1.5&&this.run.stacks('meditation'))this.run.heal(this.run.stats().maxHP*.015*this.run.stacks('meditation')*dt);}
  stepPlayerJump(this,dt,input);
  this.stepAction(this.action?.id==='parryCounter'?actionDt:dt,input);
  if(this.run.mode!=='playing')return;
  this.activateRegions();
  if(this.hitStop>0)return;
  this.stepEnemies(dt);if(this.run.mode!=='playing')return;this.stepProjectiles(dt);
  if(this.regionEncounters){const progress=updateRegionEncounters(this.regionEncounters,this.enemies);this.run.wave=progress.wave;this.waveStarted=progress.active;if(progress.clear&&!this.clear){this.clear=true;emitCombatSound(this,'clear');}}
  else if(this.waveStarted&&!this.enemies.some(e=>e.hp>0)){this.waveStarted=false;this.run.wave++;if(this.run.wave>=6){this.clear=true;emitCombatSound(this,'clear');}}
  this.camera+=(clamp(this.x-460,0,11008)-this.camera)*(1-Math.exp(-dt*7));
 }
 nextScene(){if(playerDeathLocked(this)||!this.clear||this.x<11700||this.run.mode!=='playing')return null;if(this.experienceOrbs.length||this.enemies.some(e=>e.experienceReward>0)){this.message('经验正在回收');return null;}const next=SCENE_ORDER[this.stageIndex+1];if(!this.run.completed.includes(this.run.scene))this.run.completed.push(this.run.scene);if(!next){this.run.mode='won';emitCombatSound(this,'clear');return 'won';}this.run.scene=next;this.resetStage();this.run.heal(this.run.stats().maxHP*.25);return next;}
 save(){return {version:1,run:this.run.snapshot(),stage:{regionEncounters:regionSnapshot(this.regionEncounters),chapterWorld:this.chapterWorld?.scene===this.run.scene?chapterSnapshot(this.chapterWorld):null,deathSequence:this.deathSequence?{...this.deathSequence}:null,parrySlow:this.parrySlow?{...this.parrySlow}:null,slashHitSlow:this.slashHitSlow?{...this.slashHitSlow}:null,jump:this.jump,jumpTime:this.jumpTime,jumpState:this.jumpState?{...this.jumpState}:null,playerImpact:this.playerImpact?{...this.playerImpact}:null,enemyEntranceDoors:JSON.parse(JSON.stringify(this.enemyEntranceDoors??{})),reaction:this.reaction?{...this.reaction}:null,enemyHealthMultiplier:BALANCE.enemyHealthMultiplier,experienceOrbs:this.experienceOrbs.map(o=>({...o})),x:this.x,y:this.y,facing:this.facing,camera:this.camera,enemies:this.enemies.map(e=>({...e,tiequan:tiequanSnapshot(e),entry:e.entry?JSON.parse(JSON.stringify(e.entry)):null,tactical:tacticSnapshot(e),ai:null,guard:false,held:0,stun:0,knockback:null,hitDeformation:null,action:e.hp<=0?'death':'walk',t:e.hp<=0?e.t:0})),waveStarted:this.waveStarted,clear:this.clear,nextEnemy:this.nextEnemy}};}
 static restore(data,atlas){const run=Progression.restore(data?.run);if(!run||!data.stage||!Array.isArray(data.stage.enemies)||data.stage.enemies.length>40||!Number.isFinite(data.stage.x)||data.stage.x<100||data.stage.x>12000)return null;const b=new Battle(run,atlas);run.wave=data.run.wave;for(const e of data.stage.enemies)if(!validTiequanSnapshot(e)||![...MOB_TYPES,'tiequan','kuangju'].includes(e.type)||e.entry!=null&&!validateEnemyEntrance(e.entry)||!Number.isFinite(e.hp)||!Number.isFinite(e.x)||!Number.isFinite(e.y))return null;const regionState=Object.hasOwn(data.stage,'regionEncounters')?data.stage.regionEncounters:newRegionEncounters(data.run.wave,!!data.stage.waveStarted,!!data.stage.clear);if(!validRegionEncounters(regionState)||data.stage.enemies.some(e=>e.encounterWave!==undefined&&(!Number.isInteger(e.encounterWave)||e.encounterWave<0||e.encounterWave>5)))return null;const reaction=data.stage.reaction;if(reaction!=null&&(!['hit','knockdown'].includes(reaction.id)||!Number.isFinite(reaction.t)||reaction.t<0||reaction.t>(reaction.id==='knockdown'?PLAYER_KNOCKDOWN.duration:SKILLS.hit.duration)||![1,-1].includes(reaction.facing)))return null;if(!validPlayerDeath(data.stage.deathSequence,data.run)||!validPlayerImpact(data.stage.playerImpact)||!validPlayerJumpSnapshot(data.stage)||!validParrySlow(data.stage.parrySlow)||!validSlashHitSlow(data.stage.slashHitSlow))return null;if(!validChapterSnapshot(data.stage.chapterWorld,data.run.scene))return null;const savedMultiplier=data.stage.enemyHealthMultiplier??1;if(!Number.isFinite(savedMultiplier)||savedMultiplier<=0||data.stage.enemies.some(e=>!Number.isFinite(e.maxHP)||e.maxHP<=0||e.hp<0||e.hp>e.maxHP))return null;const toughnessStates=data.stage.enemies.map(restoreEnemyToughness);if(toughnessStates.some(s=>!s))return null;const experienceOrbs=restoreExperienceOrbs(data.stage.experienceOrbs);if(!experienceOrbs||data.stage.enemies.some(e=>e.experienceReward!==undefined&&(!Number.isSafeInteger(e.experienceReward)||e.experienceReward<0||e.experienceReward>1000000||(e.hp>0&&e.experienceReward>0)||!Number.isFinite(e.deadTime)||e.deadTime<0)))return null;const ratio=BALANCE.enemyHealthMultiplier/savedMultiplier;Object.assign(b,data.stage,{regionEncounters:regionSnapshot(regionState),slashHitSlow:restoreSlashHitSlow(data.stage.slashHitSlow),chapterWorld:createChapterWorld(run.scene,data.stage.chapterWorld),experienceOrbs,enemies:data.stage.enemies.map((e,i)=>({...e,...(regionState&&e.encounterWave===undefined?{encounterWave:Math.min(5,data.run.wave)}:{}),...toughnessStates[i],tactical:tacticSnapshot(e),ai:null,guard:false,action:e.hp<=0?'death':'walk',t:e.hp<=0?e.t:0,experienceReward:e.experienceReward??0,knockback:null,hitDeformation:null,hp:Math.round(e.hp*ratio),maxHP:Math.round(e.maxHP*ratio)}))});if(run.hp<=0){run.mode='dead';b.deathSequence??={phase:'fallen',t:0,facing:b.facing};b.playerImpact=null;b.reaction=null;}else if(b.deathSequence?.phase==='rising'){run.mode=data.run.mode==='paused'?'paused':'playing';b.playerImpact=null;b.reaction=null;}else if(data.run.mode==='won')run.mode='won';else if(b.reaction?.id==='knockdown')b.invulnerable=PLAYER_KNOCKDOWN.duration-b.reaction.t+PLAYER_KNOCKDOWN.protection;return b;}
}
