import {SKILLS,sampleSkill,skillAnchors} from './hero/skill-library.js';
export const PLAYER_PARRY=Object.freeze({startup:.03,windowEnd:.42,duration:.62,rearTolerance:45,counterHit:.10,counterDuration:.48,counterRange:310,counterLane:80,slowScale:.25,slowDuration:.45});
export const isParryAction=id=>id==='shieldParry'||id==='parryCounter';
export const PARRY_ACTIONS=Object.freeze({
 shieldParry:{...SKILLS.shieldParry,duration:PLAYER_PARRY.duration,parryWindow:[PLAYER_PARRY.startup,PLAYER_PARRY.windowEnd]},
 parryCounter:{...SKILLS.parryCounter,duration:PLAYER_PARRY.counterDuration,hit:PLAYER_PARRY.counterHit}
});
export function parrySourceTime(id,time){
 const cfg=PARRY_ACTIONS[id],t=Math.max(0,Math.min(cfg.duration,time));
 if(id==='parryCounter')return t<=PLAYER_PARRY.counterHit?t/PLAYER_PARRY.counterHit*SKILLS.parryCounter.hit:SKILLS.parryCounter.hit+(t-PLAYER_PARRY.counterHit)/(cfg.duration-PLAYER_PARRY.counterHit)*(SKILLS.parryCounter.duration-SKILLS.parryCounter.hit);
 if(t<=PLAYER_PARRY.startup)return t/PLAYER_PARRY.startup*.1;
 if(t<=PLAYER_PARRY.windowEnd)return .1+(t-PLAYER_PARRY.startup)/(PLAYER_PARRY.windowEnd-PLAYER_PARRY.startup)*.2;
 return .3+(t-PLAYER_PARRY.windowEnd)/(cfg.duration-PLAYER_PARRY.windowEnd)*(SKILLS.shieldParry.duration-.3);
}
export const sampleParryPose=(id,time)=>sampleSkill(id,parrySourceTime(id,time));
export const sampleParryRig=(id,time)=>skillAnchors(id,parrySourceTime(id,time));
export function parryCovers(b,a,sourceX){return a?.id==='shieldParry'&&a.t+1e-9>=PLAYER_PARRY.startup&&a.t<=PLAYER_PARRY.windowEnd+1e-9&&(sourceX-b.x)*a.facing>=-PLAYER_PARRY.rearTolerance;}
// The slow window uses real gameplay seconds; world simulation uses the
// integrated fraction, including a frame that crosses the end of the window.
export function parryWorldDelta(b,dt){
 const slow=b.parrySlow;if(!slow){b.worldTimeScale=1;return dt;}
 const used=Math.min(dt,slow.remaining),world=used*PLAYER_PARRY.slowScale+(dt-used);
 slow.remaining=Math.max(0,slow.remaining-dt);if(slow.remaining<=1e-9)b.parrySlow=null;
 b.worldTimeScale=dt>0?world/dt:1;return world;
}
export function validParrySlow(s){return s==null||!!s&&s.scale===PLAYER_PARRY.slowScale&&Number.isFinite(s.remaining)&&s.remaining>=0&&s.remaining<=PLAYER_PARRY.slowDuration+1e-9;}
