import {createCutoutPose,fitCutoutFeet as fitFeet,sampleLudoPose,ludoClipData} from './ludo-motion-library.js';
import {solveRig,swordPoints,point} from './original-rig-model.js';
import {sampleWuxiaComboFrame,WUXIA_COMBO_TIMING} from './wuxia-combo-frames.js';

// Independently authored for the original mech rig after frame-by-frame study
// of hsdsz's public, watermarked previews. No source sprites are redistributed.
const PAGE='https://hsdsz.itch.io/wuxia-blademaster-2d-animated-saber-martial-arts-character-pack';
const IMG='https://img.itch.zone/';
const refs={
 rising:{id:'wuxia-rising-cut',label:'Wuxia · 低位上挑（9 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODY0OC5naWY=/original/5tIDgM.gif'},
 thrust:{id:'wuxia-forward-thrust',label:'Wuxia · 跨步前刺（10 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODYwNy5naWY=/original/mEDtSX.gif'},
 chop:{id:'wuxia-overhead-cut',label:'Wuxia · 举刀下劈（10 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODYxNi5naWY=/original/7GUjJc.gif'},
 charge:{id:'wuxia-charged-chop',label:'Wuxia · 蓄力砸地（29 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODY0MC5naWY=/original/z%2FCByj.gif'},
 chain:{id:'wuxia-rise-thrust-chop',label:'Wuxia · 上挑 → 前刺 → 下劈（30 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODYyOC5naWY=/original/7snDlX.gif'},
 aerial:{id:'wuxia-turning-aerial-chain',label:'Wuxia · 转身腾空连斩（28 帧预览）',url:IMG+'aW1hZ2UvNTAwNDgzMy8zMDY1ODYzMy5naWY=/original/tsnfmN.gif'}
};
const D=Math.PI/180,ANGLE=Math.atan2(-682,465)/D,wrap=v=>((v+180)%360+360)%360-180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The free hand follows its forearm and balances the cut below the chin.
function pose(values={},hand=null,blade=null,free=null,depth={}){
 const p=createCutoutPose(values,hand,blade,free,depth);
 if(free)p.backWrist=p.body+p.backArm+p.backElbow;
 return {...p,supportGrip:0};
}
function applySupportGrip(p,fitHolding=false){
 const w=clamp(p.supportGrip??0,0,1);if(!w)return p;
 if(fitHolding){
  const measure=q=>{const m=new Map(solveRig(q).map(n=>[n.id,n])),s=m.get('leftUpperArm').world,h=m.get('rightHand').world,t=point(m.get('sword').world,-70,100);return {h,d:Math.hypot(t.x-s.x,t.y-s.y)};},original=measure(p);
  if(original.d>285){let best=null;for(let x=-180;x<=150;x+=10)for(let y=-160;y<=80;y+=10){if(Math.hypot(x,y)<48||Math.hypot(x,y)>188)continue;const q=createCutoutPose(p,[x,y],null),m=measure(q);if(m.d>285)continue;const cost=(m.h.x-original.h.x)**2+(m.h.y-original.h.y)**2;if(!best||cost<best.cost)best={p:q,cost};}if(best)p=best.p;}
 }
 const map=new Map(solveRig(p).map(n=>[n.id,n])),s=map.get('leftUpperArm').world,h=map.get('leftHand').world;
 const target=point(map.get('sword').world,-70,100),a=map.get('torso').world.a,dx=h.x+(target.x-h.x)*w-s.x,dy=h.y+(target.y-h.y)*w-s.y;
 const result=createCutoutPose(p,null,null,[Math.cos(a)*dx+Math.sin(a)*dy,-Math.sin(a)*dx+Math.cos(a)*dy]);
 result.backWrist=p.backWrist+wrap(p.weapon-p.backWrist)*w;
 return result;
}
const rest=()=>pose(),k=(t,p)=>[t,p];
// Keep the grip in front of this mech's oversized helmet. Hand targets obey
// its own 118 + 72 pixel holding arm, rather than copying a human's bone lengths.
const guard=(v={})=>pose({y:22,body:2,head:-1,...v},[105,85],-3,[70,145],{yaw:4,roll:0});
const low=(v={})=>pose({x:-14,y:58,body:8,head:-4,...v},[105,145],35,[95,140],{yaw:26,fore:4,roll:12});
const upHit=(v={})=>pose({x:30,y:36,body:-4,head:3,...v},[180,-24],-34,[5,185],{yaw:-12,fore:-3,roll:-8});
const upEnd=(v={})=>pose({x:32,y:25,body:-10,head:6,...v},[100,-145],-84,[-20,190],{yaw:-30,fore:-5,roll:-12});
const drawStab=(v={})=>pose({x:-18,y:34,body:-9,head:5,...v},[-30,75],-2,[70,150],{yaw:6,fore:-2,roll:0});
const stab=(v={})=>pose({x:42,y:49,body:16,head:-9,...v},[187,-15],-2,[-35,180],{yaw:3,fore:1,roll:0});
const stabEnd=(v={})=>pose({x:48,y:54,body:18,head:-10,...v},[187,-8],1,[-50,190],{yaw:4,fore:2,roll:0});
// The human preview holds above the head. For this large-helmet / short-arm
// mech, raise the blade beside the helmet with both hands at the lower hilt.
// This keeps the support hand reachable without stretching either arm.
const high=(v={})=>({...pose({x:-26,y:22,...v,body:0,head:0},[-10,-60],-65,[80,145],{yaw:-12,fore:-2,upper:-1,roll:-6}),supportGrip:1});
const downHit=(v={})=>pose({x:37,y:62,body:27,head:-13,...v},[184,-35],-3,[15,190],{yaw:12,fore:3,upper:2,roll:9});
const downEnd=(v={})=>pose({x:43,y:79,body:27,head:-16,...v},[130,124],34,[0,205],{yaw:30,fore:5,roll:15});
const diagonalHit=(v={})=>pose({x:27,y:49,body:16,head:-10,...v},[184,3],9,[10,180],{yaw:14,fore:3,roll:10});
const diagonalEnd=(v={})=>pose({x:32,y:62,body:20,head:-12,...v},[155,105],30,[-20,200],{yaw:28,fore:5,roll:14});
const single=(duration,pre,hit,post,a,b,c)=>[k(0,rest()),k(Math.min(.08,pre*.4),guard()),k(pre,a),k(hit,b),k(post,c),k(duration-.12,guard()),k(duration,rest())];

