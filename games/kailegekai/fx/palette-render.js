/* Runtime palette swap. Original art, coordinates and alpha are never modified. */
(() => {
  'use strict';
  const pools=new Map(),raw=globalThis.KaikaShinyPaletteData?.families||[];
  for(const p of raw)pools.set(p.id,{...p,lookup:null,keys:null});
  function prepare(p){if(p.lookup)return p;const lookup=new Uint32Array(32768),queue=new Uint16Array(32768);let tail=0;const bytes=Uint8Array.from(atob(p.table),c=>c.charCodeAt(0));for(let i=0;i<bytes.length;i+=5){const key=(bytes[i]<<8)|bytes[i+1];lookup[key]=0x1000000|(bytes[i+2]<<16)|(bytes[i+3]<<8)|bytes[i+4];queue[tail++]=key;}for(let head=0;head<tail;head++){const k=queue[head],r=k>>10,g=(k>>5)&31,b=k&31;for(const n of [r>0?k-1024:-1,r<31?k+1024:-1,g>0?k-32:-1,g<31?k+32:-1,b>0?k-1:-1,b<31?k+1:-1])if(n>=0&&!lookup[n]){lookup[n]=lookup[k];queue[tail++]=n;}}p.lookup=lookup;return p;}
  function mapRGBA(bytes,id){const value=pools.get(id);if(!value)return false;const p=prepare(value);for(let i=0;i<bytes.length;i+=4){if(bytes[i+3]===0)continue;const r=bytes[i],g=bytes[i+1],b=bytes[i+2];if(Math.max(r,g,b)<=32||Math.min(r,g,b)>=247)continue;const key=((r>>3)<<10)|((g>>3)<<5)|(b>>3),v=p.lookup[key];if(v){bytes[i]=(v>>16)&255;bytes[i+1]=(v>>8)&255;bytes[i+2]=v&255;}}
    return true;
  }
  function apply(ctx,id){if(!pools.has(id))return false;const image=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);mapRGBA(image.data,id);ctx.putImageData(image,0,0);return true;}
  globalThis.KaikaShinyPalette={has:id=>pools.has(id),get:id=>pools.get(id),count:pools.size,apply,mapRGBA};
})();
