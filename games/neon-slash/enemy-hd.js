import {ENEMY_HD} from './enemy-hd-data.js';

// Keep logical coordinates identical to the existing atlas, sockets and feet.
// Only the raster density changes. Original lossless parts are transformed at
// 3x resolution on demand instead of enlarging a low-resolution WebP frame.
export const ENEMY_HD_RASTER_SCALE=3;
export const ENEMY_HD_CACHE_PIXELS=16*1024*1024;

export function enemyHDActor(view,type){
 if(view.enemyHDEnabled===false)return null;
 const actor=(view.enemyHDData??ENEMY_HD)[type],legacy=view.atlas?.[type];
 if(!actor||!legacy||!actor.cell.every((v,i)=>v===legacy.cell[i])||!actor.anchor.every((v,i)=>v===legacy.anchor[i]))return null;
 for(const [action,clip]of Object.entries(legacy.clips)){
  const source=actor.clips[action];
  if(!source||source.duration!==clip.duration||source.times.length!==clip.times.length||source.times.some((t,i)=>t!==clip.times[i]))return null;
 }
 return actor;
}

export class EnemyHDFrameCache{
 constructor({data=ENEMY_HD,createCanvas,maxPixels=ENEMY_HD_CACHE_PIXELS,rasterScale=ENEMY_HD_RASTER_SCALE}={}){
  this.data=data;this.createCanvas=createCanvas??((width,height)=>Object.assign(document.createElement('canvas'),{width,height}));
  this.maxPixels=maxPixels;this.scale=rasterScale;this.frames=new Map();this.pixels=0;this.hits=0;this.misses=0;
 }
 get size(){return this.frames.size;}
 clear(){for(const value of this.frames.values()){value.image.width=1;value.image.height=1;}this.frames.clear();this.pixels=0;}
 get(type,action,index,pages){
  const actor=this.data[type],clip=actor?.clips[action],commands=clip?.frames[index];
  if(!commands)return null;
  if(commands.some(cmd=>!pages[actor.pages[actor.textures[cmd[0]].page]]))return null;
  return this.getRendered(type+'/'+action+'/'+index,actor.cell,(c,scale)=>{
   for(const [textureIndex,a,b,cc,d,tx,ty]of commands){
    const texture=actor.textures[textureIndex];
    c.setTransform(a*scale,b*scale,cc*scale,d*scale,tx*scale,ty*scale);
    c.drawImage(pages[actor.pages[texture.page]],texture.x,texture.y,texture.w,texture.h,0,0,texture.w,texture.h);
   }
  });
 }
 // Procedural mechanisms (such as Kuangju's moving chainsaw) share the same
 // bounded cache with regular enemies, rather than allocating full HD atlases.
 getRendered(key,cell,paint){
  const cached=this.frames.get(key);
  if(cached){this.hits++;this.frames.delete(key);this.frames.set(key,cached);return cached;}
  const [logicalWidth,logicalHeight]=cell,width=logicalWidth*this.scale,height=logicalHeight*this.scale,pixels=width*height;
  // Evict before allocating. The limit accounts for transparent padding too.
  if(pixels>this.maxPixels)return null;
  while(this.pixels+pixels>this.maxPixels){const oldest=this.frames.keys().next().value,value=this.frames.get(oldest);this.frames.delete(oldest);this.pixels-=value.width*value.height;value.image.width=1;value.image.height=1;}
  const image=this.createCanvas(width,height),c=image.getContext('2d');
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  paint(c,this.scale);
  const frame={image,width,height,scale:this.scale};this.frames.set(key,frame);this.pixels+=pixels;this.misses++;
  return frame;
 }
}

export function enemyHDFrame(view,type,action,index){
 const actor=enemyHDActor(view,type);
 if(!actor||!actor.clips[action]?.frames[index])return null;
 // Offline inspection and legacy atlases can still use the original path.
 if(actor.clips[action].frames[index].some(cmd=>!view.pages?.[actor.pages[actor.textures[cmd[0]].page]]))return null;
 view.enemyHDCache??=new EnemyHDFrameCache({data:view.enemyHDData??ENEMY_HD,createCanvas:view.createCanvas});
 return view.enemyHDCache.get(type,action,index,view.pages);
}
