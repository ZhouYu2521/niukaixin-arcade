import {spreadEntrance,mayReleaseEntrance,recordEntranceRelease,spreadEdgeTarget,validEntrySpread} from './enemy-entry-spacing.js?v=enemy-spread2';
import {armEnemyAmbush,waitForEnemyAmbush,validEnemyAmbush} from './enemy-ambush.js';
import {planAirEntrance,stepAirEntrance,validAirEntrance} from './enemy-air-entry.js';
import {planVaultEntrance,stepVaultEntrance,vaultClip,validVaultEntrance} from './enemy-vault-entry.js';
import {getScene} from './scene-levels.js';
import {MOB_BEHAVIORS} from './enemy-behaviors.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=n=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
const number=(n,fallback)=>Number.isFinite(n)?n:fallback;
const VIEW_WIDTH=1280,EDGE_MARGIN=320,OPEN_SECONDS=.9,MIN_PLAYER_GAP=280;
const now=b=>number(b.run?.time,0);
function bounds(b){const lower=Math.max(100,number(b.run?.wave,0)*2044+100),upper=Math.max(lower,number(b.limit,12000));return {lower,upper};}
function sceneFor(b){return getScene(b.run?.scene??b.scene??'alley');}
function usableDoor(b,scene,d,ambush=false){const cx=d?d.x+d.w/2:0,left=number(b.camera,0);return d&&(ambush||cx>=left+90&&cx<=left+number(b.viewWidth,VIEW_WIDTH)-90)&&!d.manual&&!(scene.id==='alley'&&d.id==='entry')&&(ambush||Math.abs(d.x+d.w/2-number(b.x,0))>=MIN_PLAYER_GAP)&&((ambush||(b.sceneDoorOpenness?.[d.id]??0)<=.08)||b.enemyEntranceDoors?.[d.id]);}
function doorCopy(d){return {id:d.id,x:d.x,y:d.y,w:d.w,h:d.h,kind:d.kind??'lift'};}
function configuredEntrance(b,scene,index,target){
 const wave=number(b.run?.wave,0),all=scene.enemyEntrances??[];
 const choices=all.filter(a=>(a.wave===undefined||a.wave===wave)&&(!a.types||a.types.includes(target.type)));
 return choices.length?choices[index%choices.length]:null;
}

// Planning never initializes a visible actor. Delayed edge starts are deliberately
// calculated when activated, using the camera at that instant rather than here.
export function planEnemyEntrance(b,type,index,target,{boss=false,skipVault=false,ambush=false,staggered=false,street=false,streetSide='right'}={}){
 const wrap=entry=>{if(staggered)spreadEntrance(b,entry,index);return ambush?armEnemyAmbush(b,entry):entry;};
 const vault=!boss&&!street&&!skipVault&&planVaultEntrance(b,type,index,{allowDeferred:true,ambush});if(vault)return wrap(vault);
 const air=!boss&&!street&&planAirEntrance(b,type,index,target);if(air)return wrap(air);
 const scene=sceneFor(b),limits=bounds(b),i=Math.max(0,Math.floor(number(index,0)));
 const destination={x:clamp(number(target?.x,b.x+700),limits.lower,limits.upper),y:clamp(number(target?.y,585),520,638)};
 const configured=street?{mode:'edge',side:streetSide}:configuredEntrance(b,scene,i,{...destination,type});
 const sector=number(b.run?.wave,0)*2044;
 const doors=(scene.environment?.doors??[]).filter(d=>usableDoor(b,scene,d,ambush)&&(b.enemies??[]).filter(e=>e.entry?.doorId===d.id).length<2&&d.x+d.w/2>=Math.max(sector,limits.lower)&&d.x+d.w/2<=limits.upper&&Math.abs(d.x+d.w/2-destination.x)<=1300);
 let door=configured?.doorId?(scene.environment?.doors??[]).find(d=>d.id===configured.doorId&&usableDoor(b,scene,d,ambush)&&d.x+d.w/2>=limits.lower&&d.x+d.w/2<=limits.upper):null;
 if(door&&(b.enemies??[]).filter(e=>e.entry?.doorId===door.id).length>=2)door=null;
 if(!configured||configured.mode==='door')door??=doors.slice().sort((a,z)=>Math.abs(a.x+a.w/2-destination.x)-Math.abs(z.x+z.w/2-destination.x)||a.x-z.x)[i%Math.max(1,Math.min(doors.length,2))];
 // A configured door must resolve to an actual scene aperture. Otherwise use a
 // street edge; never invent a door, wall, teleport, or jump pose.
 const mode=door?'door':'edge';
 // Keep the whole approach in front of the real opening; sideways combat
 // movement begins only after the actor has reached the foreground floor.
 if(door)destination.x=clamp(door.x+door.w/2,limits.lower,limits.upper);
 const previous=door?(b.enemies??[]).filter(e=>e.entry?.doorId===door.id).map(e=>e.entry):[];
 const delay=Math.max(i*.3,...previous.map(en=>en.delay+1.4));
 return wrap({version:1,sceneId:scene.id,type,index:i,boss:!!boss,mode,phase:'delay',delay,elapsed:0,phaseTime:0,hidden:true,opacity:1,scale:1,target:destination,
  speed:boss?95:type==='drone'?205:MOB_BEHAVIORS[type]?.speed??108,
  side:configured?.side==='left'?-1:configured?.side==='right'?1:(i%3===1?-1:1),
  ...(door?{door:doorCopy(door),doorId:door.id,doorOpen:0}:{}),
  ...(configured?.id?{anchorId:configured.id}:{})});
}

