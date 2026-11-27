import {SKILLS,sampleSkill,skillAnchors} from './hero/skill-library.js';
// Only compress the existing recovery. Source art and the .08–.38s travel,
// contact and invulnerability windows keep their original timing.
export const DASH_ATTACK=Object.freeze({...SKILLS.dash,duration:.68,recoveryStart:.38,recoveryDuration:.30,sourceDuration:SKILLS.dash.duration});
export function dashSourceTime(time){
 const t=Math.max(0,Math.min(DASH_ATTACK.duration,time));
 return t<=DASH_ATTACK.recoveryStart?t:DASH_ATTACK.recoveryStart+(t-DASH_ATTACK.recoveryStart)/DASH_ATTACK.recoveryDuration*(DASH_ATTACK.sourceDuration-DASH_ATTACK.recoveryStart);
}
export const sampleDashPose=time=>sampleSkill('dash',dashSourceTime(time));
export const sampleDashRig=time=>skillAnchors('dash',dashSourceTime(time));
