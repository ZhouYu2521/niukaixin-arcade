import {samplePose as sampleBase} from './original-rig-model.js';
const rest=sampleBase('idle',0);
const KEYS=[
 [0,{}],
 [.12,{y:18,body:-5,frontArm:-44,frontElbow:-20,weapon:-40,backArm:10}],
 [.25,{x:-10,y:28,body:-7,head:3,frontArm:-90,frontElbow:-30,weapon:-88,backArm:6}],
 [.4,{x:18,y:38,body:6,head:-4,frontArm:-62,frontElbow:40,weapon:61,step:25,backArm:-8}],
 [.52,{x:22,y:40,body:9,head:-5,frontArm:-40,frontElbow:45,weapon:90,step:30,backArm:-10}],
 [.65,{x:18,y:35,body:8,frontArm:-38,frontElbow:30,weapon:90,step:30,backArm:-2}],
 [.86,{x:28,y:43,body:-4,head:5,frontArm:-48,frontElbow:32,weapon:32,step:45,backArm:12}],
 [.98,{x:24,y:40,body:-8,head:6,frontArm:-86,frontElbow:-15,weapon:-50,step:45,backArm:8}],
 [1.16,{x:12,y:38,body:-10,head:5,frontArm:-102,frontElbow:-35,weapon:-100,step:45,backArm:6}],
 [1.38,{x:4,y:52,body:-10,head:5,frontArm:-108,frontElbow:-42,weapon:-105,step:45,backArm:8}],
 [1.54,{x:4,y:55,body:-10,head:5,frontArm:-108,frontElbow:-42,weapon:-105,step:45,backArm:8}],
 [1.78,{x:45,y:78,body:14,head:-9,frontArm:-64,frontElbow:45,weapon:80,step:90,backArm:-12}],
 [1.98,{x:48,y:80,body:17,head:-9,frontArm:-65,frontElbow:48,weapon:86,step:90,backArm:-14}],
 [2.22,{x:35,y:55,body:6,head:-3,frontArm:-15,frontElbow:17,weapon:48,step:65}],
 [2.5,{x:10,y:22,body:2,weapon:12,step:15}],
 [2.8,{}]
];
export const COMBO_CLIPS={
 combo3:{label:'连击',icon:'Ⅲ',group:'持刀攻击',attackClass:'combo',duration:2.8,loop:false,reviewTime:1.78,
  description:'起手斩 → 反手回斩 → 蓄力终结斩',
  note:'两刀快接，一刀蓄力收尾；下方可分别查看三次命中。',
  hitTime:.4,hitPause:.05,contactPart:'sword',rootMotion:{mode:'in-place',end:[0,0]},
  hits:[
   {id:'slash-1',time:.4,label:'起手斩',hitPause:.05,contactPart:'sword',strength:1,color:'#72f6ff'},
   {id:'slash-2',time:.86,label:'反手回斩',hitPause:.06,contactPart:'sword',strength:1.1,color:'#ff8de0'},
   {id:'slash-3',time:1.78,label:'终结重斩',hitPause:.11,contactPart:'sword',strength:1.6,color:'#d6ffff'}
  ],
  slashWindows:[[.28,.57],[.7,1.07],[1.57,2.08]],
  keyTimes:KEYS.map(k=>k[0]),
  phases:[[0,'起手 / 重心后收'],[.28,'一段 / 挥刀前斩'],[.4,'一段命中 / 顺势送刀'],[.6,'衔接 / 反手回刀'],[.86,'二段命中 / 反向回斩'],[1.08,'蓄力 / 举刀沉肩'],[1.57,'终结 / 跨步重斩'],[1.78,'三段命中 / 重斩贯穿'],[2.08,'收刀 / 重心回正']]
 }
};
export function sampleCombo(action,time){
 const clip=COMBO_CLIPS[action],t=Math.max(0,Math.min(Number.isFinite(time)?time:0,clip.duration));
 const i=KEYS.findIndex((k,i)=>i>0&&t<=k[0]),[ta,pa]=KEYS[i-1],[tb,pb]=KEYS[i];
 let f=(t-ta)/(tb-ta);f=f*f*(3-2*f);
 const a={...rest,...pa},b={...rest,...pb};
 return Object.fromEntries(Object.keys(rest).map(k=>[k,a[k]+(b[k]-a[k])*f]));
}
