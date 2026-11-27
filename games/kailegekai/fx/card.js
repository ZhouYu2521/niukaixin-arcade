/* Layered WebGL card. Perspective, foil/holo and spring coefficients follow
   the reference export; supplied art is an optional replaceable input. */
(() => {
  'use strict';
  const C=KaikaFXConfig, W=C.card.width, H=C.card.height, TAU=Math.PI*2;
  const cardWebGLDisabled=()=>globalThis.KaikaRuntime?.disableCardWebGL??globalThis.KaikaRuntime?.disableWebGL;
  const cardCanvas2D=()=>globalThis.KaikaRuntime?.cardCanvas2D??globalThis.KaikaRuntime?.canvas2D;
  const fontReady=(document.fonts?.load('900 30px KaikaPixel')||Promise.resolve()).catch(()=>[]);
  let fontLoaded=false; fontReady.then(()=>{fontLoaded=true;});
  const artLoads=new Map(),thumbnailCache=new Map(),thumbnailJobs=new Set(),failedArtCards=new Set();
  function retryFailedArt(){
    if(document.hidden||globalThis.navigator?.onLine===false)return;
    for(const card of failedArtCards){
      if(card.destroyed){failedArtCards.delete(card);continue;}
      if(card.host.isConnected&&card.host.getClientRects().length)card.setArt(card.model.art);
    }
  }
  globalThis.addEventListener?.('online',retryFailedArt);
  globalThis.addEventListener?.('pageshow',retryFailedArt);
  globalThis.addEventListener?.('hashchange',retryFailedArt);
  document.addEventListener?.('visibilitychange',retryFailedArt);
  const thumbnailLimit=32*1024*1024;
  let thumbnailBytes=0,thumbnailScheduled=false;
  const thumbnailStats={renders:0,cacheHits:0,imageLoads:0};
  function loadArt(src,priority='auto'){
    let entry=artLoads.get(src);if(entry){artLoads.delete(src);artLoads.set(src,entry);return entry;}
    entry={image:null,promise:null};thumbnailStats.imageLoads++;
    entry.promise=new Promise((resolve,reject)=>{const img=new Image();img.decoding='async';img.fetchPriority=priority;img.onload=async()=>{try{await img.decode?.();}catch{}entry.image=img;resolve(img);};img.onerror=()=>{artLoads.delete(src);reject(Error('Art load failed'));};img.src=src;});
    artLoads.set(src,entry);if(artLoads.size>32)artLoads.delete(artLoads.keys().next().value);return entry;
  }
  async function preloadArt(sources,active=()=>true){
    // Warm the next few atlas sheets serially, yielding to visible cards and input.
    for(const src of [...new Set(sources.filter(Boolean))].slice(0,4)){
      await new Promise(resolve=>{if(globalThis.requestIdleCallback)requestIdleCallback(resolve,{timeout:500});else setTimeout(resolve,32);});
      if(!active())return;
      try{await loadArt(src,'low').promise;}catch{}
    }
  }
  function scheduleThumbnails(){
    if(thumbnailScheduled||!thumbnailJobs.size)return;thumbnailScheduled=true;
    const run=()=>{thumbnailScheduled=false;const card=thumbnailJobs.values().next().value;if(!card)return;thumbnailJobs.delete(card);if(!card.destroyed&&card.host.isConnected&&card.host.getClientRects().length)card.renderThumbnail();scheduleThumbnails();};
    if(globalThis.requestIdleCallback)requestIdleCallback(run,{timeout:120});else requestAnimationFrame(()=>setTimeout(run,0));
  }
  function discardThumbnail(entry){entry.bitmap.width=entry.bitmap.height=0;if(entry.art)entry.art.width=entry.art.height=0;}
  function cacheThumbnail(key,canvas,renderer,art=null){
    const bitmap=document.createElement('canvas');bitmap.width=canvas.width;bitmap.height=canvas.height;bitmap.getContext('2d',cardCanvas2D()).drawImage(canvas,0,0);
    const previous=thumbnailCache.get(key);if(previous){thumbnailBytes-=previous.bytes;discardThumbnail(previous);}
    const bytes=(bitmap.width*bitmap.height+(art?art.width*art.height:0))*4;thumbnailCache.set(key,{bitmap,renderer,art,bytes});thumbnailBytes+=bytes;
    while(thumbnailBytes>thumbnailLimit&&thumbnailCache.size>1){const oldest=thumbnailCache.keys().next().value,entry=thumbnailCache.get(oldest);thumbnailBytes-=entry.bytes;thumbnailCache.delete(oldest);discardThumbnail(entry);}
  }
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,k)=>a+(b-a)*k;
  const vertex=`
    attribute vec2 a_position;
    uniform vec2 card_size,tilt,u_resolution,u_offset,u_scale;
    uniform float depth,persp,u_rotation;
    varying vec2 lp,v_uv;
    void main(){
      lp=a_position;v_uv=a_position/card_size;
      vec2 c=card_size*.5;vec3 p=vec3(a_position-c,depth);
      float ca=cos(tilt.x),sa=sin(tilt.x);
      p=vec3(p.x*ca+p.z*sa,p.y,-p.x*sa+p.z*ca);
      float cb=cos(tilt.y),sb=sin(tilt.y);
      p=vec3(p.x,p.y*cb-p.z*sb,p.y*sb+p.z*cb);
      vec2 xy=p.xy*(persp/max(persp-p.z,1.));
      xy*=u_scale;
      xy=mat2(cos(u_rotation),sin(u_rotation),-sin(u_rotation),cos(u_rotation))*xy;
      vec2 screen=c+xy+vec2(100.,110.)+u_offset;
      gl_Position=vec4(screen/u_resolution*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    }`;
  function surface(){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;return canvas;}
  function rounded(ctx,x,y,w,h,r=6){
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.lineTo(x+w-r,y+3);ctx.lineTo(x+w,y+3+r);ctx.lineTo(x+w,y+h-r);ctx.lineTo(x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.lineTo(x,y+h-r);ctx.lineTo(x,y+r);ctx.closePath();
  }
  function box(ctx,x,y,w,h,color,r=6){ctx.fillStyle=color;rounded(ctx,x,y,w,h,r);ctx.fill();}
  function label(ctx,text,x,y,size=30,color=C.palette.ink,align='left',weight=900){
    ctx.font=`${weight} ${size}px KaikaPixel,"PingFang SC","Microsoft YaHei",system-ui,sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
  }
  function bitmap(ctx,rows,x,y,s,col){ctx.fillStyle=col;rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='X')ctx.fillRect(x+i*s,y+j*s,s,s);}));}
  const shapes=[['.......','..XXX..','.XXXXX.','.XXXXX.','.XXXXX.','..XXX..','.......'],['...X...','..XXX..','.XXXXX.','XXXXXXX','.XXXXX.','..XXX..','...X...'],['...X...','...X...','..XXX..','XXXXXXX','..XXX..','...X...','...X...'],['.XXXXX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...','.......'],['X..X..X','X.XXX.X','XXXXXXX','XXXXXXX','.XXXXX.','.XXXXX.','.......'],['X..X..X','.X.X.X.','..XXX..','XXXXXXX','..XXX..','.X.X.X.','X..X..X']];
  function wrap(ctx,text,width){const lines=[];let line='';for(const c of text){if(ctx.measureText(line+c).width>width&&line){lines.push(line);line='';}line+=c;}if(line)lines.push(line);return lines;}
  function shade(hex,k){const n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.round(k>=0?v+(255-v)*k:v*(1+k)).toString(16).padStart(2,'0')).join('');}
  function bladeStamp(ctx,x,y,scale=1,color=C.palette.paper){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle=color;
    ctx.beginPath();for(const [i,[a,b]]of [[22,39],[43,18],[51,3],[35,10],[14,31]].entries())ctx[i?'lineTo':'moveTo'](a,b);ctx.closePath();ctx.fill();
    ctx.beginPath();for(const [i,[a,b]]of [[8,27],[29,48],[24,53],[3,32]].entries())ctx[i?'lineTo':'moveTo'](a,b);ctx.closePath();ctx.fill();
    ctx.beginPath();for(const [i,[a,b]]of [[12,40],[18,46],[7,57],[1,51]].entries())ctx[i?'lineTo':'moveTo'](a,b);ctx.closePath();ctx.fill();ctx.restore();
  }
  function bladeFrame(ctx){
    const p=C.palette;ctx.save();
    // These solid corner fittings sit on the frame, above both the art and watermark.
    for(const [x,y,flip]of [[24,80,1],[528,500,-1]]){ctx.save();ctx.translate(x,y);ctx.scale(flip,flip);ctx.fillStyle=p.ink;ctx.fillRect(0,0,111,15);ctx.fillRect(0,0,15,81);ctx.fillStyle=p.paper;ctx.fillRect(6,6,93,6);ctx.fillRect(6,6,6,63);ctx.restore();}
    for(const [x,y]of [[480,86],[42,476]]){ctx.fillStyle=p.ink;ctx.fillRect(x-6,y-6,42,24);ctx.fillStyle=p.paper;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+i*12,y);ctx.lineTo(x+i*12+6,y);ctx.lineTo(x+i*12,y+12);ctx.lineTo(x+i*12-6,y+12);ctx.closePath();ctx.fill();}}
    box(ctx,18,15,66,59,p.ink,3);bladeStamp(ctx,28,20,.85);ctx.restore();
  }
  function bladeWatermark(ctx,rarity){
    ctx.save();ctx.beginPath();ctx.rect(24,80,504,420);ctx.clip();ctx.translate(276,246);
    ctx.globalAlpha=rarity>=3?.32:.2;ctx.fillStyle=ctx.strokeStyle=rarity>=3?'#fff0c2':'#25464b';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(0,-154);ctx.lineTo(154,0);ctx.lineTo(0,154);ctx.lineTo(-154,0);ctx.closePath();ctx.stroke();
    for(const direction of [-1,1]){
      ctx.save();ctx.rotate(direction*Math.PI/4);
      ctx.beginPath();ctx.moveTo(0,-200);ctx.lineTo(21,-158);ctx.lineTo(21,64);ctx.lineTo(-21,64);ctx.lineTo(-21,-158);ctx.closePath();ctx.fill();
      ctx.fillRect(-54,64,108,15);ctx.fillRect(-12,79,24,58);ctx.fillRect(-24,137,48,14);
      ctx.restore();
    }
    ctx.restore();
  }
  // One shared GPU context renders static gallery faces with the same material as details.
  // Each tile owns its art layers, so late image/font loads cannot overwrite another tile.
  let snapshotRenderer, snapshotUnavailable=false;
  function materialSnapshot(card,ctx,back,omitArt=false){
    if(cardWebGLDisabled())return false;
    if(snapshotUnavailable)return false;
    if(!snapshotRenderer){
      const renderer=Object.create(Card.prototype);renderer.canvas=document.createElement('canvas');
      renderer.canvas.width=752;renderer.canvas.height=976;
      renderer.gl=renderer.canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
      if(!renderer.gl){snapshotUnavailable=true;return false;}
      renderer.canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();renderer.ready=false;});
      renderer.canvas.addEventListener('webglcontextrestored',()=>{try{renderer.init();renderer.ready=true;}catch{renderer.ready=false;}});
      try{renderer.init();renderer.ready=true;}catch{snapshotUnavailable=true;return false;}
      snapshotRenderer=renderer;
    }
    const renderer=snapshotRenderer;
    // Keep the same context while the driver recovers; recreating one per tile
    // can evict the oldest (arena background) context on Android WebViews.
    if(renderer.gl.isContextLost()||!renderer.ready)return false;
    Object.assign(renderer,{model:card.model,state:card.state,seed:card.seed,hover:0});
    renderer.uploadLayers(card.surfaces);
    renderer.renderWebGL(card.model.materialTime??0,[0,0],1,0,back,omitArt);
    ctx.drawImage(renderer.canvas,100,110,W,H,0,0,W,H);
    card.host.dataset.renderer='material-snapshot';return true;
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const lifeCards=new Set(),lifeHosts=new WeakMap();
  const lifeObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){const card=lifeHosts.get(e.target);if(card){card.lifeVisible=e.isIntersecting;card.syncLife();}}},{threshold:.01}):null;
  function pauseLife(){const modal=document.querySelector('.kk-stage[open],.kk-embedded-stage');for(const card of lifeCards)card.host.classList.toggle('kk-card-life-paused',document.hidden||!!(modal&&!modal.contains(card.host)));}
  reducedMotion.addEventListener?.('change',()=>{for(const card of lifeCards){card.removeLife();card.lastThumbnailKey=null;card.refresh();}});
  document.addEventListener?.('visibilitychange',pauseLife);
  if(typeof MutationObserver==='function'&&document.body)new MutationObserver(pauseLife).observe(document.body,{childList:true});
  const instances=new Set();let animationFrame=0;
  function scheduleCards(){if(!animationFrame&&instances.size)animationFrame=requestAnimationFrame(loop);}
  let tick=0,acquisitionBack=null,acquisitionFont=false;
  function loop(t){animationFrame=0;const dt=clamp((t-tick)/1000||.016,0,.05);tick=t;const modal=document.querySelector('.kk-stage[open],.kk-embedded-stage');for(const card of instances){if(!card.host.isConnected||!card.host.getClientRects().length||(modal&&!modal.contains(card.host)))continue;const r=card.host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const highRate=card.over||modal||t/1000-card.juiceAt<.4;if(!highRate&&t-(card.lastDraw||0)<32)continue;const delta=card.lastDraw?clamp((t-card.lastDraw)/1000,0,.05):dt;card.lastDraw=t;card.draw(t/1000,delta);}if(instances.size)scheduleCards();else tick=0;}
  class Card {
    static backCanvas(){
      if(acquisitionBack&&acquisitionFont===fontLoaded)return acquisitionBack;
      acquisitionBack=surface();acquisitionFont=fontLoaded;const bc=acquisitionBack.getContext('2d',cardCanvas2D()),p=C.palette;
      box(bc,0,0,W,H,p.ink);box(bc,3,3,W-6,H-6,p.edge);box(bc,12,12,W-24,H-24,p.slate);
      bc.fillStyle=p.slateLight;for(let y=21;y<H-21;y+=21)for(let x=21;x<W-21;x+=21)if((x+y)%42===0)bc.fillRect(x,y,9,9);
      bc.strokeStyle=p.edge;bc.lineWidth=9;bc.strokeRect(30,30,W-60,H-60);bitmap(bc,shapes[5],171,267,30,p.paper);label(bc,'开了个开',276,540,40,p.paper,'center');return acquisitionBack;
    }
    constructor(host,model={}){
      this.host=host;host.classList.add('kk-card-view');
      this.model={name:'待设计卡牌',rarity:0,level:1,stage:0,description:'等待你的卡牌设计',effect:'卡牌效果',...model};
      host.setAttribute('aria-label',this.model.accessibleLabel||`${this.model.name}，${C.names[this.model.rarity]}，${this.model.level}级`);
      this.canvas=document.createElement('canvas');this.canvas.className='kk-card-canvas';this.canvas.setAttribute('aria-hidden','true');
      Object.assign(this.canvas.style,{position:'absolute',left:`${-100/W*100}%`,top:`${-110/H*100}%`,width:`${752/W*100}%`,height:`${976/H*100}%`,pointerEvents:'none'});
      this.canvas.width=752;this.canvas.height=976;host.prepend(this.canvas);
      this.gl=this.model.canvasOnly||cardWebGLDisabled()?null:this.canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
      this.state={flip:0,faceDown:false,glow:0,info:1,silhouette:model.silhouette?1:0,silhouetteForm:null,halo:0,x:0,y:0,sx:1,sy:1,rotation:0,opacity:1};
      this.target=[0,0];this.tilt=[0,0];this.hover=0;this.over=false;this.seed=model.seed??((model.rarity||0)*.81+.37);this.scale=1;this.rotation=0;this.juiceAt=-9;this.juiceScale=0;this.juiceRot=0;this.textures=[];this.surfaces=[];
      // Track contact explicitly: embedded browsers can report buttons=0 for touch.
      this.contact=null;this.inputBounds=null;
      this.onMove=e=>{
        if(this.model.interactive===false)return;
        if(e.pointerType!=='mouse'&&e.pointerType&&this.contact!==e.pointerId)return;
        if(this.contact!==null&&e.pointerId!==this.contact)return;
        const r=this.inputBounds||host.getBoundingClientRect();if(!r.width||!r.height)return;
        this.target=[clamp((e.clientX-r.left)/r.width*2-1,-1,1),clamp((e.clientY-r.top)/r.height*2-1,-1,1)];this.over=true;
        if(this.model.canvasOnly){
          host.style.setProperty('--kk-touch-rx',(-this.target[1]*8).toFixed(2)+'deg');
          host.style.setProperty('--kk-touch-ry',(this.target[0]*10).toFixed(2)+'deg');
          host.classList.add('kk-card-tilting');
        }
      };
      this.onLeave=()=>{if(this.contact!==null)return;this.over=false;this.target=[0,0];this.inputBounds=null;host.classList.remove?.('kk-card-tilting');};
      this.onDown=e=>{
        if(this.model.interactive===false||e.isPrimary===false||e.button>0||this.contact!==null)return;
        this.contact=e.pointerId;this.inputBounds=host.getBoundingClientRect();
        try{host.setPointerCapture?.(e.pointerId);}catch{}
        this.onMove(e);
      };
      this.onUp=e=>{if(e&&this.contact!==null&&e.pointerId!==this.contact)return;const id=this.contact;this.contact=null;this.onLeave();try{if(id!==null&&host.hasPointerCapture?.(id))host.releasePointerCapture(id);}catch{}};
      this.onEnter=()=>this.juice(.05,.03);
      this.onInputBlur=()=>this.onUp();
      this.onInputHidden=()=>{if(document.hidden)this.onUp();};
      this.inputEvents={pointerdown:this.onDown,pointermove:this.onMove,pointerleave:this.onLeave,pointerenter:this.onEnter,pointerup:this.onUp,pointercancel:this.onUp,lostpointercapture:this.onUp};
      for(const [type,fn]of Object.entries(this.inputEvents))host.addEventListener(type,fn);
      // Keep cached faces cached: only the compositor transform follows the finger.
      if(this.model.canvasOnly&&this.model.interactive!==false)host.classList.add('kk-card-touch');
      globalThis.addEventListener?.('blur',this.onInputBlur);
      document.addEventListener?.('visibilitychange',this.onInputHidden);
      if(this.gl){this.init();host.dataset.renderer='webgl';}else{host.dataset.renderer='canvas';this.canvas.remove();this.canvas=document.createElement('canvas');this.canvas.className='kk-card-fallback';this.canvas.width=W;this.canvas.height=H;host.prepend(this.canvas);this.fallback=this.canvas.getContext('2d',cardCanvas2D());}
      if(!this.model.canvasOnly){if(this.model.art)this.refresh();instances.add(this);scheduleCards();}
      this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);this.resize();
      if(this.model.canvasOnly&&this.model.creatureLife){lifeCards.add(this);lifeHosts.set(host,this);this.lifeVisible=!lifeObserver;lifeObserver?.observe(host);}
      this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dataset.renderer='lost';});
      this.canvas.addEventListener('webglcontextrestored',()=>{this.init();this.refresh();host.dataset.renderer='webgl';});
      this.setArt(this.model.art);
      if(!fontLoaded)fontReady.then(()=>{if(!this.destroyed&&this.host.isConnected)this.refresh();});
    }
    init(){
      const gl=this.gl;const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
      const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,KaikaCardFragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));this.program=program;
      this.uniforms={};for(const k of ['card_size','tilt','u_resolution','u_offset','u_scale','depth','persp','u_rotation','u_texture','TIME','cell','seed','hover','edition','part','inner','grid_origin'])this.uniforms[k]=gl.getUniformLocation(program,k);
      const positions=[],n=12;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=i*W/n,y=j*H/n,x2=(i+1)*W/n,y2=(j+1)*H/n;positions.push(x,y,x2,y,x,y2,x,y2,x2,y,x2,y2);}
      this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);this.count=positions.length/2;
      const a=gl.getAttribLocation(program,'a_position');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.textures=[];
    }
    resize(){
      if(this.model.canvasOnly&&this.model.interactive!==false)this.host.classList.add('kk-card-touch');
      if(this.model.canvasOnly){
        // Static card faces need physical-screen pixels even when combat effects use a lower DPR.
        const width=this.host.clientWidth;if(!width)return;
        const x=Math.min(W,Math.max(288,Math.ceil(width*Math.min(devicePixelRatio||1,3)))),y=Math.round(x*H/W);
        if(this.canvas.width!==x||this.canvas.height!==y){this.canvas.width=x;this.canvas.height=y;this.lastThumbnailKey=null;this.removeLife();this.refresh();}
        return;
      }
      if(!this.gl)return;const d=Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2),width=Math.max(100,this.host.clientWidth);const scale=width/W*d;const x=Math.round(752*scale),y=Math.round(976*scale);if(this.canvas.width!==x||this.canvas.height!==y){this.canvas.width=x;this.canvas.height=y;}
    }
    setArt(src){
      failedArtCards.delete(this);
      const request=this.artRequest=(this.artRequest||0)+1;delete this.host.dataset.artError;delete this.host.dataset.artReady;delete this.host.dataset.artLoading;
      if(!src){this.artImage=null;this.refresh();return;}
      this.host.dataset.artLoading='true';
      if(this.model.canvasOnly&&fontLoaded&&thumbnailCache.has(this.thumbnailKey())){this.refresh();return;}
      const loaded=img=>{if(this.destroyed||request!==this.artRequest)return;this.artImage=img;delete this.host.dataset.artLoading;this.host.dataset.artReady=src;this.refresh();};
      const entry=loadArt(src);if(entry.image)loaded(entry.image);else entry.promise.then(loaded,()=>{if(!this.destroyed&&request===this.artRequest){delete this.host.dataset.artLoading;this.host.dataset.artError='true';failedArtCards.add(this);}});
    }
    set(data){if(Object.keys(data).every(key=>Object.is(this.model[key],data[key])))return this;const old=this.model.art;Object.assign(this.model,data);if(data.art!==undefined&&old!==data.art)this.artImage=null;this.model.rarity=clamp(Math.floor(this.model.rarity||0),0,5);this.refresh();if(data.art!==undefined&&old!==data.art)this.setArt(data.art);return this;}
    juice(amount=.4,rotation=.6*amount){this.juiceAt=performance.now()/1000;this.juiceScale=amount;this.juiceRot=rotation*(Math.random()<.5?-1:1);}
    refresh(){
      if(this.destroyed)return;
      if(this.model.canvasOnly){if(fontLoaded&&thumbnailCache.has(this.thumbnailKey())){thumbnailJobs.delete(this);this.renderThumbnail();return;}thumbnailJobs.add(this);scheduleThumbnails();return;}
      this.buildLayers();
    }
    lifeEnabled(){return !!(this.model.canvasOnly&&this.model.creatureLife&&globalThis.KaikaCard2D&&this.model.art&&this.model.preserveArt&&!this.model.silhouette&&this.state.silhouette<=.5&&!this.state.faceDown&&!reducedMotion.matches);}
    removeLife(){if(this.lifeCanvas)this.lifeCanvas.width=this.lifeCanvas.height=0;this.lifeWindow?.remove();this.lifeWindow=this.lifeCanvas=null;this.lifeKey=null;}
    syncLife(entry=thumbnailCache.get(this.lastThumbnailKey)){
      if(this.destroyed||!this.lifeVisible||!this.lifeEnabled()){this.removeLife();return;}
      if(!entry?.art?.width){if(this.lastThumbnailKey){this.lastThumbnailKey=null;this.refresh();}return;}
      if(this.lifeKey===this.lastThumbnailKey)return;
      this.removeLife();const wrap=document.createElement('span'),canvas=document.createElement('canvas');wrap.className='kk-creature-window'+(this.model.rarity>0?' has-foil':'');wrap.setAttribute('aria-hidden','true');canvas.className='kk-creature-life';canvas.width=entry.art.width;canvas.height=entry.art.height;canvas.getContext('2d',cardCanvas2D()).drawImage(entry.art,0,0);wrap.style.setProperty('--kk-breath-delay',-(this.seed%3)+'s');wrap.style.setProperty('--kk-foil-delay',-(this.seed%7)+'s');wrap.append(canvas);this.host.append(wrap);this.lifeWindow=wrap;this.lifeCanvas=canvas;this.lifeKey=this.lastThumbnailKey;pauseLife();
    }
    thumbnailKey(){return JSON.stringify([this.canvas.width,this.canvas.height,...['name','rarity','level','stage','description','effect','element','progress','seed','art','artFrame','artExcludeRuns','artFit','shiny','paletteId','preserveArt','silhouetteColor','materialTime','watermark'].map(k=>this.model[k]),this.lifeEnabled(),this.state.silhouette>.5,this.state.faceDown,this.state.flip]);}
    renderThumbnail(){
      thumbnailJobs.delete(this);
      if(this.destroyed||!fontLoaded)return;
      const key=this.thumbnailKey(),cached=thumbnailCache.get(key);if(this.model.art&&!this.artImage&&!cached)return;
      this.host.setAttribute('aria-label',this.model.accessibleLabel||`${this.model.name}，${C.names[this.model.rarity]}，${this.model.level}级`);
      if(this.model.art){delete this.host.dataset.artLoading;this.host.dataset.artReady=this.model.art;}
      if(this.lastThumbnailKey===key)return;
      const ctx=this.fallback;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
      if(cached){thumbnailCache.delete(key);thumbnailCache.set(key,cached);ctx.drawImage(cached.bitmap,0,0);this.host.dataset.renderer=cached.renderer;thumbnailStats.cacheHits++;}
      else{
        this.buildLayers();const s=this.state,back=s.faceDown||Math.abs(((s.flip+Math.PI)%(TAU)+TAU)%TAU-Math.PI)>Math.PI*.5;
        const life=this.lifeEnabled()&&!back;let lifeArt=null;
        if(life){lifeArt=document.createElement('canvas');lifeArt.width=Math.min(504,Math.ceil(this.canvas.width*504/W));lifeArt.height=Math.round(lifeArt.width*420/504);lifeArt.getContext('2d',cardCanvas2D()).drawImage(this.surfaces[1],24,80,504,420,0,0,lifeArt.width,lifeArt.height);}
        ctx.save();ctx.scale(this.canvas.width/W,this.canvas.height/H);
        if(!materialSnapshot(this,ctx,back,life)){if(back)ctx.drawImage(this.surfaces[3],0,0);else{ctx.drawImage(this.surfaces[0],0,0);globalThis.KaikaCard2D?.material(ctx,this.model,this.model.materialTime??0);if(this.surfaces[5])ctx.drawImage(this.surfaces[5],0,0);if(!life)ctx.drawImage(this.surfaces[s.silhouette>.5?4:1],0,0);ctx.drawImage(this.surfaces[2],0,0);globalThis.KaikaCard2D?.frame?.(ctx,this.model,this.model.materialTime??0);}}
        ctx.restore();cacheThumbnail(key,this.canvas,this.host.dataset.renderer,lifeArt);thumbnailStats.renders++;
        for(const layer of this.surfaces)layer.width=layer.height=0;this.surfaces=[];
      }
      this.lastThumbnailKey=key;this.host.dataset.thumbnailReady='true';this.syncLife();
    }
    buildLayers(){
      const {rarity:r,level,stage,name,description,effect}=this.model,col=C.colors[r],p=C.palette;
      const win=surface(),art=surface(),body=surface(),back=surface(),sil=surface();const bg=win.getContext('2d',cardCanvas2D());
      bg.fillStyle=r===5?'#3b3355':shade(col,.45);bg.fillRect(12,68,528,444);
      bg.fillStyle=r===5?'#4d4470':shade(col,.57);
      for(let y=70;y<512;y+=12)for(let x=12;x<540;x+=12){if(r===5){if(Math.floor((Math.atan2(y-275,x-276)+Math.PI)/(TAU/18))%2===0)bg.fillRect(x,y,12,12);}else if(((x/12+y/12)%6)<2)bg.fillRect(x,y,9,9);}
      bg.fillStyle='#1f2a2e33';bg.beginPath();bg.ellipse(276,430,140,15,0,0,TAU);bg.fill();
      if(stage>0){for(let y=100;y<470;y+=72)for(let x=45;x<530;x+=72){bg.fillStyle='#fff4ba99';bg.fillRect(x-3,y,9,3);bg.fillRect(x,y-3,3,9);}}
      const ac=art.getContext('2d',cardCanvas2D());ac.imageSmoothingEnabled=false;
      if(this.artImage){
        const img=this.artImage,frame=this.model.artFrame||[0,0,1,1];
        const sx=Math.round(img.width*frame[0]),sy=Math.round(img.height*frame[1]),sw=Math.round(img.width*frame[2]),sh=Math.round(img.height*frame[3]);
        const fit=this.model.artFit||[455,410],n=Math.min(this.model.artFit?Infinity:1,fit[0]/sw,fit[1]/sh);let w=sw*n,h=sh*n;if(r===5&&!this.model.preserveArt){w*=1.12;h*=1.12;}
        const reviewed=this.model.preserveArt&&globalThis.KaikaArtFrames;
        ac.filter=this.model.shiny&&!reviewed?'hue-rotate(145deg) saturate(1.15)':'none';
        if(reviewed){const source=KaikaArtFrames.appearance(img,frame,this.model.artExcludeRuns||[],this.model.paletteId);ac.drawImage(source,0,0,source.width,source.height,Math.round(276-w/2),Math.round(462-h),Math.round(w),Math.round(h));}
        else ac.drawImage(img,sx,sy,sw,sh,Math.round(276-w/2),Math.round(462-h),Math.round(w),Math.round(h));ac.filter='none';
      }
      else{
        // Intentionally neutral shape: validates layers and silhouette swapping, not a creature design.
        const size=75+stage*17,cy=282;
        for(let k=3;k>=0;k--){const rr=size+k*12;ac.fillStyle=k===3?p.ink:(k%2===0?'#fff3b5':col);ac.beginPath();ac.moveTo(276,cy-rr);ac.lineTo(276+rr,cy);ac.lineTo(276,cy+rr);ac.lineTo(276-rr,cy);ac.closePath();ac.fill();}
        ac.fillStyle=p.ink;ac.fillRect(251,cy-13,15,15);ac.fillRect(288,cy-13,15,15);ac.fillRect(265,cy+20,26,6);
        for(let i=0;i<stage;i++){ac.fillStyle='#fff3b5';ac.fillRect(165+i*200,cy-70,12,12);}
        label(ac,'立绘待定',276,444,24,p.ink,'center',700);
      }
      const sc=sil.getContext('2d',cardCanvas2D());sc.drawImage(art,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle=this.model.silhouetteColor||'#fff7cf';sc.fillRect(0,0,W,H);
      const ctx=body.getContext('2d',cardCanvas2D());box(ctx,0,0,W,H,p.ink);box(ctx,3,3,W-6,H-6,col);box(ctx,12,12,W-24,H-24,p.paper,3);
      ctx.clearRect(24,80,504,420);ctx.fillStyle=shade(col,.35);ctx.fillRect(9,3,W-18,3);ctx.fillStyle=shade(col,-.3);ctx.fillRect(9,H-6,W-18,3);
      const blade=this.model.watermark==='blade',titleX=blade?100:24,titleWidth=blade?292:368;
      ctx.font='900 42px KaikaPixel,"PingFang SC","Microsoft YaHei",system-ui,sans-serif';const titleSize=Math.max(20,Math.min(42,42*titleWidth/Math.max(1,ctx.measureText(name).width)));label(ctx,name,titleX,44,titleSize,p.ink);box(ctx,410,20,114,48,shade(col,-.12),3);label(ctx,'Lv'+level,467,44,33,'#ffffff','center');
      box(ctx,21,512,510,42,p.slate,3);bitmap(ctx,shapes[r],33,520,3,shade(col,.25));label(ctx,C.names[r],66,534,28,shade(col,.25));
      if(blade){label(ctx,this.model.element||'',332,534,24,'#ffffff','right',700);box(ctx,352,515,174,36,p.paper,0);bladeStamp(ctx,365,518,.5,p.ink);label(ctx,'刀卡',405,534,32,p.ink);}else label(ctx,this.model.element||'效果预览',510,534,24,'#ffffff','right',700);
      box(ctx,21,566,510,117,'#c4c2b8',3);box(ctx,24,569,504,111,'#f1eee5',3);
      const detail=description||'',heading=effect&&!detail.startsWith(effect)?effect:'';
      if(heading)label(ctx,heading,40,590,25,p.ink);
      const top=heading?620:590;let textSize=25,lines=[];
      do{ctx.font=`700 ${textSize}px KaikaPixel,"PingFang SC",system-ui,sans-serif`;lines=wrap(ctx,detail,470);if(top+(lines.length-1)*textSize*1.28<=669||textSize<=16)break;textSize--;}while(true);
      lines.forEach((line,i)=>label(ctx,line,40,top+i*textSize*1.28,textSize,p.ink,'left',700));
      const progress=clamp(this.model.progress??.42,0,1);box(ctx,24,705,325,24,p.slate,0);ctx.fillStyle=p.orange;ctx.fillRect(27,708,Math.round(319*progress/3)*3,18);label(ctx,stage?'进化 '+stage:'初始形态',515,717,26,'#4f6367','right',700);
      if(stage){ctx.strokeStyle='#ffd84a';ctx.lineWidth=3;ctx.strokeRect(7.5,7.5,W-15,H-15);for(const [x,y]of [[15,15],[W-15,15],[15,H-15],[W-15,H-15]]){ctx.fillStyle=p.ink;ctx.fillRect(x-6,y-6,12,12);ctx.fillStyle='#fff7bf';ctx.fillRect(x-3,y-3,6,6);}}
      if(blade)bladeFrame(ctx);
      const bc=back.getContext('2d',cardCanvas2D());box(bc,0,0,W,H,p.ink);box(bc,3,3,W-6,H-6,p.edge);box(bc,12,12,W-24,H-24,p.slate);
      bc.fillStyle=p.slateLight;for(let y=21;y<H-21;y+=21)for(let x=21;x<W-21;x+=21)if((x+y)%42===0)bc.fillRect(x,y,9,9);
      bc.strokeStyle=p.edge;bc.lineWidth=9;bc.strokeRect(30,30,W-60,H-60);bitmap(bc,shapes[5],171,267,30,p.paper);label(bc,'开了个开',276,540,40,p.paper,'center');
      for(const layer of this.surfaces)layer.width=layer.height=0;
      this.surfaces=[win,art,body,back,sil];this.host.setAttribute('aria-label',this.model.accessibleLabel||`${name}，${C.names[r]}，${level}级`);
      if(this.model.watermark==='blade'){const mark=surface();bladeWatermark(mark.getContext('2d',cardCanvas2D()),r);this.surfaces.push(mark);}
      if(this.gl)this.uploadLayers(this.surfaces);
    }
    uploadLayers(surfaces){const gl=this.gl;gl.useProgram(this.program);surfaces.forEach((s,i)=>{const tx=this.textures[i]||gl.createTexture();this.textures[i]=tx;gl.bindTexture(gl.TEXTURE_2D,tx);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);});
    }
    draw(t,dt){
      if(this.model.canvasOnly){this.renderThumbnail();return;}
      const s=this.state,r=this.model.rarity,canHover=this.over&&this.model.interactive!==false;
      let target=canHover?this.target:[0,0];if(!canHover&&this.model.ambient!==false){const a=t*(1.56+this.seed%1)+this.seed;target=[Math.cos(a)*.2*(.5+.5*Math.cos(a*.7)),Math.sin(a)*.2*(.5+.5*Math.cos(a*.7))];}
      this.tilt=this.tilt.map((v,i)=>lerp(v,target[i],Math.min(1,dt*10)));this.hover=lerp(this.hover,canHover?1:0,Math.min(1,dt*10));this.scale=lerp(this.scale,canHover?1.05:1,Math.min(1,dt*14));
      let js=0,jr=0,jt=t-this.juiceAt;if(jt>=0&&jt<.4){const k=1-jt/.4;js=this.juiceScale*Math.sin(50.8*jt)*k*k*k;jr=this.juiceRot*Math.sin(40.8*jt)*k*k;}
      const reduced=reducedMotion.matches;
      const ang=[(reduced?0:this.tilt[0]*.3)+s.flip,reduced?0:-this.tilt[1]*.3],back=s.faceDown||Math.abs(((ang[0]+Math.PI)%(TAU)+TAU)%TAU-Math.PI)>Math.PI*.5;
      const scale=this.scale+js;this.host.style.setProperty('--kk-lift',String(this.hover));
      if(!this.gl){
        // The software renderer must follow the same timeline as WebGL. Transform
        // the existing canvas so flips and collection can extend outside its bounds.
        // Use an absolute cosine: the back texture is already oriented for reading.
        const transform=`perspective(900px) translate(${s.x/W*100}%,${s.y/H*100}%) rotate(${s.rotation+jr*2}rad) rotateX(${reduced?0:-this.tilt[1]*.25}rad) rotateY(${reduced?0:this.tilt[0]*.25}rad) scale(${scale*s.sx*Math.abs(Math.cos(ang[0]))},${scale*s.sy*Math.abs(Math.cos(ang[1]))})`;
        if(this.fallbackTransform!==transform){this.canvas.style.transform=transform;this.fallbackTransform=transform;}
        this.canvas.style.opacity=s.opacity;
        const ctx=this.fallback;ctx.clearRect(0,0,W,H);
        if(back)ctx.drawImage(this.surfaces[3],0,0);else{
          ctx.drawImage(this.surfaces[0],0,0);globalThis.KaikaCard2D?.material(ctx,this.model,reduced?0:(this.model.materialTime??t),this.hover);if(this.surfaces[5])ctx.drawImage(this.surfaces[5],0,0);
          const motion=this.model.creatureLife&&!reduced&&s.silhouette<=.5?globalThis.KaikaCard2D?.breath(t,this.seed):null;
          ctx.save();ctx.beginPath();ctx.rect(24,80,504,420);ctx.clip();if(motion){ctx.translate(276,462);ctx.scale(motion.x,motion.y);ctx.translate(-276,-462);}ctx.drawImage(this.surfaces[s.silhouette>.5?4:1],0,0);ctx.restore();ctx.drawImage(this.surfaces[2],0,0);globalThis.KaikaCard2D?.frame?.(ctx,this.model,reduced?0:(this.model.materialTime??t));
        }return;
      }
      this.lifeTime=t;this.renderWebGL(reduced?0:(this.model.materialTime??t),ang,scale,jr,back);
    }
    renderWebGL(t,ang,scale,jr,back,omitArt=false){
      const s=this.state,r=this.model.rarity,gl=this.gl;if(gl.isContextLost())return;gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(this.program);const u=this.uniforms;
      gl.uniform2f(u.card_size,W,H);gl.uniform2f(u.u_resolution,752,976);gl.uniform2f(u.tilt,ang[0],ang[1]);gl.uniform2f(u.u_offset,s.x,s.y);gl.uniform2f(u.u_scale,scale*s.sx,scale*s.sy);gl.uniform1f(u.u_rotation,s.rotation+jr*2);gl.uniform1f(u.persp,Math.max(900,W*2.6));gl.uniform1f(u.TIME,t);gl.uniform1f(u.seed,this.seed);gl.uniform1f(u.hover,this.hover);gl.uniform4f(u.inner,12,12,528,732);gl.uniform2f(u.grid_origin,0,0);gl.uniform1f(u.cell,3);gl.uniform1i(u.u_texture,0);
      const layer=(index,part,depth,edition=r)=>{const motion=index===1&&this.model.creatureLife&&!this.model.canvasOnly&&!reducedMotion.matches?globalThis.KaikaCard2D?.breath(this.lifeTime??t,this.seed):null;if(motion){gl.uniform2f(u.u_scale,scale*s.sx*motion.x,scale*s.sy*motion.y);gl.uniform2f(u.u_offset,s.x,s.y+(1-motion.y)*84*scale*s.sy);}gl.uniform1i(u.part,part);gl.uniform1i(u.edition,edition);gl.uniform1f(u.depth,depth);gl.bindTexture(gl.TEXTURE_2D,this.textures[index]);gl.drawArrays(gl.TRIANGLES,0,this.count);if(motion){gl.uniform2f(u.u_scale,scale*s.sx,scale*s.sy);gl.uniform2f(u.u_offset,s.x,s.y);}};
      if(back)layer(3,2,0,0);
      else{layer(0,0,-W*.075);if(this.model.watermark==='blade')layer(5,1,-W*.05,0);if(r<5&&!omitArt)layer(s.silhouette>.5?4:1,1,-W*.022,s.silhouette>.5||this.model.preserveArt?0:r);layer(2,2,0);if(r>=5&&!omitArt)layer(s.silhouette>.5?4:1,1,W*.045,s.silhouette>.5||this.model.preserveArt?0:r);}
      this.canvas.style.opacity=s.opacity;
    }
    destroy(){this.destroyed=true;failedArtCards.delete(this);lifeObserver?.unobserve(this.host);lifeCards.delete(this);lifeHosts.delete(this.host);this.removeLife();this.artRequest=(this.artRequest||0)+1;thumbnailJobs.delete(this);instances.delete(this);if(!instances.size){if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;tick=0;}this.resizeObserver?.disconnect();this.onUp();for(const [type,fn]of Object.entries(this.inputEvents))this.host.removeEventListener(type,fn);globalThis.removeEventListener?.('blur',this.onInputBlur);document.removeEventListener?.('visibilitychange',this.onInputHidden);this.host.classList.remove?.('kk-card-touch','kk-card-tilting');if(this.gl){this.textures.forEach(t=>this.gl.deleteTexture(t));this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program);this.gl.getExtension('WEBGL_lose_context')?.loseContext();}for(const layer of this.surfaces)layer.width=layer.height=0;this.surfaces=[];this.canvas.remove();this.canvas.width=this.canvas.height=0;}
  }
  window.KaikaCard=Card;
  Card.preloadArt=preloadArt;
  Card.thumbnailStats=()=>({...thumbnailStats,pending:thumbnailJobs.size,cacheBytes:thumbnailBytes,cacheEntries:thumbnailCache.size,liveCreatures:[...lifeCards].filter(c=>c.lifeCanvas).length,liveCreaturePixels:[...lifeCards].reduce((n,c)=>n+(c.lifeCanvas?c.lifeCanvas.width*c.lifeCanvas.height:0),0)});
})();
