/* Brief presentation-only hit stops. Simulation, clock, loot and input remain live. */
(() => {
  'use strict';
  function create(canvas){
    const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),safe=!!globalThis.KaikaRuntime?.safeCanvas;
    const frame=document.createElement('canvas'),copy=frame.getContext('2d',{...globalThis.KaikaRuntime?.canvas2D,alpha:false});
    let pending=null,holdUntil=0,lastImpulse=-Infinity,shakeAt=-Infinity,shakeAmount=0,shakeLength=0,angle=0;
    let cached=false,accepted=0,heldFrames=0,haptics=0,captures=0,composites=0;
    const available=()=>!document.hidden&&!reduced?.matches;
    function clear(){
      pending=null;holdUntil=0;cached=false;shakeAmount=0;shakeAt=-Infinity;lastImpulse=-Infinity;
      frame.width=frame.height=0;
    }
    function hit({broken=false,critical=false,weak=false,angle:direction=-.6}={}){
      if(!available())return false;
      if(globalThis.PackHaptics?.play('hit',{broken,critical,weak}))haptics++;
      const now=performance.now(),rank=broken?3:critical?2:1;
      const duration=safe?(weak&&!broken&&!critical?20:35):broken?36:critical?28:weak?12:20;
      if(now-lastImpulse<150){
        // A fatal hit in the same input batch can strengthen the pending frame once.
        if(pending&&rank>pending.rank){pending={rank,duration};shakeAmount=Math.max(shakeAmount,safe?1.1:2.2);shakeLength=110;}
        return false;
      }
      lastImpulse=now;accepted++;pending={rank,duration};cached=false;
      shakeAt=now;shakeLength=broken?110:critical?90:65;angle=Number.isFinite(direction)?direction:-.6;
      shakeAmount=(broken?2.2:critical?1.25:weak?.35:.65)*(safe?.55:1);
      return true;
    }
    function render(ctx,draw,width,height){
      if(!available()){if(pending||cached||shakeAmount)clear();draw();return;}
      if(!pending&&!cached&&!shakeAmount){draw();return;}
      const now=performance.now();
      if(frame.width!==canvas.width||frame.height!==canvas.height){cached=false;frame.width=canvas.width;frame.height=canvas.height;}
      if(pending){holdUntil=now+pending.duration;pending=null;cached=false;}
      const holding=cached&&now<holdUntil;
      const k=shakeLength?Math.min(1,Math.max(0,(now-shakeAt)/shakeLength)):1;
      const shaking=shakeAmount>0&&k<1;
      if(!holding){
        draw();
        if(now<holdUntil||shaking){const started=performance.now();copy.setTransform(1,0,0,1,0,0);copy.drawImage(canvas,0,0);captures++;globalThis.KaikaDiagnostics?.cost?.('impact.capture',performance.now()-started);cached=true;}else cached=false;
      }else heldFrames++;
      if(holding||shaking){
        const amount=shaking?shakeAmount*(1-k)**2:0,phase=(now-shakeAt)*.19;
        const along=Math.sin(phase)*amount,across=Math.sin(phase*1.37)*amount*.45;
        const x=Math.cos(angle)*along-Math.sin(angle)*across,y=Math.sin(angle)*along+Math.cos(angle)*across;
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
        ctx.fillStyle='#233337';ctx.fillRect(0,0,canvas.width,canvas.height);
        const started=performance.now();ctx.drawImage(frame,x*canvas.width/width,y*canvas.height/height);composites++;ctx.restore();globalThis.KaikaDiagnostics?.cost?.('impact.composite',performance.now()-started);
      }
      if(!shaking)shakeAmount=0;
    }
    canvas.addEventListener('pointercancel',clear,{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
    globalThis.addEventListener('blur',clear);
    globalThis.addEventListener('pagehide',clear);
    reduced?.addEventListener?.('change',clear);
    return {hit,render,clear,get status(){return{captures,composites,accepted,heldFrames,haptics,pending:!!pending,holding:cached&&performance.now()<holdUntil,shakeAmount,cachePixels:frame.width*frame.height};}};
  }
  globalThis.PackImpact={create};
})();
