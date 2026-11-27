import {PARTS} from './runtime/original-rig-parts.js';
import {samplePose,solveRig,swordPoints} from './runtime/original-rig-model.js';
import {sampleMovement} from './runtime/locomotion-clips.js';
import {sampleCombo} from './runtime/combo-clips.js';
import {sampleWeapon} from './runtime/weapon-clips.js';
import {PART_BOUNDS} from './part-bounds.js';
const parts=new Map(PARTS.map(p=>[p.id,p]));
export function poseFor(action,t){
 if(action==='heavyAttack'||action==='lightAttack')return sampleWeapon(action,t);
 if(action==='combo3')return sampleCombo(action,t);
 if(action==='dashAttack'||action==='run')return sampleMovement(action,t);
 return samplePose(action,t);
}
export function project(p,c){const a=c.rotation||0,cs=Math.cos(a),sn=Math.sin(a);return {x:c.x+(p.x*cs-p.y*sn)*c.scale,y:c.y+(p.x*sn+p.y*cs)*c.scale};}
export function rigBounds(pose){
 const result={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
 for(const n of solveRig(pose)){
  if(!n.part)continue;
  const p=parts.get(n.part),[l,t,r,b]=PART_BOUNDS[n.part],cs=Math.cos(n.world.a),sn=Math.sin(n.world.a);
  for(const [u,v]of [[l,t],[r,t],[r,b],[l,b]]){
   const dx=u-(n.pivot[0]-p.x),dy=v-(n.pivot[1]-p.y),x=n.world.x+dx*cs-dy*sn,y=n.world.y+dx*sn+dy*cs;
   result.left=Math.min(result.left,x);result.right=Math.max(result.right,x);result.top=Math.min(result.top,y);result.bottom=Math.max(result.bottom,y);
  }
 }
 return result;
}
export function fitCamera(clips,rect={x:85,y:70,width:1110,height:575}){
 const b={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
 for(const [action,duration]of clips)for(let i=0;i<=240;i++){
  const q=rigBounds(poseFor(action,duration*i/240));for(const k of ['left','top'])b[k]=Math.min(b[k],q[k]);for(const k of ['right','bottom'])b[k]=Math.max(b[k],q[k]);
 }
 b.left-=8;b.right+=8;b.top-=8;b.bottom+=8;
 const scale=Math.min(rect.width/(b.right-b.left),rect.height/(b.bottom-b.top));
 return {x:rect.x+rect.width/2-(b.left+b.right)/2*scale,y:rect.y+rect.height-b.bottom*scale,scale};
}
export const CAMERAS={
 silhouette:fitCamera([['heavyAttack',1.95],['combo3',2.8]]),
 dash:fitCamera([['dashAttack',1.65]],{x:85,y:65,width:1110,height:560}),
 impact:fitCamera([['heavyAttack',1.95]],{x:140,y:65,width:1000,height:580})
};
const windows={heavyAttack:[[.91,1.28]],lightAttack:[[.16,.39]],combo3:[[.28,.57],[.7,1.07],[1.57,2.08]],dashAttack:[[.5805,.891]]};
export function bladeTrail(action,time){
 const window=windows[action]?.find(([a,b])=>time>=a&&time<=b);if(!window)return [];
 const start=Math.max(window[0],time-.085),points=[];
 for(let i=0;i<=12;i++){
  const t=start+(time-start)*i/12,{grip,tip}=swordPoints(solveRig(poseFor(action,t)));
  points.push({tip,inner:{x:grip.x+(tip.x-grip.x)*.35,y:grip.y+(tip.y-grip.y)*.35}});
 }
 return points;
}
