import{NEW_SKILLS,expansionReference,additionalPose,expansionHitEvents,expansionState}from'./skill-expansion.js?v=20261022-burst-4';
import {projectWeaponRig} from './weapon-depth.js';
import {skillDepth} from './skill-depth.js?v=20261022-burst-4';
import {sampleReferencePose,clampBladeToFloor,fitGuardSupport} from './skill-pose-authoring.js?v=20261022-burst-4';
import {createCutoutPose,fitCutoutFeet} from './ludo-motion-library.js';
import {solveRig,point,swordPoints} from './original-rig-model.js';
export const SKILLS={
 ...NEW_SKILLS,
 walk:{name:'行走',quality:'自由',group:'基础动作',ref:'walk',duration:1,loop:true,fx:'footsteps',phases:[[0,'支撑与摆腿'],[.5,'换脚支撑']],review:.25,description:'持刀行走；保持支撑脚接触，循环一个步态周期。'},
 run:{name:'快跑',quality:'自由',group:'基础动作',ref:'run',duration:8/15,loop:true,fx:'footsteps',phases:[[0,'前倾快跑'],[.267,'换脚蹬地']],review:.2,description:'前倾奔跑，刀向后收，交替蹬地和腾空。'},
 hit:{name:'受击',quality:'自由',group:'基础动作',ref:'hit',duration:.3,referenceDuration:29/30,hideSword:true,fx:'impact',hit:.15*9/29,phases:[[0,'命中'],[.1*9/29,'后仰缓冲'],[.3*9/29,'失衡'],[.65*9/29,'回稳'],[.3,'恢复完成']],review:.2*9/29,description:'受击期间隐藏刀，0.3 秒内完成命中闪光、躯干后仰和重心回稳；恢复其他动作时重新显示刀。',mappingNote:'按用户要求，将原参考 29/30 秒完整动作等比压缩到 0.3 秒（约 3.22 倍速）；后仰、失衡、恢复与命中特效同步改速，保留原参考与姿势。'},
 shieldParry:{name:'盾反',quality:'自由',group:'防御反馈',ref:'guard',duration:25/30,fx:'shield',hit:.2,parryWindow:[.1,.3],phases:[[0,'双手架刀'],[.1,'刀刃格挡 / 盾反窗口'],[.3,'承击卸力'],[.6,'收刀回防']],review:.2,description:'双手在面前架刀格挡，刀刃承击后卸力回防；能量盾与反弹光波随刀刃接触点展开。',mappingNote:'按 Weapon guard 完整18帧的原始时间逐帧修正高位架刀和回防；辅助手握住自身刀柄下段。角色体型与骨长保留；按用户要求，格挡时刀刃保持原图可见长度，不再采用参考中的强透视缩短。'},
 parryCounter:{name:'盾反反击',quality:'自由',group:'防御反馈',ref:'technique2',duration:1.5,fx:'counter',hit:.45,phases:[[0,'格挡成功 / 打断'],[.15,'转腰蓄刀'],[.45,'反击切入'],[.7,'随势'],[1.2,'回防']],review:.45,description:'格挡成功后切入刀术反击；失败分支不触发反击。'},
 knockdown:{name:'倒地',quality:'自由',group:'防御反馈',ref:'fall',duration:10/3,fx:'landing',hit:2.75,phases:[[0,'失衡'],[1.1,'屈膝失衡'],[2.1,'身体后倒'],[2.75,'落地冲击'],[2.9,'保持倒地']],review:2.85,description:'失衡、旋转下落、落地尘环；末帧保留倒地，不自行站起。'},
 runAttack:{name:'快跑加攻击',quality:'自由',group:'刀术技能',ref:'technique3',duration:28/15,fx:'dashSlash',hit:.45,travel:[.25,.5,950],phases:[[0,'举刀预备'],[.25,'起刀'],[.25,'蹬地突进'],[.45,'冲刺斩'],[1.2,'制动回防']],review:.5,description:'前倾突进接低位刀术，保留终点位移。'},
 thunder:{name:'雷之呼吸一式',quality:'史诗',group:'刀术技能',ref:'technique3',duration:28/15,fx:'thunder',hit:.45,travel:[.4,.5,1600],invulnerable:[.4,.5],phases:[[0,'收刀蓄势'],[.4,'瞬移 / 无敌'],[.45,'直线贯穿刀光'],[.5,'终点制动'],[1.2,'收刀后摇']],review:.48,description:'短距离瞬移；路径一段伤害、闪电刀光、残影，结束有收刀后摇。'},
 crossSlash:{name:'十字斩',quality:'精良',group:'刀术技能',ref:'castRelease',duration:2.4,fx:'cross',hit:1.6,phases:[[0,'低位蓄刀'],[.2,'第一道斜切'],[.65,'刀势回转'],[1.6,'第二道交叉切 / 发射'],[1.95,'收势']],review:1.85,description:'两道交叉刀势形成 X 形剑气，沿前方推进。'},
 burst:{name:'暴气',quality:'史诗',group:'能量技能',ref:'powerRelease',duration:1.6,fx:'aura',hit:.58,hideSword:true,buff:{start:.58,duration:6,attributes:['攻击提升','速度提升']},phases:[[0,'站姿聚能'],[.3,'抬胸 / 双臂展开'],[.58,'核心爆发 / 增益生效'],[1.05,'余焰回落'],[1.6,'站姿回稳']],review:.66,description:'挺胸站稳，双臂向身体两侧打开；胸口核心爆发，肩背升起霓虹能量焰，随后站姿回稳。',mappingNote:'研究 Staff Healer / Power Release 完整86个视频帧，采用站姿展开与释放节奏；2.833秒压缩到1.6秒。按本角色和用户要求取消转圈与持杖，固定朝右、双脚落地；这是姿态适配，非源动作方位精确复现。'},
 flyingSlash:{name:'飞翔斩',quality:'传说',group:'刀术技能',ref:'airborne',duration:5,fx:'flying',hit:.95,airborne:[.25,4.45],shots:[.95,1.7,2.45,3.2,3.95],phases:[[0,'起飞'],[.25,'悬停'],[.95,'向下剑气'],[4.45,'收势下降'],[5,'落地']],review:2.85,description:'持续飞行；预览连发五次向下剑气，手动模式按 J 发射。',mappingNote:'参考空中姿态用于起飞、悬停与落地；5 秒飞行与攻击循环为技能表要求的扩展，非源动画等长复制。'},
 chargedSlash:{name:'蓄力斩',quality:'精良',group:'刀术技能',ref:'ability3',duration:2.5666666667,fx:'charged',hit:1.15,charge:[.1,1.05],phases:[[0,'沉身收刀'],[.1,'按住蓄力'],[1.05,'释放'],[1.15,'扩大范围斩击'],[1.8,'收势']],review:1.2,description:'按住聚能，松开后释放大范围斩击；可调整蓄力时间。',mappingNote:'在参考 0.25s 姿势插入可控蓄力停留，默认增加 0.8s；之后源时序保持。'},
 lightCannon:{name:'光炮',quality:'精良',group:'能量技能',ref:'palmRelease',duration:49/30,fx:'orb',hit:.55,hideSword:true,phases:[[0,'单手蓄能'],[.55,'掌心发射'],[.8,'反冲缓冲'],[1.3,'回收手臂']],review:.75,description:'单手掌心发射一颗激光能量弹，带尾焰和命中爆光。'},
 destructionCannon:{name:'毁灭炮',quality:'传说',group:'能量技能',ref:'beamStart',duration:3.4,fx:'beam',hit:.75,hideSword:true,damageWindow:[.75,2.95],phases:[[0,'双手聚能'],[.75,'光束贯穿 / 持续伤害'],[2.95,'关闭光束'],[3.1,'反冲恢复']],review:1.8,description:'双手发出持续贯穿激光；按固定间隔产生伤害脉冲。',mappingNote:'双手聚能 1s 参考采样完整；额外持续光束与收势为技能需求扩展，单独核对。'}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function referenceTime(id,time){const c=SKILLS[id],t=clamp(time,0,c.duration);if(NEW_SKILLS[id])return expansionReference(id,t);if(c.referenceDuration)return t/c.duration*c.referenceDuration;if(id==='chargedSlash')return t<.25?t:t<1.05?.25:t-.8;if(id==='burst')return t/1.6*(85/30);if(id==='flyingSlash')return t<.25?t:t<4.45?.25+(t-.25)%.45:.7+(t-4.45)/.55*(29/30-.7);if(id==='destructionCannon')return Math.min(t,1);return t;}
function translate(p,dx){return {...p,x:p.x+dx,frontFootX:p.frontFootX+dx,backFootX:p.backFootX+dx};}
export function sampleSkill(id,time,{chargeHold=.8,manualShots=null,counterSuccess=true,referenceSampleTime=null}={}){const c=SKILLS[id];if(!c)throw Error('Unknown skill '+id);const t=clamp(time,0,c.duration);let source=referenceSampleTime??referenceTime(id,t);let ref=c.ref;let p=sampleReferencePose(ref,source);
 if(NEW_SKILLS[id])p=additionalPose(id,t,p);
 if(id==='parryCounter'&&!counterSuccess){p=sampleReferencePose('guard',Math.min(t,25/30));return fitGuardSupport(p,projectWeaponRig(solveRig(p),skillDepth('guard',Math.min(t,25/30))).blade);}
 if(c.travel){const [a,b,dx]=c.travel;p=translate(p,dx*smooth((t-a)/(b-a)));}

 if(id==='flyingSlash'){const lift=t<.25?smooth(t/.25):t<4.45?1:1-smooth((t-4.45)/.55);p.rootY=-420*lift;p.frontFootY=-80*lift;p.backFootY=-100*lift;p.frontFootX=-120;p.backFootX=100;let shots=manualShots??c.shots;let s=shots.filter(s=>s<=t).at(-1),dt=t-s;if(dt>=0&&dt<.28){let u=dt/.28;let blade=-75+140*Math.sin(u*Math.PI);p=createCutoutPose(p,[90,-95+180*u],blade,[100,155]);p.backWrist=p.body+p.backArm+p.backElbow;}}
 if(c.hideSword&&id==='destructionCannon'&&t>=.55&&t<2.95){const target=createCutoutPose({...p,body:12,y:85},[5,120],0,[280,100]);target.backWrist=0;const u=smooth((t-.55)/.2);p=Object.fromEntries(Object.keys(p).map(k=>[k,p[k]+(target[k]-p[k])*u]));}
 if(id==='destructionCannon'&&t>=2.95){let end=createCutoutPose({...p,body:12,y:85},[5,120],0,[280,100]),ready=sampleReferencePose('walk',0),u=smooth((t-2.95)/.45);p=Object.fromEntries(Object.keys(end).map(k=>[k,end[k]+(ready[k]-end[k])*u]));}
 if(id==='shieldParry')p=fitGuardSupport(p,projectWeaponRig(solveRig(p),skillDepth('guard',source)).blade);
 return id==='knockdown'?p:c.hideSword?fitCutoutFeet(p):clampBladeToFloor(p);
}
export function skillPhase(id,t){return [...SKILLS[id].phases].reverse().find(([s])=>t>=s)?.[1]??'';}
export function skillAnchors(id,t,options){let pose=sampleSkill(id,t,options),rawNodes=solveRig(pose),depth=skillDepth(id==='parryCounter'&&options?.counterSuccess===false?'guard':SKILLS[id].ref,options?.referenceSampleTime??referenceTime(id,t)),projection=projectWeaponRig(rawNodes,depth),nodes=projection.nodes,m=new Map(nodes.map(n=>[n.id,n])),blade=projection.blade;return{pose,nodes,blade,depth,palm:point(m.get('rightHand').world,30,-15),free:point(m.get('leftHand').world,35,0),core:point(m.get('torso').world,30,-100)};}
// Reconstructed from time so seeking never re-applies damage or loses a held target.
export function skillTrainingState(id,t,options={}){
 if(!NEW_SKILLS[id])return null;
 const state=expansionState(id,t,options);
 if(id==='siphonSlash'&&options.hitTarget!==false&&t>=.7){const q=skillAnchors(id,Math.min(t,3.65),options),p={x:q.blade.grip.x+(q.blade.tip.x-q.blade.grip.x)*.72,y:q.blade.grip.y+(q.blade.tip.y-q.blade.grip.y)*.72},u=clamp((t-.7)/.35),fall=clamp((t-3.65)/.5);state.targetX=1050+(p.x-1050)*u;state.targetY=(p.y+430)*u*(1-fall);state.targetAngle=fall*Math.PI*.48;}
 if(state.targetAngle)state.targetY-=Math.sin(state.targetAngle)*115;
 return state;
}
export function activeSkillEvents(id,t,options={}){const c=SKILLS[id],events=[];if(c.invulnerable&&t>=c.invulnerable[0]&&t<c.invulnerable[1])events.push({type:'invulnerable'});if(c.damageWindow&&t>=c.damageWindow[0]&&t<=c.damageWindow[1])events.push({type:'damage-tick',index:Math.floor((t-c.damageWindow[0])/.15)});if(c.buff&&t>=c.buff.start)events.push({type:'buff',attributes:c.buff.attributes});return events;}
export function skillExport(){return{format:'neon-slash-skill-set',version:1,status:'visual-review-in-progress',projection:{cameraDistance:5000,type:'2.5D-fixed-length'},effectRuntime:'skill-effects.js',sourceTable:'霓虹斩击技能.myexcel',ordinaryAttacks:'preserved',simulation:{scope:'training-target',balance:'demonstration-values',heroStartHP:58,targetStartHP:100,tableSpecifiedValues:{soulGripMultiplier:1.3,soulGripMarkSeconds:10}},skills:Object.fromEntries(Object.entries(SKILLS).map(([id,c])=>[id,{...c,frameRate:20,events:expansionHitEvents(id),frames:Array.from({length:Math.ceil(c.duration*20)+1},(_,i)=>{let time=Math.min(i/20,c.duration);return{time,referenceTime:referenceTime(id,time),depth:skillDepth(c.ref,referenceTime(id,time)),pose:sampleSkill(id,time)};})}]))};}
