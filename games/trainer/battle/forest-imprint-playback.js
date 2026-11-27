// Resolve sprite ports in the same coordinate space as the live actors layer.
// The sprite rect includes retreat, flight, mirroring and board scaling.
import '../atlas/ailment-visual.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {paintImprintEvent,preloadImprintSheets} from './imprint-sheet-events.js';

function spritePoint(unit,root){
 if(!unit.view)return unit;
 const {pic,facing}=unit.view;
 const rect=pic.getBoundingClientRect(),board=root.getBoundingClientRect();
 const sx=root.offsetWidth/board.width,sy=root.offsetHeight/board.height;
 const anchors=moveAnchors[unit.form??unit.id];
 if(!anchors){
   const x=(rect.left+rect.width/2-board.left)*sx,y=(rect.top+rect.height-board.top)*sy;
   return {x,y,body:{x,y:y-rect.height*sy*.45},head:{x,y:y-rect.height*sy*.85}};
 }
 const [size,frames]=anchors;
 const g=frames[Number(pic.dataset.frame)]??frames[0];
 const x=(rect.left+rect.width/2-board.left)*sx,y=(rect.top+rect.height/2-board.top)*sy;
 const px=rect.width*sx/size,py=rect.height*sy/size;
 const port=(a,b)=>({x:x+(a+.5)*px*facing,y:y+(b+.5)*py});
 return {...port(0,frames[0][3]),body:port(g[4],g[5]),head:port(g[6],g[7])};
}
export function createImprintPlayback(root,reduced){
 const events=[];
 const statusSources=new WeakMap();
 let stateLayer,statePlayer;
 function makeLayer(depth){
   const layer=document.createElement('div');
   layer.className='kanto-effects imprint-fx';
   layer.style.zIndex=String(depth);
   layer.setAttribute('aria-hidden','true');
   root.append(layer);
   return layer;
 }
 function paintStates(units,zones,clock,leafSpeed,standingCritBonus,value){
   const drawings=[];
   const fields=units.filter(u=>u.hp>0&&!u.statue&&value(u,150));
   const hunted=new Set(units.filter(u=>u.hp>0&&u.huntUntil>clock).map(u=>u.ancientTarget));
   for(const unit of units){
     if(!unit.view||unit.hp<=0)continue;
     let ports;
     const mark=(key,dx=0,dy=0,scale=1)=>{
       ports??=spritePoint(unit,root);
       drawings.push([key,ports.body.x+dx*2.5,ports.body.y+dy*2.5,scale]);
     };
     // Keep distinct target marks on the open side of the sprite during melee.
     let markerCount=0;
     function sideMark(key,offset=14){
       const pos=unit.position;
       let side=-1;
       if(pos){
         let nearest=90;
         for(const other of units){
           if(other===unit||other.hp<=0||!other.position)continue;
           const dx=other.position.x-pos.x,dy=other.position.y-pos.y;
           const distance=Math.hypot(dx,dy);
           if(distance<nearest){side=dx<0?1:-1;nearest=distance}
         }
       }
       mark(key,side*(offset+Math.floor(markerCount/2)*8),markerCount%2?4:-7,.9);
       markerCount++;
     }
     const source=statusSources.get(unit);
     if(fields.some(owner=>Boolean(owner.enemy)!==Boolean(unit.enemy)))mark('150-helix',0,2,.80);
     if(hunted.has(unit))sideMark('142-mark');
     if(unit.sniperMark?.until>clock)sideMark('116-sight');
     if(unit.tongueMark?.until>clock)mark('142-mark',6,1,.65);
     function ailment(kind,override){
       const [,key,dx,dy]=ailmentVisual[kind];mark(override||key,dx,dy);
     }
     if(unit.condition==='burn'||unit.condition==='paralysis')ailment(unit.condition);
     if(unit.rootedUntil>clock){
       if(unit.visualBindUntil>clock)ailment('bind');
       else ailment('root',source?.rootEnd===unit.rootedUntil&&source.rootKey);
     }
     if(unit.sleepUntil>clock)ailment('sleep',source?.sleepEnd===unit.sleepUntil&&source.sleepKey);
     if(unit.confusedUntil>clock)ailment('confusion');
     if(unit.stunUntil>clock)ailment('stun');
     if(unit.flinchUntil>clock){
       if(unit.visualFreezeEnd===unit.flinchUntil||source?.freezeEnd===unit.flinchUntil)ailment('freeze');
       else ailment('flinch',source?.flinchEnd===unit.flinchUntil&&source.flinchKey);
     }
     if(unit.seed?.remaining>0)ailment('seed');
     if(unit.familySlow?.until>clock)ailment('slow',source?.slowEnd===unit.familySlow.until&&source.slowKey);
     if(unit.dragonScaleUntil>clock&&unit.dragonScale)mark('147-scales',-9,0);
     if(unit.springUntil>clock&&value(unit,106))mark('106-spring',3,7);
     if(unit.defiantUntil>clock&&value(unit,56))mark('56-defy',0,1);
     if(unit.sandUntil>clock)mark('27-sandveil',0,4);
     if(unit.meltUntil>clock)mark('134-melt',0,6);
     if(unit.relayCharge?.until>clock)mark('135-relay',0,4);
     if(unit.dischargeUntil>clock)mark('125-charge',0,5,.66);
     if(unit.adaptSkillUntil>clock||unit.adaptBasicUntil>clock||unit.adaptSoloUntil>clock)mark('133-adapt',0,4,.70);
     const low=unit.hp*3<=unit.max;
     if((low||unit.overgrowUntil>clock)&&value(unit,1))mark('1-overgrow');
     if(low&&value(unit,4))mark('4-pilot');
     if(low&&value(unit,7))mark('7-rill');
     if(unit.foresightShield>0&&unit.foresightUntil>clock)mark('63-shield');
     if(unit.retreatUntil>clock&&value(unit,19))mark('19-retreat',0,3);
     if(unit.eyeMark?.until>clock)sideMark('48-facets',15);
     if(unit.sharpMarks?.some(m=>m.until>clock))sideMark('16-hawkeye',17);
     if(leafSpeed(unit,clock)>1)mark('43-leafspeed');
     if(standingCritBonus(unit,clock)>0)mark('83-stance',0,4,.75);
     const weather=unit.familyWeather;
     if(weather?.owner===unit&&weather.kind==='sun'&&weather.until>clock)mark('37-sunlit');
     if(unit.ember)mark('146-ember',0,5,.65);
     if(unit.echoMark?.until>clock)mark('41-trace',-10,0,.8);
     if(unit.shellMark?.until>clock)mark('98-crack',9,2,.8);
     if(unit.alertUntil>clock)for(let i=0;i<unit.alertStacks;i++)mark('84-speed',-7,2+i*5,.8);
     if(unit.imprintSealUntil>clock)mark('109-seal');
     if(unit.skillLock>clock)ailment('seal');
     if(unit.shellPool>0&&unit.shellUntil>clock)mark('138-shell');
     if(unit.dreamSlowUntil>clock)mark('124-slow',0,5,.8);
     if(unit.sharedFire?.until>clock||unit.flashFire)mark('136-flash-fire',0,5,.75);
     for(const [field,key] of [['bodyGuard','58-guard'],['liveSharedShield','95-shield'],
       ['dreamWard','124-dream'],['originWard','111-ward'],['filterShared','122-filter'],
       ['sharedFat','143-insulate'],['waveWard',unit.waveWard?.id===131?'131-ward':'111-ward']]){
       const status=unit[field];
       if(status?.until>clock&&(status.pool===undefined||status.pool>0))mark(key);
     }
   }
   for(const z of zones){
     if(z.until<=clock)continue;
     if(z.power){
       for(let i=0;i<4;i++)drawings.push(['77-trail',z.position.x-z.facing*(25+i*50),z.position.y,1]);
     }else drawings.push([z.kind==='poison'?'72-cloud':'4-blaze',z.position.x,z.position.y,1]);
   }
   if(!drawings.length){
     if(stateLayer?.isConnected){statePlayer.clear();stateLayer.remove()}
     return;
   }
   if(!stateLayer){stateLayer=makeLayer(650);statePlayer=imprintSheets.mount(stateLayer)}
   else if(!stateLayer.isConnected)root.append(stateLayer);
   statePlayer.begin();
   for(const [key,x,y,scale] of drawings){
     statePlayer.draw(key,x,y,reduced.matches ? .25 : clock/10,{scale:scale*2.5,loop:true});
   }
   statePlayer.end();
 }
 function emit(id,owner,affected,trigger,phase='hit',land){
   if(id===144&&phase==='freeze'){
     const sources=statusSources.get(affected)??{};sources.freezeEnd=affected.flinchUntil;statusSources.set(affected,sources);
   }
   if(phase==='control'){
     const sources=statusSources.get(affected)??{};
     statusSources.set(affected,sources);
     const rootKey={23:'23-coil',50:'50-sandpit',114:'114-root'}[id];
     if(rootKey){sources.rootKey=rootKey;sources.rootEnd=affected.rootedUntil}
     if(affected.sleepUntil&&[39,46,96].includes(id)){
       sources.sleepKey=id===96?'96-sleep':'39-asleep';sources.sleepEnd=affected.sleepUntil;
     }
     if(affected.flinchUntil&&[88,113].includes(id)){
       sources.flinchKey=id===88?'88-flinch':'113-flinch';sources.flinchEnd=affected.flinchUntil;
     }
     if(affected.familySlow&&[88,92,144].includes(id)){
       sources.slowKey={88:'88-slow',92:'92-slow',144:'124-slow'}[id];sources.slowEnd=affected.familySlow.until;
     }
   }
   preloadImprintSheets([id]);
   if(phase==='zone'&&!land)return;
   const layer=makeLayer(660);
   layer.style.opacity=reduced.matches?'.78':'1';
   Object.assign(layer.dataset,{imprint:id,phase,owner:owner.view?.el.dataset.slot??'',
     affected:affected.view?.el.dataset.slot??'',trigger:trigger?.view?.el.dataset.slot??''});
   const player=imprintSheets.mount(layer);
   const counter=id===29&&phase==='hit';
   const duration=id===37&&phase==='weather'?1150:id===104?750:counter?540:phase==='contact'?145:phase==='tick'?320:420;
   events.push({id,owner,affected,trigger,phase,land,queued:typeof land==='function',layer,player,elapsed:counter?-125:0,duration});
 }
 function advance(delta){
   for(const event of events.slice()){
     const {id,owner,affected,trigger,phase,layer,player,duration}=event;
     event.elapsed+=delta;
     if(event.elapsed<0)continue;
     const t=Math.min(1,event.elapsed/duration);
     if(!layer.isConnected)root.append(layer);
     player.begin();
     const impact=id===25 ? .48 : id===132 ? .70 : id===108&&phase==='control' ? .38 : .64;
     const visualTime=reduced.matches && id===25 && phase==='hit'
       ? (t<impact?0:.52)
       : reduced.matches ? (t<impact ? .18 : .82) : t;
     const source=spritePoint(owner,root),target=spritePoint(affected,root),cause=spritePoint(trigger??owner,root);
     paintImprintEvent(player,event,visualTime,source,target,cause,impact);
     player.end();
     if(t>=impact&&event.land){
       const settle=event.land;event.land=null;settle();
     }
     if(t>=1){player.clear();layer.remove();events.splice(events.indexOf(event),1);}
   }
 }
 function clear(){
   statePlayer?.clear();
   stateLayer?.remove();
   for(const event of events){event.player.clear();event.layer.remove()}
   events.length=0;
 }
 return {emit,advance,paintStates,clear,
   pendingImpact:(alliesOnly=false)=>events.some(e=>e.land&&(!alliesOnly||!e.owner.enemy)),
   active:()=>events.length>0};
}
