import {samplePose as sampleBase} from './original-rig-model.js';
const rest=sampleBase('idle',0);
// Reference poses are retargeted to the existing single-blade cutout rig.
// x is local body advance; travel moves the entire rig, including both feet.
const GROUND=[
 [0,{}],
 [.2,{y:70,body:8,head:-4,frontArm:-25,frontElbow:24,weapon:78,backArm:-20,backElbow:-20}],
 [.34,{x:-12,y:110,body:12,head:-6,frontArm:-32,frontElbow:24,weapon:84,backArm:-35,backElbow:-25,step:25}],
 [.56,{x:20,y:52,body:-4,head:4,frontArm:-94,frontElbow:-12,weapon:25,backArm:8,step:45}],
 [.66,{x:22,y:40,body:-7,head:5,frontArm:-105,frontElbow:-22,weapon:-35,backArm:15,step:45}],
 [.8,{x:12,y:48,body:-8,head:5,frontArm:-106,frontElbow:-34,weapon:-96,backArm:12,step:45}],
 [1.02,{x:35,y:60,body:10,head:-6,frontArm:-65,frontElbow:42,weapon:61,backArm:-15,step:75}],
 [1.15,{x:37,y:73,body:13,head:-7,frontArm:-42,frontElbow:44,weapon:84,backArm:-18,step:75}],
 [1.38,{x:14,y:72,body:-8,head:5,frontArm:-108,frontElbow:-40,weapon:-104,backArm:8,step:65}],
 [1.5,{x:14,y:78,body:-8,head:5,frontArm:-108,frontElbow:-40,weapon:-104,backArm:8,step:65}],
 [1.74,{x:40,y:118,body:15,head:-9,frontArm:-64,frontElbow:45,weapon:80,backArm:-25,backElbow:8,step:90}],
 [1.88,{x:40,y:120,body:16,head:-10,frontArm:-60,frontElbow:46,weapon:85,backArm:-25,step:90}],
 [2.15,{x:25,y:72,body:8,frontArm:-25,frontElbow:18,weapon:50,step:55}],
 [2.5,{}]
];
const THRUST=[
 [0,{}],
 [.2,{y:80,body:16,head:-8,frontArm:-30,frontElbow:-30,weapon:53,backArm:15,backElbow:-30}],
 [.35,{y:100,body:18,head:-9,frontArm:-40,frontElbow:-38,weapon:55,backArm:25,backElbow:-35,frontFootX:-100,backFootX:160}],
 [.49,{travel:190,y:85,body:18,head:-10,frontArm:-70,frontElbow:20,weapon:55,backArm:32,backElbow:-25,frontFootX:-85,frontFootY:-40,backFootX:150,backFootY:-60}],
 [.65,{travel:390,y:72,body:13,head:-7,frontArm:-110,frontElbow:70,weapon:55,backArm:30,backElbow:-24,frontFootX:35,backFootX:15}],
 [.76,{travel:440,y:80,body:15,head:-8,frontArm:-110,frontElbow:70,weapon:55,backArm:30,backElbow:-24,frontFootX:50,backFootX:20}],
 [.94,{travel:460,y:90,body:10,head:-5,frontArm:-88,frontElbow:42,weapon:55,backArm:-10,backElbow:-25,frontFootX:50,backFootX:20}],
 [1.15,{travel:460,y:45,body:4,frontArm:-40,frontElbow:10,weapon:28,frontFootX:25,backFootX:10}],
 [1.5,{travel:460}]
];
const JUMP=[
 [0,{}],
 [.2,{y:100,body:8,head:-4,frontArm:-28,frontElbow:-12,weapon:-25,backArm:-30,backElbow:-28,frontFootX:-35,backFootX:35}],
 [.34,{y:70,body:6,frontArm:-65,frontElbow:-25,weapon:-72,backArm:-40,backElbow:-25,frontFootX:-50,backFootX:70}],
 [.55,{travel:65,y:40,body:-6,head:5,frontArm:-104,frontElbow:-42,weapon:-104,backArm:-70,backElbow:-35,frontFootX:-145,frontFootY:-130,frontFootAngle:-18,backFootX:180,backFootY:-100,backFootAngle:16}],
 [.76,{travel:130,y:35,body:-9,head:6,frontArm:-108,frontElbow:-42,weapon:-105,backArm:-78,backElbow:-38,frontFootX:-150,frontFootY:-145,frontFootAngle:-20,backFootX:200,backFootY:-115,backFootAngle:18}],
 [.9,{travel:165,y:48,body:-5,head:3,frontArm:-105,frontElbow:-35,weapon:-95,backArm:-50,backElbow:-28,frontFootX:-115,frontFootY:-90,backFootX:150,backFootY:-70}],
 [1.08,{travel:205,y:68,body:12,head:-7,frontArm:-70,frontElbow:40,weapon:65,backArm:8,frontFootX:-15,frontFootY:-20,backFootX:40,backFootY:-15}],
 [1.18,{travel:220,y:108,body:15,head:-9,frontArm:-64,frontElbow:45,weapon:80,backArm:-20,backElbow:8,step:60}],
 [1.3,{travel:220,y:130,body:16,head:-10,frontArm:-60,frontElbow:46,weapon:85,backArm:-25,step:60}],
 [1.5,{travel:220,y:85,body:8,frontArm:-40,frontElbow:25,weapon:60,backArm:-15,step:40}],
 [1.82,{travel:220,y:30,body:2,weapon:20,step:15}],
 [2.15,{travel:220}]
];
const makeClip=(keys,clip)=>({...clip,group:'参考动作 · 新',loop:false,keyTimes:keys.map(k=>k[0]),contactPart:'sword',trailAlpha:.24});
export const REFERENCE_CLIPS={
 referenceGroundCombo:makeClip(GROUND,{label:'低姿三连斩',icon:'Ⅲ',duration:2.5,reviewTime:1.74,hitTime:.56,
  description:'低姿拔刀上挑 → 横斩 → 下压终结',note:'参考低位拔刀、回旋斩与下压重击；三次命中可分别查看。',
  rootMotion:{mode:'in-place',end:[0,0]},
  hits:[{id:'rise',time:.56,label:'拔刀上挑',hitPause:.045,contactPart:'sword',strength:.85,color:'#6ff5ff'},{id:'cross',time:1.02,label:'横向追斩',hitPause:.055,contactPart:'sword',strength:1.05,color:'#ae9aff'},{id:'finish',time:1.74,label:'下压终结',hitPause:.1,contactPart:'sword',strength:1.5,color:'#d8ffff'}],
  slashWindows:[[.37,.71],[.82,1.2],[1.52,1.98]],
  phases:[[0,'低姿 / 收刀蓄势'],[.34,'拔刀 / 重心上提'],[.56,'一段命中 / 低位上挑'],[.72,'转肩 / 横斩准备'],[1.02,'二段命中 / 横向追斩'],[1.2,'举刀 / 蓄力下压'],[1.74,'三段命中 / 终结斩'],[1.98,'收势 / 稳住重心']]}),
 referenceDashThrust:makeClip(THRUST,{label:'冲刺突刺',icon:'➜',duration:1.5,reviewTime:.65,hitTime:.65,
  description:'压低重心 → 滑步前冲 → 持刀直刺',note:'刀尖沿前方直线送出；含 460 像素根位移，结束后停在前方。',
  rootMotion:{mode:'translation',end:[460,0]},
  hits:[{id:'thrust',time:.65,label:'突刺命中',hitPause:.075,contactPart:'sword',strength:1.2,color:'#79f9ff'}],
  trailKind:'thrust',effectWindow:[.35,.78],slashWindow:[.39,.83],
  phases:[[0,'准备 / 收刀压低'],[.35,'启动 / 蹬地前冲'],[.49,'突刺 / 肩肘送刀'],[.65,'命中 / 刀尖贯穿'],[.83,'制动 / 屈膝卸力'],[1.08,'收势 / 停在前方']]}),
 referenceJumpSlash:makeClip(JUMP,{label:'跃起劈斩',icon:'↗',duration:2.15,reviewTime:.76,hitTime:1.18,
  description:'蹲伏起跳 → 空中举刀 → 劈斩落地',note:'参考腾空举刀与落地重击；起跳、滞空、下劈和屈膝缓冲完整衔接。',
  rootMotion:{mode:'translation',end:[220,0]},airborneWindow:[.34,1.18],jumpHeight:330,landingWindow:[1.18,1.56],
  hits:[{id:'landing-slash',time:1.18,label:'落地劈斩',hitPause:.11,contactPart:'sword',strength:1.6,color:'#d5ffff'}],
  slashWindow:[.91,1.4],
  phases:[[0,'蓄势 / 蹲伏起跳'],[.34,'起跳 / 收腿腾空'],[.55,'空中 / 双腿收拢'],[.76,'顶点 / 举刀蓄力'],[.9,'下劈 / 刀锋下压'],[1.18,'落地 / 劈斩命中'],[1.3,'缓冲 / 屈膝卸力'],[1.56,'收势 / 起身站稳']]})
};
const keysById={referenceGroundCombo:GROUND,referenceDashThrust:THRUST,referenceJumpSlash:JUMP};
export function sampleReference(action,time){
 const clip=REFERENCE_CLIPS[action],keys=keysById[action],t=Math.max(0,Math.min(Number.isFinite(time)?time:0,clip.duration));
 const i=keys.findIndex((k,i)=>i>0&&t<=k[0]),[ta,pa]=keys[i-1],[tb,pb]=keys[i];
 const f=(t-ta)/(tb-ta),ease=f*f*(3-2*f),a={...rest,travel:0,...pa},b={...rest,travel:0,...pb};
 const p=Object.fromEntries(Object.keys(rest).map(k=>[k,a[k]+(b[k]-a[k])*ease]));
 const travel=a.travel+(b.travel-a.travel)*ease;p.x+=travel;p.frontFootX+=travel;p.backFootX+=travel;
 if(clip.airborneWindow){const [start,end]=clip.airborneWindow,u=(t-start)/(end-start);p.rootY=u>0&&u<1?-4*clip.jumpHeight*u*(1-u):0;}
 return p;
}
