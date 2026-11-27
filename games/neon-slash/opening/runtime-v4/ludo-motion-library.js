import {RIG_HULLS} from './original-rig-hulls.js';
import {samplePose as basePose,solveRig,point,swordPoints} from './original-rig-model.js';

// Visual references, not extracted/redistributed Ludo animation data. Poses are
// authored for this cutout's own joints and its readable right-facing silhouette.
const REST=basePose('idle',0),D=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
const angleFields=new Set(['body','head','frontArm','frontElbow','weapon','backArm','backElbow','backWrist','frontFootAngle','backFootAngle','rootAngle']);
const wrap=v=>((v+180)%360+360)%360-180;
const SWORD_ANGLE=Math.atan2(-682,465)/D;
const zeroDepth={upper:0,fore:0,yaw:0,roll:0};

function armIK(target,upper,lower,bend=1){
 const a=Math.hypot(...upper),b=Math.hypot(...lower),d=clamp(Math.hypot(...target),Math.abs(a-b)+.01,a+b-.01);
 const direction=Math.atan2(target[1],target[0]),u=direction+bend*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
 const end=[Math.cos(direction)*d,Math.sin(direction)*d],elbow=[Math.cos(u)*a,Math.sin(u)*a];
 const f=Math.atan2(end[1]-elbow[1],end[0]-elbow[0]);
 return [wrap((u-Math.atan2(upper[1],upper[0]))/D),wrap((f-u-Math.atan2(lower[1],lower[0])+Math.atan2(upper[1],upper[0]))/D)];
}

function pose(values={},hand=null,blade=null,free=null,depth={}){
 const p={...REST,...values};
 if(hand)[p.frontArm,p.frontElbow]=armIK(hand,[27,115],[54,47]);
 if(free)[p.backArm,p.backElbow]=armIK(free,[-91,116],[115,80]);
 if(blade!==null)p.weapon=blade-SWORD_ANGLE;
 return {...p,upper:0,fore:0,yaw:0,roll:0,...depth};
}
const ready=(v={})=>pose({y:18,body:1,head:-1,...v},[115,35],-32,[170,-25]);
const wind=(v={})=>pose({x:-20,y:22,body:-11,head:8,...v},[-95,60],-140,[145,20],{yaw:-18,fore:-4,upper:-3,roll:-6});
const sweep=(v={})=>pose({x:25,y:38,body:12,head:-8,...v},[178,-20],-8,[165,-35],{yaw:12,fore:3,upper:2,roll:5});
const sweepEnd=(v={})=>pose({x:28,y:45,body:17,head:-11,...v},[150,86],22,[160,-30],{yaw:18,fore:5,upper:3,roll:7});
const backWind=(v={})=>pose({x:18,y:45,body:12,head:-8,...v},[132,100],38,[160,-35],{yaw:17,fore:4,roll:6});
const backCut=(v={})=>pose({x:8,y:28,body:-7,head:5,...v},[176,-45],-20,[155,-45],{yaw:-10,fore:-3,roll:-5});
const backEnd=(v={})=>pose({x:0,y:24,body:-12,head:8,...v},[65,-165],-88,[160,-30],{yaw:-18,fore:-4,roll:-6});
// This mech's large helmet and short holding arm need the raised grip beside
// the helmet. The blade clears its silhouette instead of slicing through it.
const highWind=(v={})=>pose({x:-22,y:18,body:-12,head:8,...v},[95,-138],-88,[165,-35],{yaw:-12,fore:-3,upper:-2,roll:-4});
const chop=(v={},blade=-5)=>pose({x:25,y:56,body:19,head:-12,...v},[180,-35],blade,[175,-45],{yaw:8,fore:2,upper:2,roll:4});
const chopEnd=(v={})=>pose({x:27,y:67,body:23,head:-15,...v},[145,105],22,[165,-30],{yaw:14,fore:3,roll:5});
const diagonal=(v={})=>pose({x:20,y:40,body:14,head:-9,...v},[180,5],10,[160,-40],{yaw:8,fore:2,roll:4});
const lowWind=(v={})=>pose({x:-12,y:65,body:8,head:-5,...v},[92,150],38,[160,-25],{yaw:12,fore:4,roll:5});
const rise=(v={})=>pose({x:20,y:28,body:-5,head:4,...v},[172,-50],-28,[165,-35],{yaw:-9,fore:-2,roll:-4});
const thrust=(v={})=>pose({x:32,y:42,body:13,head:-8,...v},[187,-12],0,[140,15],{yaw:3,fore:1,roll:0});

