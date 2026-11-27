export const WORLD={width:12288,height:724,viewWidth:1280,ground:{top:515,bottom:643},entry:360,exit:12000};
export const PARALLAX={background:.4,midground:1,foreground:1.15};
export function layerOffset(camera,layer,enabled=true){return camera*(enabled?PARALLAX[layer]:1);}
// Reflect the foreground beyond a plate edge instead of freezing it or exposing a gap.
// Source PNGs retain their full canvas, scale and original alignment at camera zero.
export function layerSlices(offset,viewWidth=WORLD.viewWidth,imageWidth=WORLD.width){
 if(![offset,viewWidth,imageWidth].every(Number.isFinite)||viewWidth<=0||imageWidth<=0)return [];
 const slices=[],firstTile=Math.floor(offset/imageWidth),right=offset+viewWidth;
 // Intersect each tile with the viewport independently. No floating-point
 // remainder feeds the next iteration, and the loop has a fixed finite count.
 for(let i=0;i<Math.ceil(viewWidth/imageWidth)+1;i++){
  const tile=firstTile+i,tileStart=tile*imageWidth;
  const start=Math.max(offset,tileStart),end=Math.min(right,tileStart+imageWidth),width=end-start;
  if(width<=0)continue;
  const local=start-tileStart,mirrored=Math.abs(tile%2)===1;
  const sourceX=Math.max(0,Math.min(imageWidth-width,mirrored?imageWidth-local-width:local));
  slices.push({sourceX,screenX:start-offset,width,mirrored});
  if(end>=right)break;
 }
 return slices;
}
export const SEGMENTS=[{x:0,label:'小巷入口'},{x:2044,label:'维修设备区'},{x:4088,label:'货运堆场'},{x:6132,label:'管线设备区'},{x:8176,label:'商业街前段'},{x:10220,label:'商业街出口'}];
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function movePlayer(player,dx,dy,dt,speed){const length=Math.hypot(dx,dy)||1;return {x:clamp(player.x+dx/length*speed*dt,100,WORLD.exit),y:clamp(player.y+dy/length*speed*.55*dt,WORLD.ground.top,WORLD.ground.bottom)};}
export function cameraTarget(x){return clamp(x-WORLD.viewWidth*.36,0,WORLD.width-WORLD.viewWidth);}
export function segmentAt(x,segments=SEGMENTS){let i=segments.length-1;while(i>0&&x<segments[i].x)i--;return i;}
