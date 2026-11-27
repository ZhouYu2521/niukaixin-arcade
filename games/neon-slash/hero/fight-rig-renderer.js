import {visualRig} from './combat-visuals.js';
import {drawCharacter,drawSprite} from './original-rig-renderer.js';
import {CLIPS,samplePose,solveRig,swordPoints} from './fight-rig-model.js';

export function drawMovementTrail(ctx,images,action,time,options={}){
 const clip=CLIPS[action];if(!clip)return;
 if(clip.effectWindow&&time>=clip.effectWindow[0]&&time<=clip.effectWindow[1]){
  for(const [delay,alpha]of [[.075,.065],[.035,.13]]){
   const t=Math.max(0,time-delay),pose=samplePose(action,t);
   ctx.save();ctx.globalAlpha*=alpha;drawCharacter(ctx,images,visualRig(action,t,pose).nodes,pose,{...options,selectedPart:undefined});ctx.restore();
  }
 }
 if(clip.landingWindow&&time>=clip.landingWindow[0]&&time<=clip.landingWindow[1]){
  const u=(time-clip.landingWindow[0])/(clip.landingWindow[1]-clip.landingWindow[0]),p=samplePose(action,time);
  ctx.save();ctx.translate(p.x,0);ctx.globalAlpha*=.65*(1-u);ctx.strokeStyle='#76efff';ctx.shadowColor='#36dfff';ctx.shadowBlur=16;ctx.lineWidth=4*(1-u)+1;
  ctx.beginPath();ctx.ellipse(0,0,100+240*u,18+38*u,0,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<7;i++){const x=(i-3)*52;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x*(1.2+u),-25-(i%3)*28-u*40);ctx.stroke();}ctx.restore();
 }
 drawSwordTrail(ctx,images,action,time,options);
}

// Shared blade-only effect for the preview and game; movement/landing effects
// stay in drawMovementTrail.
export function drawSwordTrail(ctx,images,action,time,options={}){
 const clip=CLIPS[action];if(!clip)return;
 if(options.hiddenLayers?.includes('sword'))return;
 const windows=clip.slashWindows??(clip.slashWindow?[clip.slashWindow]:[]),window=windows.find(([a,b])=>time>=a&&time<=b);if(!window)return;
 const [start,end]=window;
 const fade=Math.min(1,(end-time)/.1),samples=[];
 for(const [delay,alpha]of [[.055,.1],[.027,.2]]){
  const ns=visualRig(action,Math.max(start,time-delay)).nodes;
  drawSprite(ctx,images,ns.find(n=>n.id==='sword'),alpha*fade);
 }
 for(let i=0;i<=12;i++)samples.push(visualRig(action,Math.max(start,time-.07)+Math.min(.07,time-start)*i/12).blade);
 if((clip.trailKinds?.[windows.indexOf(window)]??clip.trailKind)==='thrust'){
  const first=samples[0],last=samples.at(-1);
  const base=first.guard??first.grip,dx=last.tip.x-last.grip.x,dy=last.tip.y-last.grip.y,length=Math.hypot(dx,dy)||1,nx=-dy/length,ny=dx/length;
  ctx.save();ctx.globalAlpha*=.65*fade;ctx.strokeStyle='#8cfaff';ctx.shadowColor='#3bf0ff';ctx.shadowBlur=16;ctx.lineCap='round';
  for(const [offset,width]of [[-18,2],[0,5],[18,2]]){ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(base.x+nx*offset,base.y+ny*offset);ctx.lineTo(last.tip.x+nx*offset*.25,last.tip.y+ny*offset*.25);ctx.stroke();}ctx.restore();return;
 }
 ctx.save();ctx.globalAlpha*=(clip.trailAlpha??.25)*fade;ctx.fillStyle=clip.hits?.[windows.indexOf(window)]?.color??'#65efff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=20;
 ctx.beginPath();samples.forEach((p,i)=>i?ctx.lineTo(p.tip.x,p.tip.y):ctx.moveTo(p.tip.x,p.tip.y));
 for(const p of samples.toReversed()){const base=clip.trailInner==null?(p.guard??p.grip):{x:p.grip.x+(p.tip.x-p.grip.x)*clip.trailInner,y:p.grip.y+(p.tip.y-p.grip.y)*clip.trailInner};ctx.lineTo(base.x,base.y);}
 ctx.closePath();ctx.fill();ctx.restore();
}