function interpolate(keys,time){
 const t=clamp(Number.isFinite(time)?time:0,0,keys.at(-1)[0]);
 let i=keys.findIndex((k,j)=>j>0&&t<=k[0]);if(i<0)i=keys.length-1;
 const [ta,a]=keys[i-1],[tb,b]=keys[i],u=smooth((t-ta)/(tb-ta));
 return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(angleFields.has(k)?wrap(b[k]-a[k]):b[k]-a[k])*u]));
}
const k=(t,p)=>[t,p],r=()=>pose();
const single=(duration,pre,hit,post,a,b,c)=>[k(0,r()),k(Math.min(.09,pre*.45),ready()),k(pre,a),k(hit,b),k(post,c),k(duration-.13,ready()),k(duration,r())];
const tracks={
 normal1:single(.72,.19,.3,.4,wind(),sweep(),sweepEnd()),
 normal2:single(.78,.18,.33,.44,backWind(),backCut(),backEnd()),
 normal3:single(.88,.28,.42,.54,highWind({y:24,body:-7}),diagonal(),sweepEnd({y:48})),
 normal4:single(1.35,.57,.78,.94,highWind(),chop(),chopEnd()),
 lightAttack:single(.72,.12,.23,.32,wind({body:-6,x:-8,y:15}),sweep({x:15,y:25,body:8}),sweepEnd({x:18,y:30,body:10})),
 heavyAttack:[k(0,r()),k(.18,ready()),k(.46,highWind()),k(.87,highWind({x:-26,y:30,body:-15,head:10})),k(1.04,chop({x:38,y:66,body:22})),k(1.2,chopEnd({x:40,y:77,body:25})),k(1.6,ready({x:12,y:28})),k(1.95,r())],
 attack:single(1.5,.44,.59,.75,highWind(),chop(),chopEnd()),
 normalCombo4:[k(0,r()),k(.09,ready()),k(.19,wind()),k(.3,sweep()),k(.42,sweepEnd()),k(.65,backWind()),k(.81,backCut()),k(.95,backEnd()),k(1.25,highWind({body:-7,y:24})),k(1.44,diagonal()),k(1.58,sweepEnd({y:48})),k(1.88,ready({y:30})),k(2.12,highWind()),k(2.26,highWind({y:26,body:-15})),k(2.42,chop()),k(2.58,chopEnd()),k(2.84,ready()),k(2.99,r())],
 combo3:[k(0,r()),k(.12,ready()),k(.25,wind()),k(.4,sweep()),k(.51,sweepEnd()),k(.7,backWind()),k(.86,backCut()),k(1.02,backEnd()),k(1.26,ready({y:28})),k(1.5,highWind()),k(1.64,highWind({y:25,body:-15})),k(1.78,chop()),k(1.96,chopEnd()),k(2.42,ready()),k(2.8,r())],
 referenceGroundCombo:[k(0,r()),k(.22,lowWind()),k(.4,lowWind({y:82})),k(.56,rise()),k(.7,backEnd()),k(.86,wind({y:38})),k(1.02,sweep()),k(1.16,sweepEnd()),k(1.4,highWind()),k(1.57,highWind({y:28})),k(1.74,chop({y:72})),k(1.9,chopEnd({y:80})),k(2.24,ready()),k(2.5,r())]
};

