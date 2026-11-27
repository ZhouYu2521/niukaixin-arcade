import {rigAt} from './hero/heavy-attack/rig.mjs';
const SOURCE_HIT=12/30,SOURCE_RECOVERY=20/30,SOURCE_DURATION=4/3,STARTUP_SCALE=.3,RECOVERY_DURATION=.2;
const HIT=SOURCE_HIT*STARTUP_SCALE,RECOVERY_START=HIT+SOURCE_RECOVERY-SOURCE_HIT;
export const HEAVY_ATTACK=Object.freeze({duration:RECOVERY_START+RECOVERY_DURATION,hit:HIT,recoveryStart:RECOVERY_START,recoveryDuration:RECOVERY_DURATION,cooldown:0,source:'motion-lab/ronin-katana-attack1/stable-v6-dual',name:'双手重斩'});
// Keep the strike/follow-through at source speed; retime source frames 20–40
// into 0.2 seconds of recovery, preserving the complete original rig path.
export function heavySourceTime(time){
 const t=Math.max(0,Math.min(HEAVY_ATTACK.duration,time));
 if(t<=HIT)return t/STARTUP_SCALE;
 if(t<=RECOVERY_START)return SOURCE_HIT+t-HIT;
 return SOURCE_RECOVERY+(t-RECOVERY_START)/RECOVERY_DURATION*(SOURCE_DURATION-SOURCE_RECOVERY);
}
export const sampleHeavyRig=time=>rigAt(heavySourceTime(time));
export const sampleHeavyPose=time=>sampleHeavyRig(time).pose;
