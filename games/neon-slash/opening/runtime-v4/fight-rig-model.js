import {wuxiaClipData,sampleWuxiaPose} from './wuxia-motion-library.js';
import {RIG_HULLS} from './original-rig-hulls.js';
import {sampleDepth,depthTrackFor,projectWeaponRig} from './weapon-depth.js';
import {DURATIONS as BASE_DURATIONS,solveRig,point,swordPoints,DEFAULT_OFFSETS,IMPACT_TIME,phaseAt as basePhaseAt} from './original-rig-model.js';
import {MOVEMENT_CLIPS} from './locomotion-clips.js';
import {COMBO_CLIPS} from './combo-clips.js';
import {STANDARD_CLIPS} from './standard-clips.js';
import {REFERENCE_CLIPS} from './reference-clips.js';
import {WEAPON_CLIPS} from './weapon-clips.js';
export {solveRig,point,swordPoints,DEFAULT_OFFSETS,IMPACT_TIME,MOVEMENT_CLIPS,COMBO_CLIPS,WEAPON_CLIPS,REFERENCE_CLIPS,STANDARD_CLIPS};

// Times are seconds, joint angles are degrees, translations use source pixels.
// The existing three-clip API stays intact for other character tools.
export const FIGHT_CLIPS={
 jab:{label:'疾速直拳',icon:'➜',group:'格斗基础',duration:.8,description:'收拳 → 直线出拳 → 快速回防',hitTime:.29,hitPause:.045,contactPart:'leftHand',hideWeapon:true,reviewTime:.29,
  phases:[[0,'预备 / 收拳护脸'],[.19,'出拳 / 肩肘发力'],[.29,'命中 / 拳锋前送'],[.38,'回收 / 快速回防'],[.66,'收势 / 回到原姿势']],
  keys:[[0,{}],[.12,{y:12,body:-3,backArm:-20,backElbow:-36,backWrist:-12,weapon:-18}],[.2,{x:8,y:15,body:2,backArm:-57,backElbow:19,backWrist:-10,weapon:-22}],[.29,{x:16,y:18,body:5,head:-3,backArm:-119,backElbow:87,backWrist:-15,weapon:-25}],[.34,{x:16,y:18,body:5,backArm:-119,backElbow:87,backWrist:-15,weapon:-25}],[.48,{x:5,y:15,body:1,backArm:-32,backElbow:-18,backWrist:-8,weapon:-18}],[.8,{}]]},
 heavyPunch:{label:'蓄力重拳',icon:'✦',group:'格斗基础',duration:1.35,description:'沉肩蓄力 → 转腰重击 → 收势',hitTime:.57,hitPause:.085,contactPart:'leftHand',hideWeapon:true,reviewTime:.57,
  phases:[[0,'蓄力 / 沉肩后收'],[.34,'发力 / 转腰送肩'],[.57,'命中 / 重拳贯穿'],[.73,'随势 / 稳住重心'],[1.03,'收势 / 回到原姿势']],
  keys:[[0,{}],[.22,{x:-22,y:30,body:-9,head:4,backArm:14,backElbow:-52,weapon:-24,frontArm:-10}],[.34,{x:-22,y:30,body:-9,head:4,backArm:14,backElbow:-52,weapon:-24,frontArm:-10}],[.57,{x:27,y:46,body:13,head:-7,backArm:-133,backElbow:84,backWrist:-17,frontArm:-14,weapon:-38,step:25}],[.72,{x:27,y:46,body:13,head:-7,backArm:-133,backElbow:84,backWrist:-17,frontArm:-14,weapon:-38,step:25}],[.96,{x:12,y:26,body:3,backArm:-34,backElbow:-18,weapon:-22,step:12}],[1.35,{}]]},
 kick:{label:'前蹬踢',icon:'↗',group:'格斗基础',duration:1.3,description:'屈膝提腿 → 蹬出 → 收腿落地',hitTime:.56,hitPause:.065,contactPart:'rightFoot',hideWeapon:true,reviewTime:.56,
  phases:[[0,'准备 / 稳住支撑腿'],[.2,'提膝 / 抬起前腿'],[.43,'蹬踢 / 脚掌前送'],[.56,'命中 / 前蹬踢击'],[.72,'收腿 / 屈膝回收'],[1.02,'落地 / 回到原姿势']],
  keys:[[0,{}],[.18,{x:-10,y:25,body:-3,backArm:-25,backElbow:-26,weapon:-25}],[.33,{x:-20,y:40,body:-8,head:4,frontFootX:-110,frontFootY:-180,frontFootAngle:-25,backArm:-40,backElbow:-15,weapon:-30}],[.56,{x:4,y:46,body:-11,head:6,frontFootX:110,frontFootY:-235,frontFootAngle:-35,backArm:-47,backElbow:-8,weapon:-36}],[.68,{x:4,y:46,body:-11,head:6,frontFootX:110,frontFootY:-235,frontFootAngle:-35,backArm:-47,backElbow:-8,weapon:-36}],[.88,{x:-16,y:40,body:-5,frontFootX:-95,frontFootY:-155,frontFootAngle:-20,backArm:-30,backElbow:-20,weapon:-25}],[1.1,{y:22,frontFootY:-18,weapon:-12}],[1.3,{}]]},
 guard:{label:'抱架格挡',icon:'◇',group:'防御与反馈',duration:1.4,description:'抬臂护头 → 承受冲击 → 放松',hideWeapon:true,reviewTime:.67,
  phases:[[0,'起架 / 双臂护头'],[.3,'格挡 / 稳住重心'],[.59,'承击 / 缓冲后撤'],[.83,'回稳 / 维持防守'],[1.08,'收势 / 放下双臂']],
  keys:[[0,{}],[.3,{y:30,body:-4,head:4,backArm:-85,backElbow:-15,backWrist:-60,frontArm:-54,frontElbow:22,weapon:-36}],[.56,{y:30,body:-4,head:4,backArm:-85,backElbow:-15,backWrist:-60,frontArm:-54,frontElbow:22,weapon:-36}],[.67,{x:-24,y:39,body:-9,head:6,backArm:-83,backElbow:-18,backWrist:-64,frontArm:-62,frontElbow:24,weapon:-40}],[.89,{y:30,body:-4,head:4,backArm:-85,backElbow:-15,backWrist:-60,frontArm:-54,frontElbow:22,weapon:-36}],[1.4,{}]]},
 hit:{label:'受击后仰',icon:'⌁',group:'防御与反馈',duration:.95,description:'命中后仰 → 缓冲 → 恢复站姿',hideWeapon:true,reviewTime:.18,
  phases:[[0,'受击 / 身体后仰'],[.18,'硬直 / 重心后移'],[.34,'缓冲 / 屈膝稳住'],[.63,'恢复 / 重新站稳']],
  keys:[[0,{}],[.08,{x:-20,y:22,body:-10,head:-7,backArm:14,backElbow:-13,frontArm:6,weapon:8}],[.18,{x:-35,y:35,body:-18,head:-12,backArm:24,backElbow:-20,frontArm:12,frontElbow:-10,weapon:16}],[.34,{x:-32,y:35,body:-12,head:-6,backArm:12,backElbow:-8,frontArm:8,weapon:10}],[.62,{x:-12,y:23,body:-5,head:1,backArm:-10,backElbow:-8,weapon:-12}],[.95,{}]]},
 knockdown:{label:'倒地起身',icon:'↶',group:'防御与反馈',duration:2.8,description:'失衡倒地 → 短暂停留 → 支撑起身',hideWeapon:true,reviewTime:.98,
  phases:[[0,'失衡 / 受力后退'],[.28,'倒地 / 机体侧倒'],[.84,'着地 / 缓冲停留'],[1.38,'起身 / 屈腿支撑'],[1.95,'站稳 / 重心回正'],[2.45,'收势 / 回到原姿势']],
  keys:[[0,{}],[.2,{x:-24,y:25,body:-13,head:-8,backArm:20,weapon:12}],[.48,{x:-60,y:70,rootAngle:-36,rootY:-150,body:-12,head:-6,backArm:45,backElbow:-32,frontArm:-15,frontElbow:24,weapon:15}],[.88,{x:-100,y:125,rootAngle:-84,rootY:-300,body:-8,head:4,backArm:20,backElbow:-10,backFootX:160,frontFootX:-150,frontArm:-28,frontElbow:32,weapon:20}],[1.32,{x:-100,y:125,rootAngle:-84,rootY:-300,body:-8,head:4,backArm:20,backElbow:-10,backFootX:160,frontFootX:-150,frontArm:-28,frontElbow:32,weapon:20}],[1.75,{x:-65,y:140,rootAngle:-44,rootY:-180,body:12,head:-5,backArm:22,backElbow:25,frontArm:-40,frontElbow:38,weapon:-20}],[2.18,{x:-15,y:100,body:10,head:-4,backArm:-32,backElbow:-18,frontArm:-30,weapon:-25}],[2.5,{y:25,body:2,weapon:-12}],[2.8,{}]]}
};

