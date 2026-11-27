/* In-arena acquisition presentation. Receipts are already settled; this module never awards loot. */
(() => {
  'use strict';
  const FX=KaikaFX,R=PackDeckRules,E=PackEffects,A=PackCardArt;
  const safe=!!globalThis.KaikaRuntime?.safeCanvas;
  const HOLD=[.15,.18,.22,.28,.34,.4],RISE=.2,FLY=.3,MAX_ACTIVE=globalThis.KaikaRuntime?.dropLimit||4;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,out=k=>1-(1-k)**3;
  const layer=document.createElement('div');layer.className='drop-pop-layer';layer.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');canvas.className='drop-pop-particles';layer.append(canvas);document.body.append(layer);
  const front=document.createElement('canvas');front.className='drop-pop-front';layer.append(front);
  const ctx=canvas.getContext('2d',globalThis.KaikaRuntime?.canvas2D),fc=front.getContext('2d',globalThis.KaikaRuntime?.canvas2D),pending=[],active=[],particles=[],rings=[],pillars=[];
  // Source: main.gd _pop_card + run.gd celebrate + fx.gd pillar.
  const SHAKE=[0,0,0,6,9,13],COLORS=['#dce7e5',...FX.config.colors.slice(1)];
  let raf=0,last=0,age=0,next=0,sequence=0,seed=0x8a63cd12,lastSound=-1,lastSoundR=-1,lastBig=-2,lastBigR=-1,flash=0,dim=null,shake=null,failed=false;
  const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motion.matches;
  function resize(){const d=Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.effectDPR||1.5);for(const c of [canvas,front]){c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);c.getContext('2d',globalThis.KaikaRuntime?.canvas2D).setTransform(d,0,0,d,0,0);}}
  const color=q=>COLORS[q],poly=i=>'hsl('+((age*.25+i)*360%360)+' 70% 72%)';
  function burstColor(q,i){return q===5?poly(i/6):color(q);}
  function bounds(){const el=document.getElementById('page-arena');return el?.getBoundingClientRect();}
  function model(row){
    const index=R.CARDS.findIndex(c=>c.id===row.id);if(index<0)return null;
    return A.loadoutModel(PackGame.save.loadout,index,{quality:row.quality,shiny:!!row.shiny,forceKnown:true});
  }
  function burst(x,y,q,count,speed=240,white=false){
    for(let i=0;i<(reduced()?Math.min(count,6):count);i++){const a=random()*Math.PI*2,v=speed*(.35+random()*.65),life=.35+random()*.35;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,life,max:life,color:white?'#ffffe6':burstColor(q,i),size:(i%3===0?5:3)});}
    const limit=globalThis.KaikaRuntime?.particleLimit||260;if(particles.length>limit)particles.splice(0,particles.length-limit);
  }
  function celebrate(rows,origin,game,odds){
    const q=Math.max(...rows.map(v=>v.quality)),x=game.x+origin.x,y=game.y+origin.y,weights=odds.quality;
    const chance=odds.cardChance,tail=weights.slice(q).reduce((a,b)=>a+b,0)/weights.reduce((a,b)=>a+b,0),p=chance*tail;
    const cls=q===5?3:Math.min(2,p>=.3?0:p>=.08?1:p>=.02?2:3);
    if(cls>=2&&!reduced()){pillars.push({x,y,q,age:0,max:.7+.2*cls});if(pillars.length>7)pillars.shift();}
  }
  function disk(c,x,y,r,paint,alpha){if(globalThis.KaikaPixelEffects?.disk(c,x,y,r,paint,alpha))return;c.fillStyle=paint;c.globalAlpha=alpha;const px=3;for(let yy=-Math.floor(r/px)*px;yy<=r;yy+=px){const half=Math.floor(Math.sqrt(Math.max(0,r*r-yy*yy))/px)*px;c.fillRect(Math.round((x-half)/px)*px,Math.round((y+yy)/px)*px,half*2+px,px);}}
  function drawPillar(p,area){
    const k=p.age/p.max,grow=clamp(p.age/.12,0,1),a=1-((v)=>v*v*(3-2*v))(clamp((k-.5)/.5,0,1)),scale=Math.min(1,area.width/600),px=3;
    const w=Math.round((60+40*grow)*(1-.4*k)*scale/px)*px,h=Math.max(0,p.y-(area.top+48))*grow,x=Math.round((p.x-w/2)/px)*px;
    ctx.fillStyle=burstColor(p.q,0);ctx.globalAlpha=.45*a;ctx.fillRect(x,p.y-h,w,h);ctx.fillStyle='#fffff1';ctx.globalAlpha=.55*a;ctx.fillRect(x+Math.round(w*.3/px)*px,p.y-h,Math.round(w*.4/px)*px,h);
    for(let j=0;j<6;j++){ctx.fillStyle=burstColor(p.q,j/6);ctx.globalAlpha=.8*a;const yy=Math.round((p.y-(p.age*900+j*97)%Math.max(h,1))/px)*px;ctx.fillRect(j%2?x+w+px:x-px*2,yy,px,px*3);}
  }
  const destinations=new Map(),celebrations=[],views=[];let viewAllocations=0,viewReuses=0;
  function destination(q){if(destinations.has(q))return destinations.get(q);const el=document.querySelector('#harvestQualities [data-quality="'+q+'"]')||document.getElementById('harvestQualities'),r=el.getBoundingClientRect(),point={x:r.x+r.width/2,y:r.y+r.height/2};destinations.set(q,point);return point;}
  function start(item,area,game){if(!area?.width)return;
    const q=item.row.quality,m={name:'未揭晓卡牌',rarity:q,level:1,description:'',effect:'',element:'',seed:.37,interactive:false,ambient:false,accessibleLabel:FX.config.names[q]+'卡牌，结算时揭晓'},width=clamp(game.width*.34,104,154),height=width*756/552,sign=++sequence%2?1:-1;
    const x=clamp(game.x+item.origin.x,area.x+width*.5+8,area.right-width*.5-8),y=clamp(game.y+item.origin.y,game.top+60,game.bottom-24),up=clamp(y-(110+8*q)*Math.min(1,game.width/500),area.top+height*.5+8,game.bottom-height*.5);
    let view=views.pop();if(view)viewReuses++;else{viewAllocations++;const host=document.createElement('div'),quality=document.createElement('span'),count=document.createElement('span'),face=document.createElement('canvas'),banner=document.createElement('div');host.className='drop-pop-card';quality.className='drop-pop-quality';count.className='drop-pop-count';face.className='drop-pop-face';banner.className='drop-pop-banner';host.append(face,quality,count,banner);view={host,quality,count,face,banner};}
    const {host,quality,count,face,banner}=view;host.dataset.quality=q;host.style.width=width+'px';quality.textContent=FX.config.names[q];quality.style.color=color(q);count.hidden=item.row.count<=1;count.textContent=item.row.count>1?'×'+item.row.count:'';banner.hidden=true;
    const fw=Math.ceil(width*Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2)),fh=Math.ceil(height*Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2)),back=FX.Card.backCanvas();
    if(face.width!==fw||face.height!==fh||view.back!==back){face.width=fw;face.height=fh;face.getContext('2d',globalThis.KaikaRuntime?.canvas2D).drawImage(back,0,0,fw,fh);view.back=back;}host.setAttribute('aria-label',m.accessibleLabel);layer.append(host);
    active.push({view,host,halo:0,q,sign,x,y,up,width,height,age:0,hold:HOLD[q],peak:.86+.03*q,flashed:false,reflashed:false,flyBurst:0,cx:x,cy:y,scale:.2,glint:0});
    if(age-lastSound>.11||q>lastSoundR){FX.Sound.play('flip_r'+q,-5,1+.025*q);lastSound=age;lastSoundR=q;}
    if(q>=3&&(q>lastBigR||age-lastBig>1.5)&&!reduced()&&!safe){
      lastBig=age;lastBigR=q;dim={age:0,max:.4+.1*(q-3),alpha:.2+.06*(q-3)};shake={age:0,max:.2+.04*q,amount:SHAKE[q]*Math.min(1,game.width/600),game:document.getElementById('game')};
      if(q===5)for(let i=0;i<6;i++)rings.push({x,y:up,q:i,age:-i*.04,max:.5+.07*i,radius:(100+34*i)*Math.min(1,game.width/600)});
      banner.hidden=false;banner.textContent=FX.config.names[q]+'卡！';banner.style.color=FX.config.colors[q];
    }
  }
  function dispose(v){v.host.remove();if(views.length<MAX_ACTIVE+1)views.push(v.view);else v.view.face.width=v.view.face.height=0;}
  function clear(){for(const v of active)dispose(v);active.length=pending.length=particles.length=rings.length=pillars.length=celebrations.length=0;flash=0;dim=null;if(shake)shake.game.style.translate='';shake=null;next=age;ctx.clearRect(0,0,innerWidth,innerHeight);fc.clearRect(0,0,innerWidth,innerHeight);if(raf)cancelAnimationFrame(raf);raf=last=0;}
  function schedule(){if(!raf&&!failed)raf=requestAnimationFrame(guardedFrame);}
  function guardedFrame(stamp){
    const started=performance.now();
    try{frame(stamp);}catch(error){
      failed=true;globalThis.KaikaDiagnostics?.report('card.animation',error);
      // Discard the failed overlay and its outstanding animation, not the reward.
      try{clear();}finally{layer.hidden=true;}
    }finally{globalThis.KaikaDiagnostics?.cost?.('card.frame',performance.now()-started);}
  }
  function frame(stamp){
    destinations.clear();
    raf=0;if(safe&&last&&stamp-last<1000/KaikaRuntime.fps-.5){schedule();return;}const dt=Math.min(safe?.15:.05,Math.max(0,(stamp-(last||stamp))/1000));last=stamp;
    const visible=!document.hidden&&(!globalThis.PackPages||PackPages.current==='arena');if(!visible){clear();layer.hidden=true;return;}
    const area=bounds(),gameBounds=document.getElementById('game').getBoundingClientRect(),advance=PackGame.state!=='paused'&&!document.querySelector('dialog[open]');
    // Read destinations before card transforms/DOM creation; avoid forced layout per card.
    if(visible)for(let q=0;q<6;q++)destination(q);
    layer.hidden=!visible;
    if(advance){
      for(const event of celebrations)celebrate(event.rows,event.point,gameBounds,event.odds);celebrations.length=0;
      age+=dt;while(pending.length&&active.length<MAX_ACTIVE&&age>=next){start(pending.shift(),area,gameBounds);next=age+(pending.length>3?.06:.12);}
      for(let i=active.length-1;i>=0;i--){const v=active[i],total=RISE+v.hold+FLY;if(v.host.dataset.artLoading&&v.age<.09&&(v.wait||0)<.35)v.wait=(v.wait||0)+dt;else v.age+=dt;if(v.age>=total){burst(destination(v.q).x,destination(v.q).y,v.q,6+2*v.q,130);FX.Sound.play('card_land',-7,1+.07*v.q);dispose(v);active.splice(i,1);continue;}
        let x=v.x,y=v.up,scale=v.peak,rotation=.07*v.sign;
        if(v.age<RISE){const k=v.age/RISE,e=out(k);y=lerp(v.y,v.up,e);scale=lerp(.2,v.peak,e)+Math.sin(k*Math.PI)*.06;rotation=lerp(-.35*v.sign,.07*v.sign,e);}
        else if(v.age<RISE+v.hold){const k=(v.age-RISE)/v.hold;y-=Math.sin(k*Math.PI)*(reduced()?0:6);rotation*=1-k;}
        else{const k=(v.age-RISE-v.hold)/FLY,e=k*k,to=destination(v.q),cx=(v.x+to.x)/2-90*v.sign,cy=(v.up+to.y)/2-60;x=(1-e)**2*v.x+2*(1-e)*e*cx+e*e*to.x;y=(1-e)**2*v.up+2*(1-e)*e*cy+e*e*to.y;scale=lerp(v.peak,.14,e);rotation=.25*v.sign*Math.sin(k*Math.PI);v.flyBurst+=dt;if(v.flyBurst>.045){burst(x,y,v.q,1,24);v.flyBurst=0;}}
        const holdK=clamp((v.age-RISE)/v.hold,0,1);v.halo=v.q&&v.age<RISE+v.hold?clamp(.55+.45*Math.sin(holdK*Math.PI*(2+v.q)),0,1):0;
        if(!v.flashed&&v.age>=RISE){v.flashed=true;v.glint=1;globalThis.PackHaptics?.play('reveal',{quality:v.q});burst(x,y,v.q,6+5*v.q,260+50*v.q);}
        if(v.q>=2&&!v.reflashed&&holdK>=.55){v.reflashed=true;v.glint=1;}
        v.glint=Math.max(0,v.glint-dt*7);v.cx=x;v.cy=y;v.scale=scale;
        v.host.style.transform=`translate(${x-v.width/2}px,${y-v.height/2}px) rotate(${rotation}rad) scale(${scale})`;
      }
      for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=320*dt;p.vx*=1-dt*3;}
      for(const effects of [rings,pillars])for(let i=effects.length-1;i>=0;i--){effects[i].age+=dt;if(effects[i].age>=effects[i].max)effects.splice(i,1);}flash=Math.max(0,flash-dt*3);
      if(dim){dim.age+=dt;if(dim.age>=dim.max+.06)dim=null;}if(shake){shake.age+=dt;const k=clamp(shake.age/shake.max,0,1),amt=shake.amount*(1-k);shake.game.style.translate=`${Math.round((random()*2-1)*amt/2)*2}px ${Math.round((random()*2-1)*amt/2)*2}px`;if(k===1){shake.game.style.translate='';shake=null;}}
    }
    ctx.clearRect(0,0,innerWidth,innerHeight);fc.clearRect(0,0,innerWidth,innerHeight);
    if(area?.width){layer.style.clipPath=`inset(${area.top}px ${Math.max(0,innerWidth-area.right)}px ${Math.max(0,innerHeight-area.bottom)}px ${area.left}px)`;ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.width,area.height);ctx.clip();
      if(dim){const k=dim.age<.06?dim.age/.06:1-clamp((dim.age-.06-dim.max*.35)/(dim.max*.65),0,1);ctx.globalAlpha=dim.alpha*k;ctx.fillStyle='#05080f';ctx.fillRect(area.x,area.y,area.width,area.height);}
      ctx.save();ctx.globalCompositeOperation='lighter';for(const p of pillars)drawPillar(p,area);
      for(const v of active){const halo=v.halo;if(!halo||reduced())continue;const r=v.width*v.scale*.7;for(let j=3;j>=1;j--)disk(ctx,v.cx,v.cy,r*(1+j*.2),burstColor(v.q,j/6),halo*.035*(4-j));}
      ctx.restore();
      for(const r of rings){if(r.age<0)continue;const k=r.age/r.max;ctx.globalAlpha=(1-k)*.65;ctx.strokeStyle=FX.config.colors[r.q];ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.radius*out(k),0,Math.PI*2);ctx.stroke();}
      for(const p of particles){ctx.globalAlpha=Math.min(1,p.life/p.max*2.5);ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x/2)*2,Math.round(p.y/2)*2,p.size,p.size);}ctx.restore();
      for(const v of active){if(v.glint<=0||reduced())continue;fc.save();fc.translate(v.cx,v.cy);fc.rotate(.07*v.sign);fc.globalAlpha=v.glint*.32;fc.fillStyle='#ffffed';const w=v.width*v.scale,h=v.height*v.scale;fc.fillRect(-w/2,-h/2,w,h);fc.restore();}
      if(flash){fc.globalAlpha=flash;fc.fillStyle='#fff0c6';fc.fillRect(area.x,area.y,area.width,area.height);fc.globalAlpha=1;}}
    if(pending.length||active.length||particles.length||rings.length||pillars.length||dim||shake||flash){if(advance)schedule();else last=0;}else{last=0;ctx.clearRect(0,0,innerWidth,innerHeight);fc.clearRect(0,0,innerWidth,innerHeight);}
  }
  function popDrops(receipt,origin){
    if(failed||!receipt?.loot?.length)return;let point;if(origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.y))point={...origin};else{const game=document.getElementById('game').getBoundingClientRect();point={x:game.width/2,y:game.height*.55};}
    const rows=receipt.loot.filter(row=>Number.isInteger(row.quality)&&row.quality>=0&&row.quality<=5&&R.CARDS.some(c=>c.id===row.id)&&Number.isFinite(row.count)&&row.count>0);if(!rows.length)return;
    celebrations.push({rows,point,odds:receipt.odds||PackLoadout.packOdds(PackGame.save)});
    for(const row of rows){
      const total=Math.floor(row.count),count=Math.min(5,total);for(let i=0;i<count;i++){
        const amount=i===0?total-count+1:1;
        if(pending.length>=12){const same=pending.find(v=>v.row.quality===row.quality);if(same){same.row.count+=amount;continue;}}
        pending.push({row:{...row,count:amount},origin:point});
      }
    }
    schedule();
  }
  function wake(){if(!raf&&(pending.length||active.length||particles.length||rings.length||pillars.length||dim||shake||flash)&&!document.hidden&&(!globalThis.PackPages||PackPages.current==='arena')&&PackGame.state!=='paused'&&!document.querySelector('dialog[open]')){last=0;schedule();}}
  document.addEventListener('kaika:play-state',wake);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  if(globalThis.MutationObserver)new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'||[...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('dialog')||n.querySelector('dialog')))))wake();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  FX.popDrops=popDrops;FX.dropPops={clear,model,get poolStats(){return{allocated:viewAllocations,reused:viewReuses,pooled:views.length};},get active(){return active.length;},get pending(){return pending.length;}};
  document.addEventListener('kaika:canvas-state',event=>{clear();layer.hidden=event.detail.lost;if(!event.detail.lost)resize();});
  addEventListener('resize',resize);addEventListener('pagehide',clear);resize();
})();
