/* Original 30x44 pixels. Cached CPU foil for live packs; original shader retained for reference/preview. */
(() => {
  'use strict';
  const base=new URL('packs/',document.currentScript.src),names=['pack_bronze','pack_silver','pack_gold','pack_star','pack_ancient'];
  const failedImages=new Set();
  const images=names.map((name,index)=>{const img=new Image();img.onerror=()=>failedImages.add(index);img.onload=()=>failedImages.delete(index);img.src=new URL(name+'.webp',base);return img;});
  function retryPackImages(){if(document.hidden||globalThis.navigator?.onLine===false)return;for(const index of failedImages){failedImages.delete(index);images[index].src=new URL(names[index]+'.webp',base);}}
  globalThis.addEventListener?.('online',retryPackImages);
  globalThis.addEventListener?.('pageshow',retryPackImages);
  document.addEventListener?.('visibilitychange',retryPackImages);
  let shaderCanvas,gl,program,uniforms,textures=[];
  const colors=['#6b625b','#4f8fd0','#9a63e0','#f2b630','#ff8fd0'];
  const openEffects=[],safe=!!globalThis.KaikaRuntime?.safeCanvas,openingLimit=globalThis.KaikaRuntime?.openingLimit||18;
  const sourcePixels=[],sourceColors=[],bodyFrames=new WeakMap(),bodyPool=[],decorativeBodies=Array.from({length:5},()=>({})),bodyStats={renders:0,hits:0,sourceReads:0,allocations:0,reuses:0,released:0};
  const openingPool=[],tilePool=[],tileGrids=new Map(),openingResources={allocations:0,reuses:0,tilesAllocated:0,tilesReused:0};
  function openingCanvas(w,h){const canvas=openingPool.pop()||document.createElement('canvas');if(canvas.pooledOpening)openingResources.reuses++;else{canvas.pooledOpening=true;openingResources.allocations++;}if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}else{const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);}return canvas;}
  function releaseOpening(e){if(e.released)return;e.released=true;for(const tile of e.allTiles||[])if(tilePool.length<10000)tilePool.push(tile);if(openingPool.length<openingLimit+1&&e.image.width*e.image.height<=98304)openingPool.push(e.image);else e.image.width=e.image.height=0;}
  function tileGrid(width,height,step){const key=width+':'+height+':'+step;if(tileGrids.has(key))return tileGrids.get(key);const rows=[];for(let y=-height/2,iy=0;y<height/2;y+=step,iy++)for(let x=-width/2,ix=0;x<width/2;x+=step,ix++){const w=Math.min(step,width/2-x),h=Math.min(step,height/2-y),px=Math.min(29,Math.floor((x+w/2+width/2)/width*30)),py=Math.min(43,Math.floor((y+h/2+height/2)/height*44));rows.push({x,y,w,h,ix,iy,index:(py*30+px)*4});}tileGrids.set(key,rows);if(tileGrids.size>24)tileGrids.delete(tileGrids.keys().next().value);return rows;}
  function readSource(mode){if(sourcePixels[mode])return sourcePixels[mode];const image=images[mode];if(!image.complete||!image.naturalWidth)return null;const c=document.createElement('canvas');c.width=30;c.height=44;const g=c.getContext('2d',{willReadFrequently:true});if(!g)return null;g.drawImage(image,0,0,30,44);bodyStats.sourceReads++;return sourcePixels[mode]=g.getImageData(0,0,30,44).data;}
  function bodyTexture(p,mode,{flash=0,time=0}={}){
    const image=images[mode];if(!image.complete||!image.naturalWidth)return null;
    if(mode===0&&flash===0)return image;
    const source=readSource(mode);if(!source)return image;
    const seed=(p.id||1)*.13,key=mode+':'+Math.floor(time*24)+':'+flash,holder=p;
    let entry=bodyFrames.get(holder);if(entry?.key===key){bodyStats.hits++;return entry.canvas;}
    if(!entry){entry=bodyPool.pop();if(entry)bodyStats.reuses++;else{const c=document.createElement('canvas');c.width=30;c.height=44;const g=c.getContext('2d',{willReadFrequently:true});if(!g)return image;entry={canvas:c,ctx:g,pixels:g.createImageData(30,44),key:''};bodyStats.allocations++;}bodyFrames.set(holder,entry);}
    let baseColors=sourceColors[mode];
    if(!baseColors){baseColors=[];for(let y=0;y<44;y++)for(let x=0;x<30;x++){const i=(y*30+x)*4,r=source[i]/255,g=source[i+1]/255,b=source[i+2]/255;entry.pixels.data[i+3]=source[i+3];if(source[i+3])baseColors.push({i,x,y,r,g,b,lum:r*.299+g*.587+b*.114});}sourceColors[mode]=baseColors;}
    const data=entry.pixels.data,t=time+seed*7,period=mode===1?6:mode===2?2.8:2.2,pos=((t%period)+period)%period/period*140-30,phase=Math.floor(t*3),k=.57735,cs=[],sn=[];
    if(mode===4)for(let i=0;i<74;i++){cs[i]=Math.cos(i*.09+t*1.2);sn[i]=Math.sin(i*.09+t*1.2);}
    const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
    if(entry.sourceMode!==mode){for(let i=3;i<source.length;i+=4)data[i]=source[i];entry.sourceMode=mode;}
    if(mode===3&&entry.sparkPhase!==phase){entry.sparkPhase=phase;entry.sparkles=new Set();for(const v of baseColors)if(v.lum>.5){const raw=Math.sin((v.x+phase)*127.1+(v.y+phase)*311.7+seed*13.7)*43758.5453;if(raw-Math.floor(raw)>=.985)entry.sparkles.add(v.i);}}
    for(const v of baseColors){
      const {i,x,y,lum}=v;let {r,g,b}=v;
      if(mode===3&&entry.sparkles.has(i)){const a=smooth(.5,.8,lum)*.8;r+=(1-r)*a;g+=(.98-g)*a;b+=(.85-b)*a;}
      if(mode===4){const c=cs[x+y],s=sn[x+y],v=k*k*(r+g+b)*(1-c),a=.6*smooth(.4,.75,lum),rr=r*c+k*(b-g)*s+v,gg=g*c+k*(r-b)*s+v,bb=b*c+k*(g-r)*s+v;r+=(rr-r)*a;g+=(gg-g)*a;b+=(bb-b)*a;}
      if(mode>=1&&Math.abs(x+y*.55-pos)<=(mode===1?1:2.5)){const a=mode===1?.18:.42;r+=(1-r)*a;g+=(1-g)*a;b+=(1-b)*a;}
      data[i]=(r+(1-r)*flash)*255;data[i+1]=(g+(1-g)*flash)*255;data[i+2]=(b+(1-b)*flash)*255;
    }
    entry.ctx.putImageData(entry.pixels,0,0);entry.key=key;bodyStats.renders++;return entry.canvas;
  }
  function releaseBody(p){globalThis.PackSurface?.release?.(p);const entry=bodyFrames.get(p);if(!entry)return;bodyFrames.delete(p);entry.key='';entry.sourceMode=-1;entry.sparkPhase=undefined;entry.sparkles=null;bodyStats.released++;if(bodyPool.length<32)bodyPool.push(entry);else entry.canvas.width=entry.canvas.height=0;}
  // Shared 30×44 gold frames keep crowded rain events off the per-pack pixel path.
  const goldFrames=new Map(),goldPixels=new WeakMap(),goldStats={renders:0,hits:0},reducedGoldMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function goldBodyTexture(mode,{flash=0,time=0,seed=0}={}){
    const source=readSource(mode);if(!source)return images[mode];
    const phase=reducedGoldMotion?.matches?0:((Math.floor(time*8)+seed%8)%24+24)%24,bucket=Math.min(3,Math.max(0,Math.round(flash*3))),key=mode+':'+phase+':'+bucket;
    if(goldFrames.has(key)){goldStats.hits++;return goldFrames.get(key);}
    const canvas=document.createElement('canvas');canvas.width=30;canvas.height=44;const g=canvas.getContext('2d',{willReadFrequently:true});if(!g)return images[mode];
    const pixels=g.createImageData(30,44),data=pixels.data,sweep=phase/24*72-12;
    for(let y=0;y<44;y++)for(let x=0;x<30;x++){
      const i=(y*30+x)*4;data[i+3]=source[i+3];if(!source[i+3])continue;
      const lum=(source[i]*.299+source[i+1]*.587+source[i+2]*.114)/255,shine=Math.max(0,1-Math.abs(x+y*.65-sweep)/3.5)*.65,spark=lum>.35&&(x*17+y*31+phase*7)%101<2?.75:0,a=Math.max(shine,spark,bucket/3*.9);
      const r=Math.min(1,.08+lum*1.32),green=Math.min(1,.035+lum*1.08),b=.012+lum*.34;
      data[i]=(r+(1-r)*a)*255;data[i+1]=(green+(1-green)*a)*255;data[i+2]=(b+(.86-b)*a)*255;
    }
    g.putImageData(pixels,0,0);goldPixels.set(canvas,data);goldFrames.set(key,canvas);goldStats.renders++;if(goldFrames.size>160)goldFrames.delete(goldFrames.keys().next().value);return canvas;
  }
  function goldGlints(ctx,p,time){
    const phase=reducedGoldMotion?.matches?0:Math.floor(time*8+(p.id||0))%12;
    ctx.fillStyle='#fff1b0';
    for(const [x,y,on]of [[-p.w*.43,-p.h*.22,phase<5],[p.w*.38,p.h*.21,phase>=6&&phase<10]])if(on){const k=Math.max(1,Math.round(p.w/40));ctx.fillRect(x-k*2,y-k/2,k*4,k);ctx.fillRect(x-k/2,y-k*2,k,k*4);}
  }
  function init(){if(gl)return true;shaderCanvas=document.createElement('canvas');shaderCanvas.width=30;shaderCanvas.height=44;gl=shaderCanvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return false;
    const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
    const vs='attribute vec2 p;varying vec2 UV;void main(){UV=p;gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}';
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,KaikaPackFragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    uniforms=Object.fromEntries(['u_texture','mode','stage','damage','flash','dissolve','seed','TIME','glow','burn','TEXTURE_PIXEL_SIZE'].map(k=>[k,gl.getUniformLocation(program,k)]));return true;
  }
  function render(mode,{damage=0,stage=0,flash=0,dissolve=0,seed=.31,time=performance.now()/1000}={}){
    mode=Math.max(0,Math.min(4,mode));const image=images[mode];if(!image.complete||!image.naturalWidth)return null;if(!init())return image;
    gl.useProgram(program);gl.viewport(0,0,30,44);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    if(!textures[mode]){const tx=gl.createTexture();textures[mode]=tx;gl.bindTexture(gl.TEXTURE_2D,tx);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);}else gl.bindTexture(gl.TEXTURE_2D,textures[mode]);
    for(const [k,v]of Object.entries({damage,flash,dissolve,seed,TIME:time}))gl.uniform1f(uniforms[k],v);gl.uniform1i(uniforms.mode,mode);gl.uniform1i(uniforms.stage,stage);gl.uniform1i(uniforms.u_texture,0);gl.uniform2f(uniforms.TEXTURE_PIXEL_SIZE,1/30,1/44);gl.uniform4f(uniforms.glow,1,.92,.6,1);gl.uniform4f(uniforms.burn,1,.9,.5,1);gl.drawArrays(gl.TRIANGLES,0,6);return shaderCanvas;
  }
  const modeOf=p=>Math.min(4,Math.max(0,p.visualTier??(p.type===0?0:p.type===1?1:3)));
  function drawPack(ctx,p,decorative=false,simulationTime){const w=p.w,h=p.h,now=Number.isFinite(simulationTime)?simulationTime:performance.now()/1000,dt=Math.min(.05,Math.max(0,now-(p.kkAt??now)));p.kkAt=now;
    const mode=modeOf(p);
    p.kkWobV=((p.kkWobV||0)+(-(p.kkWob||0)*260-(p.kkWobV||0)*14)*dt);p.kkWob=(p.kkWob||0)+p.kkWobV*dt;p.kkFlash=Math.max(0,(p.kkFlash||0)-dt*7);p.kkPop=Math.max(0,(p.kkPop||0)-dt*6);
    const rawFlash=p.kkFlash||0,flash=rawFlash>.75?.9:rawFlash*.5;const image=p.golden?goldBodyTexture(mode,{flash,time:now,seed:p.id||0}):bodyTexture(decorative?decorativeBodies[mode]:p,mode,{flash,time:now});
    ctx.save();p.renderPose=PackSurface.apply(ctx,p,now);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#080e104d';ctx.fillRect(-w/2+4,-h/2+6,w,h);
    if(image)ctx.drawImage(image,-w/2,-h/2,w,h);else{ctx.fillStyle=p.golden?'#e8b74b':colors[mode];ctx.fillRect(-w/2,-h/2,w,h);}if(p.golden)goldGlints(ctx,p,now);if(!decorative&&p.foilScars?.length)PackSurface.draw(ctx,p,now);ctx.restore();
    // Pack wear is communicated by tears and hit feedback; no health HUD is drawn.
  }
  function backdrop(ctx,view){const {W,H,state,time}=view;if(window.ReferenceBackground){if(ReferenceBackground.status?.available===false){ctx.fillStyle=state==='ready'?'#070b16':'#233337';ctx.fillRect(0,0,W,H);}else{ctx.imageSmoothingEnabled=false;ctx.drawImage(ReferenceBackground.render(W,H,time,state==='ready'),0,0,W,H);}}else{ctx.fillStyle='#233337';ctx.fillRect(0,0,W,H);}
    const now=performance.now()/1000;for(let i=openEffects.length-1;i>=0;i--){const e=openEffects[i];if(state!=='paused')e.t+=Math.min(safe?Infinity:.05,Math.max(0,now-e.last));e.last=now;if(e.t>1.05){releaseOpening(e);openEffects.splice(i,1);continue;}drawOpening(ctx,e,e.t);}
    if(state==='ready'){const small=W<600,s=small?.65:Math.min(W/850,1.2),cx=W*(small?.73:.71),cy=H*(small?.7:.52);for(const [i,p]of [{type:1,x:cx-83*s,y:cy-17*s,angle:-.27,w:128*s,h:188*s},{type:2,visualTier:4,x:cx+91*s,y:cy-31*s,angle:.29,w:128*s,h:188*s},{type:0,x:cx+4*s,y:cy+34*s,angle:-.09,w:151*s,h:221*s}].entries())drawPack(ctx,{...p,y:p.y+Math.sin(time*1.25+i)*6,hp:1,maxHp:1,flash:0},true);}
  }
  function packHTML(i){const mode=i===0?0:i===1?1:3;return `<img class="mini-pack pixel-pack" src="${new URL(names[mode]+'.webp',base).href}" width="30" height="44" alt="" aria-hidden="true" style="image-rendering:pixelated">`;}
  function hit(p,damage,angle,intensity=1,impact,time=0,feedback=true){p.kkUnit=damage;const contact={...impact,damage:impact?.damage??damage,pose:impact?.pose||PackSurface.pose(p,time)};if(feedback){p.kkWobV=(p.kkWobV||0)+(Math.cos(angle)<0?-1:1)*(8+Math.min(damage/p.maxHp,1)*12);p.kkFlash=Math.min(.7,.55*intensity);p.kkPop=Math.min(1,.75*intensity);}PackSurface.scar(p,angle,contact,time,intensity);}
  function drawOpening(ctx,e,time){
    const gap=12*(1-(1-Math.min(1,time/.12))**3)+58*time;
    for(let i=0;i<2;i++){const polygon=e.cut.polygons[i];if(polygon.length<3)continue;const sign=i===0?1:-1,center=e.centers[i];
      const tiles=e.tiles[i];ctx.save();ctx.globalAlpha=1;ctx.translate(e.x+e.vx*time*.18,e.y+e.vy*time*.12-55*time+200*time*time);ctx.rotate(e.angle);ctx.scale(e.scale,e.scale);ctx.translate(e.cut.normal.x*gap*sign+center.x,e.cut.normal.y*gap*sign+center.y);ctx.rotate(sign*time*.7);ctx.translate(-center.x,-center.y);
      const bodyVisible=safe?time<.68:time<.32||time<(e.releaseEnds?.[i]??Math.max(0,...tiles.map(t=>t.release)));
      if(bodyVisible){ctx.save();if(e.paths?.[i])ctx.clip(e.paths[i]);else{ctx.beginPath();polygon.forEach((v,k)=>k?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.clip();}
      if(time>=.32&&!safe){
        ctx.beginPath();let span=null;
        // The union is identical: merge only overlapping rectangles in the same row.
        for(const tile of tiles)if(time<tile.release){const right=tile.x+tile.w+.1;
          if(span&&tile.y===span.y&&tile.h===span.h&&tile.x<=span.right){span.right=Math.max(span.right,right);}
          else{if(span)ctx.rect(span.x,span.y,span.right-span.x,span.h+.1);span={x:tile.x,y:tile.y,h:tile.h,right};}
        }
        if(span)ctx.rect(span.x,span.y,span.right-span.x,span.h+.1);ctx.clip();
      }
      ctx.globalAlpha=safe?Math.max(0,1-Math.max(0,time-.32)/.36):1;ctx.imageSmoothingEnabled=false;ctx.drawImage(e.image,-e.w/2,-e.h/2,e.w,e.h);ctx.strokeStyle='#e6d9b8';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(e.cut.a.x,e.cut.a.y);ctx.lineTo(e.cut.b.x,e.cut.b.y);ctx.stroke();ctx.restore();}
      for(const tile of tiles){const age=time-tile.release;if(age<0||age>tile.life)continue;const k=age/tile.life,size=Math.max(.5,Math.min(tile.w,tile.h)*.55*(1-k)),drift=tile.drift,x=tile.x+tile.w/2+e.cut.normal.x*sign*drift*age+tile.sway*age,y=tile.y+tile.h/2+e.cut.normal.y*sign*drift*age-28*age+70*age*age;ctx.globalAlpha=1-k;ctx.fillStyle=tile.color;ctx.fillRect(Math.round(x),Math.round(y),size,size);}
      ctx.restore();
    }
  }
  function opened(p){
    const time=p.kkAt||0,pose=p.lastCut?.pose||p.renderPose||PackSurface.pose(p,time),mode=modeOf(p),image=openingCanvas(safe?30:Math.ceil(p.w),safe?44:Math.ceil(p.h));const c=image.getContext('2d',{willReadFrequently:true});if(safe)c.scale(image.width/p.w,image.height/p.h);c.translate(p.w/2,p.h/2);c.imageSmoothingEnabled=false;const tex=p.golden?goldBodyTexture(mode,{time,seed:p.id||0}):bodyTexture(p,mode,{time});if(tex)c.drawImage(tex,-p.w/2,-p.h/2,p.w,p.h);else{c.fillStyle=p.golden?'#e8b74b':colors[mode];c.fillRect(-p.w/2,-p.h/2,p.w,p.h);}PackSurface.draw(c,p,time,{cache:false});
    const cut=PackSurface.split(p),tiles=[[],[]],pixels=(p.golden?goldPixels.get(tex):mode>0?bodyFrames.get(p)?.pixels.data:null)||readSource(mode),step=Math.max(4,Math.ceil(Math.min(p.w,p.h)/(safe?6:14)));
    const allTiles=[];for(const cell of tileGrid(p.w,p.h,step)){const {x,y,w,h,ix,iy,index}=cell;if(pixels&&pixels[index+3]<30)continue;const raw=Math.sin(ix*127.1+iy*311.7+(p.id||1)*13.7)*43758.5453,seed=raw-Math.floor(raw),distance=(x+w/2-cut.a.x)*cut.normal.x+(y+h/2-cut.a.y)*cut.normal.y,tile=tilePool.pop();if(tile)openingResources.tilesReused++;else openingResources.tilesAllocated++;const next=tile||{};next.x=x;next.y=y;next.w=w;next.h=h;next.seed=seed;next.drift=12+seed*18;next.sway=Math.sin(seed*42)*14;next.release=.32+seed*.3;next.life=.26+seed*.12;next.color=pixels?`rgb(${pixels[index]},${pixels[index+1]},${pixels[index+2]})`:colors[mode];allTiles.push(next);if(distance>=-step*.75)tiles[0].push(next);if(distance<=step*.75)tiles[1].push(next);}

    const centers=cut.polygons.map(polygon=>polygon.reduce((c,v)=>({x:c.x+v.x/polygon.length,y:c.y+v.y/polygon.length}),{x:0,y:0})),paths=typeof Path2D==='function'?cut.polygons.map(polygon=>{const path=new Path2D();polygon.forEach((v,k)=>k?path.lineTo(v.x,v.y):path.moveTo(v.x,v.y));path.closePath();return path;}):null;
    const releaseEnds=tiles.map(half=>half.reduce((end,tile)=>Math.max(end,tile.release),0));
    const e={allTiles,centers,paths,releaseEnds,x:p.x,y:p.y,w:p.w,h:p.h,vx:p.vx||0,vy:p.vy||0,angle:pose.angle||0,scale:pose.scale||1,image,cut,tiles,t:0,last:performance.now()/1000};openEffects.push(e);if(openEffects.length>openingLimit){releaseOpening(openEffects.shift());}releaseBody(p);return e;
  }
  function clearOpenings(){for(const e of openEffects)releaseOpening(e);openEffects.length=0;for(const c of openingPool)c.width=c.height=0;openingPool.length=tilePool.length=0;tileGrids.clear();}
  window.ReferencePackArt={openingResources,get openingPoolSize(){return openingPool.length;},get tilePoolSize(){return tilePool.length;},clearOpenings,releaseBody,images,names,render,bodyTexture,bodyStats,get bodyPoolSize(){return bodyPool.length;},goldBodyTexture,goldStats,get goldCacheSize(){return goldFrames.size;},get openingStats(){return{active:openEffects.length,limit:openingLimit,snapshotPixels:openEffects.reduce((n,e)=>n+e.image.width*e.image.height,0)};},drawPack,drawBackdrop:backdrop,packHTML,colors,hit,opened,drawOpening};
})();
