// Gameplay pauses reuse the existing planted pose. No source clip is retimed.
const TYPES=new Set(['pipe','dual','shield','charger','hammer','hook','repair']);
const TIMING={pipe:[.15,.17],dual:[.12,.14],shield:[.2,.24],charger:[.18,.21],hammer:[.24,.26],hook:[.17,.19],repair:[.18,.19]};
export const MELEE_REACTION=Object.freeze({footing:.035,headingDeadzone:20,variation:.012,approachCredit:.7});
export const managedMelee=e=>!e.boss&&TYPES.has(e.type);
export function meleeReadiness(e){
 if(!managedMelee(e))return null;
 const s=e.tactical;
 return s.meleeReadiness??={ready:0,focus:0,plan:null,turnTarget:0,turnRemaining:0,footing:0};
}
export function meleeReactionTiming(e){const base=TIMING[e.type]??TIMING.pipe;return {assess:base[0]+(e.id%3)*MELEE_REACTION.variation,turn:base[1]};}
export function clearMeleeReadiness(e,forget=false){const s=e.tactical?.meleeReadiness;if(s){s.ready=0;s.plan=null;if(forget)s.focus=0;}}
export function meleeTargetHeading(e,x){return Math.abs(x-e.x)>MELEE_REACTION.headingDeadzone?Math.sign(x-e.x):e.facing;}
export function observeMeleeTarget(b,e,cfg,dt){
 const s=meleeReadiness(e);if(!s)return;
 const close=Math.abs(b.x-e.x)<=cfg.range+100&&Math.abs(b.y-e.y)<=70;
 const cap=meleeReactionTiming(e).assess*MELEE_REACTION.approachCredit;
 s.focus=close?Math.min(cap,(s.focus??0)+dt):Math.max(0,(s.focus??0)-dt*2);
}

// Returns time left for movement/assessment after a deliberate turn. A tiny
// target crossover retains the current heading instead of flickering the sprite.
export function alignMeleeHeading(e,heading,dt){
 const s=meleeReadiness(e);if(!s)return dt;
 if(heading===e.facing&&s.turnTarget){s.turnTarget=0;s.turnRemaining=0;}
 if(heading!==e.facing){
  if(s.turnTarget!==heading){s.turnTarget=heading;s.turnRemaining=meleeReactionTiming(e).turn;clearMeleeReadiness(e);}
  const used=Math.min(dt,s.turnRemaining);s.turnRemaining=Math.max(0,s.turnRemaining-used);dt-=used;
  e.guard=false;e.tactical.state='turn';
  if(s.turnRemaining>1e-9)return 0;
  e.facing=heading;s.turnTarget=0;s.footing=MELEE_REACTION.footing;e.tactical.guardDelay=Math.max(e.tactical.guardDelay??0,.24);
 }
 if(s.footing>0){const used=Math.min(dt,s.footing);s.footing=Math.max(0,s.footing-used);dt-=used;e.guard=false;e.tactical.state='turn';}
 return dt;
}
export function prepareMeleeAttack(e,plan,heading,dt){
 const s=meleeReadiness(e);if(!s)return true;
 const available=alignMeleeHeading(e,heading,dt);if(available<=1e-9)return false;
 // Observe while closing/turning; a better tactic doesn't erase awareness.
 // Keep a short final decision window even when the approach credit is full.
 if(s.plan===null)s.ready=s.focus??0;else s.ready+=available;s.plan=plan;
 const required=plan==='follow'?Math.min(.07,meleeReactionTiming(e).assess):meleeReactionTiming(e).assess;
 if(s.ready+1e-9<required){e.tactical.state='assess';return false;}
 return true;
}
