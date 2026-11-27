import {animateIdle,idleSheet,idleTicks} from './forest-idle.js?v=breathing-1';

// Use the same idle frames for mouse picking, overlap tests and drawing.
const sheets=new Map(), masks=new WeakMap();
function idleMasks(id,size){
 if(!sheets.has(id))sheets.set(id,(async()=>{
   const count=idleTicks[id].length;
   const image=new Image();image.src=new URL(idleSheet(id),import.meta.url);
   await image.decode();
   const canvas=document.createElement('canvas');canvas.width=size*count;canvas.height=size;
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,canvas.width,size).data;
   return Array.from({length:count},(_,frame)=>{
     const alpha=(x,y)=>x>=0&&x<size&&y>=0&&y<size?pixels[4*(y*canvas.width+frame*size+x)+3]:0;
     const opaque=(x,y)=>alpha(x,y)>2;
     let left=size,top=size,right=0,bottom=0,path='';
     for(let y=0;y<size;y++){
       for(let x=0;x<size;){
         if(!opaque(x,y)){x++;continue}
         const start=x;while(x<size&&opaque(x,y)){
           if(alpha(x,y)>255*.05){left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=y+1}
           x++;
         }
         path+='M'+start*2.5+' '+y*2.5+'h'+(x-start)*2.5+'v2.5H'+start*2.5+'Z';
       }
     }
     return {left,top,right,bottom,hit:(x,y)=>alpha(x,y)>255*.05,clipPath:'path("'+path+'")'};
   });
 })().catch(()=>{sheets.delete(id);return null}));
 return sheets.get(id);
}
export async function bindRosterShape(el,sprite,id){
 const size=parseFloat(sprite.style.width)/2.5,frames=await idleMasks(id,size);
 if(!frames||!el.isConnected)return;
 const shape=document.createElement('span');shape.className='roster-hit';
 shape.setAttribute('aria-hidden','true');
 Object.assign(shape.style,{width:sprite.style.width,height:sprite.style.height,
   left:'calc(50% - '+parseFloat(sprite.style.width)/2+'px)',bottom:sprite.style.bottom,scale:sprite.style.scale});
 el.append(shape);
 shape.style.clipPath=frames[0].clipPath;
 const idle=sprite.getAnimations()[0];
 if(idle&&frames.length>1){
   const animation=animateIdle(shape,idleTicks[id],i=>({clipPath:frames[i].clipPath}));
   idle.ready.then(()=>{
     if(el.isConnected&&idle.startTime!==null)animation.startTime=idle.startTime;
   },()=>animation.cancel());
 }
 masks.set(el,{sprite,shape,frames,size});el.classList.add('shaped');
}
function geometry(el){
 const mask=masks.get(el);if(!mask)return;
 const {sprite,shape,frames,size}=mask,rect=shape.getBoundingClientRect();
 const index=Math.round(-parseFloat(getComputedStyle(sprite).backgroundPositionX)/parseFloat(sprite.style.width));
 const frame=frames[index]??frames[0];
 if(frame.right<=frame.left||!rect.width||!rect.height)return;
 const step=rect.width/size,stepY=rect.height/size;
 const flipped=parseFloat(getComputedStyle(sprite).scale)<0;
 const left=rect.left+(flipped?size-frame.right:frame.left)*step;
 const right=rect.left+(flipped?size-frame.left:frame.right)*step;
 const top=rect.top+frame.top*stepY,bottom=rect.top+frame.bottom*stepY;
 return {rect:{left,right,top,bottom,width:right-left,height:bottom-top},step,hit(x,y){
   const column=Math.floor((x-rect.left)/step);
   return frame.hit(flipped?size-1-column:column,Math.floor((y-rect.top)/stepY));
 }};
}
export function absorbTarget(held,units,x,y,previous){
 const a=geometry(held);if(!a)return;
 const candidates=[];
 for(const el of units){
   if(el===held)continue;
   const b=geometry(el);if(!b)continue;
   const left=Math.max(a.rect.left,b.rect.left),right=Math.min(a.rect.right,b.rect.right);
   const top=Math.max(a.rect.top,b.rect.top),bottom=Math.min(a.rect.bottom,b.rect.bottom);
   let touching=false;
   for(let py=top;py<bottom&&!touching;py+=a.step/2){
     for(let px=left;px<right;px+=a.step/2)if(a.hit(px,py)&&b.hit(px,py)){touching=true;break}
   }
   if(touching)candidates.push({el,under:b.hit(x,y),d:Math.hypot(x-b.rect.left-b.rect.width/2,y-b.rect.top-b.rect.height/2)});
 }
 const under=candidates.filter(c=>c.under);
 if(under.length)return under.find(c=>c.el===previous)?.el??under.sort((a,b)=>b.el.offsetTop-a.el.offsetTop||Number(b.el.dataset.slot)-Number(a.el.dataset.slot))[0].el;
 candidates.sort((a,b)=>a.d-b.d);
 const sticky=candidates.find(c=>c.el===previous);
 return sticky&&sticky.d-candidates[0].d<8*a.step?previous:candidates[0]?.el;
}
