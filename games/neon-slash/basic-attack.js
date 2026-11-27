import {rigAt,motion,layerOrder} from './hero/four-cut/rig.mjs?v=first-hand-align-25';
import {samplePose as sampleRestPose,solveRig} from './hero/original-rig-model.js';
import {fitCutoutFeet} from './hero/ludo-motion-library.js';
import {HIT_STOP} from './hit-stop.js?v=hit-feedback-short-1';
// The reference opens with a 500ms idle hold. Gameplay starts on its first wind-up frame.
const SOURCE_START=.5;
// User tuning: +30% attack speed maps every previous gameplay timestamp to t / 1.3.
export const BASIC_SPEED=1.3;
export const BASIC_CONTROL=Object.freeze({lockBefore:.035/BASIC_SPEED,lockAfter:.065/BASIC_SPEED,comboGrace:.45,firstWindup:.16/BASIC_SPEED,entryBlend:.04/BASIC_SPEED,swingLead:.058/BASIC_SPEED});
// Game pixels, keyed to the exact visible source poses; no drift between held frames.
export const BASIC_ADVANCE=Object.freeze({distances:Object.freeze([3,4,2,5]),steps:Object.freeze([
 Object.freeze([[6,1],[7,3]].map(Object.freeze)),
 Object.freeze([[16,2],[17,4]].map(Object.freeze)),
 Object.freeze([[24,1],[25,2]].map(Object.freeze)),
 Object.freeze([[32,3],[33,5]].map(Object.freeze))
])});
export const BASIC_ATTACK={
 clip:'ronin-four-cut-v2',sourceStart:SOURCE_START,recoveryDuration:.16/BASIC_SPEED,maxQueued:3,
 source:'motion-lab/ronin-four-cut-v2',
 hits:[]
};
let elapsed=0;
BASIC_ATTACK.segments=motion.segments.map((s,i)=>{
 const sourceStart=Math.max(SOURCE_START,s.start),sourceWindup=s.hit-sourceStart;
 // Preserve the previous first-cut response, then accelerate all four cuts equally.
 const hit=i===0?BASIC_CONTROL.firstWindup:sourceWindup/BASIC_SPEED,duration=hit+(s.end-s.hit)/BASIC_SPEED,start=elapsed,end=start+duration;
 const damage={time:start+hit,multiplier:[1,1.1,1.25,1.9][i],knockdown:i===3,label:s.name,hitPause:HIT_STOP.basic[i]};
 BASIC_ATTACK.hits.push(damage);elapsed=end;
 return {...damage,sourceStart,sourceEnd:s.end,sourceHit:s.hit,sourceWindup,start,end,duration,hit};
});
BASIC_ATTACK.duration=elapsed;
BASIC_ATTACK.queuedHitTimes=BASIC_ATTACK.hits.map(h=>h.time);
BASIC_ATTACK.queuedDuration=elapsed;
export function basicReferenceTime(combo,time){const s=BASIC_ATTACK.segments[combo],t=Math.max(0,Math.min(s.duration,time)),source=t<s.hit?s.sourceStart+t*s.sourceWindup/s.hit:s.sourceHit+(t-s.hit)*BASIC_SPEED;return Math.round(source*1e9)/1e9;}
export function basicPlaybackTime(combo,sourceTime){const s=BASIC_ATTACK.segments[combo],t=Math.max(s.sourceStart,Math.min(s.sourceEnd,sourceTime));return t<s.sourceHit?(t-s.sourceStart)*s.hit/s.sourceWindup:s.hit+(t-s.sourceHit)/BASIC_SPEED;}
// Walking may skip the blend back to idle, but must preserve the entire cut.
export function basicRecoveryReady(a){return a?.id==='basic'&&(a.recovering||a.t+1e-9>=BASIC_ATTACK.segments[a.combo].duration);}
export function basicMovementLocked(a){if(a?.id!=='basic'||a.recovering)return false;const hit=BASIC_ATTACK.segments[a.combo].hit;return a.t+1e-9>=hit-BASIC_CONTROL.lockBefore&&a.t<hit+BASIC_CONTROL.lockAfter-1e-9;}
export function basicForwardOffset(combo,time){const source=basicReferenceTime(combo,time);let offset=0;for(const [frame,pixels] of BASIC_ADVANCE.steps[combo]){if(source<motion.frames[frame].time)break;offset=pixels;}return offset;}
// First align to idle, then apply the user's slight lower grip. The added
// offset fades earlier so follow-through remains inside the native arm reach.
export const BASIC_HAND_ALIGNMENT=Object.freeze({offsetY:52.5,loweringY:25,fadeStart:motion.segments[0].hit,fadeEnd:1.05,loweringFadeEnd:.97});
export function basicHandOffset(combo,time){
 if(combo!==0)return 0;
 const source=basicReferenceTime(combo,time),frame=motion.frames[Math.max(0,motion.frames.findLastIndex(f=>source>=f.time))],cfg=BASIC_HAND_ALIGNMENT;
 const u=Math.max(0,Math.min(1,(frame.time-cfg.fadeStart)/(cfg.fadeEnd-cfg.fadeStart))),lower=Math.max(0,Math.min(1,(frame.time-cfg.fadeStart)/(cfg.loweringFadeEnd-cfg.fadeStart)));
 return cfg.offsetY*(1-u*u*(3-2*u))+cfg.loweringY*(1-lower*lower*(3-2*lower));
}
export function sampleBasicRig(time,combo=0){return rigAt(basicReferenceTime(combo,time),{handOffsetY:basicHandOffset(combo,time)});}
export function sampleBasicPose(time,combo=0){return sampleBasicRig(time,combo).pose;}
const angular=new Set(['body','head','frontArm','frontElbow','weapon','backArm','backElbow','backWrist','frontFootAngle','backFootAngle','rootAngle']);
function blend(a,b,u){if(u<=0)return {...a};if(u>=1)return {...b};u=u*u*(3-2*u);return fitCutoutFeet(Object.fromEntries(Object.keys(b).map(k=>{const av=a[k]??b[k],d=b[k]-av;return[k,av+(angular.has(k)?((d+180)%360+360)%360-180:d)*u];})));}
export function sampleBasicActionPose(a){
 if(a.recovering){const s=BASIC_ATTACK.segments[a.combo];return blend(sampleBasicPose(s.duration-1e-6,a.combo),sampleRestPose('idle',0),a.recoveryTime/BASIC_ATTACK.recoveryDuration);}
 const p=sampleBasicPose(a.t,a.combo);return a.entryPose&&a.t<BASIC_CONTROL.entryBlend?blend(a.entryPose,p,a.t/BASIC_CONTROL.entryBlend):p;
}
export function sampleBasicActionRig(a){
 if(!a.recovering&&!(a.entryPose&&a.t<BASIC_CONTROL.entryBlend))return sampleBasicRig(a.t,a.combo);
 const pose=sampleBasicActionPose(a);return {pose,nodes:solveRig(pose),layerOrder};
}
