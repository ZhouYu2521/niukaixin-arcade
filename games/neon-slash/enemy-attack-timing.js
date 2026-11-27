// User-requested playback retiming. All source poses and source event positions
// stay intact; gameplay events and displayed atlas frames share this mapping.
const SUPPORT=new Set(['heal','barrier','mark']);
const WINDUP={pipe:.42,dual:.34,shield:.46,charger:.52,gunner:.4,drone:.4,hammer:.55,bomber:.5,hook:.44,repair:.36};
export const ENEMY_ATTACK_PACING=Object.freeze({attackRate:1.45,windupRate:.85,releaseLead:.12});
export function pacedMobProfile(e,profile,sourceDuration=profile?.duration){
 if(!profile||e.boss||SUPPORT.has(profile.kind))return profile;
 const sourceWindup=Math.max(.035,profile.times[0]-ENEMY_ATTACK_PACING.releaseLead);
 const windup=Math.max(WINDUP[e.type]??.42,sourceWindup/ENEMY_ATTACK_PACING.windupRate);
 const timing={sourceWindup,windup,rate:ENEMY_ATTACK_PACING.attackRate,sourceDuration};
 const map=t=>attackPlaybackTime(t,timing);
 return {...profile,timing,times:profile.times.map(map),duration:map(sourceDuration),...(profile.lock===undefined?{}:{lock:map(profile.lock)})};
}
export function attackPlaybackTime(source,timing){
 if(!timing)return source;
 return source<=timing.sourceWindup?source/timing.sourceWindup*timing.windup:timing.windup+(source-timing.sourceWindup)/timing.rate;
}
export function attackSourceTime(playback,timing){
 if(!timing)return playback;
 const source=playback<=timing.windup?playback/timing.windup*timing.sourceWindup:timing.sourceWindup+(playback-timing.windup)*timing.rate;
 return Math.max(0,Math.min(timing.sourceDuration,source));
}
export function mobAttackSourceTime(e){return attackSourceTime(e.t??0,e.ai?.timing);}
// Two readable pulses during intent, instead of a nearly constant eye glow.
export function attackIntentPulse(progress){return .22+.78*Math.sin(Math.PI*2*Math.max(0,Math.min(1,progress)))**2;}
