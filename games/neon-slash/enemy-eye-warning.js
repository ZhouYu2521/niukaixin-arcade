import {attackProfile} from './enemy-behaviors.js?v=enemy-free-roam2-attack-pacing-30';
import {attackIntentPulse} from './enemy-attack-timing.js?v=attack-pacing-30';
import {ENEMY_EYE_POINTS} from './enemy-eye-points.js?v=eye-cross3';
export {ENEMY_EYE_POINTS};
const clamp=v=>Math.max(0,Math.min(1,v));
function windowProgress(time,start,end){return time>=start&&time<end? .25+.75*clamp((time-start)/(end-start)):0;}
// Read actual releases, including per-shot events and tactical preparation;
// draw-only state never changes attack times, hitboxes or AI decisions.
export function enemyEyeWarning(e,atlas={},override=null){
 if(e.hp<=0||e.entry||e.stun>0||e.held>0||e.action==='hit'||e.action==='death')return 0;
 const t=override?.time??e.t??0;
 if(e.type==='tiequan'){
  const id=override?.id??e.bossSkill??e.action;
  if(id==='waves'){for(const start of [0,2,4]){const p=windowProgress(t,start,start+2/3);if(p)return p;}return 0;}
  if(id==='meteor'&&t>=2.3)return windowProgress(t,2.3,2.65);
  const end={charge:.55,meteor:.4,rocket:.8,attack:.3,attack1:.3}[id];return end?windowProgress(t,0,end):0;
 }
 if(e.boss){if(!e.action?.startsWith('attack')||e.attackDone)return 0;const hit=(atlas[e.type]?.clips[e.action]?.duration??1.3)*.45;return windowProgress(t,0,hit);}
 const ai=e.ai,p=ai&&attackProfile(e);if(!p||e.attackDone||['heal','barrier','mark'].includes(p.kind))return 0;
 if(ai.prep>0)return attackIntentPulse(clamp(1-ai.prep/Math.max(.001,ai.prepTotal)));
 if(ai.advanceLeft>0)return .4;
 const index=p.times.findIndex((time,i)=>!(ai.events??[]).includes(i)&&time>t);
 if(index<0)return 0;const end=p.times[index],start=index===0?0:Math.max(p.times[index-1]+.04,end-.45);
 return t>=start&&t<end?attackIntentPulse((t-start)/(end-start)):0;
}
export function enemyEyePoint(type,action,index){return ENEMY_EYE_POINTS.actors[type]?.clips[action]?.points[index]??null;}
// Two overlapping, softly fading light streaks. No hard star outline, strobe,
// texture tint or new sprite; the center stays on the visible eye of this frame.
export function drawEnemyEyeCross(c,x,y,progress,scale=1){
 if(progress<=0)return;c.save();c.translate(x,y);c.scale(scale,scale);c.globalCompositeOperation='lighter';c.globalAlpha*=.25+.75*progress;
 const bloom=(rx,ry,alpha)=>{c.save();c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,100,115,${alpha})`);g.addColorStop(.14,`rgba(255,30,55,${alpha})`);g.addColorStop(.45,`rgba(255,8,32,${alpha*.65})`);g.addColorStop(1,'rgba(255,8,25,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();};
 bloom(18,15,.6);bloom(39+progress*7,5,.95);bloom(5,28+progress*4,.9);c.restore();
}
