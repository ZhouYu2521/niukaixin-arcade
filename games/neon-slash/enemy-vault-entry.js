import {ENEMY_VAULT} from './enemy-vault-catalog.js';

// These are measured apertures in the approved alley midground, not arbitrary
// spawn points. The new rigid-slice motion remains a reviewable art candidate.
export const ALLEY_LOW_WALL=Object.freeze({id:'alley-low-wall',x:1290,right:1508,crestY:351,sillY:471,supportX:1390,landingX:1280,landingY:585});
export const ALLEY_LOW_WALLS=Object.freeze({
 0:ALLEY_LOW_WALL,
 1:Object.freeze({id:'alley-low-wall-1',x:2154,right:2372,crestY:353,sillY:471,supportX:2254,landingX:2144,landingY:585}),
 3:Object.freeze({id:'alley-low-wall-3',x:6242,right:6460,crestY:353,sillY:471,supportX:6342,landingX:6232,landingY:585}),
 5:Object.freeze({id:'alley-low-wall-5',x:10470,right:10688,crestY:348,sillY:471,supportX:10570,landingX:10460,landingY:585}),
});
const vaultSpeed=type=>type==='dual'?158:108;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function planVaultEntrance(b,type,index,{allowDeferred=false,ambush=false}={}){
 const anchor=ALLEY_LOW_WALLS[b.run.wave];
 if(!ENEMY_VAULT[type]||b.run.scene!=='alley'||!anchor)return null;
 // Later alley walls lie behind the wave trigger. Queue them while the player
 // advances, then recheck clearance at activation; never land on the player.
 if(!ambush&&Math.abs(b.x-anchor.landingX)<280&&!(allowDeferred&&b.x-anchor.landingX>=120))return null;
 const clip=ENEMY_VAULT[type],wall={...anchor},target={x:wall.landingX,y:wall.landingY};
 return {version:1,sceneId:'alley',type,index,boss:false,mode:'vault',phase:'delay',delay:.5+index*1.8,elapsed:0,phaseTime:0,hidden:true,opacity:1,scale:1,speed:vaultSpeed(type),side:-1,target,wall,shadow:{x:wall.landingX,y:wall.landingY,opacity:0},clipDuration:clip.duration};
}
export function vaultFrame(e){
 const clip=ENEMY_VAULT[e.type];if(!clip||e.entry?.mode!=='vault')return null;
 const time=e.entry.phase==='vault'?e.entry.phaseTime:e.entry.phase==='settle'?clip.duration:0;
 const index=Math.max(0,clip.times.findLastIndex(t=>t<=time+1e-8));
 return {clip,index,time};
}
function position(e,frame){
 const en=e.entry,delta=frame.clip.rootTrack[frame.index];
 e.x=en.wall.landingX+delta[0];e.y=en.wall.landingY+delta[1]+(en.wall.crestY-ALLEY_LOW_WALL.crestY)*(1-smooth((frame.index-15)/7));e.facing=frame.clip.baseFacing;e.t=frame.time;
}
export function stepVaultEntrance(b,e,dt){
 const en=e.entry;if(en?.mode!=='vault')return false;
 en.elapsed+=dt;en.opacity=1;e.ai=null;e.guard=false;e.action='entrance-vault';e.locomoting=false;
 let remaining=Math.max(0,dt);
 for(let guard=0;guard<5;guard++){
  const duration=en.phase==='delay'?en.delay:en.phase==='reveal'?.35:en.phase==='vault'?en.clipDuration:.12;
  const used=Math.min(remaining,Math.max(0,duration-en.phaseTime));en.phaseTime+=used;remaining-=used;
  if(en.phase==='delay')en.hidden=true;
  else{
   en.hidden=false;position(e,vaultFrame(e));
   if(en.phase==='reveal')e.y+=220*(1-smooth(en.phaseTime/.35));
   en.shadow={x:en.wall.landingX,y:en.wall.landingY,opacity:en.phase==='settle'?.4:en.phase==='vault'?.16:0};
  }
  if(en.phaseTime+1e-9<duration)break;
  if(en.phase==='delay'){en.phase='reveal';en.hidden=false;en.phaseTime=0;position(e,vaultFrame(e));e.y+=220;}
  else if(en.phase==='reveal'){en.phase='vault';en.phaseTime=0;position(e,vaultFrame(e));}
  else if(en.phase==='vault'){en.phase='settle';en.phaseTime=0;position(e,vaultFrame(e));}
  else{e.x=en.target.x;e.y=en.target.y;e.entry=null;e.spawnGrace=.65;e.wait=Math.max(.65,e.wait??0);e.action='walk';e.t=0;e.walkTime=0;e.locomoting=false;break;}
  if(remaining<=1e-9)break;
 }
 return true;
}
export function vaultClip(e){
 const en=e.entry;if(en?.mode!=='vault')return null;
 const frame=vaultFrame(e);
 // Lower limbs remain behind the measured wall until they have crossed it.
 return en.phase==='reveal'||en.phase==='vault'&&frame.index<=15?{x:en.wall.x,y:-200,w:en.wall.right-en.wall.x,h:en.wall.crestY+200}:null;
}
export function validVaultEntrance(en){
 if(!en||en.version!==1||en.mode!=='vault'||en.sceneId!=='alley'||!ENEMY_VAULT[en.type]||!['delay','reveal','vault','settle'].includes(en.phase))return false;
 if(en.speed!==vaultSpeed(en.type)||en.boss!==false||!Number.isInteger(en.index)||en.index<0||en.index>40)return false;
 if(![en.delay,en.elapsed,en.phaseTime,en.index].every(Number.isFinite)||en.delay<0||en.delay>30||en.elapsed<0||en.elapsed>120||en.phaseTime<0)return false;
 const duration=en.phase==='delay'?en.delay:en.phase==='reveal'?.35:en.phase==='vault'?en.clipDuration:.12;if(en.phaseTime>duration+1e-6)return false;
 if(en.hidden!==(en.phase==='delay')||en.opacity!==1||en.scale!==1||en.side!==-1)return false;
 const anchor=Object.values(ALLEY_LOW_WALLS).find(a=>a.id===en.wall?.id);
 if(!anchor||!Object.keys(anchor).every(k=>en.wall[k]===anchor[k]))return false;
 return en.target?.x===en.wall.landingX&&en.target?.y===en.wall.landingY&&en.clipDuration===ENEMY_VAULT[en.type].duration;
}
