import {arenaBounds,visibleForAttack} from './enemy-director.js?v=enemy-free-roam2';
export const ENEMY_PURSUIT=Object.freeze({viewInset:100,viewWidth:1280});
const clamp=(v,a,z)=>Math.max(a,Math.min(z,v));
// Attack visibility and weapon range are different. Rejoin the visible fight
// before holding shooting distance; hysteresis prevents boundary oscillation.
export function rangedPursuitTarget(b,e,cfg){
 if(cfg.minRange===undefined)return null;
 const state=e.mobMotion??={},camera=b.camera??0,width=ENEMY_PURSUIT.viewWidth,inset=ENEMY_PURSUIT.viewInset;
 const [left,right]=arenaBounds(b,e),viewLeft=clamp(camera+inset,left,right),viewRight=clamp(camera+width-inset,viewLeft,right);
 if(!visibleForAttack(b,e))state.rejoinView=true;
 if(state.rejoinView&&e.x>=viewLeft&&e.x<=viewRight)state.rejoinView=false;
 if(!state.rejoinView)return null;
 const side=Math.sign(b.x-e.x)||e.facing||1,wanted=b.x-side*cfg.preferred;
 // The camera can lag during a rapid player crossing. Keep chasing the player
 // rather than chasing a stale viewport in the opposite direction.
 const landingPad=Math.min(24,(viewRight-viewLeft)/2);
 return b.x>=camera&&b.x<=camera+width?clamp(wanted,viewLeft+landingPad,viewRight-landingPad):clamp(wanted,left,right);
}