function keepDoor(b,entry,open,finishing=false){
 if(!entry.doorId)return;
 b.enemyEntranceDoors??={};
 const old=b.enemyEntranceDoors[entry.doorId],time=now(b),previous=enemyEntranceDoorOpenness(b,entry.doorId)??0;
 b.enemyEntranceDoors[entry.doorId]={open:Math.max(open,previous,old?.activeAt===time?old.open:0),activeAt:time,holdUntil:Math.max(old?.holdUntil??0,time+(finishing?.65:.12))};
}
function safeDestination(b,entry){
 if(Math.abs(entry.target.x-number(b.x,0))>=MIN_PLAYER_GAP)return;
 const limits=bounds(b),preferred=entry.side<0?-1:1,first=clamp(b.x+preferred*(MIN_PLAYER_GAP+60),limits.lower,limits.upper),other=clamp(b.x-preferred*(MIN_PLAYER_GAP+60),limits.lower,limits.upper);
 entry.target.x=Math.abs(first-b.x)>=MIN_PLAYER_GAP?first:other;
 if(Math.abs(entry.target.x-b.x)>=MIN_PLAYER_GAP)entry.side=Math.sign(entry.target.x-b.x);
}
function activate(b,e,entry){
 if(entry.mode==='door'&&!usableDoor(b,sceneFor(b),entry.door,!!entry.ambush)){entry.mode='edge';delete entry.door;delete entry.doorId;delete entry.doorOpen;}
 safeDestination(b,entry);
 entry.phaseTime=0;entry.activatedCamera=number(b.camera,0);e.action='walk';e.t=0;e.walkTime=0;e.ai=null;e.guard=false;e.locomoting=false;
 if(entry.mode==='door'){
  const d=entry.door;entry.target.x=d.x+d.w/2;entry.doorFrom=enemyEntranceDoorOpenness(b,d.id)??0;entry.phase='opening';entry.hidden=false;entry.scale=.66;entry.doorOpen=entry.doorFrom;
  entry.roomNeeded=entry.doorFrom>.08;entry.roomCenter=d.x+d.w/2;e.x=entry.roomNeeded?d.x+d.w+320:entry.roomCenter;e.y=d.y+d.h-8;entry.start={x:e.x,y:e.y};entry.apron={x:entry.roomCenter,y:Math.max(525,Math.min(550,entry.target.y))};entry.emergeDuration=Math.max(.001,Math.abs((entry.apron.y-e.y)*1.6)/entry.speed);
 }else{
  entry.phase='approach';entry.hidden=false;entry.scale=1;
  const left=number(b.camera,0),width=number(b.viewWidth,VIEW_WIDTH),margin=entry.boss?EDGE_MARGIN+80:EDGE_MARGIN,limits=bounds(b);
  const inside=side=>clamp(left+(side<0?220:width-220),limits.lower,limits.upper);
  if(!entry.spread&&Math.abs(inside(entry.side)-b.x)<MIN_PLAYER_GAP)entry.side*=-1;
  if(entry.spread){const target=spreadEdgeTarget(b,e,entry,limits);entry.target.x=target.x;entry.target.y=target.y;e.entranceRoute='edge:'+entry.side;}else{entry.target.x=inside(entry.side);safeDestination(b,entry);}
  e.x=entry.side<0?left-margin:left+width+margin;e.y=entry.target.y;
  entry.start={x:e.x,y:e.y};entry.activatedX=e.x;
 }
 e.facing=entry.target.x===e.x?(Math.sign(b.x-e.x)||-1):Math.sign(entry.target.x-e.x);
}
function walk(e,target,speed,seconds){
 const dx=target.x-e.x,dy=target.y-e.y,distance=Math.hypot(dx,dy*1.6);
 if(distance<.001)return {used:0,done:true};
 const used=Math.min(seconds,distance/speed),fraction=Math.min(1,speed*used/distance);
 e.x+=dx*fraction;e.y+=dy*fraction;e.locomoting=used>0;
 if(Math.abs(dx)>.5)e.facing=Math.sign(dx);
 e.walkTime=(e.walkTime??0)+used;e.t=e.walkTime;
 return {used,done:fraction>=1-1e-9};
}
function finish(b,e,entry){
 keepDoor(b,entry,1,true);e.x=entry.target.x;e.y=entry.target.y;e.entry=null;e.spawnGrace=.65;
 e.wait=Math.max(number(e.wait,0),.65);e.t=0;e.walkTime=0;e.locomoting=false;e.action='walk';e.ai=null;e.guard=false;
}

