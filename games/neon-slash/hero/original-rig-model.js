import {PARTS} from './original-rig-parts.js';
export const DURATIONS={idle:2.8,attack:1.5,shield:1.8};
export const IMPACT_TIME=.59;
export const DEFAULT_OFFSETS={body:0,frontArm:0,frontElbow:0,weapon:0,frontKnee:0};
const REST={x:0,y:0,body:0,head:0,frontArm:0,frontElbow:0,weapon:0,backArm:0,backElbow:0,step:0,frontKnee:0,shield:0,rootAngle:0,rootY:0,frontFootX:0,frontFootY:0,frontFootAngle:0,backFootX:0,backFootY:0,backFootAngle:0,backWrist:0};
const ATTACK=[
 [0,{}],
 [.18,{x:-24,y:19,body:-7,head:4,frontArm:-50,frontElbow:-24,weapon:-26,backArm:5,backElbow:-8}],
 [.35,{x:-30,y:26,body:-9,head:6,frontArm:-108,frontElbow:-46,weapon:-95,backArm:10,backElbow:-14}],
 [.44,{x:-23,y:24,body:-7,head:5,frontArm:-108,frontElbow:-40,weapon:-92,backArm:8,backElbow:-12}],
 [.59,{x:55,y:65,body:7,head:-5,frontArm:-65,frontElbow:42,weapon:61,backArm:-7,backElbow:-4,step:85}],
 [.69,{x:60,y:75,body:11,head:-6,frontArm:-43,frontElbow:50,weapon:84,backArm:-10,backElbow:0,step:100}],
 [.87,{x:55,y:69,body:9,head:-5,frontArm:-25,frontElbow:31,weapon:78,backArm:-7,backElbow:2,step:100}],
 [1.13,{x:28,y:38,body:3,head:-2,frontArm:-15,frontElbow:13,weapon:42,backArm:0,backElbow:0,step:40}],
 [1.5,{}]
];
const SHIELD=[[0,{}],[.3,{y:13,body:2,backArm:-26,backElbow:-17,shield:.3}],[.56,{y:16,body:2,backArm:-32,backElbow:-20,shield:1}],[1.35,{y:15,body:2,backArm:-32,backElbow:-20,shield:1}],[1.8,{}]];
export function samplePose(action,time){
 const duration=DURATIONS[action]??DURATIONS.idle,t=Math.max(0,Math.min(time,duration));
 if(action==='idle'){const s=Math.sin(t/duration*Math.PI*2);return {...REST,y:s*3,body:s*.28,head:-s*.45};}
 const keys=action==='attack'?ATTACK:SHIELD;let i=keys.findIndex((k,i)=>i>0&&t<=k[0]);if(i<0)i=keys.length-1;
 const [ta,pa]=keys[i-1],[tb,pb]=keys[i];let f=(t-ta)/(tb-ta);f=f*f*(3-2*f);const a={...REST,...pa},b={...REST,...pb};
 return Object.fromEntries(Object.keys(REST).map(k=>[k,a[k]+(b[k]-a[k])*f]));
}
const rad=d=>d*Math.PI/180,deg=a=>a*180/Math.PI;
export function point(m,x=0,y=0){return {x:m.x+Math.cos(m.a)*x-Math.sin(m.a)*y,y:m.y+Math.sin(m.a)*x+Math.cos(m.a)*y};}
const pivots=Object.fromEntries(PARTS.map(p=>[p.id,p.pivot]));
Object.assign(pivots,{root:[500,1225],body:[500,740],rightUpperArm:[638,586],rightForearm:[665,701],rightHand:[719,748]});
const parents={body:'root',torso:'body',pelvis:'root',head:'torso',rightUpperArm:'torso',rightShoulder:'torso',rightForearm:'rightUpperArm',rightHand:'rightForearm',sword:'rightHand',leftUpperArm:'torso',leftShoulder:'torso',leftForearm:'leftUpperArm',leftHand:'leftForearm',leftThigh:'pelvis',rightThigh:'pelvis',leftShin:'leftThigh',rightShin:'rightThigh',leftFoot:'leftShin',rightFoot:'rightShin'};
const order=['root','body','torso','pelvis','head','rightUpperArm','rightShoulder','rightForearm','rightHand','sword','leftUpperArm','leftShoulder','leftForearm','leftHand','rightThigh','rightShin','rightFoot','leftThigh','leftShin','leftFoot'];
function legAngles(hip,knee,foot,target,bend){
 const a=Math.hypot(knee[0]-hip[0],knee[1]-hip[1]),b=Math.hypot(foot[0]-knee[0],foot[1]-knee[1]);
 const dx=target.x-hip[0],dy=target.y-hip[1],d=Math.min(a+b-.001,Math.max(Math.abs(a-b)+.001,Math.hypot(dx,dy)));
 const upper=Math.atan2(dy,dx)+bend*Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));
 const kx=hip[0]+Math.cos(upper)*a,ky=hip[1]+Math.sin(upper)*a,lower=Math.atan2(target.y-ky,target.x-kx);
 const u=deg(upper-Math.atan2(knee[1]-hip[1],knee[0]-hip[0]));
 return [u,deg(lower-Math.atan2(foot[1]-knee[1],foot[0]-knee[0]))-u];
}
export function solveRig(pose){
 const p={...REST,...pose},map=new Map(),defs=new Map(PARTS.map(d=>[d.id,d])),nodes=[];
 const angles={root:p.rootAngle,body:p.body,pelvis:0,head:p.head,rightUpperArm:p.frontArm,rightForearm:p.frontElbow,rightHand:p.weapon-(p.body+p.frontArm+p.frontElbow),leftUpperArm:p.backArm,leftForearm:p.backElbow,leftHand:p.backWrist-(p.body+p.backArm+p.backElbow),leftShoulder:Math.max(-65,Math.min(25,p.backArm*.48)),rightShoulder:Math.max(-65,Math.min(25,p.frontArm*.5))};
 for(const side of ['left','right']){
  const hip=pivots[side+'Thigh'],knee=pivots[side+'Shin'],foot=pivots[side+'Foot'];
  const front=side==='right',target={x:foot[0]-p.x+(front?p.step+p.frontFootX:p.backFootX),y:foot[1]-p.y+(front?p.frontFootY:p.backFootY)};
  const [u,k]=legAngles(hip,knee,foot,target,side==='left'?1:-1);angles[side+'Thigh']=u;angles[side+'Shin']=k+(side==='right'?p.frontKnee:0);angles[side+'Foot']=(front?p.frontFootAngle:p.backFootAngle)-(u+angles[side+'Shin']);
 }
 for(const id of order){
  const parent=parents[id],pivot=pivots[id],pp=parent?pivots[parent]:[0,0],def=defs.get(id);
  let x=id==='root'?p.x:pivot[0]-pp[0],y=id==='root'?p.rootY:pivot[1]-pp[1];if(id==='body'||id==='pelvis')y+=p.y;
  const angle=angles[id]??0,pm=map.get(parent),pos=pm?point(pm.world,x,y):{x,y},world={...pos,a:(pm?.world.a??0)+rad(angle)};
  const node={id,parent,x,y,angle,world,pivot};
  if(id==='leftFoot'&&p.backFootFacing>.5)node.mirrorX=true;
  if(def)Object.assign(node,{part:id,w:def.w,h:def.h,ax:(pivot[0]-def.x)/def.w,ay:(pivot[1]-def.y)/def.h,z:def.z});
  map.set(id,node);nodes.push(node);
 }
 return nodes;
}
export function swordPoints(nodes){const n=nodes.find(n=>n.id==='sword');return {grip:point(n.world,0,0),tip:point(n.world,1190-725,48-730),guard:point(n.world,765-725,668-730)};}
export function phaseAt(action,t){
 if(action==='attack')return t<.18?'蓄力 / 重心后移':t<.44?'举刀 / 肩肘抬起':t<IMPACT_TIME?'挥斩 / 跨步发力':t<.72?'命中 / 刀锋掠过':t<1.13?'随势 / 刀刃下压':'收刀 / 回到原姿势';
 if(action==='shield')return t<.3?'稳住 / 屈膝抬手':t<.56?'展开 / 能量屏障':t<1.35?'防御 / 保持姿态':'收势 / 护盾消散';
 return '待机 / 原图姿势';
}