export const CLIPS={
 ...STANDARD_CLIPS,
 ...WEAPON_CLIPS,
 ...COMBO_CLIPS,
 ...REFERENCE_CLIPS,
 idle:{label:'待机',icon:'◎',group:'原有动作',duration:BASE_DURATIONS.idle,description:'原图姿势与轻微呼吸',reviewTime:0},
 attack:{label:'脉冲斩击',icon:'⚔',group:'原有动作',duration:BASE_DURATIONS.attack,description:'蓄力 → 举刀 → 挥斩命中 → 收刀',slashWindow:[.445,.79],hitTime:IMPACT_TIME,hitPause:.065,contactPart:'sword',reviewTime:IMPACT_TIME},
 shield:{label:'相位护盾',icon:'⬡',group:'原有动作',duration:BASE_DURATIONS.shield,description:'屈膝稳住 → 抬手 → 展开屏障',reviewTime:.8},
 ...MOVEMENT_CLIPS,
 ...FIGHT_CLIPS
};
for(const [id,clip]of Object.entries(CLIPS))Object.assign(clip,wuxiaClipData(id,clip.duration));
CLIPS.normal1.label='普攻 1 · 上挑';CLIPS.normal1.description='低位沉身起刀，上挑后保持高位刀势';
CLIPS.normal2.label='普攻 2 · 前刺';CLIPS.normal2.description='撤肘瞄准，跨步向前送刀';CLIPS.normal2.trailKind='thrust';
CLIPS.normal3.label='普攻 3 · 斜劈';CLIPS.normal3.description='头侧举刀，斜向切入后压低刀尖';CLIPS.normal3.trailKind='slash';
CLIPS.normalCombo4.description='上挑 → 前刺 → 斜劈 → 蓄力重劈';
CLIPS.normalCombo4.trailKinds=['slash','thrust','slash','slash'];CLIPS.normalCombo4.hits[0].label='上挑';CLIPS.normalCombo4.hits[1].label='前刺';CLIPS.normalCombo4.hits[2].label='斜劈';
for(const id of ['combo3','referenceGroundCombo']){CLIPS[id].description='Wuxia 刀路：低位上挑 → 撤肘前刺 → 举刀下劈';CLIPS[id].trailKinds=['slash','thrust','slash'];CLIPS[id].hits[0].label='上挑';CLIPS[id].hits[1].label='前刺';CLIPS[id].hits[2].label='下劈';}
CLIPS.heavyPunch.contactPart='rightHand';CLIPS.parryCounter.trailKind='thrust';delete CLIPS.parryCounter.landingWindow;
CLIPS.normal1.poseStages=[.19,.3,.4];CLIPS.normal2.poseStages=[.18,.33,.44];CLIPS.normal3.poseStages=[.28,.42,.54];CLIPS.normal4.poseStages=[.57,.78,.94];
CLIPS.normalCombo4.poseStages=[2.26,2.42,2.58];CLIPS.heavyAttack.poseStages=[.87,1.04,1.2];CLIPS.attack.poseStages=[.44,.59,.75];CLIPS.lightAttack.poseStages=[.12,.23,.32];CLIPS.combo3.poseStages=[1.64,1.78,1.96];
CLIPS.normalCombo4.comboSections=[{clip:'normal1',start:0,end:.51,sourceOffset:0},{clip:'normal2',start:.51,end:1.02,sourceOffset:.48},{clip:'normal3',start:1.02,end:1.64,sourceOffset:1.02},{clip:'normal4',start:1.64,end:2.99,sourceOffset:1.64}];
Object.assign(CLIPS.combo3,{duration:1.2,hitTime:.12,reviewTime:.76,poseStages:[.72,.76,.84],slashWindows:[[.08,.2],[.28,.48],[.72,.92]],airborneWindow:[.64,.76],landingWindow:[.76,.92],hitPause:0});
CLIPS.combo3.hits.forEach((h,i)=>{h.time=[.12,.36,.76][i];h.hitPause=0;});
CLIPS.normalCombo4.note='按 Wuxia 上挑、前刺、下劈预览适配为四段：上挑 → 前刺 → 斜劈 → 重劈。中途沿上一刀收势接续，独立版另有完整回防。';
CLIPS.lightAttack.description='低位短蓄势 → 快速上挑 → 提刀回防';
CLIPS.heavyAttack.description='参考 Wuxia 蓄力砸地：头侧举刀 → 延长蓄力 → 沉身重劈';
CLIPS.guard.note='参考 Block (Start & Hold)：双臂护住头胸，承击后屈膝回稳。';
CLIPS.knockdown.note='参考 Knockdown 与 Get Up from Back：后倒、落地停留、侧身支撑、屈腿站起。';
export const DURATIONS=Object.fromEntries(Object.entries(CLIPS).map(([id,c])=>[id,c.duration]));
export function samplePose(action,time){return sampleWuxiaPose(action,time);}
export function phaseAt(action,time){
 const clip=CLIPS[action];return [...(clip.phases??[])].reverse().find(([t])=>time>=t)?.[1]??basePhaseAt(action,time);
}
export function hitEvents(action){
 const clip=CLIPS[action];if(!clip)return [];
 const events=clip.hits??(clip.hitTime==null?[]:[{id:'impact-1',time:clip.hitTime,label:clip.label,hitPause:clip.hitPause,contactPart:clip.contactPart}]);
 return events.map(e=>({strength:1,color:'#83f7ff',...e}));
}
export function contactPoint(action,time=CLIPS[action]?.hitTime,part=CLIPS[action]?.contactPart){
 if(time==null)return null;
 const nodes=solveRig(samplePose(action,time));
 if(part==='sword')return projectWeaponRig(nodes,sampleDepth(CLIPS[action],time)).blade.tip;
 const node=nodes.find(n=>n.id===part);if(!node)return null;
 return point(node.world,part==='rightFoot'?90:42,0);
}
// Clip equipment overrides are transient, never written to the layer editor.
export function clipPreviewOptions(action,options={},editing=false){
 if(editing||!CLIPS[action]?.hideWeapon)return options;
 return {...options,hiddenLayers:[...new Set([...(options.hiddenLayers??[]),'sword'])]};
}
export function clipKeyTimes(action){return CLIPS[action]?.keyTimes??[0,CLIPS[action].reviewTime,CLIPS[action].duration];}
export function animationData(fps=30){
 return Object.fromEntries(Object.entries(CLIPS).map(([id,clip])=>[id,{
  motionReference:clip.motionReference,frameTiming:clip.frameTiming,
  poseStages:clip.poseStages,comboIndex:clip.comboIndex,nextClip:clip.nextClip,cancelWindow:clip.cancelWindow,comboSequence:clip.comboSequence,comboSections:clip.comboSections,parryWindow:clip.parryWindow,blockWindow:clip.blockWindow,incomingTime:clip.incomingTime,requiresParry:clip.requiresParry,footfalls:clip.footfalls,
  depthTrack:depthTrackFor(clip),projection:{type:'perspective-cutout',cameraDistance:5000,cameraCenter:[0,0]},
  fps:clip.frameTiming?.fps??fps,label:clip.label,attackClass:clip.attackClass,duration:clip.duration,hitTime:clip.hitTime,hitPause:clip.hitPause??0,
  hits:hitEvents(id),hitCount:hitEvents(id).length,contactPart:clip.contactPart,hiddenParts:clip.hideWeapon?['sword']:[],
  phases:clip.phases??[],airborneWindow:clip.airborneWindow,landingWindow:clip.landingWindow,keyTimes:clipKeyTimes(id),loop:clip.loop??true,rootMotion:clip.rootMotion??{mode:'in-place',end:[0,0]},
  frames:Array.from({length:Math.ceil(clip.duration*(clip.frameTiming?.fps??fps))+1},(_,i)=>{
   const time=Math.min(i/(clip.frameTiming?.fps??fps),clip.duration);return {time,pose:samplePose(id,time)};
  })
 }]));
}
export function motionBounds(action){
 const bounds={minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:40};
 const duration=DURATIONS[action],hidden=new Set(clipPreviewOptions(action).hiddenLayers??[]);
 for(let i=0;i<=Math.ceil(duration*30);i++){
  const t=Math.min(i/30,duration);for(const n of projectWeaponRig(solveRig(samplePose(action,t)),sampleDepth(CLIPS[action],t)).nodes){
   if(!n.part||hidden.has(n.part))continue;
   for(const p of (RIG_HULLS[n.id]??[[0,0],[n.w,0],[n.w,n.h],[0,n.h]]).map(([dx,dy])=>n.projectedVertex?n.projectedVertex(dx/n.w,dy/n.h):point(n.world,(n.mirrorX?-1:1)*(dx-n.w*n.ax),dy-n.h*n.ay))){
    bounds.minX=Math.min(bounds.minX,p.x);bounds.maxX=Math.max(bounds.maxX,p.x);
    bounds.minY=Math.min(bounds.minY,p.y);bounds.maxY=Math.max(bounds.maxY,p.y);
   }
  }
 }
 for(const event of hitEvents(action)){const hit=contactPoint(action,event.time,event.contactPart);if(hit){bounds.minX=Math.min(bounds.minX,hit.x-130);bounds.maxX=Math.max(bounds.maxX,hit.x+130);}}
 return bounds;
}
