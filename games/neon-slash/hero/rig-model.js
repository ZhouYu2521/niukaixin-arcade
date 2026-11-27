export const DURATIONS={idle:2.8,attack:1.25,shield:1.8};
export const IMPACT_TIME=.61;
const base={x:0,y:0,body:0,head:0,frontArm:-55,frontElbow:-80,weapon:32,backArm:22,backElbow:-36,frontHip:20,frontKnee:-8,backHip:-18,backKnee:14,shield:0};
const attack=[
 [0,{}],[.2,{x:-22,y:8,body:-9,head:5,frontArm:-135,frontElbow:-65,weapon:-75,frontHip:29,frontKnee:-15,backHip:-22,backKnee:27}],
 [.39,{x:8,y:5,body:-5,frontArm:-135,frontElbow:-65,weapon:-75,frontHip:12,backHip:-31}],
 [.61,{x:92,y:12,body:12,head:-8,frontArm:-95,frontElbow:10,weapon:87,frontHip:24,frontKnee:-2,backHip:-22,backKnee:25}],
 [.72,{x:99,y:15,body:15,head:-9,frontArm:-67,frontElbow:4,weapon:113,frontHip:30,frontKnee:-10,backHip:-26,backKnee:30}],
 [.94,{x:59,y:7,body:7,frontArm:-36,frontElbow:-9,weapon:140,frontHip:24,frontKnee:-10,backHip:-22,backKnee:18}],
 [1.25,{}]
];
const shield=[
 [0,{}],[.3,{y:10,body:3,backArm:-78,backElbow:-24,frontArm:-29,frontElbow:-49,weapon:48,frontHip:27,frontKnee:-7,backHip:-26,backKnee:24,shield:.2}],
 [.56,{y:12,body:3,backArm:-86,backElbow:-12,frontArm:-30,frontElbow:-50,weapon:50,frontHip:28,frontKnee:-6,backHip:-27,backKnee:23,shield:1}],
 [1.35,{y:11,body:2,backArm:-86,backElbow:-12,frontArm:-30,frontElbow:-50,weapon:50,frontHip:28,frontKnee:-6,backHip:-27,backKnee:23,shield:1}],
 [1.8,{}]
];
function plantFeet(p){
 // Two-bone IK keeps ankle height fixed while the torso breathes or crouches.
 const solve=(dx,dy,l1,l2,bend)=>{
  const d=Math.min(Math.hypot(dx,dy),l1+l2-.01);
  const a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
  const knee=Math.acos(Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2))));
  return [(Math.atan2(dy,dx)+bend*a-Math.PI/2)*180/Math.PI,-bend*knee*180/Math.PI];
 };
 const frontX=-78+(p.frontHip-20)*.4-p.x*.12;
 const backX=68-(p.backHip+18)*.4+p.x*.08;
 [p.frontHip,p.frontKnee]=solve(frontX+34,190-p.y-44,73,88,1);
 [p.backHip,p.backKnee]=solve(backX-32,190-p.y-44,70,85,-1);
 return p;
}
export function samplePose(action,time){
 const duration=DURATIONS[action]??DURATIONS.idle;
 const t=Math.max(0,Math.min(time,duration));
 if(action==='idle'){const a=t/duration*Math.PI*2;return plantFeet({...base,y:Math.sin(a)*2,body:Math.sin(a)*.8,head:-Math.sin(a)*1.2,frontArm:base.frontArm+Math.sin(a)*1.4,backArm:base.backArm-Math.sin(a)*1.5});}
 const keys=action==='attack'?attack:shield;
 let index=keys.findIndex((k,i)=>i>0&&t<=k[0]);if(index<0)index=keys.length-1;
 const [ta,pa]=keys[index-1],[tb,pb]=keys[index];const a={...base,...pa},b={...base,...pb};let f=(t-ta)/(tb-ta);f=f*f*(3-2*f);
 return plantFeet(Object.fromEntries(Object.keys(base).map(key=>[key,a[key]+(b[key]-a[key])*f])));
}
const rad=d=>d*Math.PI/180;
export function point(matrix,x=0,y=0){return {x:matrix.x+Math.cos(matrix.a)*x-Math.sin(matrix.a)*y,y:matrix.y+Math.sin(matrix.a)*x+Math.cos(matrix.a)*y};}
export function solveRig(pose){
 const p={...base,...pose};
 const nodes=[
  {id:'root',x:p.x,y:p.y,angle:0},
  {id:'torso',parent:'root',x:0,y:-13,angle:p.body,part:'torso',w:151,h:149,ax:.5,ay:.92,z:30},
  {id:'pelvis',parent:'root',x:0,y:18,angle:p.body*.25,part:'pelvis',w:119,h:89,ax:.5,ay:.43,z:33},
  {id:'neck',parent:'torso',x:4,y:-132,angle:0,part:'joint',w:46,h:34,ax:.5,ay:.5,z:39},
  {id:'head',parent:'torso',x:5,y:-128,angle:p.head,part:'head',w:135,h:149,ax:.5,ay:.94,z:50},
  {id:'backHip',parent:'root',x:32,y:44,angle:p.backHip,part:'thigh',w:65,h:91,ax:.5,ay:.19,z:11},
  {id:'backKnee',parent:'backHip',x:0,y:70,angle:p.backKnee,part:'shin',w:64,h:102,ax:.5,ay:.16,z:12},
  {id:'backAnkle',parent:'backKnee',x:0,y:85,angle:-(p.backHip+p.backKnee),part:'boot',w:100,h:61,ax:.41,ay:.24,z:13},
  {id:'frontHip',parent:'root',x:-34,y:44,angle:p.frontHip,part:'thigh',w:74,h:95,ax:.5,ay:.19,z:21},
  {id:'frontKnee',parent:'frontHip',x:0,y:73,angle:p.frontKnee,part:'shin',w:73,h:107,ax:.5,ay:.16,z:22},
  {id:'frontAnkle',parent:'frontKnee',x:0,y:88,angle:-(p.frontHip+p.frontKnee),part:'boot',w:108,h:64,ax:.41,ay:.24,z:23,flip:true},
  {id:'backShoulder',parent:'torso',x:59,y:-110,angle:p.backArm,part:'upperArm',w:50,h:80,ax:.5,ay:.2,z:15},
  {id:'backElbow',parent:'backShoulder',x:0,y:64,angle:p.backElbow,part:'forearm',w:57,h:83,ax:.5,ay:.15,z:16},
  {id:'backHand',parent:'backElbow',x:0,y:67,angle:-(p.body+p.backArm+p.backElbow),part:'hand',w:47,h:48,ax:.5,ay:.1,z:17},
  {id:'backPad',parent:'backShoulder',x:0,y:-1,angle:-p.backArm*.8,part:'shoulder',w:77,h:68,ax:.5,ay:.42,z:36},
  {id:'frontShoulder',parent:'torso',x:-61,y:-109,angle:p.frontArm,part:'upperArm',w:57,h:84,ax:.5,ay:.2,z:40},
  {id:'frontElbow',parent:'frontShoulder',x:0,y:67,angle:p.frontElbow,part:'forearm',w:65,h:87,ax:.5,ay:.15,z:41},
  {id:'frontHand',parent:'frontElbow',x:0,y:70,angle:p.weapon-32-(p.body+p.frontArm+p.frontElbow),part:'hand',w:52,h:52,ax:.5,ay:.1,z:55},
  {id:'sword',parent:'frontHand',x:1,y:23,angle:32,part:'sword',w:44,h:239,ax:.5,ay:.87,z:54},
  {id:'frontPad',parent:'frontShoulder',x:0,y:-2,angle:-p.frontArm*.8,part:'shoulder',w:83,h:73,ax:.5,ay:.42,z:45}
 ];
 const map=new Map();for(const n of nodes){const parent=map.get(n.parent);const pos=parent?point(parent,n.x,n.y):{x:n.x,y:n.y};n.world={...pos,a:(parent?.a??0)+rad(n.angle)};map.set(n.id,n.world);}return nodes;
}
export const DEFAULT_OFFSETS={body:0,frontArm:0,frontElbow:0,weapon:0,frontKnee:0};
