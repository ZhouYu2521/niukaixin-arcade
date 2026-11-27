import {layerNodes} from '../rig-layers.js';
import {drawProjectedSprite} from '../weapon-depth.js';
export {makeBackings} from '../heavy-attack/renderer.js';
export function drawCharacter(ctx,images,nodes,pose,{layerOrder,jointBackings}={}){
 for(const n of layerNodes(nodes,layerOrder)){
  for(const im of [jointBackings?.[n.id],images[n.id]]){
   if(!im||!n.part)continue;
   if(n.id==='sword'&&n.projectedVertex){drawProjectedSprite(ctx,im,n);continue;}
   if(n.mirrorX||n.projectedVertex)throw Error('Non-weapon parts must remain rigid: '+n.id);
   ctx.save();ctx.translate(n.world.x,n.world.y);ctx.rotate(n.world.a);ctx.drawImage(im,-n.w*n.ax,-n.h*n.ay);ctx.restore();
  }
 }
}
