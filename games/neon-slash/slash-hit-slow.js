import {parryWorldDelta} from './player-parry.js?v=parry-priority2';
export const SLASH_HIT_SLOW=Object.freeze({scale:.7,hold:.02,recovery:.08,duration:.1});
export function beginSlashHitSlow(b){b.slashHitSlow={elapsed:0};b.worldTimeScale=Math.min(b.worldTimeScale??1,SLASH_HIT_SLOW.scale);}
// Saves from the previous 0.32-second envelope remain valid. Expired windows
// are discarded when restoring, so this tuning cannot make a campaign unreadable.
const LEGACY_DURATION=.32;
export const validSlashHitSlow=s=>s==null||!!s&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<=LEGACY_DURATION;
export const restoreSlashHitSlow=s=>s&&s.elapsed<SLASH_HIT_SLOW.duration?{elapsed:s.elapsed}:null;

// Integral of hold + smoothstep recovery, so the result is independent of frame rate.
function integral(t){
 const {scale,hold,recovery,duration}=SLASH_HIT_SLOW,inside=Math.min(duration,Math.max(0,t)),u=Math.max(0,(inside-hold)/recovery);
 return inside*scale+(1-scale)*recovery*(u*u*u-.5*u*u*u*u)+Math.max(0,t-duration);
}
function slashDelta(b,dt){
 const s=b.slashHitSlow;if(!s)return dt;
 const elapsed=s.elapsed+dt,world=integral(elapsed)-integral(s.elapsed);
 s.elapsed=Math.min(SLASH_HIT_SLOW.duration,elapsed);if(elapsed>=SLASH_HIT_SLOW.duration-1e-9)b.slashHitSlow=null;
 return world;
}
export function combatWorldDelta(b,dt){
 if(dt<=0)return 0;
 if(b.parrySlow&&b.parrySlow.remaining<=1e-9)b.parrySlow=null;
 // Parry's 25% is always stronger than the slash envelope (70%..100%).
 // Both real-time windows advance together; their scales never multiply.
 const parryTime=Math.min(dt,Math.max(0,b.parrySlow?.remaining??0));let world=0;
 if(parryTime>0){world+=parryWorldDelta(b,parryTime);slashDelta(b,parryTime);}
 world+=slashDelta(b,dt-parryTime);b.worldTimeScale=world/dt;return world;
}