function travelPose(p,distance){return {...p,x:p.x+distance,frontFootX:p.frontFootX+distance,backFootX:p.backFootX+distance};}
function translated(keys){return keys.map(([t,p,d])=>[t,travelPose(p,d)]);}
tracks.dash=translated([[0,r(),0],[.12,pose({x:-10,y:32,body:8,head:-4},[60,140],-150,[90,140]),0],[.25,pose({y:40,body:24,head:-13,frontFootX:-70,frontFootY:-40,backFootX:135,backFootY:-25},[20,165],-158,[80,90]),70],[.44,pose({y:38,body:25,head:-14,frontFootX:-80,frontFootY:-50,backFootX:125,backFootY:-25},[35,160],-160,[90,100]),300],[.6,ready({y:54,body:13,frontFootX:35,backFootX:45}),400],[.78,ready({y:24}),420],[.95,r(),420]]);
tracks.dashAttack=translated([[0,r(),0],[.16,ready({y:32,body:10}),0],[.36,pose({y:44,body:20,head:-10,frontFootX:-65,frontFootY:-35,backFootX:120,backFootY:-20},[-60,135],-145,[125,70],{yaw:-16}),110],[.57,wind({y:35,body:3}),350],[.711,sweep({x:15,y:44,body:18}),445],[.86,sweepEnd({x:15,y:55,body:22}),480],[1.2,ready({y:28}),480],[1.65,r(),480]]);
tracks.referenceDashThrust=translated([[0,r(),0],[.2,pose({y:38,body:8,head:-5},[-20,65],-3,[155,0]),0],[.35,pose({y:48,body:18,head:-10,frontFootX:-40,backFootX:85},[-10,75],-2,[145,50]),0],[.49,pose({y:40,body:20,head:-12,frontFootX:-50,frontFootY:-30,backFootX:90,backFootY:-25},[110,5],0,[150,50]),190],[.65,thrust(),390],[.76,thrust({x:15,y:50}),440],[.94,ready({y:48,body:8}),460],[1.2,ready({y:20}),460],[1.5,r(),460]]);
tracks.referenceJumpSlash=translated([[0,r(),0],[.2,ready({y:80,body:9,frontFootX:-25,backFootX:30}),0],[.34,highWind({y:40}),0],[.55,highWind({y:25,frontFootX:-115,frontFootY:-115,backFootX:135,backFootY:-90}),65],[.76,highWind({y:20,body:-9,frontFootX:-130,frontFootY:-130,backFootX:150,backFootY:-105}),130],[.92,highWind({y:30,body:-3,frontFootX:-70,frontFootY:-65,backFootX:90,backFootY:-50}),165],[1.08,diagonal({y:50,body:15,frontFootY:-15,backFootY:-10}),205],[1.18,chop({x:15,y:76,body:23},24),220],[1.32,chopEnd({x:15,y:95,body:25}),220],[1.62,ready({y:45}),220],[1.91,ready({y:16}),220],[2.15,r(),220]]);

