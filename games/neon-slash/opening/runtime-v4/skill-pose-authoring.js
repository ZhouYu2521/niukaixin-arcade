import {createCutoutPose,fitCutoutFeet} from './ludo-motion-library.js';
import {RIG_HULLS} from './original-rig-hulls.js';
import {solveRig,swordPoints,point} from './original-rig-model.js';
const D=Math.PI/180,wrap=v=>((v+180)%360+360)%360-180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Each reference sample can override the authoring curve; no bone or sprite scales.
// Columns: time, body, holding x/y, blade direction, free x/y, crouch, root lift.
const ready=[0,3,105,65,-48,120,100,42,0];
export const REFERENCE_POSE_KEYS={
 walk:[ready,[.25,4,108,60,-48,125,95,43,0],[.5,3,105,65,-48,120,100,42,0],[.75,4,108,60,-48,125,95,43,0],[1,3,105,65,-48,120,100,42,0]],
 run:[[0,28,0,165,151,70,140,48,0],[.133,30,-5,170,150,75,135,55,0],[.267,28,0,165,151,70,140,48,0],[.4,30,-5,170,150,75,135,55,0],[.5333333333,28,0,165,151,70,140,48,0]],
 hit:[[0,3,105,65,8,110,140,42,0],[.1,-15,70,10,-55,100,90,50,0],[.2,-22,40,0,-72,70,90,65,0],[.3,-24,45,65,-5,80,125,70,0],[.45,-18,60,95,-10,95,130,60,0],[.65,-6,85,70,-65,115,105,48,0],[.85,3,105,65,-50,120,100,42,0],[.9666666667,3,105,65,-48,120,100,42,0]],
 guard:[[0,16,-40,-130,-100,0,0,60,0],[0.05,8,-28,-126,-88,0,0,58,0],[0.1,0,-18,-120,-84,0,0,60,0],[0.15,-1,-18,-117,-96,0,0,64,0],[0.2,0,-20,-120,-100,0,0,65,0],[0.25,1,-22,-120,-102,0,0,67,0],[0.3,2,-23,-116,-96,0,0,66,0],[0.35,4,-23,-111,-92,0,0,63,0],[0.4,6,-24,-105,-76,0,0,60,0],[0.45,8,-25,-100,-73,0,0,58,0],[0.5,10,-27,-94,-77,0,0,56,0],[0.55,12,-28,-84,-76,0,0,54,0],[0.6,14,-30,-73,-70,0,0,52,0],[0.65,15,-31,-60,-62,0,0,50,0],[0.7,14,-27,-45,-54,0,0,48,0],[0.75,12,-22,-30,-48,0,0,46,0],[0.8,10,-18,-20,-44,0,0,45,0],[0.8333333333,10,-18,-18,-43,0,0,45,0]],
 technique2:[[0,3,105,65,-48,120,100,42,0],[.1,-7,40,-80,-102,100,100,45,0],[.15,-15,-90,-70,-168,70,115,55,0],[.35,-14,-110,-55,-175,65,130,55,0],[.45,12,180,0,-2,15,160,65,0],[.55,25,130,80,-165,-20,180,85,0],[.7,30,110,100,-165,-20,185,100,0],[.85,20,120,30,-135,40,165,80,0],[1.05,3,75,-75,-160,100,120,50,0],[1.2,-2,60,-140,-130,130,100,40,0],[1.35,0,85,-35,-70,120,100,40,0],[1.5,3,105,65,-48,120,100,42,0]],
 technique3:[[0,-2,70,-135,-85,100,80,38,0],[.15,-2,65,-140,-85,100,80,38,0],[.25,-10,-90,-110,-165,70,115,50,0],[.35,-7,-120,-75,-175,70,130,55,-20],[.45,20,175,0,-20,0,180,70,-20],[.55,30,150,100,18,-20,195,100,0],[.65,36,140,100,-172,-20,200,115,0],[.8,35,140,100,-176,-20,200,115,0],[1.05,30,110,90,-166,-10,190,105,0],[1.25,20,75,80,6,55,165,80,0],[1.45,8,40,-75,-180,100,100,50,0],[1.6,0,65,-125,-105,110,95,40,0],[1.8666666667,3,105,65,-48,120,100,42,0]],
 castingStart:[[0,3,105,65,-48,120,100,42,0],[.2,0,95,60,-55,125,90,45,0],[.35,8,75,95,-95,80,145,65,0],[.5,15,50,130,-125,30,180,95,0],[.65,20,15,150,-155,-20,195,125,0],[.8,22,10,155,-160,-20,195,135,0],[1,22,10,155,-160,-20,195,135,0]],
 castRelease:[[0,22,10,155,-160,-20,195,135,0],[.1,8,65,80,-158,60,150,80,-15],[.2,-8,70,-125,-110,100,100,50,-40],[.3,-7,70,-125,-105,120,80,45,-45],[.4,18,185,-5,-12,20,180,75,-20],[.5,30,130,85,12,-20,190,95,0],[.65,35,140,85,-175,-30,190,115,0],[1,35,140,85,-175,-30,190,115,0],[1.2,12,65,-100,-112,70,150,70,0],[1.35,-3,50,-125,-160,110,90,40,0],[1.45,8,100,15,-175,70,140,60,0],[1.6,22,180,-20,-5,-25,190,90,0],[1.75,10,140,25,-120,65,160,70,0],[1.95,4,45,-80,-150,95,100,45,0],[2.15,0,65,-130,-100,110,90,40,0],[2.4,3,105,65,-48,120,100,42,0]],
 airborne:[[0,5,55,125,75,75,165,40,0],[.15,15,60,105,80,90,160,45,-35],[.35,20,70,100,80,100,155,55,-55],[.5,18,65,105,85,100,155,50,-50],[.7,12,55,120,85,85,160,45,-25],[.9666666667,6,60,120,80,80,150,40,0]],
 ability3:[[0,22,95,95,-170,25,190,90,0],[.1,36,105,110,-170,10,200,115,0],[.25,38,105,110,-175,10,200,125,0],[.35,12,180,-10,-3,-10,185,80,0],[.45,-3,60,-125,-142,80,130,55,0],[.6,28,80,-25,-140,-10,195,100,0],[.9,28,80,-25,-140,-10,195,100,0],[1.05,8,55,-90,-110,75,150,70,0],[1.2,4,75,25,-175,100,120,50,0],[1.4,-5,65,-135,-125,100,110,40,0],[1.7666666667,3,105,65,-48,120,100,42,0]],
 fall:[[0,3,105,65,-48,120,100,42,0],[.5,-5,90,85,-62,100,110,50,0],[1,-12,70,95,-65,75,120,75,0],[1.35,-25,40,130,10,50,145,100,0],[1.8,-30,55,130,-5,35,175,135,0],[2.1,-45,60,135,-5,30,185,150,0],[2.5,-50,55,140,-8,10,190,175,0],[2.9,-55,55,140,-8,15,195,185,0],[3.3333333333,-55,55,140,-8,15,195,185,0]],
 // Hand-casting preview studies; skill-only beam holds are applied separately.
 palmRelease:[[0,-3,25,-80,60,150,50,45,0],[.2,-5,10,-80,60,155,45,45,0],[.35,4,140,-10,60,100,125,55,0],[.5,12,178,-10,60,65,155,65,0],[.8,12,178,-10,60,65,155,65,0],[1.05,12,178,-10,60,65,155,65,0],[1.15,-2,100,25,60,100,120,50,0],[1.3,-3,35,-50,60,140,65,45,0],[1.6333333333,-3,25,-80,60,150,50,45,0]],
 palmStart:[[0,0,80,100,60,110,110,40,0],[.15,-8,15,80,60,85,100,50,0],[.35,-5,50,20,60,200,0,55,0],[.6,12,175,-20,60,245,-20,65,0],[.8,12,178,-20,60,245,-20,65,0],[1,12,178,-20,60,245,-20,65,0]],
 beamStart:[[0,-3,60,60,0,150,70,50,0],[.2,-10,20,90,0,140,95,65,0],[.4,-8,40,35,0,195,10,70,0],[.65,16,180,-12,0,270,-5,90,0],[1,16,180,-12,0,270,-5,90,0]]
};
const angular=new Set(['body','head','frontArm','frontElbow','weapon','backArm','backElbow','backWrist','rootAngle']);
function rowPose(r){const [t,body,hx,hy,blade,fx,fy,y,rootY]=r;let p=createCutoutPose({body,head:-body*.45,y,rootY},[hx,hy],blade,[fx,fy]);p.backWrist=body+p.backArm+p.backElbow;return p;}
export function sampleReferencePose(key,time){const keys=REFERENCE_POSE_KEYS[key];if(!keys)throw Error('Unknown reference '+key);const t=clamp(time,0,keys.at(-1)[0]);let i=keys.findIndex((k,j)=>j&&k[0]>=t);if(i<1)i=keys.length-1;const a=rowPose(keys[i-1]),b=rowPose(keys[i]);let u=(t-keys[i-1][0])/(keys[i][0]-keys[i-1][0]);const p=Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(angular.has(k)?wrap(b[k]-a[k]):b[k]-a[k])*u]));
 if(key==='walk'||key==='run'){const run=key==='run',duration=run?8/15:1,theta=t/duration*Math.PI*2;let c=Math.cos(theta),s=Math.sin(theta);p.y=(run?-10:-25)+(run?7:3)*Math.cos(theta*2);Object.assign(p,{frontFootX:-160+(run?145:75)*c,backFootX:225-(run?145:75)*c,frontFootY:-Math.max(0,-s)*(run?125:45),backFootY:-Math.max(0,s)*(run?125:45),backFootFacing:1});}
 if(key==='airborne'){Object.assign(p,{frontFootX:-110,backFootX:100,frontFootY:-115,backFootY:-80});}
 if(key==='fall'&&t>2.1){const f=clamp((t-2.1)/.65,0,1);p.rootAngle=-82*f;p.body*=1-f;p.head*=1-f;p.rootY=0;p.y=150-210*f;p.x=-100*f;p.frontFootX=-197*f;p.backFootX=247*f;p.weapon=52-p.rootAngle;}
 let fitted=fitCutoutFeet(p);if(key==='fall'&&t>2.1){let bottom=-Infinity;for(let n of solveRig(fitted)){if(!n.part)continue;for(let [x,y]of(RIG_HULLS[n.id]??[[0,0],[n.w,n.h]])){let v=point(n.world,x-n.w*n.ax,y-n.h*n.ay);bottom=Math.max(bottom,v.y);}}fitted.rootY-=bottom;}return fitted;
}
// Two-hand guard fitted to this character's actual bones. The left palm closes
// on the lower hilt; no hand/arm sprites are scaled to meet the reference rig.
export function fitGuardSupport(p,blade){
 const nodes=solveRig(p),m=new Map(nodes.map(n=>[n.id,n])),s=m.get('leftUpperArm').world;
 const len=Math.hypot(blade.tip.x-blade.grip.x,blade.tip.y-blade.grip.y),ux=(blade.tip.x-blade.grip.x)/len,uy=(blade.tip.y-blade.grip.y)/len;
 const wrist=p.weapon+8,wa=(wrist+p.rootAngle)*D,target={x:blade.grip.x-ux*82-Math.cos(wa)*35,y:blade.grip.y-uy*82-Math.sin(wa)*35};
 const ba=(p.body+p.rootAngle)*D,dx=target.x-s.x,dy=target.y-s.y,tx=dx*Math.cos(ba)+dy*Math.sin(ba),ty=-dx*Math.sin(ba)+dy*Math.cos(ba);
 const upper=Math.hypot(-91,116),lower=Math.hypot(115,80),distance=Math.hypot(tx,ty),d=clamp(distance,Math.abs(upper-lower)+.001,upper+lower-.001),dir=Math.atan2(ty,tx),a=dir+Math.acos(clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));
 const ex=Math.cos(a)*upper,ey=Math.sin(a)*upper,ea=Math.atan2(Math.sin(dir)*d-ey,Math.cos(dir)*d-ex);
 return {...p,backArm:wrap((a-Math.atan2(116,-91))/D),backElbow:wrap((ea-a-Math.atan2(80,115)+Math.atan2(116,-91))/D),backWrist:wrist};
}
export function clampBladeToFloor(p){let q={...p},blade=swordPoints(solveRig(q));if(blade.tip.y>-55&&blade.tip.y>blade.grip.y){let limit=Math.asin(clamp((-55-blade.grip.y)/Math.hypot(465,682),-1,1)),a=Math.atan2(blade.tip.y-blade.grip.y,blade.tip.x-blade.grip.x);q.weapon=(Math.cos(a)>=0?limit:Math.PI-limit)/D-Math.atan2(-682,465)/D-q.rootAngle;}return q;}
