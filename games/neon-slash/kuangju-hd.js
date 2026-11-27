import {RIG,CLIPS} from './kuangju-hd/data.mjs';
import {drawRig} from './kuangju-hd/rig.mjs';
import {EnemyHDFrameCache} from './enemy-hd.js?v=enemy-hd-1';

// The old 448x320 bake cut off boots and several leftmost chain teeth.
// Padding changes only the buffer bounds; its matching anchor cancels the
// added left margin so every original world-space point stays unchanged.
export const KUANGJU_HD_CELL=Object.freeze([456,384]);
export const KUANGJU_HD_ANCHOR=Object.freeze([232,260]);

export function kuangjuHDCompatible(view){
 if(view.enemyHDEnabled===false)return false;
 const actor=view.atlas?.kuangju;
 if(!actor||actor.cell[0]!==448||actor.cell[1]!==320||actor.anchor[0]!==224||actor.anchor[1]!==260)return false;
 return Object.entries(actor.clips).every(([id,clip])=>CLIPS[id]?.duration===clip.duration&&CLIPS[id].times.length===clip.times.length&&CLIPS[id].times.every((t,i)=>t===clip.times[i]));
}

export function kuangjuHDAssets(){
 return [...new Set([...RIG.parts,...RIG.backings??[],RIG.mechanisms.chainsaw.shell,RIG.mechanisms.chainsaw.tooth].map(part=>part.file).filter(Boolean))];
}

export async function loadKuangjuHD(view,image,onProgress=()=>{}){
 if(view.kuangjuHDImages)return;
 const images=new Map(),assets=kuangjuHDAssets();let done=0;
 await Promise.all(assets.map(async url=>{images.set(url,await image(url));onProgress(++done,assets.length);}));
 view.kuangjuHDImages=images;
}

export function kuangjuHDFrame(view,action,index){
 if(!kuangjuHDCompatible(view)||!view.kuangjuHDImages)return null;
 const frame=CLIPS[action]?.frames[index];if(!frame)return null;
 view.enemyHDCache??=new EnemyHDFrameCache({createCanvas:view.createCanvas});
 const raster=view.enemyHDCache.getRendered('kuangju/'+action+'/'+index,KUANGJU_HD_CELL,(c,scale)=>{
  c.setTransform(scale,0,0,scale,KUANGJU_HD_ANCHOR[0]*scale,KUANGJU_HD_ANCHOR[1]*scale);
  c.scale(.205,.205);c.translate(-RIG.anchor[0],-RIG.anchor[1]);
  // Use the original rig, backings, chain teeth and motor-mouth occlusion.
  // The pose is the exact held source frame used by the old atlas.
  drawRig(c,RIG,view.kuangjuHDImages,frame.pose);
 });
 return raster?{...raster,logicalCell:KUANGJU_HD_CELL,anchor:KUANGJU_HD_ANCHOR}:null;
}
