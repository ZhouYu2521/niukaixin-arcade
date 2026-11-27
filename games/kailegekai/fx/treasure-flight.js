/* Visual receipts only: treasure sprites never award, spend, or re-roll currency. */
(() => {
  'use strict';
  const atlas=new Image(),atlasURL=new URL('./treasures/treasure-atlas-chibi-v2.png',document.currentScript.src).href,sprites=[],active=[],pending=[],arrivals=[];
  let atlasFailed=false,atlasRetryAt=0;
  function retryAtlas(force=false){
    if(!atlasFailed||document.hidden||globalThis.navigator?.onLine===false||(!force&&Date.now()<atlasRetryAt))return;
    atlasFailed=false;failed=false;atlas.src=atlasURL;
  }
  const safe=!!globalThis.KaikaRuntime?.safeCanvas,activeLimit=globalThis.KaikaRuntime?.treasureLimit||128;
  const names=['铜钱','一贯铜钱','碎银','银元宝','金元宝','玉镯','钻石','红宝石','祖母绿','紫宝石','珍珠项链','宝石手镯'];
  const colors=['#ffb958','#ffbd65','#c0d8ff','#cce8ff','#ffd25e','#8ee79d','#86e9ff','#ff7d9e','#6defa1','#d7a0ff','#f2e3ff','#ffd46c'];
  let layer=document.createElement('canvas');layer.className='treasure-flight';layer.setAttribute('aria-hidden','true');document.body.append(layer);
  // This draw-only overlay does not need the main canvas's CPU readback policy.
  let ctx=layer.getContext('2d'),softwareFallback=false;let raf=0,last=0,sequence=0,intake=0,arrivalClock=0,ready=false,failed=false;
  const goldReceipts=new Set();
  const actualGold=()=>Math.max(0,Number(globalThis.PackGame?.save.runHarvest?.coins)||0);
  let lastGold=actualGold(),shownGold=lastGold,numberPulse=0,numberVelocity=0;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,k)=>a+(b-a)*k;
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motion.matches,glows=new Map();
  const app=document.querySelector('.app'),game=document.getElementById('game'),goldElement=document.getElementById('harvestGold');let geometry=null,geometryAt=-Infinity;
  function layout(){const now=performance.now();if(!geometry||now-geometryAt>150){const icon=document.getElementById('treasureCollector')||document.querySelector('.harvest-gold'),r=icon?.getBoundingClientRect();geometry={app:app.getBoundingClientRect(),game:game.getBoundingClientRect(),to:r?.width?{x:r.x+r.width/2,y:r.y+r.height/2}:null};geometryAt=now;}return geometry;}
  function resize(){const d=Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2);layer.width=Math.round(innerWidth*d);layer.height=Math.round(innerHeight*d);ctx.setTransform(d,0,0,d,0,0);ctx.imageSmoothingEnabled=false;}
  function draw(c,index,x,y,size,alpha=1){const s=sprites[index];if(!s)return;const scale=size/Math.max(s.w,s.h),old=c.globalAlpha;c.globalAlpha=alpha;c.imageSmoothingEnabled=false;c.drawImage(s.bitmap,Math.round(x-s.w*scale/2),Math.round(y-s.h*scale/2),Math.round(s.w*scale),Math.round(s.h*scale));c.globalAlpha=old;}
  function glow(index){if(glows.has(index))return glows.get(index);const c=document.createElement('canvas');c.width=c.height=96;const p=c.getContext('2d',globalThis.KaikaRuntime?.canvas2D);p.fillStyle=colors[index];for(let i=3;i>=1;i--){const r=20+i*8;p.globalAlpha=.05*(4-i);for(let y=-Math.floor(r/3);y<=Math.floor(r/3);y++){const w=Math.floor(Math.sqrt(Math.max(0,r*r-y*y*9))/3)*3;p.fillRect(48-w,48+y*3,w*2+3,3);}}glows.set(index,c);return c;}
  const ringDirections=Array.from({length:20},(_,j)=>{const angle=j/20*Math.PI*2;return {x:Math.cos(angle),y:Math.sin(angle)};});
  const sparkDirections=(phase,count)=>Array.from({length:count},(_,j)=>{const angle=j*2.39996+phase*6.28;return {x:Math.cos(angle),y:Math.sin(angle)};});
  function disk(x,y,r,color,alpha){
    if(globalThis.KaikaPixelEffects?.disk(ctx,x,y,r,color,alpha))return;
    ctx.fillStyle=color;ctx.globalAlpha=alpha;const pixel=3;
    for(let row=-Math.floor(r/pixel);row<=Math.floor(r/pixel);row++){const half=Math.floor(Math.sqrt(Math.max(0,r*r-(row*pixel)**2))/pixel)*pixel;ctx.fillRect(Math.round((x-half)/pixel)*pixel,Math.round(y/pixel)*pixel+row*pixel,half*2+pixel,pixel);}
  }
  function star(x,y,r,color,alpha,cached=false){
    if(cached&&globalThis.KaikaPixelEffects?.star(ctx,x,y,r,color,alpha))return;
    const px=2,cx=Math.round(x/px)*px,cy=Math.round(y/px)*px,arm=Math.max(px,Math.round(r/px)*px);
    ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fillRect(cx-arm,cy-px/2,arm*2+px,px);ctx.fillRect(cx-px/2,cy-arm,px,arm*2+px);ctx.fillStyle='#fff5d9';ctx.fillRect(cx-px/2,cy-px/2,px,px);
  }
  function ribbon(a,b,color,alpha,width){
    ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.lineCap='square';ctx.beginPath();ctx.moveTo(Math.round(a.x/2)*2,Math.round(a.y/2)*2);ctx.lineTo(Math.round(b.x/2)*2,Math.round(b.y/2)*2);ctx.stroke();
  }
  function treasureLight(v,x,y,size,k,alpha){
    if(safe){ctx.save();ctx.globalAlpha=alpha*.6;ctx.drawImage(glow(v.index),Math.round(x-size),Math.round(y-size),size*2,size*2);ctx.restore();return;}
    const color=colors[v.index],soft=reduced(),dense=active.length>72,birth=soft||v.age>=.55?0:Math.sin(Math.PI*clamp(v.age/.55,0,1)),strength=(v.index<2?.8:1)*(v.burst?.4:1);
    ctx.save();ctx.globalCompositeOperation='lighter';
    // A stepped pixel halo stays around the emerging item, rather than flashing the screen.
    const radius=size*(1.22+birth*.25);if(!dense||v.phase<.36){ctx.globalAlpha=alpha*strength*(soft?.5:.5+birth*.56)*(dense?1.8:1);ctx.drawImage(glow(v.index),Math.round(x-radius),Math.round(y-radius),radius*2,radius*2);}
    if(!soft){
      if(birth>0){
        const height=(24+v.index*1.5)*birth;
        for(let i=dense?-1:-2;i<=(dense?1:2);i++){const h=height*(1-Math.abs(i)*.2);ctx.fillStyle=color;ctx.globalAlpha=birth*alpha*strength*(i===0?.26:.12);ctx.fillRect(Math.round((x+i*7)/2)*2,Math.round((y-h)/2)*2,i===0?4:2,Math.round(h/2)*2);}
        for(let j=0;j<(dense?2:v.burst?3:6);j++){
          const direction=v.sparks[j],radius=10+v.age*(29+j*3),fade=clamp(1-v.age/(.4+j*.035),0,1);
          if(fade>0)star(x+direction.x*radius,y+direction.y*radius*.7-v.age*12,j%3===0?4:2,color,alpha*fade*.95);
        }
        star(x-size*.18,y-size*.25,3+birth*3,'#fff0c1',alpha*birth*.85);
      }
      for(let i=0;i<v.trail.length;i+=dense?2:1){const p=v.trail[i],next=v.trail[i+(dense?2:1)]||{x,y},fade=(i+1)/v.trail.length;ribbon(p,next,color,fade*alpha*.46,i>v.trail.length/2?4:2);if(!dense||i>=v.trail.length-2)star(p.x,p.y,i===v.trail.length-1?3:1,color,fade*alpha*.65,alpha===1);}
    }
    ctx.restore();
  }
  function target(){return layout().to;}
  function collector(){const host=document.querySelector('.harvest-gold');if(!host||!ready)return;let icon=document.getElementById('treasureCollector');if(!icon){icon=document.createElement('canvas');icon.id='treasureCollector';icon.width=64;icon.height=64;icon.setAttribute('aria-hidden','true');host.insertBefore(icon,document.getElementById('harvestGold'));}const c=icon.getContext('2d',globalThis.KaikaRuntime?.canvas2D);c.clearRect(0,0,64,64);draw(c,4,32,32,56);}
  // Actual single-pack income unlocks denominations. A coin bonus cannot bypass these gates.
  const wealthBands=[10,60,250,1200,6000,25000,100000,400000,1600000,6400000,25600000];
  const wealthPools=[[0],[1,0,1],[2,1,2,0],[3,2,3,1],[4,3,4,2],[5,4,5,3],[6,5,6,4,6,5],[7,6,7,5,6],[8,7,8,6,7],[9,8,9,7,8],[10,9,10,8,9],[11,10,11,9,10]];
  function appearance(amount){let level=0;for(const threshold of wealthBands){if(amount<threshold)break;level++;}return level;}
  function openingPlan(amount,receipt){
    if(!Number.isFinite(amount)||amount<=0)return{burst:false,rich:0,wealth:0,indices:[]};
    const wealth=appearance(amount),incomeCount=Math.floor(1+Math.log2(1+amount/4));
    if(!receipt?.pack)return{burst:false,wealth,indices:Array(clamp(incomeCount,1,4)).fill(wealth)};
    const grade=clamp(Math.floor(receipt.grade||1),1,5),tiers=receipt.coinTiers||[],rich=tiers[2]>0?2:tiers[1]>0?1:0;
    const count=clamp(incomeCount+Math.floor((grade-1)/2),1,32),pool=wealthPools[wealth];
    return{burst:true,rich,wealth,indices:Array.from({length:count},(_,i)=>pool[i%pool.length])};
  }
  function schedule(){if(!raf&&!failed)raf=requestAnimationFrame(guardedFrame);}
  function guardedFrame(stamp){
    const started=performance.now();
    try{frame(stamp);}catch(error){
      failed=true;globalThis.KaikaDiagnostics?.report('treasure.animation',error);
      try{clear();}finally{layer.hidden=true;}
    }finally{globalThis.KaikaDiagnostics?.cost?.('treasure.frame',performance.now()-started);}
  }
  function goldTarget(){let held=0;for(const r of goldReceipts)held+=r.remaining;return Math.max(0,actualGold()-held);}
  let numberText='',numberTransform='',numberCollecting=false;
  function paintGold(){const el=goldElement;if(!el)return;const text=PackProgression.format(shownGold),transform=reduced()?'':`translateY(${(-Math.max(0,numberPulse)*7).toFixed(2)}px) scale(${(1+numberPulse).toFixed(3)})`,collecting=numberPulse>.025;if(text!==numberText){el.textContent=text;numberText=text;}if(transform!==numberTransform){el.style.transform=transform;numberTransform=transform;}if(collecting!==numberCollecting){el.classList.toggle('is-collecting',collecting);numberCollecting=collecting;}}
  function syncGold(actual=actualGold()){
    if(actual<lastGold){goldReceipts.clear();shownGold=actual;numberPulse=numberVelocity=0;}
    lastGold=actual;if(!goldReceipts.size&&Math.abs(numberVelocity)+Math.abs(numberPulse)<.001)shownGold=actual;paintGold();
  }
  function reserveGold(amount){
    const actual=actualGold(),claimed=Math.min(amount,Math.max(0,actual-lastGold));lastGold=actual;
    if(!claimed)return null;const receipt={remaining:claimed,parts:1};goldReceipts.add(receipt);return receipt;
  }
  function releaseGold(r,bounce=true){
    if(!r||!goldReceipts.has(r))return;const share=r.remaining/r.parts;r.parts--;r.remaining=r.parts?Math.max(0,r.remaining-share):0;if(!r.parts)goldReceipts.delete(r);
    if(bounce&&share>0&&!reduced())numberVelocity=Math.min(5,numberVelocity+1.8);
  }
  function countGold(dt,advance){
    const to=goldTarget();if(advance){shownGold=lerp(shownGold,to,1-Math.exp(-dt*24));if(Math.abs(to-shownGold)<Math.max(.005,Math.abs(to)*1e-12))shownGold=to;
      numberVelocity=(numberVelocity-numberPulse*125*dt)*Math.exp(-dt*11);numberPulse=Math.max(-.025,Math.min(.32,numberPulse+numberVelocity*dt));
      if(Math.abs(numberPulse)+Math.abs(numberVelocity)<.001)numberPulse=numberVelocity=0;
    }paintGold();return shownGold!==to||!!numberPulse||!!numberVelocity;
  }
  let landedThisFrame=0,landedIndex=0,collectStep=0,lastCollectAt=-Infinity;
  function land(v){
    releaseGold(v.gold);
    for(const r of v.carryGold||[])releaseGold(r);
    // Arrivals in one frame share a single sound request, even in a coin shower.
    landedThisFrame++;landedIndex=Math.max(landedIndex,v.index);
    intake=Math.min(1,intake+.42);
    // Merge near-simultaneous arrivals, keeping a sustained collector response for a whole shower.
    if(arrivalClock<.035&&arrivals.length)return;
    arrivalClock=0;arrivals.push({color:colors[v.index],phase:v.phase,sparks:sparkDirections(v.phase,7),age:0});if(arrivals.length>14)arrivals.shift();
  }
  function drawIntake(to,dt,advance){
    if(advance){intake=Math.max(0,intake-dt*2.8);arrivalClock+=dt;for(const a of arrivals)a.age+=dt;}
    for(let i=arrivals.length-1;i>=0;i--)if(arrivals[i].age>.55)arrivals.splice(i,1);
    const icon=document.getElementById('treasureCollector');if(icon){const transform=reduced()||!intake?'':'scale('+(1+intake*.55)+')';if(icon.style.transform!==transform)icon.style.transform=transform;}
    if(!intake&&!arrivals.length)return;
    if(safe){ctx.globalAlpha=intake*.55;ctx.drawImage(glow(4),to.x-32,to.y-32,64,64);ctx.globalAlpha=1;return;}
    ctx.save();ctx.globalCompositeOperation='lighter';
    disk(to.x,to.y,24+intake*15,'#ffd572',intake*(reduced()?.05:.12));disk(to.x,to.y,13+intake*8,'#fff0c1',intake*(reduced()?.06:.24));
    if(!reduced())for(const a of arrivals){
      const k=a.age/.55,fade=(1-k)**2,r=10+45*k;
      ctx.globalAlpha=fade*.55;ctx.fillStyle=a.color;ctx.beginPath();
      for(let j=0;j<20;j++){const direction=ringDirections[j];ctx.rect(Math.round((to.x+direction.x*r)/2)*2,Math.round((to.y+direction.y*r)/2)*2,2,2);}ctx.fill();
      for(let j=0;j<7;j++){const direction=a.sparks[j],spread=12+a.age*(54+j*9);star(to.x+direction.x*spread,to.y+direction.y*spread,2+(j%3===0?2:0),a.color,fade*.9);}
      star(to.x,to.y,7+5*(1-k),'#fff2bd',fade*.7);
    }
    ctx.restore();
  }
  function pop(amount,origin,receipt=null){
    if(!Number.isFinite(amount)||amount<=0||failed||document.hidden||globalThis.PackPages?.current!=='arena')return;
    const gold=reserveGold(amount);
    if(!ready){if(pending.length<24)pending.push({amount,origin:origin?{...origin}:null,receipt:receipt?{...receipt,coinTiers:receipt.coinTiers?.slice()}:null,gold});else releaseGold(gold,false);return;}
    spawn(amount,origin,receipt,gold);
  }
  function spawn(amount,origin,receipt,gold){
    const game=layout().game,to=target();if(!game.width||!to){releaseGold(gold,false);syncGold();return;}
    const plan=openingPlan(amount,receipt),desired=reduced()?Math.min(3,plan.indices.length):Math.min(plan.indices.length,globalThis.KaikaRuntime?.treasurePerPack||32),count=Math.min(desired,activeLimit-active.length,active.length>80?12:activeLimit);
    if(plan.burst&&PackGame.state!=='paused'&&!document.querySelector('dialog[open]')){const big=plan.rich>0||plan.indices.length>=8;globalThis.KaikaFX?.Sound.play(big?'coin_burst_big':'coin_burst',big?-1:-4,1+(sequence%4)*.025);}
    if(!count){if(gold&&active.length){let first=active[0];for(const v of active)if(v.duration-v.age<first.duration-first.age)first=v;(first.carryGold??=[]).push(gold);}else releaseGold(gold,false);schedule();return;}
    if(gold)gold.parts=count;
    const flightSound={played:false};
    for(let i=0;i<count;i++){
      const index=plan.indices[i],n=++sequence,phase=(n*.61803398875)%1,angle=plan.burst?-Math.PI+(i+.5)/count*Math.PI:-Math.PI*.9+phase*Math.PI*.8,radius=plan.burst?58+phase*70:24+phase*18;
      active.push({index,phase,flightSound,sparks:sparkDirections(phase,6),gold,burst:plan.burst,trail:[],trailAt:0,x:game.x+(origin?.x??game.width*.5),y:game.y+(origin?.y??game.height*.5),minX:game.x+21,maxX:game.right-21,minY:game.y+21,maxY:game.bottom-21,dx:Math.cos(angle)*radius,dy:Math.sin(angle)*(plan.burst?radius*.85:24+phase*16)-(plan.burst?12:0),age:-i*(plan.burst?.014:.055),duration:reduced()?.32:plan.burst?1.35+phase*.2:1.05+phase*.12,size:reduced()?30:plan.burst?30+phase*8:32+phase*8,turn:(phase-.5)*(plan.burst?.8:.35)});
    }
    schedule();
  }
  function clear(){collectStep=landedThisFrame=landedIndex=0;lastCollectAt=-Infinity;active.length=pending.length=arrivals.length=0;intake=arrivalClock=numberPulse=numberVelocity=0;goldReceipts.clear();lastGold=shownGold=actualGold();paintGold();const icon=document.getElementById('treasureCollector');if(icon)icon.style.transform='';if(raf)cancelAnimationFrame(raf);raf=last=0;ctx.clearRect(0,0,innerWidth,innerHeight);}
  function watchSurface(surface){
    surface.addEventListener('contextlost',()=>{
      if(surface!==layer)return;
      // Rewards already belong to the save. Flush visual receipts before recovery.
      clear();
      if(!softwareFallback){
        softwareFallback=true;
        const replacement=document.createElement('canvas');replacement.className=surface.className;replacement.setAttribute('aria-hidden','true');
        const next=replacement.getContext('2d',{willReadFrequently:true});
        if(!next)return;
        surface.replaceWith(replacement);layer=replacement;ctx=next;
        surface.width=surface.height=0;watchSurface(replacement);resize();
      }
    });
    surface.addEventListener('contextrestored',()=>{if(surface===layer){resize();wake();}});
  }
  watchSurface(layer);
  function frame(stamp){
    raf=0;if(safe&&last&&stamp-last<1000/KaikaRuntime.fps-.5){schedule();return;}const dt=Math.min(safe?.15:.05,Math.max(0,(stamp-(last||stamp))/1000));last=stamp;
    if(document.hidden||globalThis.PackPages?.current!=='arena'){clear();return;}
    const app=layout().app,to=target();if(!to){clear();return;}
    const advance=PackGame.state!=='paused'&&!document.querySelector('dialog[open]');
    ctx.clearRect(0,0,innerWidth,innerHeight);ctx.save();ctx.beginPath();ctx.rect(app.x,app.y,app.width,app.height);ctx.clip();
    landedThisFrame=landedIndex=0;let flightThisFrame=false;
    for(let i=active.length-1;i>=0;i--){const v=active[i];if(advance)v.age+=dt;if(v.age<0)continue;
      const k=v.age/v.duration;if(k>=1){land(v);active.splice(i,1);continue;}
      const gather=reduced()?0:v.burst?.46:.38,flight=clamp((k-gather)/(1-gather),0,1),e=flight*flight,spread=gather?Math.sin(clamp(k/gather,0,1)*Math.PI/2):1;
      if(advance&&flight>0&&!v.flightSound.played){v.flightSound.played=true;flightThisFrame=true;}
      const fromX=clamp(v.x+v.dx*spread,v.minX,v.maxX),fromY=clamp(v.y+v.dy*spread,v.minY,v.maxY),cx=to.x-(v.phase-.5)*18,cy=lerp(fromY,to.y,.32);
      const x=(1-e)**2*fromX+2*(1-e)*e*cx+e*e*to.x,y=(1-e)**2*fromY+2*(1-e)*e*cy+e*e*to.y;
      const intakeScale=1-.18*clamp((flight-.88)/.12,0,1),size=v.size*lerp(.75,1,clamp(k/.12,0,1))*(1+.08*Math.sin(Math.PI*flight))*intakeScale,alpha=clamp((1-k)/.035,0,1);
      if(!reduced()&&flight>0&&v.age-v.trailAt>=.025){const point=v.trail.length>=8?v.trail.shift():{};point.x=x;point.y=y;v.trail.push(point);v.trailAt=v.age;}
      treasureLight(v,x,y,size,k,alpha);
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(reduced()?0:v.turn*Math.sin(k*Math.PI));draw(ctx,v.index,0,0,size,alpha);ctx.restore();
    }
    if(flightThisFrame)globalThis.KaikaFX?.Sound.play('coin_fly',-5,1+collectStep*.02);
    if(landedThisFrame&&advance&&stamp-lastCollectAt>=80){collectStep=stamp-lastCollectAt>450?0:Math.min(6,collectStep+1);lastCollectAt=stamp;globalThis.KaikaFX?.Sound.play('coin_'+(landedIndex%5+1)+'_one',-1,1+collectStep*.035);}
    drawIntake(to,dt,advance);const counting=countGold(dt,advance);ctx.restore();if(active.length||arrivals.length||intake||counting){if(advance)schedule();else last=0;}else{last=0;ctx.clearRect(0,0,innerWidth,innerHeight);}
  }
  function wake(){if(!raf&&(active.length||arrivals.length||intake||goldReceipts.size||shownGold!==goldTarget()||numberPulse||numberVelocity)&&!document.hidden&&globalThis.PackPages?.current==='arena'&&PackGame.state!=='paused'&&!document.querySelector('dialog[open]')){last=0;schedule();}}
  document.addEventListener('kaika:play-state',wake);
  if(globalThis.MutationObserver)new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('dialog')||n.querySelector('dialog')))))wake();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  atlas.onload=()=>{
    atlasFailed=false;
    const c=document.createElement('canvas');c.width=atlas.naturalWidth;c.height=atlas.naturalHeight;const context=c.getContext('2d',{willReadFrequently:true});context.drawImage(atlas,0,0);const rgba=context.getImageData(0,0,c.width,c.height).data;
    for(let i=0;i<12;i++){const x0=Math.round(i%4*c.width/4),x1=Math.round((i%4+1)*c.width/4),y0=Math.round(Math.floor(i/4)*c.height/3),y1=Math.round((Math.floor(i/4)+1)*c.height/3);let left=x1,right=x0,top=y1,bottom=y0;
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(rgba[(y*c.width+x)*4+3]>64){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
      const w=Math.max(1,right-left+1),h=Math.max(1,bottom-top+1),bitmap=document.createElement('canvas'),scale=88/Math.max(w,h);bitmap.width=Math.max(1,Math.round(w*scale));bitmap.height=Math.max(1,Math.round(h*scale));const p=bitmap.getContext('2d',globalThis.KaikaRuntime?.canvas2D);p.imageSmoothingEnabled=false;p.drawImage(atlas,left,top,w,h,0,0,bitmap.width,bitmap.height);sprites.push({x:left,y:top,w,h,bitmap});
    }
    c.width=c.height=0;ready=true;collector();geometry=null;for(const item of pending.splice(0))spawn(item.amount,item.origin,item.receipt,item.gold);
  };
  atlas.onerror=()=>{atlasFailed=true;atlasRetryAt=Date.now()+5000;failed=true;clear();};
  atlas.src=atlasURL;
  addEventListener('online',()=>retryAtlas(true));
  addEventListener('pageshow',()=>retryAtlas());
  document.addEventListener('visibilitychange',()=>retryAtlas());
  document.addEventListener('pointerdown',()=>retryAtlas(),{passive:true});
  globalThis.PackTreasure={pop,clear,syncGold,appearance,openingPlan,get goldState(){return{actual:actualGold(),shown:shownGold,target:goldTarget(),pending:goldReceipts.size};},get ready(){return ready;},get active(){return active.length;},get arrivals(){return arrivals.length;},get catalog(){return sprites.map(({bitmap,...s},i)=>({...s,name:names[i]}));}};
  document.addEventListener('kaika:canvas-state',event=>{clear();layer.hidden=event.detail.lost;geometry=null;if(!event.detail.lost)resize();});
  addEventListener('resize',()=>{clear();geometry=null;resize();});addEventListener('pagehide',clear);addEventListener('hashchange',()=>{clear();geometry=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});resize();
})();