const block=(v={})=>pose({y:30,body:-5,head:3,...v},[115,-75],-65,[200,-45]);
const shield=(v={})=>pose({y:34,body:-4,head:3,shield:1,...v},[100,75],-28,[245,-12]);
const deflect=(v={})=>pose({x:12,y:38,body:5,head:-3,shield:1,...v},[105,70],-25,[255,-35]);
tracks.shield=[k(0,r()),k(.18,ready()),k(.46,shield({shield:.8})),k(.62,shield()),k(1.25,shield({y:37,body:-5})),k(1.5,ready({shield:.15})),k(1.8,r())];
tracks.shieldParry=[k(0,r()),k(.2,shield({shield:.7})),k(.32,shield()),k(.46,shield({x:-14,y:43,body:-10,head:6})),k(.58,deflect()),k(.78,deflect({shield:.75})),k(1.06,ready({shield:.1})),k(1.45,r())];
tracks.parryCounter=[...tracks.shieldParry.filter(([t])=>t<=.58),k(.72,ready({shield:.4,body:-6})),k(.84,pose({x:-8,y:28,body:-8,head:5},[-20,45],-2,[200,-20])),k(1,thrust({x:40,y:45,body:18,shield:0})),k(1.15,thrust({x:43,y:48,body:20})),k(1.49,ready()),k(1.8,r())];
tracks.guard=[k(0,r()),k(.24,block()),k(.5,block()),k(.67,block({x:-22,y:40,body:-12,head:7})),k(.83,block()),k(1.1,ready()),k(1.4,r())];
tracks.jab=[k(0,r()),k(.1,block({y:20})),k(.19,pose({x:-8,y:24,body:-4,head:3},[105,-70],-40,[140,-55])),k(.29,pose({x:25,y:38,body:15,head:-9,backWrist:-5},[110,-65],-40,[277,-35])),k(.34,pose({x:25,y:38,body:15,head:-9,backWrist:-5},[110,-65],-40,[277,-35])),k(.48,block({y:28})),k(.8,r())];
tracks.heavyPunch=[k(0,r()),k(.14,block()),k(.32,pose({x:-25,y:32,body:-14,head:9},[-65,85],-10,[185,-60])),k(.43,pose({x:-25,y:38,body:-15,head:9},[-75,75],-10,[185,-65])),k(.57,pose({x:50,y:65,body:24,head:-14},[155,-105],-5,[175,-60])),k(.7,pose({x:53,y:70,body:26,head:-15},[165,-65],-5,[170,-55])),k(.98,block({x:10,y:30})),k(1.35,r())];
tracks.kick=[k(0,r()),k(.16,block({y:30})),k(.33,block({x:-18,y:35,body:-12,head:6,frontFootX:-90,frontFootY:-240,frontFootAngle:-22})),k(.48,block({x:-22,y:45,body:-15,head:8,frontFootX:15,frontFootY:-290,frontFootAngle:-28})),k(.56,block({x:-20,y:48,body:-17,head:9,frontFootX:75,frontFootY:-300,frontFootAngle:-30})),k(.66,block({x:-20,y:48,body:-17,head:9,frontFootX:75,frontFootY:-300,frontFootAngle:-30})),k(.86,block({x:-16,y:40,body:-9,head:5,frontFootX:-90,frontFootY:-205,frontFootAngle:-16})),k(1.08,block({y:26,frontFootY:-15})),k(1.3,r())];
tracks.hit=[k(0,r()),k(.07,pose({x:-20,y:22,body:-12,head:-5},[60,135],-40,[80,150])),k(.18,pose({x:-35,y:38,body:-23,head:-12},[25,155],-40,[25,185])),k(.34,pose({x:-30,y:45,body:-16,head:-7},[40,145],-40,[50,165])),k(.6,ready({x:-12,y:27,body:-5})),k(.95,r())];
tracks.knockdown=[k(0,r()),k(.16,pose({x:-22,y:22,body:-18,head:-8},[30,150],-35,[35,190])),k(.38,pose({x:-70,y:70,rootAngle:-30,body:-12,head:-6,frontFootX:-25,backFootX:40},[40,155],-35,[10,180])),k(.72,pose({x:-125,y:95,rootAngle:-79,body:-6,head:3,frontFootX:-325,frontFootY:140,backFootX:125,backFootY:130},[85,80],-35,[130,65])),k(.98,pose({x:-125,y:95,rootAngle:-84,body:-4,head:5,frontFootX:-325,frontFootY:140,backFootX:125,backFootY:130},[85,80],-35,[130,65])),k(1.3,pose({x:-125,y:100,rootAngle:-84,body:-4,head:5,frontFootX:-325,frontFootY:140,backFootX:125,backFootY:130},[85,80],-35,[130,65])),k(1.58,pose({x:-95,y:100,rootAngle:-48,body:15,head:-7,frontFootX:-40,backFootX:80},[85,130],-35,[230,65])),k(1.96,pose({x:-40,y:110,rootAngle:-12,body:19,head:-10,frontFootX:-35,backFootX:65},[120,80],-35,[225,10])),k(2.3,block({x:-8,y:42})),k(2.8,r())];

