import {uiSheets} from './forest/ui-fx/index.js';
export const uiArt=key=>new URL('./forest/ui-fx/'+key+'.png',import.meta.url).href;
// Each element owns one baked transparent atlas. Callers supply the same simulation clock as the event.
export function uiFilm(element,key,art=uiArt(key)){
 const sheet=uiSheets[key],rows=Math.ceil(sheet.frames/sheet.columns);
 element.dataset.uiFx=key;element.setAttribute('aria-hidden','true');
 Object.assign(element.style,{pointerEvents:'none',backgroundImage:'url("'+art+'")',backgroundRepeat:'no-repeat',backgroundSize:sheet.columns*100+'% '+rows*100+'%',imageRendering:'pixelated'});
 let previous=-1;
 return function paint(seconds){
   const raw=Math.max(0,Math.floor(seconds*sheet.fps)),n=sheet.loop?raw%sheet.frames:Math.min(raw,sheet.frames-1);
   if(previous===n)return;
   previous=n;element.dataset.fxFrame=n;
   element.style.backgroundPosition=(n%sheet.columns)*100/Math.max(1,sheet.columns-1)+'% '+Math.floor(n/sheet.columns)*100/Math.max(1,rows-1)+'%';
 };
}