// Returns true even on the completion frame: the caller must skip combat AI for
// that entire update. Rendering can use e.entry.hidden without alpha-fading.
export function stepEnemyEntrance(b,e,dt){
 const entry=e.entry;if(!entry)return false;
 if(waitForEnemyAmbush(b,e))return true;
 // Resolve a blocked wall before reserving a release time for its actual route.
 if(entry.spread&&entry.mode==='vault'&&entry.phase==='delay'&&entry.phaseTime+Math.max(0,number(dt,0))+1e-8>=entry.delay&&Math.abs(b.x-entry.target.x)<(entry.ambush?120:MIN_PLAYER_GAP)){
  const remaining=Math.max(0,dt-Math.max(0,entry.delay-entry.phaseTime));e.entry=planEnemyEntrance(b,e.type,entry.index,entry.target,{skipVault:true});e.entry.spread={...entry.spread};e.entry.delay=0;return stepEnemyEntrance(b,e,remaining);
 }
 if(entry.spread&&entry.phase==='delay'&&entry.phaseTime+Math.max(0,number(dt,0))+1e-8>=entry.delay){
  if(entry.mode==='edge'){const target=spreadEdgeTarget(b,e,entry,bounds(b));entry.target.x=target.x;entry.target.y=target.y;}
  if(!mayReleaseEntrance(b,e)){entry.phaseTime=Math.min(entry.delay,entry.phaseTime+Math.max(0,number(dt,0)));entry.elapsed+=Math.max(0,number(dt,0));e.ai=null;e.guard=false;e.locomoting=false;return true;}
  recordEntranceRelease(b,e);entry.phaseTime=entry.delay;
 }
 if(entry.mode==='vault'){
  if(entry.phase==='delay'&&entry.phaseTime+dt>=entry.delay&&Math.abs(b.x-entry.target.x)<(entry.ambush?120:MIN_PLAYER_GAP)){
   const remaining=Math.max(0,dt-(entry.delay-entry.phaseTime));
   e.entry=planEnemyEntrance(b,e.type,entry.index,entry.target,{skipVault:true});if(entry.spread)e.entry.spread={...entry.spread};e.entry.delay=0;
   return stepEnemyEntrance(b,e,remaining);
  }
  return stepVaultEntrance(b,e,dt);
 }
 if(entry.mode==='air')return stepAirEntrance(b,e,dt);
 let remaining=Math.max(0,number(dt,0));entry.opacity=1;entry.elapsed+=remaining;e.action='walk';e.ai=null;e.guard=false;e.locomoting=false;
 for(let guard=0;guard<8;guard++){
  if(entry.phase==='delay'){
   const used=Math.min(remaining,Math.max(0,entry.delay-entry.phaseTime));entry.phaseTime+=used;remaining-=used;entry.hidden=true;
   if(entry.phaseTime+1e-9<entry.delay)break;activate(b,e,entry);
  }else if(entry.phase==='opening'){
   const used=Math.min(remaining,Math.max(0,OPEN_SECONDS*(1-(entry.doorFrom??0))-entry.phaseTime));entry.phaseTime+=used;remaining-=used;entry.doorOpen=(entry.doorFrom??0)+(1-(entry.doorFrom??0))*smooth(entry.phaseTime/Math.max(.001,OPEN_SECONDS*(1-(entry.doorFrom??0))));keepDoor(b,entry,entry.doorOpen);entry.hidden=false;
   if(entry.phaseTime+1e-9<OPEN_SECONDS*(1-(entry.doorFrom??0)))break;
   entry.phase=entry.roomNeeded?'room':'emerging';entry.phaseTime=0;entry.hidden=false;entry.doorOpen=1;
  }else if(entry.phase==='room'){
   const travel=walk(e,{x:entry.roomCenter,y:entry.start.y},entry.speed,remaining);entry.phaseTime+=travel.used;remaining-=travel.used;keepDoor(b,entry,1);
   if(!travel.done)break;entry.start={x:e.x,y:e.y};entry.phase='emerging';entry.phaseTime=0;
  }else if(entry.phase==='emerging'){
   const used=Math.min(remaining,Math.max(0,entry.emergeDuration-entry.phaseTime));entry.phaseTime+=used;remaining-=used;
   const p=clamp(entry.phaseTime/entry.emergeDuration,0,1);e.x=entry.start.x+(entry.apron.x-entry.start.x)*p;e.y=entry.start.y+(entry.apron.y-entry.start.y)*p;entry.scale=.66+.34*p;
   e.locomoting=used>0;e.walkTime=(e.walkTime??0)+used;e.t=e.walkTime;keepDoor(b,entry,1);
   if(entry.phaseTime+1e-9<entry.emergeDuration)break;entry.phase='approach';entry.phaseTime=0;entry.scale=1;
  }else if(entry.phase==='approach'){
   const travel=walk(e,entry.target,entry.speed,remaining);entry.phaseTime+=travel.used;remaining-=travel.used;keepDoor(b,entry,1);
   if(travel.done)finish(b,e,entry);break;
  }else throw Error('Unknown enemy entrance phase: '+entry.phase);
  if(remaining<=1e-9)break;
 }
 return true;
}
export function enemyEntranceVisible(e){return !e.entry?.hidden;}
// Visible ground approaches are already in the combat space. The destination
// only controls walking, and must not act as a seconds-long immunity timer.
export function enemyEntranceTargetable(e){
 const en=e.entry;if(!en)return true;
 if(en.hidden||e.y<520||e.y>638)return false;
 return en.phase==='approach'||en.mode==='vault'&&en.phase==='settle'||en.mode==='air'&&en.phase==='fly';
}
export function interruptEnemyEntrance(b,e){
 const en=e.entry;if(!en||!enemyEntranceTargetable(e))return false;
 keepDoor(b,en,1,true);
 e.entry=null;e.action='walk';e.t=0;e.ai=null;e.guard=false;e.locomoting=false;
 e.spawnGrace=Math.max(number(e.spawnGrace,0),.65);e.wait=Math.max(number(e.wait,0),.65);
 return true;
}
export function enemyEntranceScale(e){return e.entry?.scale??1;}
export function enemyEntranceClip(e){
 if(e.entry?.mode==='vault')return vaultClip(e);
 const en=e.entry;if(en?.mode!=='door'||!['opening','room','emerging','approach'].includes(en.phase))return null;
 const d=en.door;if(en.phase==='opening'){const open=en.doorOpen??0;return d.kind.includes('split')?{x:d.x+d.w*(1-open)/2,y:d.y,w:d.w*open,h:d.h}:{x:d.x,y:d.y+d.h*(1-open),w:d.w,h:d.h*open};}return {x:d.x,y:d.y,w:d.w,h:d.h,...(en.phase==='room'?{}:{floorY:d.y+d.h})};
}
export function enemyEntranceDoorOpenness(b,doorId){
 const queue=(b.enemies??[]).filter(e=>e.entry?.doorId===doorId),active=queue.filter(e=>e.entry.phase!=='delay');
 const state=b.enemyEntranceDoors?.[doorId],t=now(b);
 let held=null;
 const waiting=queue.filter(e=>e.entry.ambush&&!e.entry.ambush.triggered),released=queue.length-waiting.length;
 if(state){
  if(t<=state.holdUntil||released)held=state.open;
  else{const progress=(t-state.holdUntil)/.8;if(progress<1)held=state.open*(1-smooth(progress));}
 }
 if(active.length)return Math.max(held??0,...active.map(e=>e.entry.doorOpen??0));
 return held??(waiting.length?0:null);
}

