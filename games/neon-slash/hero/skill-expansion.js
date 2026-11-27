import{createCutoutPose,fitCutoutFeet}from'./ludo-motion-library.js';
import{sampleReferencePose}from'./skill-pose-authoring.js?v=20261022-burst-4';
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const NINE_HITS=[.48,.72,.96,1.2,1.44,1.68,1.92,2.16,2.7];
export const PETAL_HITS=[1.35,1.51,1.67,1.83,1.99,2.15];
export const DRAIN_TICKS=[1.3,1.65,2,2.35,2.7,3.05,3.4];
export const NEW_SKILLS={
 dash:{name:'冲刺',quality:'自由',group:'基础动作',ref:'sprint',duration:1.2,fx:'phaseDash',travel:[.08,.38,1100],invulnerable:[.08,.38],phases:[[0,'压低重心'],[.08,'突进 / 无敌'],[.38,'终点制动'],[.85,'回稳']],review:.23,description:'向前快速突进，位移期间无敌；结束后停在前方。',mappingNote:'参考 Sprint 的低位持刀与前倾；完整0.5秒周期压缩到0.30秒突进，起步和制动为技能扩展。'},
 heavyStrike:{name:'重击',quality:'未设定',group:'刀术技能',ref:'ability3',duration:53/30,fx:'heavyImpact',hit:.35,knockdown:true,phases:[[0,'沉身蓄刀'],[.25,'转腰起刀'],[.35,'重斩 / 击倒'],[.6,'随势卸力'],[1.2,'收刀回防']],review:.38,description:'一次有重量的近身重斩；命中后击倒训练目标。',mappingNote:'使用 Katana ability 3 原始1.767秒时序；独立重击不改现有普通攻击或连招。'},
 soulGrip:{name:'灵魂之握',quality:'史诗',group:'能量技能',ref:'palmStart',duration:11.8,fx:'soulGrip',hideSword:true,hit:.6,mark:{start:1.3,duration:10,damageMultiplier:1.3},phases:[[0,'单手锁定'],[.6,'灵魂牵引'],[1.3,'拉近 / 易伤30%'],[2,'回收手臂'],[11.3,'标记结束']],review:1.05,description:'单手将远处敌人吸到面前，附加10秒易伤标记，受到伤害增加30%。',mappingNote:'参考 Focus casting 1 — start 的单手前伸；0–0.6秒映射参考0–1秒，回收、吸附和10秒标记为技能扩展。'},
 sakuraSlash:{name:'樱花斩',quality:'史诗',group:'刀术技能',ref:'technique3',duration:3.1,fx:'sakura',hit:.45,petalHits:PETAL_HITS,phases:[[0,'起刀'],[.45,'斩击命中 / 生出樱花'],[.8,'樱花飘起'],[1.35,'樱花追击'],[2.15,'最后一片命中'],[2.65,'碎光消散']],review:1.22,description:'近身斩击命中后产生樱花；花瓣先飘起，再依次追踪敌人。落空时不生成追击。',mappingNote:'前1.867秒保持 Katana technique 3 的动作时序；樱花飘起和追击按技能要求单独编排。'},
 nineSlash:{name:'九连斩',quality:'传说',group:'刀术技能',ref:'technique2',duration:3.8,fx:'nineSlash',hit:2.7,hits:NINE_HITS,phases:[[0,'收刀蓄势'],[.25,'隐去身形'],[.48,'疾斩一至八段'],[2.4,'现身 / 终结蓄势'],[2.7,'第九斩 / 扩大范围'],[3.15,'回防']],review:2.72,description:'身形隐去后高速斩击九次，第九击释放更大范围刀光；九段分别记录。',mappingNote:'参考 Katana technique 2 的收刀、切入和随势，八次高速刀势按每段0.24秒重映射，终结段另映射同源收势；消失与九段编排为技能扩展。'},
 siphonSlash:{name:'虹吸斩',quality:'传说',group:'刀术技能',ref:'technique3',duration:4.8,fx:'siphon',hit:.7,drainTicks:DRAIN_TICKS,hold:[1.05,3.65],phases:[[0,'收刀预备'],[.7,'刺入'],[1.05,'挑起敌人'],[1.3,'持续虹吸 / 扣血与回血'],[3.65,'抽刀释放'],[4.3,'落地回防']],review:2.35,description:'刺入并挑起面前敌人，维持期间连续扣除敌人生命、回复自身生命；未命中不触发虹吸。',mappingNote:'以朝右 Katana technique 3 的前送持刀为姿态参考；刺入、上挑与持续承载按本角色关节和刀刃接触关系扩展。已检查 Greatsword Impale 视频，但其转身和刺入方向不适合当前侧视，未直接照搬。'}
};
export function expansionReference(id,t){
 if(id==='dash')return Math.min(.5,Math.max(0,(t-.08)/.3*.5));
 if(id==='heavyStrike')return t;
 if(id==='soulGrip')return t<=.6?t/.6:t<1.3?1-(t-.6)/.7*.6:t<2?.4*(1-(t-1.3)/.7):0;
 if(id==='sakuraSlash')return Math.min(t,28/15);
 if(id==='nineSlash'){if(t<.25)return t;const hit=NINE_HITS.find(h=>t<h+.12);if(!hit)return Math.min(1.5,.7+(t-2.82)*.85);const previous=NINE_HITS.indexOf(hit)===0?.25:NINE_HITS[NINE_HITS.indexOf(hit)-1]+.12;return .15+clamp((t-previous)/(hit+.12-previous))*.55;}
 if(id==='siphonSlash')return t<.7?t/.7*.45:t<1.05?.45+(t-.7)/.35*.1:t<3.65?.55:Math.min(28/15,.55+(t-3.65)/1.15*(28/15-.55));
 return null;
}
const angular=new Set(['body','head','frontArm','frontElbow','weapon','backArm','backElbow','backWrist','rootAngle']);
function mix(a,b,u){u=smooth(u);return Object.fromEntries(Object.keys(a).map(k=>{let d=b[k]-a[k];if(angular.has(k))d=((d+180)%360+360)%360-180;return[k,a[k]+d*u];}));}
export function additionalPose(id,t,p){
 if(id==='heavyStrike'&&t>=.45&&t<1.05){const supported=createCutoutPose({...p},[60,-125],-140,[45,150]);const u=t<.6?(t-.45)/.15:t>.9?(1.05-t)/.15:1;p=mix(p,supported,u);}
 if(id==='dash'){if(t<.08)p=mix(sampleReferencePose('walk',0),p,t/.08);if(t>.38)p=mix(p,sampleReferencePose('walk',0),(t-.38)/.55);}
 if(id==='soulGrip'&&t>1.3)p=mix(p,sampleReferencePose('walk',0),(t-1.3)/.7);
 if(id==='sakuraSlash'&&t>28/15)p=mix(p,sampleReferencePose('walk',0),(t-28/15)/.3);
 if(id==='nineSlash'){if(t>=2.4&&t<2.66){p=mix(sampleReferencePose('technique2',expansionReference(id,2.4)),createCutoutPose({...p,body:-8,y:35},[85,-130],-86,[155,-35]),(t-2.4)/.26);}if(t>=2.66){const high=createCutoutPose({...p,body:-8,y:35},[85,-130],-86,[155,-35]),cut=createCutoutPose({...p,body:18,y:68},[180,-25],-8,[145,30]);p=t<2.7?mix(high,cut,(t-2.66)/.04):mix(cut,sampleReferencePose('walk',0),(t-2.8)/.65);}const dx=480*smooth((t-.25)/.15);p={...p,x:p.x+dx,frontFootX:p.frontFootX+dx,backFootX:p.backFootX+dx};}
 if(id==='siphonSlash'){
  const start=sampleReferencePose('technique3',.15),stab=createCutoutPose({...p,body:12,y:65},[185,-25],-4,[150,35]);
  const raised=createCutoutPose({...p,body:-4,y:45},[110,-110],-34,[130,-5]);
  p=t<.7?mix(start,stab,t/.7):t<1.05?mix(stab,raised,(t-.7)/.35):t<3.65?raised:mix(raised,sampleReferencePose('walk',0),(t-3.65)/1.15);
 }
 return fitCutoutFeet(p);
}
export function expansionHitEvents(id){
 if(id==='heavyStrike')return[{time:.35,type:'damage',amount:24,knockdown:true}];
 if(id==='soulGrip')return[{time:.6,type:'pull'},{time:1.3,type:'mark',duration:10,multiplier:1.3},{time:11.3,type:'mark-expire'}];
 if(id==='sakuraSlash')return[{time:.45,type:'damage',amount:12},...PETAL_HITS.map((time,i)=>({time,type:'petal-hit',index:i,amount:4}))];
 if(id==='nineSlash')return NINE_HITS.map((time,i)=>({time,type:'slash-hit',index:i,amount:i===8?20:5,finisher:i===8,range:i===8?1.8:1}));
 if(id==='siphonSlash')return[{time:.7,type:'impale',amount:8},...DRAIN_TICKS.map((time,i)=>({time,type:'drain',index:i,amount:5,heal:4})),{time:3.65,type:'release'}];
 return [];
}
export function collectExpansionEvents(id,from,to,{hitTarget=true}={}){if(!hitTarget)return[];return expansionHitEvents(id).filter(e=>e.time>from&&e.time<=to);}
export function expansionState(id,t,{hitTarget=true}={}){
 let targetX=['heavyStrike','sakuraSlash','nineSlash','siphonSlash'].includes(id)?1050:2300,targetY=0,targetAngle=0;
 let events=hitTarget?expansionHitEvents(id).filter(e=>e.time<=t):[],damage=events.reduce((n,e)=>n+(e.amount??0),0),healed=events.reduce((n,e)=>n+(e.heal??0),0),markRemaining=0,combo=0;
 if(id==='heavyStrike'&&hitTarget&&t>=.35){let u=smooth((t-.35)/.3);targetX+=u*160;targetAngle=Math.PI*.48*u;}
 if(id==='soulGrip'&&hitTarget){targetX=2300-1680*smooth((t-.6)/.7);markRemaining=t>=1.3&&t<11.3?11.3-t:0;}
 if(id==='nineSlash')combo=hitTarget?events.filter(e=>e.type==='slash-hit').length:0;
 const held=id==='siphonSlash'&&hitTarget&&t>=.7&&t<3.65;
 return{targetX,targetY,targetAngle,targetHP:Math.max(0,100-damage),heroHP:Math.min(100,58+healed),damage,healed,markRemaining,damageMultiplier:markRemaining>0?1.3:1,combo,held,heroAlpha:id==='nineSlash'&&t>=.25&&t<2.4?0:1,invulnerable:id==='dash'&&t>=.08&&t<.38,lastHit:events.filter(e=>e.amount).at(-1)?.time??-100};
}
