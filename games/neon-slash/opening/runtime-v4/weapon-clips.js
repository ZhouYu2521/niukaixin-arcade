import {samplePose as sampleBase} from './original-rig-model.js';
const rest=sampleBase('idle',0);
const LIGHT_KEYS=[
 [0,{}],
 [.08,{y:8,body:-1,frontArm:-30,weapon:-12,backArm:2}],
 [.14,{y:10,frontArm:-40,frontElbow:8,weapon:8}],
 [.23,{x:10,y:16,body:3,head:-2,frontArm:-60,frontElbow:35,weapon:55,step:12,backArm:-4}],
 [.32,{x:12,y:18,body:4,head:-2,frontArm:-52,frontElbow:36,weapon:76,step:16,backArm:-5}],
 [.45,{x:5,y:12,body:1,frontArm:-18,frontElbow:15,weapon:28,step:6}],
 [.72,{}]
];
const HEAVY_KEYS=[
 [0,{}],
 [.18,{x:-10,y:20,body:-4,head:3,frontArm:-52,frontElbow:-10,weapon:-40,backArm:6}],
 [.48,{x:-20,y:40,body:-9,head:5,frontArm:-100,frontElbow:-35,weapon:-94,backArm:9}],
 [.78,{x:-20,y:48,body:-10,head:5,frontArm:-108,frontElbow:-42,weapon:-105,backArm:9}],
 [.9,{x:-20,y:48,body:-10,head:5,frontArm:-108,frontElbow:-42,weapon:-105,backArm:9}],
 [1.04,{x:40,y:76,body:14,head:-9,frontArm:-65,frontElbow:45,weapon:80,step:85,backArm:-13}],
 [1.18,{x:44,y:78,body:16,head:-9,frontArm:-66,frontElbow:48,weapon:86,step:85,backArm:-14}],
 [1.48,{x:26,y:48,body:6,head:-3,frontArm:-20,frontElbow:20,weapon:44,step:50}],
 [1.95,{}]
];
export const WEAPON_CLIPS={
 lightAttack:{label:'轻攻击',icon:'╱',group:'持刀攻击',attackClass:'light',duration:.72,loop:false,reviewTime:.23,
  description:'短起手 → 快速横斩 → 迅速收刀',note:'出手快、幅度小，0.23 秒命中，快速回到站姿。',
  hitTime:.23,hitPause:.035,contactPart:'sword',trailAlpha:.16,trailInner:.65,
  hits:[{id:'light-slash',time:.23,label:'轻斩',hitPause:.035,contactPart:'sword',strength:.8,color:'#68f4ff'}],
  slashWindow:[.16,.39],keyTimes:LIGHT_KEYS.map(k=>k[0]),
  phases:[[0,'轻攻击 / 短起手'],[.14,'出刀 / 快速横斩'],[.23,'命中 / 轻斩掠过'],[.34,'收刀 / 快速回防']]},
 heavyAttack:{label:'重攻击',icon:'✦',group:'持刀攻击',attackClass:'heavy',duration:1.95,loop:false,reviewTime:1.04,
  description:'沉肩举刀 → 蓄力重斩 → 稳住收势',note:'明显蓄力后下压重斩，命中停顿更长，收势更稳。',
  hitTime:1.04,hitPause:.12,contactPart:'sword',trailAlpha:.3,trailInner:.35,
  hits:[{id:'heavy-slash',time:1.04,label:'重斩',hitPause:.12,contactPart:'sword',strength:1.8,color:'#daffff'}],
  slashWindow:[.91,1.28],keyTimes:HEAVY_KEYS.map(k=>k[0]),
  phases:[[0,'重攻击 / 沉肩举刀'],[.48,'蓄力 / 保持刀势'],[.9,'发力 / 跨步下斩'],[1.04,'命中 / 重斩贯穿'],[1.3,'收势 / 稳住重心']]}
};
export function sampleWeapon(action,time){
 const clip=WEAPON_CLIPS[action],keys=action==='lightAttack'?LIGHT_KEYS:HEAVY_KEYS;
 const t=Math.max(0,Math.min(Number.isFinite(time)?time:0,clip.duration)),i=keys.findIndex((k,i)=>i>0&&t<=k[0]);
 const [ta,pa]=keys[i-1],[tb,pb]=keys[i];let f=(t-ta)/(tb-ta);f=f*f*(3-2*f);
 const a={...rest,...pa},b={...rest,...pb};
 return Object.fromEntries(Object.keys(rest).map(k=>[k,a[k]+(b[k]-a[k])*f]));
}
