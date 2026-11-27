import {enemyEntranceVisible,enemyEntranceTargetable} from './enemy-entrances.js?v=entry-hit1';
import {drawEdgeDirection} from './enemy-location-guide.js?v=edge-guide-only-24';
import {SCENE_ORDER} from './data.js';
export const TASK_GUIDE=Object.freeze({width:1280,waveSpan:2044,triggerOffset:250,exitX:11900,exitReady:11700,inset:30});
const distance=(b,e)=>Math.hypot(e.x-b.x,(e.y-b.y)*1.4);
function closest(b,list){return list.reduce((best,e)=>!best||distance(b,e)<distance(b,best)?e:best,null);}
// Derived from the actual battle state; no quest flags, rewards or save migration.
export function currentTask(b){
 if(b.run?.mode!=='playing'||b.run.hp<=0||b.deathSequence)return null;
 const alive=(b.enemies??[]).filter(e=>e.hp>0&&Number.isFinite(e.x)&&Number.isFinite(e.y));
 const active=alive.filter(e=>enemyEntranceVisible(e)&&enemyEntranceTargetable(e));
 if(active.length){const e=closest(b,active);return {kind:'combat',x:e.x,y:e.y,targetId:e.id};}
 if(alive.length||b.waveStarted&&!b.clear)return {kind:'wait',x:b.x,y:b.y};
 if(!b.clear){const x=Math.min(TASK_GUIDE.exitX,Math.max(0,b.run.wave??0)*TASK_GUIDE.waveSpan+TASK_GUIDE.triggerOffset);return b.x>=x?{kind:'wait',x:b.x,y:b.y}:{kind:'advance',x,y:585};}
 const orbs=(b.experienceOrbs??[]).filter(o=>Number.isFinite(o.x)&&Number.isFinite(o.y));
 const rewards=(b.enemies??[]).filter(e=>e.experienceReward>0&&Number.isFinite(e.x)&&Number.isFinite(e.y));
 if(orbs.length||rewards.length){const drop=closest(b,orbs.length?orbs:rewards);return {kind:'collect',x:drop.x,y:drop.y};}
 return {kind:b.run.scene===SCENE_ORDER.at(-1)?'finish':'exit',x:TASK_GUIDE.exitX,y:585,ready:b.x>=TASK_GUIDE.exitReady};
}
export function taskGuideFrame(b){
 const task=currentTask(b);
 // Enemy locations use the existing pink edge arrows. Automatic waiting and
 // experience collection require no walking, so they add no visual marker.
 if(!task||!['advance','exit','finish'].includes(task.kind)||task.ready)return null;
 const edge=task.x<b.x?'left':'right';
 return {...task,edge,screenX:edge==='left'?TASK_GUIDE.inset:TASK_GUIDE.width-TASK_GUIDE.inset,screenY:475,color:'#91e9e7'};
}
export function drawTaskGuide(c,b){
 const frame=taskGuideFrame(b);if(!frame)return;
 drawEdgeDirection(c,{side:frame.edge,x:frame.screenX,y:frame.screenY,color:frame.color},b.run.time??0);
}
