import {CLIPS,hitEvents,samplePose} from './fight-rig-model.js';
export function defenseOutcome(action,incomingTime=CLIPS[action]?.incomingTime){
 const c=CLIPS[action];if(!c?.parryWindow)return null;
 if(!Number.isFinite(incomingTime))incomingTime=c.incomingTime;
 const inWindow=([a,b])=>incomingTime>=a&&incomingTime<=b;
 return {time:incomingTime,result:inWindow(c.parryWindow)?'parry':inWindow(c.blockWindow)?'block':'hit'};
}
export function effectiveHits(action,context={}){
 const c=CLIPS[action],defense=defenseOutcome(action,context.incomingTime);
 return c?.requiresParry&&defense.result!=='parry'?[]:hitEvents(action);
}
export function playbackEvents(action,context={}){
 const defense=defenseOutcome(action,context.incomingTime),events=effectiveHits(action,context);
 if(!defense)return events;
 return [...events,{id:'defense-contact',kind:'defense',time:defense.time,result:defense.result,label:{parry:'盾反成功',block:'普通格挡',hit:'盾反失败 · 受击'}[defense.result],hitPause:defense.result==='parry'?.09:.045}].sort((a,b)=>a.time-b.time);
}
export function sampleCombatPose(action,time,context={}){
 const c=CLIPS[action],d=defenseOutcome(action,context.incomingTime);
 if(!d||d.result==='parry')return samplePose(action,time);
 if(time<d.time)return samplePose(c.requiresParry?'shieldParry':action,time);
 if(d.result==='block')return samplePose('shieldParry',Math.min(time,CLIPS.shieldParry.duration));
 const hit=samplePose('hit',Math.min(time-d.time,CLIPS.hit.duration));return {...hit,weapon:-18};
}
// Pure state derived from clip time: seek/replay cannot accumulate stale hits.
export function combatPreview(action,time,context={}){
 const c=CLIPS[action],d=defenseOutcome(action,context.incomingTime),landed=effectiveHits(action,context).filter(e=>e.time<=time),last=landed.at(-1),reaction=last?.reaction??'hit';
 let enemyAction='idle',enemyTime=0,enemyStatus='陪练就绪',interrupted=false;
 if(d){
  const attackStart=d.time-CLIPS.lightAttack.hitTime;enemyAction='lightAttack';enemyTime=Math.max(0,Math.min(time-attackStart,CLIPS.lightAttack.duration));enemyStatus=time<attackStart?'准备来袭':'来袭攻击';
  if(time>=d.time&&d.result==='parry'){enemyAction='hit';enemyTime=Math.min(time-d.time,CLIPS.hit.duration);enemyStatus='攻击已打断 · 弹反硬直';interrupted=true;}
  if(time>=d.time&&d.result==='block')enemyStatus='攻击被格挡';
  if(time>=d.time&&d.result==='hit')enemyStatus='攻击命中 · 我方受击';
 }
 if(last){enemyAction=reaction==='knockdown'?'knockdown':'hit';enemyTime=reaction==='knockdown'?Math.min((time-last.time)*1.85,1.2):Math.min(time-last.time,CLIPS[enemyAction].duration);enemyStatus=reaction==='knockdown'?'终结命中 · 击倒':'受击硬直';interrupted=last.interrupt??true;}
 const result=d&&time>=d.time?d.result:null;
 return {defense:d,result,landed,lastHit:last,enemyAction,enemyTime,enemyStatus,interrupted,playerPose:sampleCombatPose(action,time,context),status:last?(c.parryWindow?(reaction==='knockdown'?'反击命中 · 击倒':'反击命中 · 硬直'):enemyStatus):result?{parry:c.requiresParry?'盾反成功 · 反击已解锁':'盾反成功 · 来袭已打断',block:'普通格挡 · 未触发反击',hit:'错过防御 · 受击，未触发反击'}[result]:d?'等待来袭 · 金色区域为盾反窗口':last?enemyStatus:c.footfalls?'脚步循环 · 落脚尘圈':'等待命中'};
}
