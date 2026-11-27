import {mobAttackSourceTime} from './enemy-attack-timing.js?v=attack-pacing-30';
// AI preparation time and animation playback are separate. In particular,
// preparing a retreating attack holds attack time at zero, not the walk clip.
export function finishEnemyLocomotion(e,dt,fromX,fromY,fromFacing=e.facing){
 const distance=Math.hypot(e.x-fromX,(e.y-fromY)*2);
 e.locomoting=distance>1e-6;
 if(!Number.isFinite(e.walkTime))e.walkTime=0;
 if(e.action==='walk'&&e.locomoting){
  e.walkTime+=Math.max(0,dt);
  // Existing clips are forward walks. Retreat by turning and walking away,
  // then face the target again when the attack begins; do not moonwalk.
 }
 if(e.action==='walk'&&e.type!=='drone'&&e.type!=='shield'&&!e.guard&&(!e.tactical?.meleeReadiness||e.ai)){
  const dx=e.x-fromX;
  // Hold heading across tiny nudges and pauses too. Otherwise the AI's
  // target-facing assignment alternates with the movement-facing assignment.
  e.facing=Math.abs(dx)>Math.max(1e-6,12*dt)?Math.sign(dx):fromFacing;
 }
}

export function enemyAnimationTime(e){
 if(e.action!=='walk')return e.ai?.timing?mobAttackSourceTime(e):e.t??0;
 // Hold the last sampled pose at a stop; resetting to frame zero on each
 // brief pause produces another visible flash even without a direction flip.
 return Number.isFinite(e.walkTime)?e.walkTime:e.t??0;
}