function fitFeet(p){
 // Reachable targets, fixed bone lengths. All movement is joint rotation.
 for(const leg of [{hip:-73,dy:278,dx:-320,u:Math.hypot(-153,165),l:Math.hypot(-94,113),side:'back'},{hip:73,dy:274,dx:270,u:Math.hypot(105,121),l:Math.hypot(92,153),side:'front'}]){
  const x=p[leg.side+'FootX'],y=p[leg.side+'FootY'],dx=leg.dx+x-p.x-leg.hip,max=leg.u+leg.l-.003;
  if(Math.abs(dx)<max)p.y=Math.max(p.y,leg.dy+y-Math.sqrt(max*max-dx*dx));
 }
 return p;
}
export {pose as createCutoutPose,fitFeet as fitCutoutFeet};
function gait(action,time){
 const running=action==='run',duration=running?.9:1.28,theta=clamp(time,0,duration)/duration*Math.PI*2;
 const s=Math.sin(theta),c=Math.cos(theta),liftFront=Math.max(0,-s)**2,liftBack=Math.max(0,s)**2;
 const p=pose({y:(running?-20:-45)+(running?10:4)*Math.cos(theta*2),body:(running?15:4)+(running?2:1)*s,head:running?-8-s:-2,
  frontFootX:-170+(running?120:70)*c,backFootX:210-(running?120:70)*c,
  frontFootY:-(running?125:48)*liftFront,backFootY:-(running?125:48)*liftBack,
  frontFootAngle:-18*liftFront,backFootAngle:15*liftBack,backFootFacing:1},[105+10*s,70+12*c],running?-25:-38,[125+25*s,30-40*s],{yaw:3*s,fore:s});
 return Object.fromEntries(Object.entries(fitFeet(p)).filter(([key])=>!['upper','fore','yaw','roll'].includes(key)));
}
export function sampleLudoPose(action,time){
 if(action==='idle'){const t=clamp(time,0,2.8),s=Math.sin(t/2.8*Math.PI*2);return {...REST,y:3.5*s,body:.65*s,head:-.8*s,frontArm:1.3*s,backArm:-1.2*s,weapon:1.6*s};}
 if(action==='walk'||action==='run')return gait(action,Number.isFinite(time)?time:0);
 const keys=tracks[action];if(!keys)return basePose(action,time);
 const p=fitFeet(interpolate(keys,time));
 if(action==='referenceJumpSlash'){const u=(clamp(time,0,2.15)-.34)/(.84);p.rootY=u>0&&u<1?-4*330*u*(1-u):0;}
 if(action==='knockdown'){
  const nodes=solveRig({...p,rootY:0});let bottom=-Infinity;
  for(const n of nodes){if(!n.part||n.part==='sword')continue;for(const [x,y]of RIG_HULLS[n.id]??[[0,0],[n.w,n.h]])bottom=Math.max(bottom,point(n.world,x-n.w*n.ax,y-n.h*n.ay).y);}
  p.rootY=Math.min(0,14-bottom);
 }
 if(!['jab','heavyPunch','kick','guard','hit','knockdown'].includes(action)){
  const blade=swordPoints(solveRig(p));
  if(blade.tip.y>-55&&blade.tip.y>blade.grip.y){
   const direction=Math.atan2(blade.tip.y-blade.grip.y,blade.tip.x-blade.grip.x),limit=Math.asin(clamp((-55-blade.grip.y)/Math.hypot(465,682),-1,1));
   const corrected=Math.cos(direction)>=0?limit:Math.PI-limit;p.weapon=corrected/D-SWORD_ANGLE-p.rootAngle;
  }
 }
 return Object.fromEntries(Object.entries(p).filter(([key])=>!['upper','fore','yaw','roll'].includes(key)));
}
export function ludoDepth(action,time){
 if(!tracks[action])return {...zeroDepth};
 const p=interpolate(tracks[action],time);
 return Object.fromEntries(Object.keys(zeroDepth).map(key=>[key,p[key]??0]));
}

