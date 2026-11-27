import {SKILLS,skillAnchors} from './hero/skill-library.js';
import {stepPlayerHitFeedback} from './player-hit-feedback.js?v=hurt-screen-32';
export const PLAYER_DEATH=Object.freeze({fallDuration:SKILLS.knockdown.duration,hold:.2,riseDuration:SKILLS.knockdown.duration,grayDuration:.8});
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export const playerDeathLocked=b=>!!b.deathSequence;
export const deathDialogReady=b=>b.run.mode==='dead'&&(!b.deathSequence||b.deathSequence.phase==='fallen');
export function beginPlayerDeath(b,sourceX){
 b.facing=Math.sign(sourceX-b.x)||b.facing;b.deathSequence={phase:'falling',t:0,facing:b.facing};b.hitStop=0;b.parrySlow=null;b.slashHitSlow=null;b.worldTimeScale=1;b.playerImpact=null;
}
export function beginPlayerRevival(b){b.deathSequence={phase:'rising',t:0,facing:b.deathSequence?.facing??b.facing};b.facing=b.deathSequence.facing;}
export function stepPlayerDeath(b,dt){
 const s=b.deathSequence;if(!s)return false;if(b.run.mode==='paused')return true;
 stepPlayerHitFeedback(b,dt);
 for(const effect of b.fx??[])effect.life-=dt;b.fx=(b.fx??[]).filter(effect=>effect.life>0);
 if(s.phase==='falling'&&b.run.mode==='dead'){s.t=Math.min(PLAYER_DEATH.fallDuration+PLAYER_DEATH.hold,s.t+dt);if(s.t+1e-9>=PLAYER_DEATH.fallDuration+PLAYER_DEATH.hold){s.phase='fallen';s.t=0;}}
 else if(s.phase==='rising'&&b.run.mode==='playing'){s.t=Math.min(PLAYER_DEATH.riseDuration,s.t+dt);if(s.t+1e-9>=PLAYER_DEATH.riseDuration){b.invulnerable=Math.max(3,b.invulnerable);b.deathSequence=null;}}
 return true;
}
export function playerDeathView(b){
 const s=b.deathSequence;if(!s)return {phase:b.run.mode==='dead'?'fallen':'alive',sourceTime:b.run.mode==='dead'?PLAYER_DEATH.fallDuration:0,grayscale:b.run.mode==='dead'?1:0};
 if(s.phase==='falling')return {phase:s.phase,sourceTime:Math.min(PLAYER_DEATH.fallDuration,s.t),grayscale:smooth(s.t/PLAYER_DEATH.grayDuration)};
 if(s.phase==='rising'){const progress=clamp(s.t/PLAYER_DEATH.riseDuration);return {phase:s.phase,sourceTime:PLAYER_DEATH.fallDuration*(1-progress),grayscale:1-smooth(progress)};}
 return {phase:'fallen',sourceTime:PLAYER_DEATH.fallDuration,grayscale:1};
}
export const samplePlayerDeath=b=>skillAnchors('knockdown',playerDeathView(b).sourceTime);
export function applyPlayerDeathFilter(canvas,b){if(canvas.style)canvas.style.filter=`grayscale(${playerDeathView(b).grayscale.toFixed(4)})`;}
export function validPlayerDeath(s,run){
 if(s==null)return true;if(!s||!['falling','fallen','rising'].includes(s.phase)||!Number.isFinite(s.t)||s.t<0||![1,-1].includes(s.facing))return false;
 if(s.phase==='rising')return s.t<=PLAYER_DEATH.riseDuration&&run.hp>0&&run.revives===1&&['playing','paused'].includes(run.mode);
 return run.hp===0&&run.mode==='dead'&&(s.phase==='fallen'?s.t===0:s.t<=PLAYER_DEATH.fallDuration+PLAYER_DEATH.hold);
}
