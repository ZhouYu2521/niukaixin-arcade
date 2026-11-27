/* Reference settlement choreography: stamp -> gather -> rarity reveal -> collect -> recap. */
(() => {
  'use strict';
  const FX=KaikaFX,P=PackProgression,E=PackEffects,A=PackCardArt;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,out=k=>1-(1-k)**3;
  function atLevel(row,level){return A.loadoutModel(PackGame.save.loadout,PackDeckRules.CARDS.findIndex(c=>c.id===row.id),{level:Math.max(1,level),quality:row.quality,shiny:!!row.shiny,forceKnown:true});}
  function play(parent,harvest,sourceRows,complete,options={}){
    const allowed=options.allCards?sourceRows:P.runRevealRows(harvest),rows=sourceRows.filter(v=>allowed.some(a=>a.id===v.id&&a.quality===v.quality&&a.shiny===v.shiny)).map(v=>({...v})).sort((a,b)=>a.quality-b.quality||a.id.localeCompare(b.id)),total=rows.reduce((n,v)=>n+v.count,0),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const host=document.createElement('div');host.className='round-settlement';host.dataset.phase='stamp';
    host.innerHTML='<div class="settlement-bar"><span class="settlement-progress">本局结算</span><button type="button" class="settlement-all">全部翻开</button></div><div class="settlement-scene"></div><canvas class="settlement-intro" aria-hidden="true"></canvas><p class="settlement-caption">点击加速</p>';
    parent.append(host);host.querySelector('.settlement-progress').textContent=options.purchase?'抽卡结算':'本局结算';const scene=host.querySelector('.settlement-scene'),canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d'),bar=host.querySelector('.settlement-progress'),caption=host.querySelector('.settlement-caption');
    let cancelled=false,stage=null,speed=1,raf=0,advance=null,abortAnimation=null,gameCanvas=null,previousVisibility='',shown=new Set();
    const done=new Promise(resolve=>{
      const cleanup=()=>{cancelled=true;if(raf)cancelAnimationFrame(raf);abortAnimation?.();advance?.();advance=null;stage?.finish();stage=null;if(gameCanvas)gameCanvas.style.visibility=previousVisibility;removeEventListener('resize',resize);document.removeEventListener('keydown',key);host.remove();resolve();};
      const finish=()=>{if(cancelled)return;cleanup();complete();};
      const key=e=>{if(e.key==='Escape'){e.preventDefault();finish();}};
      const resize=()=>{const r=host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);stage?.resize();};
      const anim=(seconds,draw)=>new Promise((res,rej)=>{abortAnimation=()=>rej(new DOMException('Closed','AbortError'));let elapsed=0,last=performance.now();const frame=now=>{if(cancelled){rej(new DOMException('Closed','AbortError'));return;}if(!document.hidden)elapsed+=Math.min(.05,(now-last)/1000)*speed;last=now;const k=seconds<=0?1:clamp(elapsed/seconds,0,1);draw(k);if(k===1){abortAnimation=null;res();return;}raf=requestAnimationFrame(frame);};raf=requestAnimationFrame(frame);});
      const makeStage=row=>{
        const progress=harvest.progress?.[row.id],before=progress&&!shown.has(row.id)?Math.max(1,progress.before):FX.dropPops.model(row).level;
        stage=FX.createEmbedded(scene,atLevel(row,before));if(!stage)throw Error('Card stage is occupied');
        stage.fast=reduce;stage.dialog.dataset.kind='settlement-reveal';stage.dialog.querySelector('.kk-stage-close').hidden=true;
        const old=stage.confirm,button=old.cloneNode(true);old.replaceWith(button);stage.confirm=button;
        button.addEventListener('click',()=>{advance?.();advance=null;});stage.dialog.style.visibility='hidden';stage.card.state.faceDown=true;stage.card.state.flip=Math.PI;stage.card.state.info=0;
        return stage;
      };
      const intro=async()=>{
        const r=host.getBoundingClientRect(),w=r.width,h=r.height,game=document.getElementById('game'),gr=game.getBoundingClientRect(),snapshot=document.createElement('canvas');snapshot.width=game.width;snapshot.height=game.height;snapshot.getContext('2d').drawImage(game,0,0);
        gameCanvas=game;previousVisibility=game.style.visibility;game.style.visibility='hidden';
        const shownCards=rows.length?Math.min(12,total):0,center={x:w*.5,y:h*.51},bigWidth=stage?.holder.getBoundingClientRect().width||Math.min(w*.62,245),cardHeight=bigWidth*756/552,stagger=clamp(.5/Math.max(1,shownCards),.05,.11),gatherTime=shownCards?.24+stagger*(shownCards-1)+.34:.5,span=.43+gatherTime+.24;
        const slots=Array.from({length:shownCards},(_,i)=>{let offset=i===shownCards-1?total-1:Math.floor(i*total/Math.max(1,shownCards));const row=rows.find(v=>(offset-=v.count)<0),quality=row?.quality||0,el=document.querySelector('#harvestQualities [data-quality="'+quality+'"]')||document.getElementById('harvestQualities'),source=options.purchase?parent.querySelector('#roundSummaryCount'):el,b=source.getBoundingClientRect();return{from:{x:b.x+b.width/2-r.x,y:b.y+b.height/2-r.y},delay:.43+i*stagger,sign:i%2?1:-1,quality};});
        const pieces=PackGame.packs.flatMap((p,i)=>Array.from({length:6},(_,j)=>({x:gr.x+p.x-r.x,y:gr.y+p.y-r.y,vx:Math.cos(i*2+j)*80,vy:Math.sin(i+j)*60-35,size:3+j%3,color:j%2?'#d8cdb9':'#625b55'}))).slice(0,90);
        const source=stage?.card.canvas;let stampSound=false,lastLanded=0;
        await anim(reduce?.06:span,k=>{
          const t=k*span;ctx.clearRect(0,0,w,h);ctx.globalAlpha=t<.43?1:Math.max(0,1-(t-.43)/.3);ctx.drawImage(snapshot,gr.x-r.x,gr.y-r.y,gr.width,gr.height);
          ctx.globalAlpha=t<.15?.32*t/.15:lerp(.32,.98,clamp((t-.43)/.3,0,1));ctx.fillStyle='#111e25';ctx.fillRect(0,0,w,h);
          if(t>.15&&t<.45&&!reduce){const q=(t-.15)/.3;ctx.globalAlpha=(1-q)*.65;ctx.strokeStyle='#ecd2a6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(w*.5,h*.38,out(q)*w*.7,0,Math.PI*2);ctx.stroke();}
          if(t>.61&&t<span-.24&&rows.length&&!reduce){const rarity=rows.at(-1).quality,glow=[0,.22,.34,.5,.66,.85][rarity];ctx.globalAlpha=glow*.2;ctx.fillStyle=FX.config.colors[rarity];ctx.beginPath();ctx.ellipse(center.x,center.y,bigWidth*.48,cardHeight*.38,0,0,Math.PI*2);ctx.fill();}
          if(t>.15&&t<.65&&!reduce)for(const p of pieces){const e=t-.15;ctx.globalAlpha=Math.max(0,1-e/.5);ctx.fillStyle=p.color;ctx.fillRect(p.x+p.vx*e,p.y+p.vy*e+160*e*e,p.size,p.size);}
          if(t<.61&&!reduce){const a=t<.43?1:1-(t-.43)/.18,q=clamp(t/.15,0,1),scale=t<.15?lerp(2.6,1,q*q):1;ctx.save();ctx.translate(w*.5,h*.38);ctx.rotate(lerp(.2,-.07,q));ctx.scale(scale,scale);ctx.globalAlpha=Math.max(0,a);ctx.textAlign='center';ctx.font='900 '+Math.min(52,w*.13)+'px KaikaPixel';ctx.lineWidth=8;ctx.strokeStyle='#102028';ctx.strokeText(options.title||'时间到！',0,0);ctx.fillStyle='#f5d5a2';ctx.fillText(options.title||'时间到！',0,0);ctx.restore();}
          if(t>=.15&&!stampSound){stampSound=true;if(!options.purchase)globalThis.PackHaptics?.play('round-end');FX.Sound.play(options.purchase?'card_land':'time_up',-3);}let landed=0;
          for(const [i,slot]of slots.entries()){
            const q=clamp((t-slot.delay)/.24,0,1);if(q<=0)continue;if(q===1)landed++;
            const e=1-(1-q)**2,to={x:center.x,y:center.y-i*3.5},cx=(slot.from.x+to.x)/2+slot.sign*w*.35,cy=(slot.from.y+to.y)/2-h*.3;
            let x=(1-e)**2*slot.from.x+2*(1-e)*e*cx+e*e*to.x,y=(1-e)**2*slot.from.y+2*(1-e)*e*cy+e*e*to.y,scale=lerp(.08,.42,e),angle=lerp(slot.sign*.5,i%2?.025:-.025,e),alpha=1;
            const landedAge=t-slot.delay-.24;if(landedAge>0&&landedAge<.14)scale*=1+(.035+i*.005)*Math.sin(landedAge/.14*Math.PI);
            const enter=clamp((t-(span-.24))/.24,0,1);if(enter>0){if(i===slots.length-1){const b=stage.holder.getBoundingClientRect();x=lerp(x,b.x+b.width/2-r.x,out(enter));y=lerp(y,b.y+b.height/2-r.y,out(enter));scale=lerp(.42,1,out(enter));angle*=1-enter;}else alpha=1-enter;}
            ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=false;const drawWidth=bigWidth*752/552*scale,drawHeight=cardHeight*976/756*scale;if(source?.width)ctx.drawImage(source,-drawWidth/2,-drawHeight/2,drawWidth,drawHeight);ctx.restore();
          }
          if(t>.55&&t<span-.2){ctx.globalAlpha=1;ctx.textAlign='center';ctx.fillStyle='#f0c577';ctx.font='20px KaikaPixel';ctx.fillText(shownCards?'收拢卡牌  '+P.format(Math.min(total,Math.round(landed/shownCards*total)))+' / '+P.format(total):total?'本局获得 '+P.format(total)+' 张卡牌':'这局没有开出卡牌',w*.5,h*.76);}
          if(landed>lastLanded){FX.Sound.play('card_land',-8+Math.min(4,landed*.4),1.3-Math.min(.3,landed*.025));lastLanded=landed;}
          host.dataset.phase=t<.43?'stamp':t<span-.24?'gather':'enter';
        });
        snapshot.width=snapshot.height=0;canvas.hidden=true;caption.hidden=true;
      };
      host.querySelector('.settlement-all').onclick=e=>{e.stopPropagation();finish();};canvas.onclick=()=>{speed=3;caption.textContent='加速中';};document.addEventListener('keydown',key);addEventListener('resize',resize);resize();
      host.cancel=cleanup;
      (async()=>{
        try{
          if(rows.length)makeStage(rows[0]);await intro();if(cancelled)return;
          if(!rows.length){finish();return;}
          for(let i=0;i<rows.length;i++){
            const row=rows[i];if(i)makeStage(row);if(cancelled)return;
            bar.textContent=(options.purchase?'抽卡结算  ':'本局结算  ')+(i+1)+' / '+rows.length;host.dataset.phase='reveal';host.dataset.index=String(i);stage.dialog.style.visibility='';stage.running=true;
            const qty=document.createElement('span');qty.className='settlement-quantity';qty.textContent=row.count>1?'×'+P.format(row.count):'';stage.holder.append(qty);
            if(reduce){stage.card.state.faceDown=false;stage.card.state.flip=0;stage.card.state.info=1;stage.title.textContent=FX.config.names[row.quality]+' · '+stage.card.model.name;stage.result.textContent=stage.card.model.description;}else await stage.reveal();
            if(cancelled)return;stage.running=false;stage.skip.hidden=true;stage.confirm.hidden=false;stage.confirm.textContent=i===rows.length-1?'收好，查看总结':'收好，下一张';host.dataset.phase='choose';stage.confirm.focus({preventScroll:true});
            await new Promise(res=>{advance=res;});if(cancelled)return;
            stage.confirm.hidden=true;const progress=harvest.progress?.[row.id],target=progress?atLevel(row,progress.after):FX.dropPops.model(row);
            if(progress&&!shown.has(row.id)&&target.stage>stage.card.model.stage&&!reduce){stage.next=target;host.dataset.phase='evolve';await stage.evolve();await stage.wait(.3);}else if(progress)stage.card.set(target);
            shown.add(row.id);host.dataset.phase='collect';if(!reduce)await stage.collect();stage.finish();stage=null;
          }
          finish();
        }catch(error){if(error.name!=='AbortError'&&!cancelled){console.error('Settlement sequence:',error);finish();}}
      })();
    });
    return{done,cancel:()=>host.cancel?.(),get phase(){return host.dataset.phase;}};
  }
  globalThis.PackSettlement={play};
})();
