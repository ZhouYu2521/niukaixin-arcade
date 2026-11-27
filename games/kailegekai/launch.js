/* Configured retro launch screen; pet rotation never reads or writes player progress. */
(() => {
  'use strict';
  const standalone=false;
  if(!standalone&&(['#skills','#deck','#collection'].includes(location.hash)))return;
  const configs=globalThis.KaikaLaunchConfigs,rotation=globalThis.KaikaLaunchRotation;
  if(!configs?.length||!rotation)return;
  const screen=document.createElement('section');screen.className='kk-launch';screen.setAttribute('aria-label','开了个开启动画面');
  screen.innerHTML='<div class="kk-launch-frame"><canvas class="kk-launch-atmosphere" aria-hidden="true"></canvas><div class="kk-launch-title"><span class="kk-launch-crystal" aria-hidden="true"></span><p class="kk-launch-english">PACK SLASHER</p><h1 aria-label="开了个开" data-title="开了个开"><span aria-hidden="true" style="--i:0">开</span><span aria-hidden="true" style="--i:1">了</span><span aria-hidden="true" style="--i:2">个</span><span aria-hidden="true" style="--i:3">开</span></h1><p class="kk-launch-subtitle">精灵收藏 · 开包冒险</p></div><canvas class="kk-launch-runner" width="256" height="208" role="img"></canvas><button class="kk-launch-start" type="button">点击开始</button><p class="kk-launch-keyhint">触屏 / ENTER</p><p class="kk-launch-footer">© 2026 牛开心工作室</p></div>';
  screen.addEventListener('selectstart',event=>event.preventDefault());
  screen.addEventListener('dragstart',event=>event.preventDefault());
  document.body.append(screen);
  const flash=document.createElement('div');flash.className='kk-launch-flash';flash.hidden=true;flash.setAttribute('aria-hidden','true');document.body.append(flash);
  const soundButton=document.createElement('button');soundButton.type='button';soundButton.className='kk-launch-sound';screen.append(soundButton);globalThis.PackMusic?.bindButton(soundButton);
  const app=document.querySelector('.app'),canvas=screen.querySelector('.kk-launch-runner'),ctx=canvas.getContext('2d'),button=screen.querySelector('.kk-launch-start'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=screen.querySelector('.kk-launch-frame'),title=screen.querySelector('.kk-launch-title');
  const scenery=globalThis.KaikaLaunchEffects?.create(screen.querySelector('.kk-launch-atmosphere'),stage,canvas,title);
  const geometryObserver=new ResizeObserver(()=>{if(active){scenery?.resize();if(reduced.matches)startLoop();}});geometryObserver.observe(stage);geometryObserver.observe(canvas);
  screen.addEventListener('pointermove',event=>{if(reduced.matches||event.pointerType==='touch')return;const r=stage.getBoundingClientRect();scenery?.pointer(Math.max(-1,Math.min(1,(event.clientX-r.left)/r.width*2-1)),Math.max(-1,Math.min(1,(event.clientY-r.top)/r.height*2-1)));},{passive:true});
  screen.addEventListener('pointerleave',()=>scenery?.pointer(0,0),{passive:true});
  const enterAudio=standalone?new Audio(new URL('./fx/sounds/launch_enter.wav?v=1',document.currentScript.src).href):null;
  if(enterAudio){enterAudio.preload='auto';enterAudio.volume=.52;}
  function playEnter(){
    globalThis.PackHaptics?.play('enter');
    const sound=globalThis.KaikaFX?.Sound;
    if(sound){sound.play('launch_enter',-1);return;}
    if(enterAudio&&globalThis.PackMusic?.enabled){enterAudio.currentTime=0;enterAudio.play().catch(()=>{});}
  }
  let raf=0,lastFrame=-1,leaving=false,active=false,priorFocus=null,atlas=null,pet=null,theme=null,themeIndex=0,loadToken=0,startedAt=0,memoryState={},flashAnimation=null,transitionToken=0;
  ctx.imageSmoothingEnabled=false;
  function random(){if(globalThis.crypto?.getRandomValues){const n=new Uint32Array(1);crypto.getRandomValues(n);return n[0]/4294967296;}return Math.random();}
  function choose(){let state=memoryState;try{state=JSON.parse(localStorage.getItem(rotation.key))||{};}catch{}const result=rotation.next(state,random);memoryState=result.state;try{localStorage.setItem(rotation.key,JSON.stringify(memoryState));}catch{}return configs.find(c=>c.id===result.id);}
  function prepareAtlas(image,config,color){
    const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;
    if(source.width!==1536||source.height!==1024)throw Error('Unexpected launch atlas dimensions');
    const input=source.getContext('2d',{willReadFrequently:true});input.drawImage(image,0,0);const pixels=input.getImageData(0,0,source.width,source.height),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
    for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=rgb[0];pixels.data[i+1]=rgb[1];pixels.data[i+2]=rgb[2];pixels.data[i+3]=pixels.data[i+3]>=config.alpha?255:0;}
    input.putImageData(pixels,0,0);
    const result=document.createElement('canvas');result.width=256*8;result.height=208;const output=result.getContext('2d');output.imageSmoothingEnabled=false;
    const [x,y,w,h]=config.crop,scale=Math.min(256/w,208/h),dw=w*scale,dh=h*scale;
    for(let frame=0;frame<8;frame++)output.drawImage(source,(frame%4)*384+x,Math.floor(frame/4)*512+y,w,h,frame*256+(256-dw)/2,(208-dh)/2,dw,dh);
    const outputPixels=output.getImageData(0,0,result.width,result.height).data,bounds={left:255,right:0,top:207,bottom:0};
    for(let i=3;i<outputPixels.length;i+=4)if(outputPixels[i]){const n=(i-3)/4,x=n%result.width%256,y=Math.floor(n/result.width);bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x);bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y);}
    source.width=source.height=0;result.spriteBounds=bounds;return result;
  }
  function paint(frame){if(!atlas)return;ctx.clearRect(0,0,256,208);ctx.drawImage(atlas,frame*256,0,256,208,0,0,256,208);lastFrame=frame;}
  function tick(time){raf=0;if(!active||document.hidden||!atlas)return;const frame=reduced.matches?1:Math.floor(Math.max(0,time-startedAt)/1000*pet.fps)%8;if(frame!==lastFrame)paint(frame);scenery?.draw(time,atlas,frame,reduced.matches);if(!reduced.matches)raf=requestAnimationFrame(tick);}
  function startLoop(){if(raf)cancelAnimationFrame(raf);raf=0;if(active&&!document.hidden)tick(performance.now());}
  function failed(token){if(token!==loadToken)return;canvas.hidden=true;const text=document.createElement('p');text.className='kk-launch-error';text.textContent='精灵还在赶来，点击开始进入工坊。';canvas.after(text);screen.dataset.ready='error';}
  function load(){const token=++loadToken,config=pet,color=theme.accent,image=new Image();atlas=null;lastFrame=-1;ctx.clearRect(0,0,256,208);canvas.hidden=false;screen.querySelector('.kk-launch-error')?.remove();screen.dataset.ready='loading';
    image.onload=()=>{if(token!==loadToken)return;try{atlas=prepareAtlas(image,config,color);startedAt=performance.now();scenery?.reset(config,theme,startedAt);screen.dataset.ready='true';startLoop();}catch{failed(token);}};
    image.onerror=()=>failed(token);image.src=config.source;
  }
  function stopFlash(){transitionToken++;flashAnimation?.cancel();flashAnimation=null;flash.hidden=true;}
  function finish(){stopFlash();active=false;screen.hidden=true;app&&(app.inert=false);if(raf)cancelAnimationFrame(raf);raf=0;document.removeEventListener('keydown',onKey,true);if(standalone){location.href='./index.html?launch=0#arena';return;}globalThis.PackMusic?.setScene('game');globalThis.PackGame?.pageChanged(globalThis.PackPages?.current==='arena');(priorFocus?.isConnected?priorFocus:document.getElementById('startBtn'))?.focus({preventScroll:true});}
  function enter(){
    if(leaving||!active)return;
    leaving=true;playEnter();button.textContent='准备出发';screen.classList.add('is-starting');
    if(reduced.matches||typeof flash.animate!=='function'){finish();return;}
    const token=++transitionToken;
    flash.hidden=false;
    // Three brief, low-contrast light pulses; the complete transition lasts 360 ms.
    // Hold the final white frame until the game is revealed, without a fourth pulse.
    const peak=.32,beats=[[0,peak],[1/6,0],[5/12,peak],[7/12,0],[5/6,peak],[1,peak]];
    flashAnimation=flash.animate(beats.map(([offset,opacity])=>({offset,opacity,easing:'steps(1,end)'})),{duration:360,fill:'both',easing:'linear'});
    flashAnimation.finished.then(()=>{if(token===transitionToken&&active&&leaving)finish();},()=>{});
    if(document.hidden)flashAnimation.pause();
  }
  function onKey(event){if(!active)return;if(event.target===soundButton&&['Enter','Space'].includes(event.code))return;if(event.code==='Enter'||event.code==='Space'){event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)enter();}else if(event.code==='Escape'){event.preventDefault();event.stopImmediatePropagation();enter();}}
  function show(id,index){stopFlash();if(!active)priorFocus=document.activeElement===document.body?null:document.activeElement;
    pet=configs.find(c=>c.id===id)||choose();themeIndex=Number.isInteger(index)&&index>=0&&index<pet.themes.length?index:Math.floor(random()*pet.themes.length);theme=pet.themes[themeIndex];
    for(const [key,value]of Object.entries(theme.vars))screen.style.setProperty(key,value);
    screen.dataset.pet=pet.id;screen.dataset.theme=theme.id;canvas.setAttribute('aria-label',pet.name+'的'+theme.name+pet.motion+'剪影');
    active=true;leaving=false;screen.hidden=false;screen.classList.remove('is-leaving','is-starting');button.textContent='点击开始';app&&(app.inert=true);globalThis.PackMusic?.setScene('intro');globalThis.PackGame?.pageChanged(false);document.addEventListener('keydown',onKey,true);button.focus({preventScroll:true});scenery?.reset(pet,theme,performance.now());load();
  }
  button.addEventListener('click',enter);document.addEventListener('visibilitychange',()=>{screen.classList.toggle('is-suspended',document.hidden);if(flashAnimation){if(document.hidden&&flashAnimation.playState==='running')flashAnimation.pause();else if(!document.hidden&&flashAnimation.playState==='paused')flashAnimation.play();}startLoop();});reduced.addEventListener('change',startLoop);
  window.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);raf=0;flashAnimation?.pause();enterAudio?.pause();});window.addEventListener('pageshow',()=>{if(active){if(flashAnimation?.playState==='paused')flashAnimation.play();startLoop();}});
  document.addEventListener('kaika:sound',event=>{if(!event.detail.enabled)enterAudio?.pause();});
  globalThis.PackLaunch={show,enter,get active(){return active;},get frame(){return lastFrame;},get pet(){return pet?.id;},get theme(){return theme?.id;},get ready(){return !!atlas;},get effectFrames(){return scenery?.frames||0;}};
  show();
})();
