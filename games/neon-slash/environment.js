import {WORLD,layerOffset,layerSlices} from './scene-config.js';

// Exact apertures in the approved full-size midground. Frames stay in the plate.
export const DOORS=[
 {id:'entry',label:'入口升降门',x:215,y:321,w:143,h:150,phase:0},
 {id:'loading',label:'货运卷帘门',x:4088+844,y:242,w:384,h:227,phase:6},
 {id:'approach',label:'商铺卷帘门',x:8176+638,y:266,w:385,h:203,phase:11}
];
export const FANS=[{x:774,y:196,r:49,speed:.65},{x:6132+1313,y:207,r:65,speed:-.5}];
const smooth=t=>{const f=Math.min(1,Math.max(0,t));return f*f*(3-2*f);};
export function automaticDoor(time,phase=0){const t=((time+phase)%18+18)%18;return t<4?0:t<7?smooth((t-4)/3):t<14?1:t<17?1-smooth((t-14)/3):0;}
export function createEnvironment({doors=DOORS,fans=FANS}={}){return {time:0,overrides:new Map(),doors,fans};}
export function doorOpenness(environment,door){const override=environment.overrides.get(door.id);return override?override.from+(override.to-override.from)*smooth((environment.time-override.start)/2.4):door.manual?(door.initial??0):automaticDoor(environment.time,door.phase);}
export function doorAction(door,opening){return door.kind==='split'||door.kind==='industrial-split'?(opening?'推开':'复位'):(opening?'收起':'展开');}
export function nextDoorTarget(environment,door){const last=environment.overrides.get(door.id);return last&&environment.time-last.start<2.4?1-last.to:doorOpenness(environment,door)<.5?1:0;}
export function toggleDoor(environment,door){const from=doorOpenness(environment,door),to=nextDoorTarget(environment,door);environment.overrides.set(door.id,{from,to,start:environment.time});return to;}
export function nearestDoor(x,maxDistance=360,doors=DOORS){return doors.reduce((best,door)=>Math.abs(door.x+door.w/2-x)<Math.min(maxDistance,best?Math.abs(best.x+best.w/2-x):Infinity)?door:best,null);}

