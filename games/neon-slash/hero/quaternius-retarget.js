import {referenceSample} from './reference-motion.js';
import {samplePose,solveRig} from './original-rig-model.js';
import {projectWeaponRig} from './weapon-depth.js';
const rest=samplePose('idle',0),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>((a+180)%360+360)%360-180;
export function retargetPose(action,time,base){
 const sample=referenceSample(action,time);if(!sample||sample.weight===0)return base;
 const {channels:c,depth,weight:w,config}=sample,travel=config.travel?base.x:0;
 const p={...rest,x:travel,y:clamp(c.y,15,180),body:clamp(wrap(c.body),-30,30),head:clamp(wrap(c.head),-18,18),shield:base.shield};
 for(const key of ['frontArm','frontElbow','weapon','backArm','backElbow','backWrist'])p[key]=wrap(c[key]);
 p.frontArm+=wrap(c.body)-p.body;p.backArm+=wrap(c.body)-p.body;
 // The sword-block source supplies the grounded stance; an unarmed guard must
 // keep its authored raised fists rather than inheriting a low weapon grip.
 if(config.preserveArmPose)for(const key of ['frontArm','frontElbow','weapon','backArm','backElbow','backWrist'])p[key]=base[key];
 p.frontFootX=travel+clamp(c.frontFootX*.5,-70,70);p.backFootX=travel+clamp(c.backFootX*.5,-70,70);
 p.x=travel+(p.frontFootX+p.backFootX-travel*2)*.5;
 p.frontFootY=clamp(c.frontFootY*.6,-90,0);p.backFootY=clamp(c.backFootY*.6,-90,0);
 // The original mech has short legs and a wide stance. Keep its actual lengths,
 // raising crouch only as needed for reachable ankle targets rather than scaling.
 const legs=[{hip:73,y:274,upper:Math.hypot(105,121),lower:Math.hypot(92,153),front:true},{hip:-73,y:278,upper:Math.hypot(-153,165),lower:Math.hypot(-94,113),front:false}];
 for(const l of legs){const dx=(l.front?270+p.frontFootX:-320+p.backFootX)-p.x-l.hip,length=l.upper+l.lower-.002,dy=Math.sqrt(Math.max(0,length*length-dx*dx));p.y=Math.max(p.y,l.y+(l.front?p.frontFootY:p.backFootY)-dy);}
 const mixed={...base};for(const key of Object.keys(rest)){
  if(['x','y','frontFootX','frontFootY','backFootX','backFootY','step','shield','rootY','rootAngle'].includes(key))mixed[key]=base[key]+(p[key]-base[key])*w;
  else mixed[key]=base[key]+wrap(p[key]-base[key])*w;
 }
 // Short-arm/long-blade proportions differ from the source mannequin. Stop the
 // tip at the floor during downward follow-through while preserving the grip.
 if(!config.noBlade){
  const bladeAt=angle=>projectWeaponRig(solveRig({...mixed,weapon:angle}),depth).blade;
  const blade=bladeAt(mixed.weapon);
  if(blade.tip.y>-12&&blade.tip.y>blade.grip.y){
   const direction=Math.atan2(blade.tip.y-blade.grip.y,blade.tip.x-blade.grip.x)>Math.PI/2?1:-1,initial=mixed.weapon;
   let lo=0,hi=90;
   for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(bladeAt(initial+direction*mid).tip.y>-12)lo=mid;else hi=mid;}
   mixed.weapon=initial+direction*hi;
  }
 }
 return mixed;
}
