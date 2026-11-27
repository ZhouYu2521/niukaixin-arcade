import {WORLD_BOUNDS} from './world-bounds.js?v=all-chapters-free-1';
export const PLAYER_RUN_MOTION=Object.freeze({multiplier:1.7,coastDuration:.32});
const zero=()=>({x:0,y:0,animationTime:0,moving:false,running:false});
export function resetPlayerRun(b){b.runMomentum={vx:0,vy:0,remaining:0};}
export function coastingRunInput(b){const m=b.runMomentum;if(!b.running||!m||m.remaining<=1e-9||!Math.hypot(m.vx,m.vy))return null;return {dx:m.vx,dy:m.vy/.55,sprint:true};}

// Integrate the release curve exactly so frame rate cannot change the stopping distance.
export function playerMovementFrame(b,dt,input){
 b.runMomentum??={vx:0,vy:0,remaining:0};
 if(b.action||b.reaction){resetPlayerRun(b);return zero();}
 const dx=input.dx??0,dy=input.dy??0,m=b.runMomentum,T=PLAYER_RUN_MOTION.coastDuration;
 if(!(dx||dy)&&(input.jump||b.jump>0)){resetPlayerRun(b);return zero();}
 let x=0,y=0,animationTime=dt,running=!!input.sprint,moving=!!(dx||dy);
 if(moving){
  const length=Math.hypot(dx,dy),speed=b.run.stats().speed*(running?PLAYER_RUN_MOTION.multiplier:1)*(b.enemySlow>0?.68:1),vx=dx/length*speed,vy=dy/length*speed*.55;
  x=vx*dt;y=vy*dt;
  if(running)Object.assign(m,{vx,vy,remaining:T});else resetPlayerRun(b);
 }else if(m.remaining>1e-9){
  const before=m.remaining,after=Math.max(0,before-dt);animationTime=(before**3-after**3)/(3*T*T);
  x=m.vx*animationTime;y=m.vy*animationTime;m.remaining=after;moving=running=after>1e-9;
 }else return zero();
 const boundedX=Math.max(WORLD_BOUNDS.left,Math.min(WORLD_BOUNDS.right,b.x+x))-b.x,boundedY=Math.max(WORLD_BOUNDS.top,Math.min(WORLD_BOUNDS.bottom,b.y+y))-b.y;
 if(Math.abs(boundedX-x)>1e-8)m.vx=0;if(Math.abs(boundedY-y)>1e-8)m.vy=0;
 if(!(dx||dy)&&!Math.hypot(m.vx,m.vy)){resetPlayerRun(b);moving=running=false;}
 return {x:boundedX,y:boundedY,animationTime,moving,running};
}