// A half-size alpha mask selects only existing cyan/magenta/amber light pixels.
// No full-scene brightness pulse: walls, character art and HUD retain their colors.
export async function prepareNeonMasks(images,palette){
 const masks={};
 for(const layer of ['background','midground','foreground']){
  const canvas=document.createElement('canvas');canvas.width=WORLD.width/2;canvas.height=WORLD.height/2;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(images[layer],0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
  for(let i=0;i<data.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2];
   const cyan=Math.min((g-120)/80,(b-150)/75,(g-r-50)/80,(b-r-60)/80);
   const pink=Math.min((r-150)/70,(b-150)/70,(r-g-60)/80,(b-g-60)/80);
   const amber=Math.min((r-180)/75,(g-100)/100,(r-b-70)/100,(g-b-50)/100);
   const violet=Math.min((b-140)/90,(r-100)/80,(b-g-40)/70);const red=Math.min((r-170)/80,(r-g-70)/100,(r-b-50)/100);
   const selected=palette==='violet'?violet:palette==='crimson'?red:Math.max(cyan,pink,amber);data[i+3]=Math.round(data[i+3]*smooth(selected));
  }
  ctx.putImageData(pixels,0,0);
  const shade=document.createElement('canvas');shade.width=canvas.width;shade.height=canvas.height;const shadeCtx=shade.getContext('2d');shadeCtx.drawImage(canvas,0,0);shadeCtx.globalCompositeOperation='source-in';shadeCtx.fillStyle='#000000';shadeCtx.fillRect(0,0,shade.width,shade.height);
  masks[layer]={shade:await createImageBitmap(shade)};
 }
 return masks;
}
export function neonDimming(layer,time){
 const phases={background:1.5,midground:0,foreground:2.6};
 const breath=.5+.5*Math.sin(time*Math.PI*2/4.8+phases[layer]);
 return .30*(1-breath);
}
export function drawNeon(ctx,masks,layer,camera,parallax,time,powerOn=true){
 const mask=masks[layer];if(!mask)return;
 for(const slice of layerSlices(layerOffset(camera,layer,parallax))){
  ctx.save();ctx.translate(slice.screenX+(slice.mirrored?slice.width:0),0);if(slice.mirrored)ctx.scale(-1,1);
  // The approved plate already contains the full neon glow. A single alpha
  // shade pass breathes back to that native peak, avoiding three costly screen blends.
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=powerOn?neonDimming(layer,time):.86;
  ctx.drawImage(mask.shade,slice.sourceX/2,0,slice.width/2,WORLD.height/2,0,0,slice.width,WORLD.height);
  ctx.restore();
 }
}
export function drawEnvironment(ctx,midground,environment,camera){
 for(const door of environment.doors){const x=door.x-camera;if(x+door.w<0||x>WORLD.viewWidth)continue;
  const open=doorOpenness(environment,door);if(open<=0&&!door.slat)continue;
  ctx.save();ctx.beginPath();ctx.rect(x,door.y,door.w,door.h);ctx.clip();
  ctx.fillStyle='#080f21';ctx.fillRect(x,door.y,door.w,door.h);
  // A few broad interior planes keep the open room in the approved low-detail style.
  ctx.fillStyle='#101d35';ctx.fillRect(x+door.w*.09,door.y+16,door.w*.82,door.h);
  ctx.fillStyle='#172c46';ctx.fillRect(x+door.w*.14,door.y+door.h*.7,door.w*.72,door.h*.3);
  ctx.fillStyle='#12253a';ctx.fillRect(x,door.y+door.h-12,door.w,12);
  const lift=door.h*open;
  if(door.kind?.startsWith('industrial-')){
   // Warm, broad interior planes; the existing frame stays static in the art.
   const palette=door.palette??['#3b261b','#6b472a','#a56b30','#fbc66b','#8a572d'];
   ctx.fillStyle=palette[0];ctx.fillRect(x,door.y,door.w,door.h);
   ctx.fillStyle=palette[1];ctx.fillRect(x+door.w*.16,door.y,door.w*.68,door.h);
   ctx.fillStyle=palette[2];ctx.fillRect(x+door.w*.2,door.y+door.h*.27,door.w*.6,door.h*.73);
   ctx.fillStyle=palette[3];ctx.fillRect(x+door.w*.27,door.y+door.h*.16,door.w*.46,9);
   ctx.fillStyle=palette[4];ctx.beginPath();ctx.moveTo(x,door.y+door.h);ctx.lineTo(x+door.w*.2,door.y+door.h*.8);ctx.lineTo(x+door.w*.8,door.y+door.h*.8);ctx.lineTo(x+door.w,door.y+door.h);ctx.fill();
   if(door.kind==='industrial-lift'){const p=door.panel;ctx.drawImage(midground,p.x,p.y,p.w,p.h,x,p.y-open*p.h,p.w,p.h);}
   else{const half=door.w/2;for(const side of [0,1])ctx.drawImage(midground,door.x+side*half,door.y,half,door.h,x+side*half+(side?1:-1)*open*half,door.y,half,door.h);}
  }else if(door.kind==='split'){
   const base=door.y+door.h;
   // Extend the narrow factory view into a broad, uncluttered interior.
   // No fixed remnants of either door leaf remain in the open aperture.
   ctx.fillStyle='#174166';ctx.fillRect(x,door.y,door.w,door.h);
   ctx.fillStyle='#2b7f9e';ctx.fillRect(x+12,door.y,42,door.h*.72);
   ctx.fillStyle='#294765';ctx.beginPath();ctx.moveTo(x+70,door.y+76);ctx.lineTo(x+door.w,door.y+30);ctx.lineTo(x+door.w,base);ctx.lineTo(x+70,base);ctx.closePath();ctx.fill();
   ctx.fillStyle='#152c49';ctx.beginPath();ctx.moveTo(x+70,door.y+76);ctx.lineTo(x+92,door.y+49);ctx.lineTo(x+door.w,door.y+10);ctx.lineTo(x+door.w,door.y+30);ctx.closePath();ctx.fill();
   ctx.fillStyle='#ffd188';ctx.beginPath();ctx.moveTo(x+146,door.y+105);ctx.lineTo(x+door.w-30,door.y+72);ctx.lineTo(x+door.w-30,door.y+85);ctx.lineTo(x+146,door.y+118);ctx.closePath();ctx.fill();
   ctx.fillStyle='#1d3858';ctx.beginPath();ctx.moveTo(x+70,door.y+185);ctx.lineTo(x+door.w,door.y+143);ctx.lineTo(x+door.w,base);ctx.lineTo(x+70,base);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#b68f58';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+70,door.y+184);ctx.lineTo(x+door.w,door.y+142);ctx.stroke();
   ctx.fillStyle='#c48e55';ctx.beginPath();ctx.moveTo(x,base-42);ctx.lineTo(x+door.w,base-57);ctx.lineTo(x+door.w,base);ctx.lineTo(x,base);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#906644';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+70,base-44);ctx.lineTo(x+160,base);ctx.moveTo(x+275,base-51);ctx.lineTo(x+360,base);ctx.stroke();
   for(const panel of door.panels)ctx.drawImage(midground,panel.x,panel.y,panel.w,panel.h,panel.x-camera+panel.direction*open*panel.w,panel.y,panel.w,panel.h);
  }
  // Translate intact original slats upward; crop at the fixed frame, never squash.
  else if(door.slat){
   // Half-open source shutters supply one original slat. Repeat it at native scale
   // to close the entire opening, then translate the ribs along the fixed rails.
   const slat=door.slat;
   for(let y=door.y-lift;y<door.y+door.h-lift;y+=slat.h){const height=Math.min(slat.h,door.y+door.h-lift-y);ctx.drawImage(midground,slat.x,slat.y,slat.w,height,x,y,door.w,height);}
  }else{
   ctx.drawImage(midground,door.x,door.y,door.w,door.h,x,door.y-lift,door.w,door.h);
   // Reconstruct only the narrow curtain strip hidden by a fixed guard post.
   // Sampling the adjacent original rib keeps that post out of the moving leaf.
   if(door.edgeFill){const edge=door.edgeFill;ctx.drawImage(midground,edge.x,door.y,edge.width,door.h,x,door.y-lift,edge.width,door.h);}
  }
  if(!door.kind?.endsWith('split')&&open<.99){ctx.fillStyle='#070e1e';ctx.fillRect(x,door.y+door.h-lift-4,door.w,4);}
  ctx.restore();
  for(const polygon of door.occluders??[]){ctx.save();ctx.beginPath();polygon.forEach(([px,py],i)=>i?ctx.lineTo(px-camera,py):ctx.moveTo(px-camera,py));ctx.closePath();ctx.clip();ctx.drawImage(midground,-camera,0);ctx.restore();}
 }
 for(const fan of environment.fans){const x=fan.x-camera;if(x+fan.r<0||x-fan.r>WORLD.viewWidth)continue;
  ctx.save();ctx.beginPath();ctx.arc(x,fan.y,fan.r,0,Math.PI*2);ctx.clip();ctx.translate(x,fan.y);ctx.rotate(environment.time*fan.speed);
  ctx.drawImage(midground,fan.x-fan.r,fan.y-fan.r,fan.r*2,fan.r*2,-fan.r,-fan.r,fan.r*2,fan.r*2);ctx.restore();
 }
}