// Restore accepts only a finite, scene-backed state. JSON round-trips retain all
// route/timing fields; corrupt saves must not create a visible teleport or NaN.
export function validateEnemyEntrance(entry){
 if(!validEnemyAmbush(entry)||!validEntrySpread(entry))return false;
 if(entry?.mode==='vault')return validVaultEntrance(entry);
 if(entry?.mode==='air')return validAirEntrance(entry);
 if(!entry||typeof entry!=='object'||Array.isArray(entry)||entry.version!==1)return false;
 const scene=getScene(entry.sceneId);if(scene.id!==entry.sceneId)return false;
 if(!['door','edge'].includes(entry.mode)||!['delay','opening','room','emerging','approach'].includes(entry.phase))return false;
 const point=p=>p&&Number.isFinite(p.x)&&Math.abs(p.x)<=40000&&Number.isFinite(p.y)&&p.y>=0&&p.y<=1000;
 if(!point(entry.target)||entry.target.y<520||entry.target.y>638||!Number.isFinite(entry.speed)||entry.speed<=0||entry.speed>300)return false;
 if(![entry.elapsed,entry.phaseTime,entry.delay,entry.index,entry.scale,entry.opacity].every(n=>Number.isFinite(n)&&n>=0))return false;
 if(!Number.isInteger(entry.index)||entry.delay>3600||entry.elapsed>86400||entry.phaseTime>86400||typeof entry.type!=='string'||typeof entry.boss!=='boolean')return false;
 if(entry.hidden!==(entry.phase==='delay'))return false;
 if(entry.phase==='delay'&&entry.phaseTime>entry.delay+1e-6)return false;
 if(entry.scale<=0||entry.scale>1||entry.opacity!==1||![-1,1].includes(entry.side)||typeof entry.hidden!=='boolean')return false;
 if(entry.phase!=='delay'&&!point(entry.start))return false;
 if(entry.mode==='edge')return entry.phase==='delay'||entry.phase==='approach';
 const d=(scene.environment?.doors??[]).find(d=>d.id===entry.doorId&&!d.manual&&!(scene.id==='alley'&&d.id==='entry'));
 if(entry.phase!=='delay'&&(!Number.isFinite(entry.roomCenter)||entry.roomCenter!==(d?.x??0)+(d?.w??0)/2||typeof entry.roomNeeded!=='boolean'))return false;
 if(entry.phase==='room'&&!entry.roomNeeded)return false;
 if(!d||!entry.door||!['x','y','w','h'].every(k=>Number.isFinite(entry.door[k])&&entry.door[k]===d[k]))return false;
 if(!Number.isFinite(entry.doorOpen)||entry.doorOpen<0||entry.doorOpen>1)return false;
 if(entry.phase!=='delay'&&(!point(entry.apron)||!Number.isFinite(entry.doorFrom)||entry.doorFrom<0||entry.doorFrom>1||!Number.isFinite(entry.emergeDuration)||entry.emergeDuration<=0))return false;
 return true;
}
