import {samplePose,solveRig,swordPoints} from './original-rig-model.js';
import {layerNodes} from './rig-layers.js';
export function drawSprite(ctx,images,node,alpha=1){if(!node.part||!images[node.part])return;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(node.world.x,node.world.y);ctx.rotate(node.world.a);ctx.drawImage(images[node.part],-node.w*node.ax,-node.h*node.ay,node.w,node.h);ctx.restore();}
export function drawCharacter(ctx,images,nodes,pose,{layerOrder,hiddenLayers,selectedPart}={}){
 // Closed painted backing is baked into every attachment. No stand-in strokes.
 const ordered=layerNodes(nodes,layerOrder,hiddenLayers);
 for(const n of ordered)drawSprite(ctx,images,n);
 const selected=ordered.find(n=>n.part===selectedPart);
 if(selected){ctx.save();ctx.translate(selected.world.x,selected.world.y);ctx.rotate(selected.world.a);ctx.strokeStyle='#ffe780';ctx.lineWidth=5;ctx.setLineDash([14,10]);ctx.strokeRect(-selected.w*selected.ax-6,-selected.h*selected.ay-6,selected.w+12,selected.h+12);ctx.restore();}
}
export function drawSlashTrail(ctx,images,t){
 if(t<.445||t>.79)return;
 const fade=t>.66?Math.max(0,1-(t-.66)/.13):1;
 for(const [delay,alpha]of [[.07,.08],[.035,.17]]){const nodes=solveRig(samplePose('attack',Math.max(.44,t-delay)));drawSprite(ctx,images,nodes.find(n=>n.id==='sword'),alpha*fade);}
 const samples=[];for(let i=0;i<=10;i++){const tt=Math.max(.44,t-.085)+i/10*Math.min(.085,t-.44);samples.push(swordPoints(solveRig(samplePose('attack',tt))));}
 ctx.save();ctx.globalAlpha=.26*fade;const tip=samples.at(-1).tip,grip=samples.at(-1).grip,gradient=ctx.createLinearGradient(grip.x,grip.y,tip.x,tip.y);gradient.addColorStop(0,'#22d9ff00');gradient.addColorStop(.5,'#21dfff44');gradient.addColorStop(1,'#8cffffbb');ctx.fillStyle=gradient;ctx.beginPath();samples.forEach((p,i)=>i?ctx.lineTo(p.tip.x,p.tip.y):ctx.moveTo(p.tip.x,p.tip.y));for(const p of samples.toReversed())ctx.lineTo(p.grip.x+(p.tip.x-p.grip.x)*.28,p.grip.y+(p.tip.y-p.grip.y)*.28);ctx.closePath();ctx.fill();ctx.restore();
}
