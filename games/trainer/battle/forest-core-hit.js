import {originalCoreInventoryContains} from './original-core-hit.js';
import {coreMasks} from './forest/core-masks.js';

const unpacked=new Map();
export function hitCoreIcon(button,event){
  if(!button)return false;
  const img=button.firstElementChild,iw=img?.naturalWidth,ih=img?.naturalHeight;
  if(!iw||!ih)return false;
  const url=img.currentSrc||img.src;
  if(!unpacked.has(url)){
    const path=decodeURIComponent(new URL(url).pathname).split('/original/').pop();
    if(!coreMasks[path])return false;
    unpacked.set(url,atob(coreMasks[path]));
  }
  const bits=unpacked.get(url),stride=Math.ceil(iw/8),rect=button.getBoundingClientRect();
  const scale=Math.min(rect.width/iw,rect.height/ih);
  return originalCoreInventoryContains({iw,ih,sx:scale,sy:scale,cx:rect.left+rect.width/2,
    cy:rect.top+rect.height/2,hitSlopPx:scale},event.clientX,event.clientY,
    (x,y)=>(bits.charCodeAt(y*stride+(x>>3))>>(7-(x%8)))&1);
}
