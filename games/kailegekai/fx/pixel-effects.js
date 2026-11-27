/* Bounded, source-sized stamps. Geometry, alpha and additive blending stay intact. */
(() => {
  'use strict';
  const cache=new Map(),limit=4*1024*1024;let bytes=0,hits=0,renders=0;
  function stamp(key,size,paint){
    let entry=cache.get(key);
    if(entry){hits++;cache.delete(key);cache.set(key,entry);return entry.canvas;}
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    paint(canvas.getContext('2d',globalThis.KaikaRuntime?.canvas2D));
    entry={canvas,bytes:size*size*4};cache.set(key,entry);bytes+=entry.bytes;renders++;
    while((bytes>limit||cache.size>256)&&cache.size>1){const first=cache.keys().next().value,old=cache.get(first);cache.delete(first);bytes-=old.bytes;old.canvas.width=old.canvas.height=0;}
    return canvas;
  }
  const disks=new Map();let diskHits=0,diskBuilds=0;
  function disk(ctx,x,y,r,color,alpha){
    if(r<0||r>160||typeof Path2D==='undefined')return false;
    // One reusable path keeps the original per-draw alpha/color conversion exact.
    const squared=Math.floor(r*r/9),rows=Math.floor(r/3);let path=disks.get(squared);
    if(path){diskHits++;disks.delete(squared);disks.set(squared,path);}
    else{path=new Path2D();for(let row=-rows;row<=rows;row++){const half=Math.floor(Math.sqrt(Math.max(0,squared-row*row)))*3;path.rect(-half,row*3,half*2+3,3);}disks.set(squared,path);diskBuilds++;if(disks.size>128)disks.delete(disks.keys().next().value);}
    ctx.fillStyle=color;ctx.globalAlpha=alpha;ctx.save();ctx.translate(Math.round(x/3)*3,Math.round(y/3)*3);ctx.fill(path);ctx.restore();return true;
  }
  function star(ctx,x,y,r,color,alpha){
    if(ctx.globalCompositeOperation!=='lighter')return false;
    const arm=Math.max(2,Math.round(r/2)*2),size=arm*2+2;
    const image=stamp('s:'+color+':'+arm+':'+alpha,size,c=>{c.globalCompositeOperation='lighter';c.globalAlpha=alpha;c.fillStyle=color;c.fillRect(0,arm-1,size,2);c.fillRect(arm-1,0,2,size);c.fillStyle='#fff5d9';c.fillRect(arm-1,arm-1,2,2);});
    ctx.globalAlpha=1;const smooth=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.drawImage(image,Math.round(x/2)*2-arm,Math.round(y/2)*2-arm);ctx.imageSmoothingEnabled=smooth;return true;
  }
  globalThis.KaikaPixelEffects={disk,star,get stats(){return{bytes,entries:cache.size,hits,renders,limit,diskEntries:disks.size,diskHits,diskBuilds};}};
})();
