/* Source-resolution atlas masks. Excludes only reviewed foreign sprite pixels. */
(() => {
  const cache=new Map();
  function crop(img,frame,runs=[]){
    const rect=[Math.round(img.width*frame[0]),Math.round(img.height*frame[1]),Math.round(img.width*frame[2]),Math.round(img.height*frame[3])];
    const key=(img.src||'')+'|'+rect.join(',')+'|'+JSON.stringify(runs);
    if(cache.has(key))return cache.get(key);
    const canvas=document.createElement('canvas');canvas.width=rect[2];canvas.height=rect[3];const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(img,...rect,0,0,rect[2],rect[3]);for(const [y,x,w] of runs)ctx.clearRect(x,y,w,1);
    cache.set(key,canvas);if(cache.size>24)cache.delete(cache.keys().next().value);return canvas;
  }
  function appearance(img,frame,runs=[],paletteId=null){
    const source=crop(img,frame,runs);if(!paletteId)return source;
    const key='palette|'+(img.src||'')+'|'+frame.join(',')+'|'+JSON.stringify(runs)+'|'+paletteId;
    if(cache.has(key))return cache.get(key);
    const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);KaikaShinyPalette.apply(ctx,paletteId);
    cache.set(key,canvas);if(cache.size>24)cache.delete(cache.keys().next().value);return canvas;
  }
  globalThis.KaikaArtFrames={crop,appearance};
})();
