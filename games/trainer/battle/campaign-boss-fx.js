import {bossSheets} from './campaign/boss-fx/sheets.js';

// Positions use the arena's pixel coordinate system. The simulation clock is in tenths of a second.
export function campaignBossFx(layer,position){
 const active=new Set(),affected=new Map(),throws=new Set();
 function sprite(kind,scale){
   const sheet=bossSheets[kind],el=document.createElement('i'),[w,h]=sheet.frameSize;
   el.dataset.bossFx=kind;el.ariaHidden='true';
   Object.assign(el.style,{position:'absolute',pointerEvents:'none',width:w+'px',height:h+'px',zIndex:kind==='puddle'?'0':'635',imageRendering:'pixelated',
     backgroundImage:'url("campaign/boss-fx/'+kind+'.png")',backgroundRepeat:'no-repeat',transformOrigin:'0 0'});
   layer.append(el);
   return {sheet,el,w,h,scale};
 }
 function place(fx,t,x,y,angle=0,mirror=false){
   const {sheet,el,w,h,scale}=fx,index=Math.max(0,Math.floor(t*sheet.fps));
   const i=sheet.loop?index%sheet.frames:Math.min(sheet.frames-1,index);
   el.style.backgroundPosition=(-w*(i%sheet.columns))+'px '+(-h*Math.floor(i/sheet.columns))+'px';
   el.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'rad) scale('+(mirror?-scale:scale)+','+scale+') translate('+(-sheet.pivot[0])+'px,'+(-sheet.pivot[1])+'px)';
 }
 function play(kind,owner,point,start,duration,scale,side=0){
   const entry={...sprite(kind,scale),kind,owner,point:{...point},start,duration,side};
   active.add(entry);draw(entry,start);
 }
 function draw(f,clock){
   const elapsed=Math.max(0,clock-f.start),t=elapsed/10,p=f.point,at=position(f.owner);
   if(f.kind==='blade'){
     const inward=elapsed>4.5,k=inward?Math.min(1,(elapsed-4.5)/4):Math.min(1,elapsed/4.5);
     const u=inward?1-k:k;
     place(f,t,at.x+(p.x-at.x)*u,at.y-24+(p.y-at.y+24)*u-62*Math.sin(u*Math.PI),u*1.8+(inward?Math.PI:0));
   }else if(f.kind==='tilt'||f.kind==='balance')place(f,t,Math.max(190,Math.min(layer.clientWidth-190,at.x)),Math.max(155,at.y-182),0,f.side<0);
   else place(f,t,p.x,p.y);
 }
 return {
   swallow(owner,target,landing,clock){
     if(!target.view)return;
     throws.add({owner,target,landing,start:clock});
   },
   puddle:(owner,p,clock)=>play('puddle',owner,p,clock,40,2.2),
   blade:(owner,p,clock)=>play('blade',owner,p,clock,8.5,3.2),
   judgment:(owner,side,clock)=>play(side?'tilt':'balance',owner,position(owner),clock,20,3.4,side),
   pressure(unit,on,clock){
     let fx=affected.get(unit);
     if(!on){fx?.el.remove();affected.delete(unit);return}
     if(!fx){fx=sprite('pressure',1.8);fx.start=clock;affected.set(unit,fx)}
     const p=position(unit);place(fx,(clock-fx.start)/10,p.x,p.y-3);
   },
   tick(clock){
     for(const flight of throws){
       const {owner,target,start,landing}=flight,el=target.view?.el,t=clock-start;
       if(!el||owner.hp<=0||target.hp<=0||t>=20){
         if(el){el.style.removeProperty('translate');el.style.removeProperty('opacity')}
         throws.delete(flight);continue;
       }
       const from=position(target),mouth=position(owner),mx=mouth.x+owner.view.facing*19,my=mouth.y-30;
       let x,y,opacity=1;
       if(t<13){
         const k=Math.min(1,t/4);x=from.x+(mx-from.x)*k;y=from.y+(my-from.y)*k;
         opacity=1-.72*k;
       }else{
         const k=Math.min(1,(t-13)/7);
         x=mx+(landing.x-mx)*k;y=my+(landing.y-my)*k-50*Math.sin(k*Math.PI);
       }
       el.style.translate=(x-from.x)+'px '+(y-from.y)+'px';el.style.opacity=opacity;
     }
     for(const f of active){
       if(clock>f.start+f.duration||f.owner.hp<=0){f.el.remove();active.delete(f)}
       else draw(f,clock);
     }
   },
   clear(){for(const f of throws){f.target.view?.el.style.removeProperty('translate');f.target.view?.el.style.removeProperty('opacity')}throws.clear();for(const f of [...active,...affected.values()])f.el.remove();active.clear();affected.clear()}
 };
}