const tracks={
 normal1:single(.72,.19,.3,.4,low(),upHit(),upEnd()),
 normal2:single(.78,.18,.33,.44,drawStab(),stab(),stabEnd()),
 normal3:single(.88,.28,.42,.54,high({body:-9,y:25}),diagonalHit(),diagonalEnd()),
 normal4:single(1.35,.57,.78,.94,high(),downHit(),downEnd()),
 lightAttack:single(.72,.12,.23,.32,low({x:-6,y:35,body:4}),upHit({x:18,y:25,body:2}),upEnd({x:20,y:20,body:-4})),
 heavyAttack:[k(0,rest()),k(.16,guard()),k(.46,high()),k(.87,high({x:-32,y:35,body:-18})),k(.96,high({x:-12,y:43,body:-4})),k(1.04,downHit({x:46,y:73,body:27})),k(1.2,downEnd({x:50,y:89,body:30})),k(1.6,guard({x:14,y:30})),k(1.95,rest())],
 attack:single(1.5,.44,.59,.75,high(),downHit(),downEnd()),
 // The blade never returns to idle between strikes: lift -> withdraw with
 // the point aimed forward -> thrust -> circle up beside the helmet -> chop.
 combo3:[k(0,rest()),k(.12,guard()),k(.25,low()),k(.4,upHit()),k(.51,upEnd()),k(.7,drawStab()),k(.86,stab()),k(1.02,stabEnd()),k(1.3,high()),k(1.64,high({x:-28,y:32,body:-17})),k(1.78,downHit()),k(1.96,downEnd()),k(2.42,guard()),k(2.8,rest())],
 normalCombo4:[k(0,rest()),k(.09,guard()),k(.19,low()),k(.3,upHit()),k(.42,upEnd()),k(.65,drawStab()),k(.81,stab()),k(.95,stabEnd()),k(1.25,high({body:-9,y:25})),k(1.44,diagonalHit()),k(1.58,diagonalEnd()),k(1.92,high()),k(2.26,high({y:30,body:-17})),k(2.42,downHit()),k(2.58,downEnd()),k(2.84,guard()),k(2.99,rest())],
 referenceGroundCombo:[k(0,rest()),k(.22,guard({y:38})),k(.4,low({y:82})),k(.56,upHit({y:44})),k(.7,upEnd()),k(.86,drawStab()),k(1.02,stab()),k(1.16,stabEnd()),k(1.4,high()),k(1.57,high({y:35,body:-17})),k(1.74,downHit({y:78})),k(1.9,downEnd({y:95})),k(2.24,guard()),k(2.5,rest())]
};
const travel=(p,d)=>({...p,x:p.x+d,frontFootX:p.frontFootX+d,backFootX:p.backFootX+d});
tracks.referenceDashThrust=[[0,rest(),0],[.2,drawStab({y:40}),0],[.35,drawStab({y:50,body:2}),0],[.49,drawStab({y:45,body:12}),190],[.65,stab(),390],[.76,stabEnd(),440],[.94,guard({y:45}),460],[1.2,guard(),460],[1.5,rest(),460]].map(([t,p,d])=>k(t,travel(p,d)));
tracks.dashAttack=[[0,rest(),0],[.16,guard({y:35}),0],[.36,low({y:50,body:20}),110],[.57,low({y:48}),350],[.711,upHit({x:15,y:44}),445],[.86,upEnd({x:15,y:35}),480],[1.2,guard(),480],[1.65,rest(),480]].map(([t,p,d])=>k(t,travel(p,d)));
tracks.referenceJumpSlash=[[0,rest(),0],[.2,guard({y:80}),0],[.34,high({y:42}),0],[.55,high({frontFootX:-115,frontFootY:-115,backFootX:135,backFootY:-90}),65],[.76,high({frontFootX:-130,frontFootY:-130,backFootX:150,backFootY:-105}),130],[.92,high({x:0,y:35,body:-3,frontFootX:-70,frontFootY:-65,backFootX:90,backFootY:-50}),165],[1.08,diagonalHit({y:55,frontFootY:-15,backFootY:-10}),205],[1.18,downHit({x:15,y:80}),220],[1.32,downEnd({x:15,y:98}),220],[1.62,guard({y:45}),220],[1.91,guard({y:20}),220],[2.15,rest(),220]].map(([t,p,d])=>k(t,travel(p,d)));
// Shield timings and success gating stay intact; replace only the counter cut.
tracks.parryCounter=[0,.2,.32,.46,.58].map(t=>k(t,{...pose(),...sampleLudoPose('shieldParry',t)})).concat([k(.72,guard({shield:.4,body:-6})),k(.84,drawStab()),k(1,stab({x:45,body:20})),k(1.15,stabEnd({x:48,body:22})),k(1.49,guard()),k(1.8,rest())]);

