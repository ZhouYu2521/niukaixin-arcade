import {samplePose as sampleBase} from './original-rig-model.js';

const rest=sampleBase('idle',0);
const smooth=t=>{const f=Math.max(0,Math.min(1,t));return f*f*(3-2*f);};
function track(keys,time){
 const t=Math.max(0,Math.min(time,keys.at(-1)[0]));
 const i=keys.findIndex((k,i)=>i>0&&t<=k[0]);
 const [ta,pa]=keys[i-1],[tb,pb]=keys[i],f=smooth((t-ta)/(tb-ta));
 const a={...rest,...pa},b={...rest,...pb};
 return Object.fromEntries(Object.keys(rest).map(k=>[k,a[k]+(b[k]-a[k])*f]));
}
const DASH_KEYS=[
 [0,{}],
 [.12,{x:-12,y:32,body:-5,head:3,frontArm:-12,frontElbow:8,weapon:-28,backArm:15,backElbow:-20}],
 [.24,{x:55,y:65,body:17,head:-7,frontArm:-28,frontElbow:12,weapon:-48,backArm:35,backElbow:-15,frontFootX:35,frontFootY:-55,frontFootAngle:-16,backFootX:60,backFootY:-25,backFootAngle:9}],
 [.44,{x:310,y:60,body:20,head:-8,frontArm:-35,frontElbow:16,weapon:-55,backArm:45,backElbow:-22,frontFootX:-90,frontFootY:-75,frontFootAngle:-21,backFootX:140,backFootY:-50,backFootAngle:15}],
 [.58,{x:400,y:48,body:12,head:-5,frontArm:-18,frontElbow:8,weapon:-35,backArm:20,backElbow:-12,frontFootX:15,frontFootY:-10,backFootX:100,backFootY:-12}],
 [.76,{x:420,y:24,body:4,head:-2,weapon:-16,backFootX:35}],
 [.95,{x:420}]
];
const LUNGE_KEYS=[[0,{}],[.16,{}],[.4,{x:260}],[.72,{x:470}],[1.15,{x:480}],[1.65,{x:480}]];
export const MOVEMENT_CLIPS={
 run:{footfalls:[0,.45],label:'跑步循环',icon:'⇄',group:'跑步与冲刺',duration:.9,description:'交替蹬地 → 抬膝摆臂 → 连续循环',loop:true,reviewTime:.225,rootMotion:{mode:'in-place',end:[0,0]},
  note:'原地循环跑步，可用播放速度调整步频。',
  keyTimes:[0,.1125,.225,.3375,.45,.5625,.675,.7875,.9],
  phases:[[0,'迈步 / 前脚支撑'],[.1125,'摆腿 / 后腿前送'],[.3375,'换步 / 后脚落地'],[.5625,'摆腿 / 前腿前送'],[.7875,'换步 / 回到循环起点']]},
 dash:{label:'短距冲刺',icon:'»',group:'跑步与冲刺',duration:.95,description:'压低蓄力 → 前移冲刺 → 刹停站稳',loop:false,reviewTime:.44,rootMotion:{mode:'translation',end:[420,0]},
  note:'冲刺后停在终点；重新播放会从起点开始。',effectWindow:[.18,.62],keyTimes:DASH_KEYS.map(k=>k[0]),
  phases:[[0,'蓄力 / 压低重心'],[.18,'冲刺 / 前移突进'],[.46,'减速 / 前脚制动'],[.7,'站稳 / 收势停步']]},
 dashAttack:{label:'冲刺斩击',icon:'⚔',group:'跑步与冲刺',duration:1.65,description:'突进接近 → 持刀挥斩 → 命中收刀',loop:false,reviewTime:.711,hitTime:.711,hitPause:.08,contactPart:'sword',rootMotion:{mode:'translation',end:[480,0]},
  note:'冲刺接挥刀攻击，命中后收刀，停在前方。',effectWindow:[.18,.58],slashWindow:[.5805,.891],
  keyTimes:[0,.16,.342,.495,.576,.711,.801,.963,1.197,1.53,1.65],
  phases:[[0,'蓄力 / 准备突进'],[.16,'冲刺 / 接近目标'],[.4,'举刀 / 身体转动'],[.576,'挥斩 / 手臂带刀'],[.711,'命中 / 刀锋掠过'],[.84,'随势 / 刀刃下压'],[1.197,'收刀 / 停在终点']]}
};

export function sampleMovement(action,time){
 const clip=MOVEMENT_CLIPS[action],t=Math.max(0,Math.min(Number.isFinite(time)?time:0,clip.duration));
 if(action==='run'){
  const theta=t/clip.duration*Math.PI*2,s=Math.sin(theta),c=Math.cos(theta);
  return {...rest,y:52+10*Math.cos(theta*2),body:12+2*s,head:-6-s,
   backArm:-25-30*s,backElbow:-16+12*s,backWrist:-8,
   frontArm:-22+17*s,frontElbow:14-8*s,weapon:-52+8*s,
   backFootX:260+110*c,frontFootX:-200-110*c,
   frontFootY:-145*Math.max(0,s)**2,backFootY:-145*Math.max(0,-s)**2,
   frontFootAngle:-22*Math.max(0,s)**2,backFootAngle:18*Math.max(0,-s)**2};
 }
 if(action==='dash'){
  const p=track(DASH_KEYS,t);
  // Foot targets travel with root motion rather than pinning ankles behind.
  return {...p,frontFootX:p.frontFootX+p.x,backFootX:p.backFootX+p.x};
 }
 const travel=track(LUNGE_KEYS,t).x,slashTime=Math.max(0,Math.min(1.5,(t-.18)/.9));
 const p=sampleBase('attack',slashTime),launch=smooth(t/.16)*(1-smooth((t-.18)/.29));
 return {...p,x:p.x+travel,y:p.y+42*launch,body:p.body+15*launch,head:p.head-6*launch,
  frontArm:p.frontArm-20*launch,backArm:p.backArm+24*launch,
  frontFootX:travel,backFootX:travel};
}
