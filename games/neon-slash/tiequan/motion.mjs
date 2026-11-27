import {DATA} from './data.mjs';
import {DATA as WALK} from './walk.mjs';
import {solveRig,bounds} from './rig.mjs';

export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
export const mix=(a,b,t)=>a+(b-a)*t;
export const SKILLS={
 charge:{impact:{knock:true,push:185,pushDuration:.46},name:'重磅冲击',key:'1',duration:2.4,cooldown:5.5,damage:34,phases:[[0,'短暂蓄力'],[.55,'突击 / 沿途击倒'],[1.05,'刹停休整']]},
 meteor:{impact:{knock:true,push:150,pushDuration:.4},name:'暴力重压',key:'2',duration:4.4,cooldown:8,damage:48,phases:[[0,'屈膝起跳'],[.4,'高跃离场'],[.85,'阴影追踪'],[1.85,'锁定落点'],[2.3,'垂直砸落'],[2.65,'重压命中'],[3.05,'侧跳脱离'],[3.75,'落地恢复']]},
 rocket:{impact:{push:115,pushDuration:.28},name:'飞拳突击',key:'3',duration:3.4,cooldown:6.5,damage:28,phases:[[0,'摇拳预警'],[.8,'铁拳发射'],[1.65,'铁拳回收'],[2.65,'接回拳套'],[2.9,'回护架']]},
 waves:{impact:{push:85,pushDuration:.24},name:'震荡波',key:'4',duration:6,cooldown:9,damage:22,phases:[[0,'第一轮蓄力'],[2/3,'第一道震荡波'],[2,'第二轮蓄力'],[2+2/3,'第二道震荡波'],[4,'第三轮蓄力'],[4+2/3,'第三道震荡波'],[5.5,'恢复护架']]},
 attack:{impact:{push:42,pushDuration:.2},name:'普通短直拳',key:'5',duration:DATA.clips.attack.duration,cooldown:1.5,damage:15,phases:DATA.clips.attack.phases}
};
export const waveTimes=[2/3,2+2/3,4+2/3];
// Shared world-space size/range settings: actor, warnings and hits use one source.
export const BOSS_SIZE=1.3,BOSS_SCALE=.28*BOSS_SIZE;
export const CHARGE_SHAPE={front:130,radius:55,lane:60,minTravel:260,maxTravel:741,stopGap:91};
export const METEOR_RADIUS=202;
export const ROCKET_SHAPE={radius:96,lane:100,overshoot:85,minTravel:234,launchFront:42};
export const WAVE_SHAPE={speed:350,lifetime:3.4,thickness:22};
export function chargeWarning(a){const x1=a.start.x+a.face*CHARGE_SHAPE.front,x2=a.endX+a.face*CHARGE_SHAPE.front;return{x:Math.min(x1,x2)-CHARGE_SHAPE.radius,y:a.start.y-CHARGE_SHAPE.lane,width:Math.abs(x2-x1)+CHARGE_SHAPE.radius*2,height:CHARGE_SHAPE.lane*2}}
export function rocketTarget(player,start,face,field={left:90,right:1350}){const desired=clamp(player.x+face*ROCKET_SHAPE.overshoot,field.left,field.right),travel=Math.max(ROCKET_SHAPE.minTravel,(desired-start.x)*face);return{x:start.x+face*travel,y:player.y-(player.targetHeight??105)}}
// Launch contact covers the body lane in front of the Boss, independently of
// the gauntlet's high release socket. Its x extent still ends at the real fist.
export function rocketLaunchSweep(b,start,face=b.facing,targetHeight=105){const y=b.y-targetHeight;return{from:{x:b.x+face*ROCKET_SHAPE.launchFront*BOSS_SIZE,y},to:{x:start.x,y}}}
// Sweep the projectile box against the target's torso. Both axes use the same
// segment interval, so diagonal movement cannot skip or falsely extend a hit.
export function rocketSweptHit(player,from,to){
 const lift=player.lift??(player.action?.id==='jump'?110*Math.sin(Math.PI*clamp(player.action.t/.8)):0);
 const target={x:player.x,y:player.y-(player.targetHeight??105)-lift};let enter=0,exit=1;
 for(const [axis,half] of [['x',ROCKET_SHAPE.radius],['y',ROCKET_SHAPE.lane]]){
  const delta=to[axis]-from[axis],offset=from[axis]-target[axis];
  if(Math.abs(delta)<1e-9){if(Math.abs(offset)>half)return false;continue;}
  const a=(-half-offset)/delta,b=(half-offset)/delta;enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
  if(enter>exit+1e-9)return false;
 }return true;
}
// Convex hull of the same swept box, for the warning and collision overlay.
export function rocketSweepPolygon(from,to){
 const points=[from,to].flatMap(p=>[-1,1].flatMap(x=>[-1,1].map(y=>({x:p.x+x*ROCKET_SHAPE.radius,y:p.y+y*ROCKET_SHAPE.lane})))).sort((a,b)=>a.x-b.x||a.y-b.y);
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),lower=[],upper=[];
 for(const p of points){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p);}
 for(const p of points.toReversed()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p);}
 return [...lower.slice(0,-1),...upper.slice(0,-1)];
}
const frame=(id,t)=>{const f=DATA.actions[id].frames;return f[Math.max(0,f.findLastIndex(f=>f.time<=t+1e-6))].pose};
const copy=p=>structuredClone(p);
// Localize root motion once. World movement belongs to the battle controller.
function local(p){p=copy(p);const x=p.root.x;p.root.x=0;for(const key of ['feet','hands'])for(const o of Object.values(p[key]??{}))o.x-=x;return p}
export function fk(rig,p){const ns=solveRig(rig,p),m=new Map(ns.map(n=>[n.id,n])),angles={};for(const n of ns)if(n.parent)angles[n.id]=n.a-m.get(n.parent).a;return{root:{...p.root},angles,rearView:p.rearView??0}}
function blend(a,b,u){u=smooth(u);const p={root:{},angles:{},rearView:mix(a.rearView??0,b.rearView??0,u)};for(const k of ['x','y','a'])p.root[k]=mix(a.root[k],b.root[k],u);for(const k of new Set([...Object.keys(a.angles),...Object.keys(b.angles)]))p.angles[k]=mix(a.angles[k]??0,b.angles[k]??0,u);return p}
const cache=new WeakMap();
function poses(rig){if(cache.has(rig))return cache.get(rig);const guard=fk(rig,local(frame('special1',0))),crouch=fk(rig,local(frame('special1',.4))),impact=fk(rig,local(frame('special1',2/3))),flight=copy(crouch);flight.angles.thighL+=.18;flight.angles.shinL-=.30;flight.angles.thighR-=.12;flight.angles.shinR+=.18;flight.angles.head-=.05;cache.set(rig,{guard,crouch,impact,flight});return cache.get(rig)}
export function phaseAt(id,t){return(SKILLS[id]?.phases??DATA.clips[id]?.phases??[]).filter(p=>p[0]<=t+1e-6).at(-1)?.[1]??(id==='walk'?'步态循环':'护拳待机')}
export function motion(rig,id,t){
 const tick=Math.round(t*30)/30;t=Math.abs(t-tick)<1e-7?tick:Math.round(t*1e7)/1e7;
 let p,lift=0,visible=true,detach=false;
 if(id==='charge'){
  const st=t<.55?mix(0,.4,t/.55):t<1.05?mix(.4,.9,(t-.55)/.5):mix(.9,1.8,clamp((t-1.05)/1.35));p=local(frame('special2',st));
 }else if(id==='waves'){p=local(frame('special1',Math.min(2,t%2)));}
 else if(id==='rocket'){
  const st=t<.65?0:t<.8?mix(0,8/30,(t-.65)/.15):t<2.65?8/30:mix(8/30,1,clamp((t-2.65)/.75));p=local(frame('attack',st));
  if(t<.65){const a=Math.sin(t/.65*Math.PI*6)*.055*smooth(t/.12);p.hands.R.angle+=a;p.hands.R.x+=Math.sin(t*29)*10;p.hands.R.y+=Math.sin(t*29)*7;}
  detach=t>=.8&&t<2.65;
 }else if(id==='meteor'){
  const q=poses(rig);
  if(t<.4)p=local(frame('special1',t));
  else if(t<.85){p=blend(q.crouch,q.flight,(t-.4)/.45);lift=720*smooth((t-.4)/.45)}
  else if(t<2.3){p=copy(q.flight);lift=720;visible=false;}
  else if(t<2.65){p=blend(q.flight,q.impact,(t-2.3)/.35);lift=720*(1-smooth((t-2.3)/.35))}
  else if(t<3.05)p=copy(q.impact);
  else if(t<3.75){const u=(t-3.05)/.7;p=u<.45?blend(q.impact,q.flight,u/.45):blend(q.flight,q.crouch,(u-.45)/.55);lift=Math.sin(Math.PI*u)*135;}
  else p=local(frame('special1',.4*(1-clamp((t-3.75)/.65))));
  // FK blends retain bone lengths; settle the soles before applying independent air height.
  const bottom=bounds(rig,solveRig(rig,p)).bottom;p.root.y-=Math.max(0,bottom-1177);
 }else if(id==='walk'){
  const cycle=WALK.cycleDuration,fs=WALK.frames,st=(cycle-(t%cycle))%cycle;let i=fs.findIndex(f=>f.time>=st);if(i<0)i=fs.length-1;if(i>0&&st-fs[i-1].time<=fs[i].time-st)i--;p=local(fs[i].pose);
 }else p=local(frame(id==='attack'?'attack':id==='hit'?'hit':id==='death'?'death':'idle',id==='idle'?t%4:t));
 return{pose:p,lift,visible,detach};
}
export function motionDuration(id){return SKILLS[id]?.duration??DATA.clips[id]?.duration??3.2}