// Monotone cubic Hermite passes through the contact poses with continuous
// velocity. Smoothstep on every segment used to stop the sword at every key.
const angular=new Set(['body','head','frontArm','frontElbow','weapon','backArm','backElbow','backWrist','frontFootAngle','backFootAngle','rootAngle']);
function compile(keys){
 const times=keys.map(k=>k[0]),fields={};
 for(const name of Object.keys(keys[0][1])){
  const v=keys.map(k=>k[1][name]);if(angular.has(name))for(let i=1;i<v.length;i++)v[i]=v[i-1]+wrap(v[i]-v[i-1]);
  const h=times.slice(1).map((t,i)=>t-times[i]),s=h.map((dt,i)=>(v[i+1]-v[i])/dt),m=v.map(()=>0);
  for(let i=1;i<v.length-1;i++)if(s[i-1]*s[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/s[i-1]+b/s[i]);}
  fields[name]={v,m};
 }
 return {times,fields};
}
const curves=Object.fromEntries(Object.entries(tracks).map(([id,keys])=>[id,compile(keys)]));
function sample(id,time){
 const {times,fields}=curves[id],t=clamp(Number.isFinite(time)?time:0,0,times.at(-1));
 let i=times.findIndex((v,j)=>j>0&&t<=v);if(i<0)i=times.length-1;
 const h=times[i]-times[i-1],u=(t-times[i-1])/h,u2=u*u,u3=u2*u;
 return Object.fromEntries(Object.entries(fields).map(([name,{v,m}])=>[name,(2*u3-3*u2+1)*v[i-1]+(u3-2*u2+u)*h*m[i-1]+(-2*u3+3*u2)*v[i]+(u3-u2)*h*m[i]]));
}
export function sampleWuxiaPose(id,time){
 if(!tracks[id])return sampleLudoPose(id,time);
 const p=id==='combo3'?sampleWuxiaComboFrame(time,pose,fitFeet,applySupportGrip):fitFeet(sample(id,time));
 if(id==='referenceJumpSlash'){const u=(clamp(time,0,2.15)-.34)/.84;p.rootY=u>0&&u<1?-4*330*u*(1-u):0;}
 const blade=swordPoints(solveRig(p));
 if(blade.tip.y>-55&&blade.tip.y>blade.grip.y){const a=Math.atan2(blade.tip.y-blade.grip.y,blade.tip.x-blade.grip.x),limit=Math.asin(clamp((-55-blade.grip.y)/Math.hypot(465,682),-1,1));p.weapon=(Math.cos(a)>=0?limit:Math.PI-limit)/D-ANGLE-p.rootAngle;}
 return Object.fromEntries(Object.entries(id==='combo3'?p:applySupportGrip(p)).filter(([name])=>!['upper','fore','yaw','roll'].includes(name)).map(([name,value])=>[name,angular.has(name)?wrap(value):value]));
}
export const WUXIA_REFERENCES={normal1:[refs.rising],normal2:[refs.thrust],normal3:[refs.chop],normal4:[refs.charge],normalCombo4:[refs.chain,refs.charge],lightAttack:[refs.rising],heavyAttack:[refs.charge],attack:[refs.chop],combo3:[refs.chain],referenceGroundCombo:[refs.chain],referenceDashThrust:[refs.thrust],referenceJumpSlash:[refs.aerial,refs.chop],dashAttack:[refs.rising],parryCounter:[refs.thrust]};
const labels={normal1:['低位沉身','上挑切入','刀锋上提'],normal2:['刀尖朝前 / 撤肘','跨步前刺','前送随势'],normal3:['头侧举刀','斜劈切入','刀尖压低'],normal4:['双手合握 / 举刀蓄势','沉身重劈','压刀收势'],normalCombo4:['合手握刀 / 终结蓄势','第四段 / 重劈','压刀收势'],lightAttack:['低位短蓄势','快速上挑','提刀回防'],heavyAttack:['双手合握 / 举刀蓄力','沉身重劈','压刀稳身'],attack:['双手合握 / 头侧举刀','下劈切入','压刀收势'],combo3:['合手握刀 / 终结蓄势','第三段 / 下劈','压刀收势'],referenceGroundCombo:['沉身低架','第三段 / 下劈','屈膝随势'],referenceDashThrust:['收肘瞄准','蹬地前刺','制动回防'],referenceJumpSlash:['腾空举刀','落地劈斩','屈膝缓冲'],dashAttack:['低位蓄刀','突进上挑','提刀制动'],parryCounter:['收肘反击','直线反刺','抽刀回防']};
export function wuxiaClipData(id,duration){
 const base=ludoClipData(id,duration);if(!tracks[id])return base;
 if(id==='combo3')return {...base,duration:1.2,frameTiming:WUXIA_COMBO_TIMING,keyTimes:Array.from({length:31},(_,i)=>i*.04),poseStages:[.72,.76,.84],phases:[[0,'预备'],[.04,'低位收刀'],[.12,'上挑'],[.24,'转身撤刀'],[.32,'前刺'],[.52,'收刀合手'],[.56,'双手握刀'],[.64,'腾空举刀'],[.76,'下劈'],[.84,'压刀随势'],[1.04,'收势']],motionReference:{id,name:'Wuxia Blademaster · 30 帧同步三连击',url:PAGE,mode:'frame-by-frame-reference',presets:WUXIA_REFERENCES[id],revision:4,scope:'30 帧、每帧 40ms；姿势按机甲自身骨长适配'},depthTrack:[[0,{upper:0,fore:0,yaw:0,roll:0}],[1.2,{upper:0,fore:0,yaw:0,roll:0}]],note:'参考 30 帧逐帧编排，总时长 1.20s。第 14–18 帧合手握刀；GIF 中的停留帧保留，不额外增加命中停顿。'};
 const stages=base.poseStages,phases=[[0,'准备 / 持刀'],...stages.map((t,i)=>[t,labels[id][i]]),[duration,'收势 / 回到原图站姿']];
 const hits=id==='normalCombo4'?[[.3,'第一段 / 上挑'],[.81,'第二段 / 前刺'],[1.44,'第三段 / 斜劈']]:id==='combo3'?[[.4,'第一段 / 上挑'],[.86,'第二段 / 前刺']]:id==='referenceGroundCombo'?[[.56,'第一段 / 上挑'],[1.02,'第二段 / 前刺']]:[];
 phases.push(...hits);phases.sort((a,b)=>a[0]-b[0]);
 return {...base,keyTimes:tracks[id].map(k=>k[0]),phases,motionReference:{id,name:'Wuxia Blademaster · '+WUXIA_REFERENCES[id].map(r=>r.label).join(' / '),url:PAGE,mode:'visual-reference-keyposes',presets:WUXIA_REFERENCES[id],revision:3,interpolation:'monotone-cubic',scope:'公开预览的关键姿势适配；不是作者的源动画数据'},depthTrack:tracks[id].map(([t,p])=>[t,Object.fromEntries(['upper','fore','yaw','roll'].map(n=>[n,n==='yaw'?clamp(p[n]??0,-18,24):p[n]??0]))]),note:'按 Wuxia 公开持刀动图重排起刀、刀尖轨迹和随挥。上挑接撤肘前刺，再合手握住刀柄下端，头侧举刀下劈；按机甲自身骨长适配。未提供源动作的类别保留原版本。'};
}
