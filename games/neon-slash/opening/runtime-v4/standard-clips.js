import {samplePose as sampleBase} from './original-rig-model.js';
const rest=sampleBase('idle',0);
const guard={y:24,body:2,head:-1,frontArm:-40,frontElbow:20,weapon:25,backArm:-18,backElbow:-18};
const ONE=[[0,{}],[.1,guard],[.19,{y:26,body:-5,frontArm:-80,frontElbow:-24,weapon:-65}],[.3,{x:32,y:54,body:13,head:-8,frontArm:-65,frontElbow:42,weapon:60,step:50}],[.4,{x:22,y:48,body:9,frontArm:-40,frontElbow:42,weapon:84,step:30}],[.58,guard],[.72,{}]];
const TWO=[[0,{}],[.1,guard],[.18,{y:75,body:9,frontArm:-30,frontElbow:20,weapon:82}],[.33,{x:26,y:46,body:-9,head:8,frontArm:-90,frontElbow:-10,weapon:25,step:35}],[.44,{x:20,y:32,body:-7,frontArm:-102,frontElbow:-20,weapon:-40,step:35}],[.64,guard],[.78,{}]];
const THREE=[[0,{}],[.1,guard],[.28,{x:-15,y:48,body:4,frontArm:-38,frontElbow:-36,weapon:55}],[.42,{x:35,y:62,body:10,head:-6,frontArm:-110,frontElbow:70,weapon:55,step:60,backArm:18}],[.54,{x:35,y:64,body:10,frontArm:-110,frontElbow:70,weapon:55,step:60}],[.72,guard],[.88,{}]];
const FOUR=[[0,{}],[.1,guard],[.4,{x:-25,y:72,body:-14,head:20,frontArm:-150,frontElbow:-18,weapon:-42,backArm:-80,backElbow:-20,step:25}],[.57,{x:-20,y:80,body:-12,head:18,frontArm:-148,frontElbow:-12,weapon:-38,backArm:-85,backElbow:-20,step:35}],[.66,{x:0,y:90,body:-2,head:8,frontArm:-122,frontElbow:8,weapon:-10,backArm:-55,step:65}],[.78,{x:60,y:125,body:22,head:-15,frontArm:-80,frontElbow:48,weapon:77,backArm:-10,backElbow:10,step:115}],[.94,{x:65,y:145,body:27,head:-18,frontArm:-35,frontElbow:35,weapon:90,backArm:12,step:115}],[1.12,guard],[1.35,{}]];
const DEFEND={y:42,body:-4,head:3,backArm:-70,backElbow:-12,backWrist:-30,frontArm:-25,frontElbow:10,weapon:-25,shield:1};
const PARRY=[[0,{}],[.2,{...DEFEND,shield:.55}],[.32,DEFEND],[.46,{...DEFEND,x:-18,y:50,body:-7}],[.58,DEFEND],[.82,DEFEND],[1.03,{y:22,backArm:-30,backElbow:-12,shield:.2,weapon:-15}],[1.45,{}]];
const COUNTER=[...PARRY.slice(0,5),[.68,{y:48,body:-6,head:4,backArm:-45,shield:.7,frontArm:-100,frontElbow:-32,weapon:-92}],[.82,{y:52,body:-7,head:4,frontArm:-106,frontElbow:-38,weapon:-100,shield:.2}],[1,{x:35,y:75,body:12,head:-7,frontArm:-65,frontElbow:42,weapon:67,step:70,backArm:-15}],[1.15,{x:38,y:90,body:15,frontArm:-55,frontElbow:45,weapon:85,step:70}],[1.48,guard],[1.8,{}]];
const defs=[['normal1','普攻 1 · 横斩',ONE,.3,'slash',.8],['normal2','普攻 2 · 上挑',TWO,.33,'slash',.9],['normal3','普攻 3 · 突刺',THREE,.42,'thrust',1],['normal4','普攻 4 · 击倒斩',FOUR,.78,'slash',1.7]];
const DEPTH={
 normal1:[[0,{}],[.1,{}],[.19,{upper:-18,fore:-25,yaw:-58,roll:65}],[.3,{upper:12,fore:26,yaw:14,roll:-15}],[.4,{upper:20,fore:32,yaw:55,roll:62}],[.58,{}],[.72,{}]],
 normal2:[[0,{}],[.1,{}],[.18,{upper:18,fore:30,yaw:55,roll:58}],[.33,{upper:-8,fore:-12,yaw:-12,roll:-18}],[.44,{upper:-15,fore:-25,yaw:-53,roll:62}],[.64,{}],[.78,{}]],
 normal3:[[0,{}],[.1,{}],[.28,{upper:-12,fore:-22,yaw:-48,roll:35}],[.42,{upper:12,fore:28,yaw:24,roll:5}],[.54,{upper:12,fore:28,yaw:24,roll:5}],[.72,{}],[.88,{}]],
 normal4:[[0,{}],[.1,{}],[.4,{upper:-8,fore:-15,yaw:-52,roll:55}],[.57,{upper:-8,fore:-15,yaw:-45,roll:40}],[.66,{upper:0,fore:0,yaw:-58,roll:70}],[.78,{upper:12,fore:25,yaw:12,roll:-18}],[.94,{upper:22,fore:35,yaw:58,roll:62}],[1.12,{}],[1.35,{}]]
};
const make=(keys,c)=>({group:'清单动作 · 补全',loop:false,duration:keys.at(-1)[0],keyTimes:keys.map(k=>k[0]),rootMotion:{mode:'in-place',end:[0,0]},...c});
const hit=(id,time,strength,finish=false)=>({id,time,label:finish?'终结击倒':id,hitPause:finish?.11:.045,contactPart:'sword',strength,color:finish?'#ffe8a6':'#79f7ff',reaction:finish?'knockdown':'hit',interrupt:true});
export const STANDARD_CLIPS={};
for(const [i,[id,label,keys,ht,kind,strength]]of defs.entries()){
 const end=keys.at(-2)[0];STANDARD_CLIPS[id]=make(keys,{label,icon:String(i+1).padStart(2,'0'),comboIndex:i+1,poseStages:[keys[2][0],ht,keys.find(k=>k[0]>ht)[0]],depthTrack:DEPTH[id],description:['短起手横斩，快速回防','低位拔刀，反向上挑','肩肘送刀，直线突刺','举刀蓄力，下压击倒'][i],note:'四段普攻可单独播放，也可选择“四段普攻 · 完整”连续检查。',reviewTime:ht,hitTime:ht,contactPart:'sword',hits:[hit(id,ht,strength,i===3)],nextClip:i<3?'normal'+(i+2):null,cancelWindow:i<3?[ht+.08,end]:null,trailKind:kind,slashWindow:[ht-.12,ht+.19],trailAlpha:.25,...(i===3?{landingWindow:[ht+.03,1.1]}:{})});
}
// Join at the shared guard pose, cancelling recovery between strikes.
STANDARD_CLIPS.normal4.poseStages=[.57,.78,.94];
STANDARD_CLIPS.normal4.phases=[[0,'准备 / 收刀稳身'],[.1,'蓄势 / 后收重心'],[.4,'举刀 / 抬臂过肩'],[.57,'蓄力 / 刀锋后收'],[.66,'发力 / 转肩跨步'],[.78,'命中 / 大幅下劈'],[.94,'随势 / 压刀沉身'],[1.12,'收刀 / 起身回防']];
const CHAIN=[],chainDepth=[],chainHits=[],chainWindows=[],chainSections=[];
let join=0;
for(const [i,[id,,keys]]of defs.entries()){
 const shift=i===0?0:join-.1,selected=keys.filter((k,j)=>(i===0||j>1)&&(i===3||j<keys.length-1));
 CHAIN.push(...selected.map(([t,p])=>[t+shift,p]));chainDepth.push(...DEPTH[id].filter((k,j)=>(i===0||j>1)&&(i===3||j<DEPTH[id].length-1)).map(([t,p])=>[t+shift,p]));join=keys.at(-2)[0]+shift;
 const c=STANDARD_CLIPS[id];chainHits.push({...c.hits[0],time:c.hitTime+shift,label:c.label.split(' · ')[1]});chainWindows.push(c.slashWindow.map(t=>t+shift));chainSections.push({clip:id,start:i===0?0:shift+.1,end:i===3?keys.at(-1)[0]+shift:join,sourceOffset:shift});
}
STANDARD_CLIPS.normalCombo4=make(CHAIN,{label:'四段普攻 · 完整',icon:'Ⅳ',depthTrack:chainDepth,poseStages:[2.21,2.42,2.58],description:'横斩 → 上挑 → 突刺 → 击倒终结',note:'四段取消收势衔接，末击会使下方陪练倒地。每段也有独立动画。',reviewTime:chainHits[3].time,hitTime:chainHits[0].time,contactPart:'sword',hits:chainHits,comboSequence:defs.map(d=>d[0]),comboSections:chainSections,slashWindows:chainWindows,trailKinds:defs.map(d=>d[4]),trailAlpha:.27,landingWindow:[chainHits[3].time+.03,chainHits[3].time+.35]});
STANDARD_CLIPS.walk=make([[0,{}],[1.28,{}]],{label:'行走循环',icon:'⇢',description:'小幅摆臂，低抬脚交替迈步',note:'慢走与快跑使用不同步幅和节奏；原地循环，接入时由游戏控制移动速度。',duration:1.28,loop:true,reviewTime:.32,footfalls:[0,.64],phases:[[0,'行走 / 前脚迈步'],[.64,'行走 / 后脚迈步']]});
for(const [id,keys,label]of [['shieldParry',PARRY,'盾反 · 举盾弹反'],['parryCounter',COUNTER,'盾反反击']]){
 STANDARD_CLIPS[id]=make(keys,{label,icon:id==='shieldParry'?'⬡':'↯',description:id==='shieldParry'?'举盾 → 接触弹反 → 推开来袭':'成功弹反 → 取消来袭 → 持刀反击',note:'下方可模拟有效、过早和过晚来袭。只有有效窗口内盾反成功，才会触发反击。',reviewTime:.46,parryWindow:[.32,.58],blockWindow:[.2,.95],incomingTime:.46,requiresParry:id==='parryCounter',...(id==='parryCounter'?{hitTime:1,contactPart:'sword',hits:[hit('counter',1,1.5,true)],slashWindow:[.84,1.22],landingWindow:[1.07,1.4]}:{hits:[]}),phases:[[0,'起盾 / 抬臂防御'],[.2,'格挡 / 盾面展开'],[.32,'盾反窗口 / 等待接触'],[.46,'接触 / 检查来袭时机'],[.58,id==='parryCounter'?'反击 / 持刀蓄势':'推盾 / 迫退来袭'],[1,id==='parryCounter'?'反击命中 / 打断并击倒':'收势 / 护盾消散']]});
}
for(const [id,c]of Object.entries(STANDARD_CLIPS))if(!c.phases)c.phases=c.hits.map((h,i)=>[h.time,`${i+1} 段命中 / ${h.reaction==='knockdown'?'终结击倒':'持刀攻击'}`]).toSpliced(0,0,[0,'准备 / 持刀蓄势']).concat([[c.duration-.15,'收势 / 回到站姿']]);
const keysById=Object.fromEntries(defs.map(d=>[d[0],d[2]]));Object.assign(keysById,{normalCombo4:CHAIN,shieldParry:PARRY,parryCounter:COUNTER});
export function sampleStandard(action,time){
 const c=STANDARD_CLIPS[action],t=Math.max(0,Math.min(Number.isFinite(time)?time:0,c.duration));
 if(action==='walk'){
  const a=t/c.duration*Math.PI*2,s=Math.sin(a),co=Math.cos(a),front=Math.max(0,s)**2,back=Math.max(0,-s)**2;
  return {...rest,y:24+4*Math.cos(2*a),body:3+s,head:-2-s*.5,frontArm:-10+8*s,frontElbow:6,weapon:-12+3*s,backArm:-12-12*s,backElbow:-10,frontFootX:-65-55*co,backFootX:80+55*co,frontFootY:-55*front,backFootY:-55*back,frontFootAngle:-9*front,backFootAngle:8*back};
 }
 const keys=keysById[action],i=keys.findIndex((k,i)=>i>0&&t<=k[0]),[ta,pa]=keys[i-1],[tb,pb]=keys[i],f=(t-ta)/(tb-ta),e=f*f*(3-2*f),a={...rest,...pa},b={...rest,...pb};
 return Object.fromEntries(Object.keys(rest).map(k=>[k,a[k]+(b[k]-a[k])*e]));
}
