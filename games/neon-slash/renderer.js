import {kuangjuHDCompatible,kuangjuHDFrame,kuangjuHDAssets,loadKuangjuHD} from './kuangju-hd.js?v=boss-hd-1';
import {enemyHDActor,enemyHDFrame} from './enemy-hd.js?v=enemy-hd-1';
import {drawTaskGuide} from './task-guide.js?v=edge-guide-only-24';
import {drawEnemyLocationGuides} from './enemy-location-guide.js?v=edge-guide-only-24';
import {drawBasicSlashProjectile} from './basic-slash-projectile.js?v=basic-projectile-1';
import {drawChapterBackdrop,drawChapterProp,drawChapterFeedback} from './chapter-one-renderer.js?v=clean-hud-21';
import {parryFeedbackFrame,drawParryContact,drawParryScreen,tintParryFrame} from './parry-feedback.js?v=parry-impact-17';
import {playerDeathLocked,samplePlayerDeath,applyPlayerDeathFilter} from './player-death.js?v=death-reverse3-hurt-screen-32';
import {isParryAction,parrySourceTime,sampleParryRig} from './player-parry.js?v=parry-priority2';
import {SwordGroundScratches,drawSwordGroundScratches} from './sword-ground-scratches.js?v=ground-blue-14';
import {enemyEyeWarning,enemyEyePoint,drawEnemyEyeCross} from './enemy-eye-warning.js?v=eye-cross3-attack-pacing-30';
import {drawJumpJets} from './jump-effects.js?v=jump-hover-16';
import {loadTiequan,tiequanAssets,drawTiequan,drawTiequanEffects,tiequanShake,tiequanShadowVisible} from './tiequan-renderer.js?v=tiequan-entry-hit1-eye-cross3-corner-hit-1-attack-pacing-30-region-trigger-34';
import {PLAYER_KNOCKDOWN} from './player-impact.js?v=impact17';
import {sampleLudoPose} from './hero/ludo-motion-library.js';
import {ENEMY_VAULT} from './enemy-vault-catalog.js';
import {vaultFrame} from './enemy-vault-entry.js';
import {enemyEntranceVisible,enemyEntranceScale,enemyEntranceClip,enemyEntranceDoorOpenness} from './enemy-entrances.js?v=entry-hit1';
import {enemyAnimationTime} from './enemy-locomotion.js?v=enemy-free-roam2-melee-reaction-1-attack-pacing-30';
import {playerHitFlash,playerHitOffset,tintPlayerFrame,drawPlayerHitContact,drawPlayerDamageScreen} from './player-hit-feedback.js?v=hurt-screen-32-low-health-39';
import {drawEnemyWarnings,drawEnemyProjectile,drawEnemyAreas,drawEnemyAbilityEffect} from './enemy-behavior-effects.js?v=enemy-free-roam2-attack-pacing-30';
import {getScene,sceneAssetFiles,sceneExtraFiles} from './scene-levels.js';
import {layerOffset,layerSlices} from './scene-config.js?v=20261022-entry-pixels-5';
import {createEnvironment,drawEnvironment,doorOpenness,automaticDoor} from './environment.js';
import {createStreetDetails,drawStreetAmbience} from './commercial-details.js';
import {createStronghold,drawStronghold} from './stronghold-details.js';
import {createCheckpoint,drawCheckpoint} from './checkpoint-details.js';
import {createIndustrial,prepareIndustrialMasks,updateIndustrial,drawIndustrial} from './industrial-details.js';
import {createFacility,updateFacility,drawFacility,drawFacilityBackdrop,facilityImage} from './facility-details.js';
import {drawGroundShadow} from './ground-shadow.js';
import {PARTS} from './hero/original-rig-parts.js';
import {samplePose,solveRig} from './hero/original-rig-model.js';
import {sampleMovement} from './hero/locomotion-clips.js';
import {sampleBasicActionRig} from './basic-attack.js?v=parry-impact-17-first-hand-align-25-first-hand-lower-26-first-hand-lower-26-basic-finish-29-basic-speed-30-34';
import {drawSlashEffects} from './hero/four-cut/slash-effects.js';
import {drawCharacter as drawBasicCharacter} from './hero/four-cut/renderer.js';
import {drawCharacter} from './hero/original-rig-renderer.js';
import {SKILLS,skillAnchors} from './hero/skill-library.js';
import {dashSourceTime,sampleDashRig} from './dash-attack.js?v=parry-dash2';
import {drawSkillEffects} from './hero/skill-effects.js';
import {enemyDisplay} from './enemy-display.js';
import {hitFlashFrame} from './enemy-hit-flash.js';
import {drawDamageNumber,loadDamageNumberFont} from './damage-numbers.js';
import {drawEnemyBars,enemyBarPosition,enemyDamageNumberCeiling} from './enemy-bars.js?v=20261023-poise-b-1-minus1-1-boss-poise20-38';
import {EnemyHealthBarAnimator} from './enemy-health-bar.js';
import {enemyHitDeformation} from './enemy-hit-deformation.js';
import {enemyDeathAlpha,drawExperienceOrb,drawExperienceAbsorption} from './enemy-experience.js';
import {drawExperienceToast} from './experience-toast.js';
import {drawEnemyHitPixels} from './enemy-hit-pixels.js?v=parry-impact-17';
import {sampleHeavyRig} from './heavy-attack.js?v=heavy-recovery-1';
import {drawCharacter as drawHeavyCharacter,makeBackings as makeHeavyBackings} from './hero/heavy-attack/renderer.js';
import {createStageEntry,stepStageEntry,stageEntryState,stageEntryPose} from './stage-entry.js?v=20261022-entry-pixels-5';
const imageCache=new Map();
export function image(src){if(!imageCache.has(src))imageCache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{imageCache.delete(src);reject(Error('素材加载失败：'+src));};im.src=src;}));return imageCache.get(src);}
export class Renderer{
 constructor(canvas,atlas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.atlas=atlas;this.images={};this.hero={};this.backings={};this.pages={};this.clock=0;this.scene=null;this.resize();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);}
 resize(){const scale=Math.min(1.5,Math.max(.5,(this.canvas.getBoundingClientRect().width||1280)/1280*(devicePixelRatio||1)));this.canvas.width=Math.round(1280*scale);this.canvas.height=Math.round(724*scale);}
 async loadHero(onProgress=()=>{}){let done=0;const total=PARTS.length+13,tick=()=>onProgress(++done,total);await loadDamageNumberFont();tick();await Promise.all(PARTS.map(async p=>{this.hero[p.id]=await image('hero/assets/raw/'+p.id+'.png');tick();}));await Promise.all(['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'].map(async id=>{this.backings[id]=await image('hero/assets/backings/'+id+'.png');tick();}));const heavy={};await Promise.all(['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'].map(async id=>{heavy[id]=await image('hero/heavy-attack/backings/'+id+'.png');tick();}));this.heavyBackings=makeHeavyBackings(this.hero,heavy,(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));}
 async loadActors(ids,onProgress=()=>{}){
  const saw=ids.includes('kuangju')&&kuangjuHDCompatible(this),fist=ids.includes('tiequan');
  const pages=[...new Set(ids.filter(id=>id!=='tiequan'&&!(id==='kuangju'&&saw)).flatMap(id=>{const hd=enemyHDActor(this,id);return [...(hd?.pages??Object.values(this.atlas[id]?.clips??{}).flatMap(clip=>clip.pages)),...(hd?.clips['entrance-vault']?[]:(ENEMY_VAULT[id]?.pages??[]).map(p=>p.url))];}))];
  const total=pages.length+(fist?tiequanAssets().length:0)+(saw?kuangjuHDAssets().length:0);
  let done=(fist&&this.tiequanImages?tiequanAssets().length:0)+(saw&&this.kuangjuHDImages?kuangjuHDAssets().length:0);
  onProgress(done,total);const tick=()=>onProgress(++done,total);
  await Promise.all([
   ...pages.map(async url=>{this.pages[url]=await image(url);tick();}),
   ...(fist?[loadTiequan(this,image,tick)]:[]),
   ...(saw?[loadKuangjuHD(this,image,tick)]:[]),
  ]);
 }
 async loadScene(id,onProgress=()=>{}){
  this.scene=getScene(id);this.entry=null;this.entryView=null;let done=0;const files={...sceneAssetFiles(id),...sceneExtraFiles(id)};this.images={};
  await Promise.all(Object.entries(files).map(async([key,p])=>{this.images[key]=await image(p);onProgress(++done,Object.keys(files).length);}));
  this.env=createEnvironment(this.scene.environment);this.entranceDoorState=new Map();this.street=createStreetDetails(this.scene.details);this.strong=createStronghold(this.scene.stronghold);this.checkpoint=createCheckpoint(this.scene.checkpoint);this.industry=createIndustrial(this.scene.industrial);this.facility=createFacility(this.scene.facility);
  this.masks=await prepareIndustrialMasks(this.images.midground,this.scene.industrial);this.clock=0;
 }
 update(dt){this.clock+=dt;this.env.time+=dt;this.strong.time+=dt;updateIndustrial(this.industry,dt,true);updateFacility(this.facility,dt,true);}
 startEntry(b){
  const door=this.scene.id==='alley'?this.env.doors.find(d=>d.id==='entry'):null;if(!door)return false;
  this.entry=createStageEntry(b,door);this.env.overrides.set(door.id,{from:0,to:0,start:this.env.time});return true;
 }
 stepEntry(dt){
  if(!this.entry)return;const done=stepStageEntry(this.entry,dt),state=stageEntryState(this.entry);
  this.env.overrides.set(this.entry.door.id,{from:state.open,to:state.open,start:this.env.time});
  if(done){this.entry=null;this.entryView=null;}
 }
 layer(name,b){const c=this.ctx,pad=this.worldShake?16:0,left=(this.entryView?.left??0)-pad,width=(this.entryView?.viewWidth??1280)+pad*2,offset=layerOffset(b.camera,name,true)+left,source=facilityImage(this.images,this.facility,name,this.facility.phase);if(!source)return;for(const s of layerSlices(offset,width)){c.save();c.translate(left+s.screenX+(s.mirrored?s.width:0),0);if(s.mirrored)c.scale(-1,1);if(pad){c.drawImage(source,s.sourceX,0,s.width,1,0,-pad,s.width,pad);c.drawImage(source,s.sourceX,723,s.width,1,0,724,s.width,pad);}c.drawImage(source,s.sourceX,0,s.width,724,0,0,s.width,724);c.restore();}}
 drawEntryHero(b){
  const state=stageEntryState(this.entry),actor=state.actor;if(!actor.visible)return;
  this.entryActorBuffer??=document.createElement('canvas');const buffer=this.entryActorBuffer;
  if(buffer.width!==1024||buffer.height!==1024){buffer.width=1024;buffer.height=1024;}
  const paint=buffer.getContext('2d'),q=stageEntryPose(this.entry);paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,1024,1024);paint.save();paint.scale(2,2);paint.translate(256,400);paint.scale(.205*actor.scale,.205*actor.scale);paint.translate(-(q.pose.x??0),0);
  drawCharacter(paint,this.hero,q.nodes,q.pose,{jointBackings:this.backings});paint.restore();
  if(actor.color<1){paint.globalCompositeOperation='source-atop';paint.fillStyle=`rgba(3,9,21,${1-actor.color})`;paint.fillRect(0,0,1024,1024);paint.globalCompositeOperation='source-over';}
  if(actor.flash>0){paint.globalCompositeOperation='source-atop';paint.fillStyle=`rgba(205,252,255,${actor.flash*.75})`;paint.fillRect(0,0,1024,1024);paint.globalCompositeOperation='source-over';}
  const c=this.ctx,door=this.entry.door;c.save();
  if(actor.flash>0){const light=c.createRadialGradient(actor.x-b.camera,actor.y-115,10,actor.x-b.camera,actor.y-115,125);light.addColorStop(0,`rgba(195,252,255,${actor.flash*.2})`);light.addColorStop(.5,`rgba(67,221,255,${actor.flash*.12})`);light.addColorStop(1,'rgba(35,200,255,0)');c.fillStyle=light;c.fillRect(actor.x-b.camera-125,actor.y-240,250,250);}

  if(actor.inside){c.beginPath();c.rect(door.x-b.camera,door.y+door.h*(1-state.open),door.w,door.h*state.open);c.clip();}
  c.globalAlpha*=actor.alpha;c.shadowColor=actor.flash>0?'#a7f7ff':'#34819d';c.shadowBlur=4*(1-actor.color)+18*actor.flash;c.drawImage(buffer,actor.x-b.camera-256,actor.y-400,512,512);c.restore();
 }

 drawVaultMob(e,b){
  const frame=vaultFrame(e);if(!frame)return;const {clip,index}=frame,page=clip.pages[0],hd=enemyHDFrame(this,e.type,'entrance-vault',index),im=hd?.image??this.pages[page.url];if(!im)return;
  const c=this.ctx,[w,h]=clip.cell,cut=enemyEntranceClip(e),scale=enemyDisplay(e.type,e.boss).scale;
  c.save();if(cut){c.beginPath();c.rect(cut.x-b.camera,cut.y,cut.w,cut.h);c.clip();}
  c.translate(e.x-b.camera,e.y);c.scale(scale,scale);if(hd){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,0,0,hd.width,hd.height,-clip.anchor[0],-clip.anchor[1],w,h);}else c.drawImage(im,index%page.cols*w,Math.floor(index/page.cols)*h,w,h,-clip.anchor[0],-clip.anchor[1],w,h);c.restore();
 }
 drawMob(e,b){if(!enemyEntranceVisible(e))return;if(e.type==='tiequan'&&this.tiequanImages){const cut=enemyEntranceClip(e),c=this.ctx;c.save();if(cut){c.beginPath();c.rect(cut.x-b.camera,cut.y,cut.w,cut.h);if(cut.floorY!==undefined)c.rect(-2048,cut.floorY,16384,1600);c.clip();}drawTiequan(this,e,b);c.restore();return;}if(e.entry?.mode==='vault'){Renderer.prototype.drawVaultMob.call(this,e,b);return;}const info=this.atlas[e.type],clip=info?.clips[e.action]??info?.clips.walk;if(!clip)return;
  const time=enemyAnimationTime(e);
  const t=clip.loop?time%clip.duration:Math.min(clip.duration,time);let ix=clip.times.findLastIndex(time=>time<=t+1e-8);if(ix<0)ix=0;
  const page=clip.pages[Math.floor(ix/64)],hd=e.type==='kuangju'?kuangjuHDFrame(this,info.clips[e.action]?e.action:'walk',ix):enemyHDFrame(this,e.type,info.clips[e.action]?e.action:'walk',ix),im=hd?.image??this.pages[page];if(!im)return;const n=ix%64,[w,h]=info.cell,c=this.ctx,display=enemyDisplay(e.type,e.boss),sx=hd?0:n%8*w,sy=hd?0:Math.floor(n/8)*h,sw=hd?.width??w,sh=hd?.height??h,drawCell=hd?.logicalCell??info.cell,drawAnchor=hd?.anchor??info.anchor;
  const deformation=enemyHitDeformation(e),entranceScale=enemyEntranceScale(e),clipRect=enemyEntranceClip(e);
  c.save();if(clipRect){c.beginPath();c.rect(clipRect.x-b.camera,clipRect.y,clipRect.w,clipRect.h);if(clipRect.floorY!==undefined)c.rect(-2048,clipRect.floorY,16384,1600);c.clip();}c.translate(e.x-b.camera,e.y-(e.held>0?85:0));c.transform(deformation.scaleX,0,deformation.shear,deformation.scaleY,0,0);c.scale(e.facing/info.baseFacing*display.scale*entranceScale,display.scale*entranceScale);if(e.hp<=0)c.globalAlpha=enemyDeathAlpha(e,this.atlas);
  if(hd){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';}
  if(e.flash>0){
   this.hitFlashBuffer??=document.createElement('canvas');
   const frame=hitFlashFrame(this.hitFlashBuffer,im,sx,sy,sw,sh,e.flash);
   c.drawImage(frame,0,0,sw,sh,-drawAnchor[0],-drawAnchor[1],drawCell[0],drawCell[1]);
  }else c.drawImage(im,sx,sy,sw,sh,-drawAnchor[0],-drawAnchor[1],drawCell[0],drawCell[1]);
  const eyeProgress=enemyEyeWarning(e,this.atlas),eyePoint=eyeProgress>0&&enemyEyePoint(e.type,info.clips[e.action]?e.action:'walk',ix);
  if(eyePoint)drawEnemyEyeCross(c,...eyePoint,eyeProgress,1/display.scale);
  c.restore();
  if(e.entry)return;
  this.enemyHealthBars??=new EnemyHealthBarAnimator();
  const health=this.enemyHealthBars.sample(e,b.run?.time??this.clock??0);
  if(health.alpha>0){const bar=enemyBarPosition(e,b.camera);drawEnemyBars(c,e,bar.x,bar.y,health);}
 }
 heroState(b){
  if(playerDeathLocked(b)||b.run.mode==='dead')return samplePlayerDeath(b);
  if(b.reaction?.id==='knockdown'){const pose=sampleLudoPose('knockdown',b.reaction.t/PLAYER_KNOCKDOWN.duration*PLAYER_KNOCKDOWN.sourceDuration);return {pose,nodes:solveRig(pose)};}
  if(b.reaction)return skillAnchors('hit',b.reaction.t);
  const a=b.action;if(a?.id==='basic')return sampleBasicActionRig(a);if(a?.id==='heavyStrike')return sampleHeavyRig(a.t);if(a?.id==='dash')return sampleDashRig(a.t);if(isParryAction(a?.id))return sampleParryRig(a.id,a.t);if(a&&a.id!=='basic')return skillAnchors(a.id,a.t);
  if(!a&&b.jump>0){const base=samplePose('idle',0),air=skillAnchors('flyingSlash',.35).pose,w=Math.min(1,b.jump/25),pose=Object.fromEntries(Object.keys(base).map(k=>[k,base[k]+((air[k]??base[k])-base[k])*w]));pose.x=0;pose.rootY=0;return {pose,nodes:solveRig(pose)};}
  if(!a&&b.moving&&b.running)return skillAnchors('run',b.walkTime%SKILLS.run.duration);
  const pose=b.moving?sampleMovement('run',b.walkTime%.9):samplePose('idle',b.run.time%2.8);
  return {pose,nodes:solveRig(pose)};
 }
 drawHero(b){if(this.entry){this.drawEntryHero(b);return;}const c=this.ctx,a=b.action,q=this.heroState(b),scale=.205,facing=b.reaction?.facing??a?.facing??b.facing,id=a?.id;
  c.save();c.translate(b.x-b.camera+playerHitOffset(b),b.y-b.jump);c.scale(facing*scale,scale);if(id!=='basic')c.translate(-(q.pose.x??0),0);
  const basic=id==='basic'&&!b.reaction&&b.run.mode!=='dead',effectTime=id==='dash'?dashSourceTime(a.t):isParryAction(id)?parrySourceTime(id,a.t):a?.t;
  drawJumpJets(c,b,q);
  if(basic&&q.blade)drawSlashEffects(c,q,{layer:'back'});
  if(a&&id!=='basic'&&id!=='heavyStrike')drawSkillEffects(c,id,effectTime,q,{layer:'back',hitTarget:a.targets.length>0,contactEffects:false});
  c.save();if(id==='nineSlash'&&a.t>.25&&a.t<2.4)c.globalAlpha=.08;
  const paintBody=target=>{if(basic)drawBasicCharacter(target,this.hero,q.nodes,q.pose,{jointBackings:this.heavyBackings,layerOrder:q.layerOrder});else if(id==='heavyStrike'&&!b.reaction&&b.run.mode!=='dead')drawHeavyCharacter(target,this.hero,q.nodes,q.pose,{jointBackings:this.heavyBackings,layerOrder:q.layerOrder});else drawCharacter(target,this.hero,q.nodes,q.pose,{jointBackings:this.backings,hiddenLayers:SKILLS[b.reaction?'hit':id]?.hideSword?['sword']:[]});};
  const hitFlash=playerHitFlash(b),parryFlash=parryFeedbackFrame(b)?.flash??0,flash=Math.max(hitFlash,parryFlash);
  if(flash>0){
   this.heroHitBuffer??=this.createCanvas?.(1024,1024)??document.createElement('canvas');const buffer=this.heroHitBuffer;if(buffer.width!==1024||buffer.height!==1024){buffer.width=1024;buffer.height=1024;}
   const paint=buffer.getContext('2d');paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,1024,1024);paint.save();paint.translate(512,800);paint.scale(.41,.41);paintBody(paint);paint.restore();if(hitFlash>0)tintPlayerFrame(buffer,hitFlash);if(parryFlash>0)tintParryFrame(buffer,parryFlash);
   c.drawImage(buffer,-256/scale,-400/scale,512/scale,512/scale);
  }else paintBody(c);c.restore();
  if(basic&&q.blade)drawSlashEffects(c,q,{layer:'front'});
  if(a&&id!=='basic'&&id!=='heavyStrike')drawSkillEffects(c,id,effectTime,q,{layer:'front',hitTarget:a.targets.length>0,contactEffects:false});c.restore();
  if(b.run.buff>0){c.strokeStyle='#c08aff99';c.lineWidth=3;c.beginPath();c.ellipse(b.x-b.camera,b.y,58,13,0,0,Math.PI*2);c.stroke();}
 }
 drawProjectile(p,b){if(drawBasicSlashProjectile(this.ctx,p,b)||drawEnemyProjectile(this.ctx,p,b))return;const c=this.ctx,x=p.x-b.camera,y=p.y;c.save();c.translate(x,y);c.strokeStyle=p.enemy?'#ff9480':p.kind==='cross'?'#e3adff':'#86f8ff';c.fillStyle=c.strokeStyle;c.lineWidth=p.kind==='cross'?8:4;c.shadowColor=c.strokeStyle;c.shadowBlur=12;
  if(p.kind==='cross'){for(const sign of [-1,1]){c.beginPath();c.moveTo(-33,-sign*44);c.quadraticCurveTo(15,0,33,sign*44);c.stroke();}}
  else if(p.kind==='wave'||p.kind==='air'){c.beginPath();c.arc(0,0,37,-1.3,1.3);c.stroke();}
  else{c.beginPath();c.ellipse(0,0,p.kind==='orb'?25:12,p.kind==='orb'?17:5,0,0,Math.PI*2);c.fill();c.globalAlpha=.4;c.fillRect(-Math.sign(p.vx)*60,-3,60,6);}c.restore();
 }
 syncEntranceDoors(b){
  b.sceneDoorOpenness=Object.fromEntries((this.env?.doors??[]).map(d=>[d.id,doorOpenness(this.env,d)]));
  this.entranceDoorState??=new Map();
  for(const door of this.env?.doors??[]){
   const open=enemyEntranceDoorOpenness(b,door.id);
   if(open!==null){
    if(!this.entranceDoorState.has(door.id))this.entranceDoorState.set(door.id,{previous:this.env.overrides.get(door.id),last:open});
    this.entranceDoorState.get(door.id).last=open;this.env.overrides.set(door.id,{from:open,to:open,start:this.env.time});
   }else if(this.entranceDoorState.has(door.id)){
    const held=this.entranceDoorState.get(door.id),target=held.previous?.to??(door.manual?(door.initial??0):automaticDoor(this.env.time,door.phase));
    this.env.overrides.set(door.id,{from:held.last,to:target,start:this.env.time});this.entranceDoorState.delete(door.id);
   }
  }
 }
 syncChapterControls(b){
  const world=b.chapterWorld;if(!world||world.scene!==this.scene?.id)return;
  const off=world.entities.some(e=>e.kind==='breaker'&&e.used);
  if(this.scene.id==='crossroads')this.checkpoint.disabledUntil=off?this.checkpoint.time+3600:0;
  if(this.scene.id==='stronghold')this.strong.lightsOn=!off;
  if(this.chapterDoorSource!==world){this.chapterDoorSource=world;for(const [id,to]of Object.entries(world.doorTargets)){const d=this.env.doors.find(d=>d.id===id);if(d)this.env.overrides.set(id,{from:to,to,start:this.env.time});}}
 }
 draw(b){applyPlayerDeathFilter(this.canvas,b);if(!this.images.midground)return;this.syncChapterControls(b);this.syncEntranceDoors(b);const c=this.ctx;c.setTransform(this.canvas.width/1280,0,0,this.canvas.height/724,0,0);c.fillStyle='#101c31';c.fillRect(0,0,1280,724);
  const entryView=this.entry?stageEntryState(this.entry):null;this.entryView=entryView;c.save();const bossShake=tiequanShake(b),parryFrame=parryFeedbackFrame(b),shake={x:bossShake.x+(parryFrame?.shakeX??0),y:bossShake.y+(parryFrame?.shakeY??0)};this.worldShake=!!(shake.x||shake.y);c.translate(shake.x,shake.y);if(entryView){c.translate(entryView.tx,entryView.ty);c.scale(entryView.zoom,entryView.zoom);}
  this.layer('background',b);drawFacilityBackdrop(c,this.images,this.facility,this.scene.extras??{},b.camera);this.layer('midground',b);drawEnvironment(c,this.images.midground,this.env,b.camera);drawStreetAmbience(c,this.street,b.camera,this.clock);
  drawFacility(c,this.facility,b.camera,b,true);drawIndustrial(c,this.images.midground,this.industry,this.masks,b.camera,b,true);drawStronghold(c,this.images.midground,this.strong,b.camera,b,true);drawCheckpoint(c,this.checkpoint,b.camera,this.clock,b,true);
  drawChapterBackdrop(c,b);
  this.swordGroundScratches??=new SwordGroundScratches();
  if(this.entry)this.swordGroundScratches.clear();else drawSwordGroundScratches(c,this.swordGroundScratches.sample(b,this.heroState(b),this.clock??b.run.time,playerHitOffset(b)),b.camera);
  // Clear a thin aperture through the original foreground around the play strip.
  for(const e of b.enemies)if(enemyEntranceVisible(e)&&(e.type!=='tiequan'||e.entry||tiequanShadowVisible(b,e))&&!['opening','room'].includes(e.entry?.phase)&&enemyDeathAlpha(e,this.atlas)>0)drawGroundShadow(c,{x:(e.entry?.shadow?.x??e.x)-b.camera,y:(e.entry?.shadow?.y??e.y)+4,radiusX:enemyDisplay(e.type,e.boss).shadowRadius*enemyEntranceScale(e),radiusY:12*enemyEntranceScale(e),opacity:(e.entry?.shadow?.opacity??.5)*enemyDeathAlpha(e,this.atlas)*(e.entry?.phase==='emerging'?.4:1)});
  drawEnemyWarnings(c,b);drawTiequanEffects(this,b);
  const entryActor=entryView?.actor;if(!entryActor||entryActor.visible)drawGroundShadow(c,{x:(entryActor?.x??b.x)-b.camera,y:(entryActor?.y??b.y)+5,radiusX:entryActor?55*entryActor.scale:60-b.jump*.2,radiusY:entryActor?10*entryActor.scale:14,opacity:entryActor?.inside ? .25 : .45});
  const actors=b.enemies.filter(e=>Math.abs(e.x-b.camera-640)<950).map(e=>({y:e.y,draw:()=>this.drawMob(e,b)}));for(const e of b.chapterWorld?.entities??[])if(!e.existing)actors.push({y:e.y,draw:()=>drawChapterProp(c,b,e)});actors.push({y:b.y,draw:()=>this.drawHero(b)});actors.sort((a,z)=>a.y-z.y).forEach(a=>a.draw());
  drawTiequanEffects(this,b,{front:true});
  for(const p of b.projectiles)this.drawProjectile(p,b);
  drawEnemyAreas(c,b);drawPlayerHitContact(c,b);drawParryContact(c,b);
  for(const f of b.fx){if(drawEnemyAbilityEffect(c,f,b.camera,b))continue;if(f.kind==='hitPixels'){drawEnemyHitPixels(c,f,b.camera);continue;}if(['damageNumber','xpAbsorb','xp'].includes(f.kind))continue;const x=f.x-b.camera,y=f.y;c.save();c.globalAlpha=Math.min(1,f.life*5);c.fillStyle=f.color;c.strokeStyle=f.color;c.lineWidth=3;
   if(f.kind==='number'){c.font='bold 23px monospace';c.textAlign='center';c.strokeStyle='#06111ddd';c.lineWidth=4;const dy=y-(.8-f.life)*45;c.strokeText(f.text,x,dy);c.fillText(f.text,x,dy);}
   else if(f.kind==='slash'||f.kind==='phantom'){c.translate(x,y);c.scale(f.facing??1,1);c.lineWidth=f.kind==='phantom'?13:7;c.beginPath();c.ellipse(0,0,80,55,-.5,-1.5,1.5);c.stroke();}
   c.restore();
  }
  drawChapterFeedback(c,b);
  this.layer('foreground',b);
  for(const f of b.fx)if(f.kind==='damageNumber'){const target=b.enemies.find(e=>e.id===f.targetId);drawDamageNumber(c,f,b.camera,target?enemyDamageNumberCeiling(target):f.ceilingY);}
  for(const orb of b.experienceOrbs??[])drawExperienceOrb(c,orb,b.x,b.y-105,b.camera);
  for(const f of b.fx){if(f.kind==='xpAbsorb')drawExperienceAbsorption(c,f,b.camera);else if(f.kind==='xp')drawExperienceToast(c,f,b.camera);}
  c.restore();
  const g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,'#030919b0');g.addColorStop(1,'#03091900');c.fillStyle=g;c.fillRect(0,0,1280,150);
  if(entryView?.bar>0){const bar=Math.ceil(entryView.bar);c.fillStyle='#040b16';c.fillRect(0,0,1280,bar);c.fillRect(0,724-bar,1280,bar);}
  drawParryScreen(c,b);
  drawPlayerDamageScreen(c,b);
  if(!entryView){drawEnemyLocationGuides(c,b);drawTaskGuide(c,b);}
 }
}