const weapons='https://ludo.ai/tools/animation-presets/weapons',combat='https://ludo.ai/tools/animation-presets/combat',movement='https://ludo.ai/tools/animation-presets/movement',poses='https://ludo.ai/tools/animation-presets/poses';
const ref=(page,id,label)=>({id,label,url:page+'#preset-'+id});
const H=ref(weapons,'1h_slash_horizontal_wide','1H Slash (Wide Horizontal)'),B=ref(weapons,'1h_backhand_strike','1H Backhand Strike'),C=ref(weapons,'1h_slash_diagonal','1H Slash (Diagonal)'),O=ref(weapons,'1h_slash_overhead','1H Slash (Overhead)'),T=ref(weapons,'1h_thrust','1H Thrust');
export const LUDO_REFERENCES={
 normal1:[H],normal2:[B],normal3:[C],normal4:[O],normalCombo4:[H,B,C,O],lightAttack:[C],heavyAttack:[O],attack:[ref(weapons,'sword_attack_quaternius','Sword Attack (Advancing)'),O],combo3:[ref(weapons,'1h_two_hit_combo','1H Two-Hit Combo'),O],
 referenceGroundCombo:[ref(weapons,'sword_uppercut_quaternius','Sword Launcher'),H,O],referenceDashThrust:[T,ref(weapons,'sword_dash_quaternius','Sword Dash Attack')],referenceJumpSlash:[ref(weapons,'1h_jump_smash','1H Jump Smash (Short)'),ref(movement,'jump_full','Jump (Full Arc)')],
 idle:[ref(weapons,'idle_1h_sword','Sword Idle (1H)')],walk:[ref(weapons,'walk_blade_1h','Walk (One-Handed Blade)')],run:[ref(weapons,'run_blade_1h','Run (One-Handed Blade)')],dash:[ref(movement,'dash_phase','Dash / Phase'),ref(weapons,'sprint_blade_1h','Sprint (One-Handed Blade)')],dashAttack:[ref(weapons,'sword_dash_quaternius','Sword Dash Attack'),H],
 shield:[ref(weapons,'idle_sword_shield','Sword & Shield Idle')],shieldParry:[ref(weapons,'block_impact','Block Impact'),ref(combat,'parry','Parry')],parryCounter:[ref(combat,'parry','Parry'),ref(weapons,'1h_riposte','1H Riposte (Counter)')],
 jab:[ref(combat,'punch_jab','Punch (Jab)')],heavyPunch:[ref(combat,'punch_cross','Punch (Cross)')],kick:[ref(combat,'kick_front','Kick (Front Snap)')],guard:[ref(combat,'block_start_hold','Block (Start & Hold)')],hit:[ref(combat,'hit_chest_quaternius','Hit Reaction Chest')],knockdown:[ref(combat,'knockdown','Knockdown'),ref(poses,'get_up_back','Get Up from Back')]
};
const stages={normal1:[.19,.3,.4],normal2:[.18,.33,.44],normal3:[.28,.42,.54],normal4:[.57,.78,.94],normalCombo4:[2.26,2.42,2.58],lightAttack:[.12,.23,.32],heavyAttack:[.87,1.04,1.2],attack:[.44,.59,.75],combo3:[1.64,1.78,1.96],referenceGroundCombo:[.4,1.74,1.9],referenceDashThrust:[.35,.65,.94],referenceJumpSlash:[.76,1.18,1.62],idle:[.7,1.4,2.1],walk:[0,.32,.96],run:[0,.225,.675],dash:[.12,.44,.78],dashAttack:[.57,.711,.86],shield:[.46,.8,1.5],shieldParry:[.32,.46,.78],parryCounter:[.84,1,1.15],jab:[.19,.29,.48],heavyPunch:[.43,.57,.98],kick:[.33,.56,.86],guard:[.24,.67,1.1],hit:[.07,.18,.6],knockdown:[.38,.98,1.96]};
const phaseLabels={normal1:['转肩起手','横斩命中','随势收刀'],normal2:['低位收刀','反向回斩','高位随势'],normal3:['肩上起刀','斜斩命中','压刀随势'],normal4:['头侧高举刀','跨步下劈','压身收势'],normalCombo4:['终结蓄力','四段命中 / 过顶下劈','压刀收势'],lightAttack:['短起手','轻斩命中','快速回防'],heavyAttack:['高举刀 / 延长蓄力','重斩命中 / 全身下压','稳住刀势'],attack:['高举刀','下劈命中','压刀收势'],combo3:['终结举刀','三段命中 / 下劈','随势收刀'],referenceGroundCombo:['低位蓄力','下劈终结','压刀收势'],referenceDashThrust:['蹬地启动','突刺命中','制动回防'],referenceJumpSlash:['空中举刀','落地劈斩','屈膝缓冲'],idle:['待机 / 重心呼吸','待机 / 重心呼吸','待机 / 重心呼吸'],walk:['前脚着地','后腿前摆','前腿前摆'],run:['前脚着地','后腿前摆','前腿前摆'],dash:['压低重心','蹬地突进','制动停稳'],dashAttack:['转肩收刀','突进横斩','随势制动'],shield:['抬臂起盾','持盾防守','放松回防'],shieldParry:['举盾待击','接触弹反','外推卸力'],parryCounter:['收刀反击','反刺命中','抽刀回防'],jab:['收拳护脸','前手刺拳','收拳回防'],heavyPunch:['后手蓄力','转腰送肩 / 重拳命中','收拳回防'],kick:['提膝蓄力','前蹬命中','屈膝收腿'],guard:['双臂起架','承击缓冲','放松回防'],hit:['受击后撤','胸肩后仰','屈膝回稳'],knockdown:['失衡后倒','落地停留','支撑起身']};
export function ludoClipData(id,duration){
 const presets=LUDO_REFERENCES[id];if(!presets)return {};
 const keys=tracks[id],keyTimes=keys?.map(k=>k[0])??Array.from({length:9},(_,i)=>duration*i/8);
 const s=stages[id],labels=phaseLabels[id],phases=[[0,id==='idle'?'待机 / 重心呼吸':'准备 / 调整重心'],...s.map((t,i)=>[t,labels[i]]),[duration,['idle','walk','run'].includes(id)?'循环 / 衔接下一步':'回到站姿']];
 if(id==='normalCombo4')phases.splice(1,0,[.3,'一段命中 / 横斩'],[.81,'二段命中 / 回斩'],[1.44,'三段命中 / 斜斩']);
 if(id==='combo3')phases.splice(1,0,[.4,'一段命中 / 起手斩'],[.86,'二段命中 / 回斩']);
 if(id==='referenceGroundCombo')phases.splice(1,0,[.56,'一段命中 / 上挑'],[1.02,'二段命中 / 横斩']);
 phases.sort((a,b)=>a[0]-b[0]);
 return {motionReference:{id,name:'Ludo.ai · '+presets.map(p=>p.label).join(' / '),url:presets[0].url,mode:'visual-reference-keyposes',presets,revision:2},keyTimes,poseStages:s,phases,
  depthTrack:keys?.map(([t,p])=>[t,Object.fromEntries(Object.keys(zeroDepth).map(k=>[k,p[k]??0]))])??[[0,zeroDepth],[duration,zeroDepth]],
  note:'按 Ludo.ai 对应预设重排机甲关键姿势；点击参考查看原动作。可关闭特效逐帧检查。'};
}
