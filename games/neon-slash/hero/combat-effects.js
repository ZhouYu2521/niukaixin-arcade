import {CLIPS,samplePose,solveRig,point} from './fight-rig-model.js';
import {defenseOutcome} from './combat-feedback.js';
export function shieldContact(pose){const hand=solveRig(pose).find(n=>n.id==='leftHand');return point(hand.world,180,-45);}
function burst(ctx,x,y,age,color,strength=1){
 if(age<0||age>.32)return;const u=age/.32;ctx.save();ctx.translate(x,y);ctx.globalAlpha*=1-u;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=22;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,(25+120*u)*strength,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<10;i++){const a=i*Math.PI/5,r=(30+90*u)*strength,l=(55+100*u)*strength;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l);ctx.stroke();}ctx.restore();
}
export function drawCombatEffects(ctx,action,time,context={},pose=samplePose(action,time)){
 const c=CLIPS[action],d=defenseOutcome(action,context.incomingTime);
 if(d){const pt=shieldContact(pose),age=time-d.time;
  if(time>=c.parryWindow[0]&&time<=c.parryWindow[1]){ctx.save();ctx.translate(pt.x,pt.y);ctx.strokeStyle='#ffe6a0';ctx.shadowColor='#ffcd5b';ctx.shadowBlur=24;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,150,265,0,-Math.PI*.5,Math.PI*.5);ctx.stroke();ctx.restore();}
  if(d.result==='parry')burst(ctx,pt.x,pt.y,age,'#ffe8a4',1.5);
  else if(d.result==='block')burst(ctx,pt.x,pt.y,age,'#7aeaff',.8);
  else burst(ctx,pose.x+30,pose.y-640,age,'#ff70af',.9);
 }
 if(c.footfalls){for(const t of c.footfalls){const age=time-t;if(age<0||age>.2)continue;const p=samplePose(action,t),ns=solveRig(p),foot=ns.find(n=>n.id=== (t===0?'leftFoot':'rightFoot')),u=age/.2;
  ctx.save();ctx.translate(foot.world.x,foot.world.y+140);ctx.globalAlpha*=.45*(1-u);ctx.strokeStyle='#79e5ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,45+85*u,8+12*u,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<4;i++){ctx.fillStyle='#99e9fa';ctx.fillRect((i-1.5)*38*(1+u),-15-35*u-(i%2)*12,8,5);}ctx.restore();
 }}
 if(action==='hit')burst(ctx,pose.x+40,pose.y-650,time-.08,'#ff82b9',1);
 if(action==='knockdown'&&time>=.84&&time<=1.2){const u=(time-.84)/.36;ctx.save();ctx.translate(-70,5);ctx.globalAlpha*=.6*(1-u);ctx.strokeStyle='#a3eaff';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,160+250*u,20+25*u,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
export {burst as drawHitBurst};
export function drawPreviewShield(ctx,pose){
 if(pose.shield<.01)return;const p=shieldContact(pose);ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha*=pose.shield;ctx.strokeStyle='#88f7ff';ctx.fillStyle='#48e8ff19';ctx.shadowColor='#35eaff';ctx.shadowBlur=18;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,0,140*(.5+pose.shield*.5),250,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-180);ctx.lineTo(0,180);ctx.moveTo(-100,0);ctx.lineTo(100,0);ctx.stroke();ctx.restore();
}
