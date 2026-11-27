import {solveRig,point} from '../original-rig-model.js';
import {motion} from './motion-data.js';
export {motion};
export const layerOrder=['head','leftHand','leftForearm','leftShoulder','leftUpperArm','rightHand','rightForearm','sword','rightShoulder','pelvis','torso','leftThigh','leftShin','leftFoot','rightUpperArm','rightThigh','rightShin','rightFoot'];
const D=Math.PI/180,AXIS=Math.atan2(-682,465),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rot=(p,a)=>({x:p.x*Math.cos(a)-p.y*Math.sin(a),y:p.x*Math.sin(a)+p.y*Math.cos(a)});
export function curve(keys,t){
 if(t<=keys[0][0])return keys[0][1];if(t>=keys.at(-1)[0])return keys.at(-1)[1];
 const slopes=keys.slice(1).map((k,i)=>(k[1]-keys[i][1])/(k[0]-keys[i][0]));
 const tangent=i=>{if(i===0||i===keys.length-1)return 0;const a=slopes[i-1],b=slopes[i];if(a*b<=0)return 0;const h0=keys[i][0]-keys[i-1][0],h1=keys[i+1][0]-keys[i][0],w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/a+w2/b);};
 const i=keys.findIndex((k,i)=>i&&t<k[0])-1,[ta,a]=keys[i],[tb,b]=keys[i+1],h=tb-ta,u=(t-ta)/h;
 return(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*tangent(i)+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*tangent(i+1);
}
const keys=Object.fromEntries(Object.keys(motion.frames[0].target).map(k=>[k,motion.frames.map(f=>[f.time,f.target[k]])]));
const vectors={right:[[27,115],[54,47]],left:[[-91,116],[115,80]]};
function arm(S,H,side){const[u,l]=vectors[side],U=Math.hypot(...u),L=Math.hypot(...l),dx=H.x-S.x,dy=H.y-S.y,d=clamp(Math.hypot(dx,dy),Math.abs(U-L)+.1,U+L-.1),a=Math.atan2(dy,dx),v=Math.acos(clamp((U*U+d*d-L*L)/(2*U*d),-1,1)),upper=a+(side==='right'?-1:1)*v,E={x:S.x+U*Math.cos(upper),y:S.y+U*Math.sin(upper)},P={x:S.x+Math.cos(a)*d,y:S.y+Math.sin(a)*d};return{H:P,E,upper:upper-Math.atan2(u[1],u[0]),elbow:Math.atan2(P.y-E.y,P.x-E.x)-upper-Math.atan2(l[1],l[0])+Math.atan2(u[1],u[0])};}
export function rigAt(time,{interpolate=false,handOffsetY=0}={}){
 const requestedTime=clamp(time,0,motion.duration),sampleIndex=Math.max(0,motion.frames.findLastIndex(f=>requestedTime>=f.time)),t=interpolate?requestedTime:motion.frames[sampleIndex].time,v=Object.fromEntries(Object.entries(keys).map(([k,a])=>[k,curve(a,t)]));
 const core={x:v.x,y:v.y,body:v.body,head:6-v.body*.68,rootAngle:0,frontFootX:v.frontFootX,frontFootY:30,backFootX:v.backFootX,backFootY:-6,frontFootAngle:0,backFootAngle:0,step:0,frontKnee:0,frontArm:0,frontElbow:0,backArm:0,backElbow:0,backWrist:0,weapon:v.bladeDegrees-AXIS/D};
 let m0=new Map(solveRig(core).map(n=>[n.id,n])),R=m0.get('rightUpperArm').world,L=m0.get('leftUpperArm').world;
 const desired={x:R.x+v.handX,y:R.y+v.handY+handOffsetY};
 // The native blade stays full length. Solve a reachable wrist above the floor,
 // retaining the authored blade axis. Any correction is reported, never hidden.
 let H={...desired},a=core.weapon*D,bladeOffset=rot({x:6,y:-18},a),tipVector=rot({x:465,y:-682},a);
 const minWrist=-tipVector.y*Math.cos(v.bladeYaw*D)-bladeOffset.y-10;
 if(H.y>minWrist)H.y=minWrist;
 let r=arm(R,H,'right');
 if(r.H.y>minWrist){const lift=r.H.y-minWrist;core.y-=lift;m0=new Map(solveRig(core).map(n=>[n.id,n]));R=m0.get('rightUpperArm').world;L=m0.get('leftUpperArm').world;H={x:R.x+v.handX,y:minWrist};r=arm(R,H,'right');}
 const F={x:L.x+v.freeX,y:L.y+v.freeY},l=arm(L,F,'left');
 const pose={...core,frontArm:r.upper/D-core.body,frontElbow:r.elbow/D,backArm:l.upper/D-core.body,backElbow:l.elbow/D,backWrist:core.body+12};
 const nodes=solveRig(pose).map(n=>{const q={...n};delete q.mirrorX;delete q.projectedVertex;delete q.projectedQuad;return q;}),m=new Map(nodes.map(n=>[n.id,n]));
 for(const[side,key]of[['right','frontArm'],['left','backArm']])m.get(side+'Shoulder').world.a=(core.body+clamp(pose[key]*.15,-16,16))*D;
 const sword=m.get('sword'),index=Math.max(0,motion.frames.findLastIndex(f=>t>=f.time)),grip=point(sword.world,0,0),physicalTip=point(sword.world,465,-682);
 const axis=sword.world.a+AXIS,U={x:Math.cos(axis),y:Math.sin(axis)},V={x:-U.y,y:U.x},yaw=v.bladeYaw*D;
 const project=(x,y)=>{const p=point(sword.world,x,y),dx=p.x-grip.x,dy=p.y-grip.y,along=dx*U.x+dy*U.y,across=dx*V.x+dy*V.y;return{x:grip.x+U.x*along*Math.cos(yaw)+V.x*across,y:grip.y+U.y*along*Math.cos(yaw)+V.y*across,z:along*Math.sin(yaw)};};
 if(v.bladeYaw>.00001){sword.projectedVertex=(u,w)=>project(sword.w*(u-sword.ax),sword.h*(w-sword.ay));sword.projectedQuad=[[0,0],[1,0],[1,1],[0,1]].map(([u,w])=>sword.projectedVertex(u,w));}
 const tip=project(465,-682);
 // Raised weapon is behind the helmet; the wrist remains anatomically on its
 // native shoulder. No PNG reflection, part scaling or perspective squeezing.
 const normalized=((v.bladeDegrees+180)%360+360)%360-180;
 const behind=normalized<-95||normalized>95;
 const layers=behind?layerOrder.filter(id=>!['rightHand','rightForearm','sword'].includes(id)): [...layerOrder];
 if(behind)layers.push('rightHand','rightForearm','sword');
 if(v.bladeYaw>.1){for(const id of ['rightHand','sword']){const i=layers.indexOf(id);if(i>=0)layers.splice(i,1);}layers.unshift('rightHand','sword');}
 return{pose,nodes,layerOrder:layers,blade:{grip,tip,physicalTip,physicalLength:Math.hypot(465,682)},measure:{time:requestedTime,poseTime:t,frame:index,stage:motion.frames[index].stage,gripMode:'native right hand / free left hand',supportClamp:0,wristCorrection:Math.hypot(r.H.x-desired.x,r.H.y-desired.y),pelvisCorrection:core.y-v.y,bladeAxis:normalized,bladeYaw:v.bladeYaw,weaponBehindHelmet:behind}};
}
export const allFrames=motion.frames.map(f=>rigAt(f.time));
