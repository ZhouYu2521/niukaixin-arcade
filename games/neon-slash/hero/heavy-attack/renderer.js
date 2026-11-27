import{layerNodes}from'../rig-layers.js';
export function drawSprite(ctx,images,n){const im=images?.[n.id];if(!im||!n.part)return;if(n.projectedVertex||n.projectedQuad||n.mirrorX)throw Error('Rigid preview rejects deformation: '+n.id);ctx.save();ctx.translate(n.world.x,n.world.y);ctx.rotate(n.world.a);ctx.drawImage(im,-n.w*n.ax,-n.h*n.ay);ctx.restore();}
export function drawCharacter(ctx,images,nodes,pose,{layerOrder,jointBackings}={}){for(const n of layerNodes(nodes,layerOrder)){drawSprite(ctx,jointBackings,n);drawSprite(ctx,images,n);}}
// Existing painted backing is allowed only where the original source was visible
// or hidden by its own original hand. No rescale, warp or new generated cap.
export function makeBackings(images,painted,createCanvas){const result={...painted},cv=createCanvas(images.rightForearm.width,images.rightForearm.height),c=cv.getContext('2d');c.drawImage(painted.rightForearm,0,0);const mask=createCanvas(cv.width,cv.height),m=mask.getContext('2d');m.drawImage(images.rightForearm,0,0);m.drawImage(images.rightHand,645-615,659-642);c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);result.rightForearm=cv;return result;}
