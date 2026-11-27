import {frame,idlePose} from './forest-actors.js?v=move-category-1';
import {enemySprites} from './forest-enemies.js?v=move-category-1';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {positionDistance} from './forest-skill-targets.js?v=move-category-1';

// Keep the sampled sheet's native frame, silhouette and palette. Only the
// afterimage travels for a long-distance melee follow-up.
export function clonePresentation(root,place,position){
 const flashes=new Set();
 function effect(key,parent){
   const el=document.createElement('i');el.dataset.sampleFx=key;el.setAttribute('aria-hidden','true');
   Object.assign(el.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated',width:'176px',height:'92px',zIndex:'650',
     transformOrigin:'39px 46px',transform:'scale(2.5)',backgroundImage:'url("../atlas/move-art/mewtwo-'+key+'.png")',backgroundRepeat:'no-repeat'});
   parent.append(el);return el;
 }
 function cel(el,q,x,y){
   const f=Math.min(25,Math.max(0,Math.round(q*25)));
   el.style.backgroundPosition=(-176*(f%4))+'px '+(-92*Math.floor(f/4))+'px';
   el.style.left=Math.round(x-39)+'px';el.style.top=Math.round(y-46)+'px';
 }
 function impact(target,clock){
   const el=effect('echo-impact',root),point=position(target);
   const geometry=moveAnchors[target.form??target.id]?.[1];
   const body=geometry?.[Number(target.view.pic.dataset.frame)]??geometry?.[0];
   const offset={x:(body?.[4]??0)*2.5*target.view.facing,y:((body?.[5]??-12)-(body?.[3]??0))*2.5};
   cel(el,0,point.x+offset.x,point.y+offset.y);flashes.add({el,target,offset,clock});
 }
 function advanceFx(clock){
   for(const f of flashes){
     const q=(clock-f.clock)/2.4;
     if(q>=1){f.el.remove();flashes.delete(f);continue;}
     const pt=position(f.target);cel(f.el,q,pt.x+f.offset.x,pt.y+f.offset.y);
   }
 }
 const make=(tag,className)=>{const el=document.createElement(tag);el.className=className;return el;};
 function sprite(c,ghost=false){
   const el=make('div',ghost?'fighter mewtwo-afterimage':'fighter mewtwo-projection'),plate=make('span','fighter-face'),stage=make('span','sprite-stage'),pic=make('i','pokemon-sprite');
   el.style.pointerEvents='none';el.setAttribute('aria-hidden','true');stage.style.gridRow='-2 / -1';stage.style.opacity=ghost?'.52':'.76';
   const model=enemySprites[c.id];if(model){
     pic.classList.add('facet-body');pic.style.setProperty('--clone-sheet','url("forest/clone-facets/'+model.path.split('/').pop()+'")');
   }
   stage.append(pic);plate.append(stage);el.append(plate);root.append(el);
   return {el,pic,plate,facing:1};
 }
 function spawn(c,owner,clock){c.view=sprite(c);c.view.el.setAttribute('aria-label',c.name+'样本虚影');c.view.facing=owner.view.facing;
   c.entry={at:clock,el:effect('project',c.view.el)};
   follow(c,owner,clock);idlePose(c.view.pic,c.id,c.view.facing);}
 function follow(c,owner,clock){
   if(c.entry){
     const q=Math.max(0,Math.min(1,(clock-c.entry.at)/7.2));
     const reveal=Math.max(0,Math.min(1,(q-.09)/.63));
     c.view.plate.style.opacity=String(reveal);c.view.plate.style.clipPath='inset('+Math.round(100*(1-reveal))+'% -160px -20px -160px)';
     cel(c.entry.el,q,56,111);
     if(q===1){c.entry.el.remove();delete c.entry;c.view.plate.style.removeProperty('clip-path');c.view.plate.style.removeProperty('opacity');}
   }
   c.position.x=Math.max(24,Math.min(root.clientWidth-24,c.position.x));place(c.view.el,c.position);
   if(c.swings.size===0&&c.view.facing!==owner.view.facing){
     c.view.facing=owner.view.facing;idlePose(c.view.pic,c.id,c.view.facing);
   }
 }
 function attack(c,target){
   const model=enemySprites[c.id],ranged=c.move.rangeMode==='projectile',aim=position(target);
   const face=Math.sign(aim.x-c.position.x)||c.view.facing;
   const [start,contactIndex,ticks]=moveAnchors[c.id][3];
   const finishTime=ticks.reduce((a,b)=>a+b,0),release=Math.min(.8,Math.max(.12,ticks.slice(0,contactIndex).reduce((a,b)=>a+b,0)/finishTime));
   const contact=ranged?release+(1-release)*.70:release;
   const duration=Math.min(600,Math.max(230,finishTime*1000/60));
   const remote=!ranged&&positionDistance(c.position,aim)>c.move.castRange;
   const echo=remote?sprite(c,true):null;
   let shot;const token={};c.poseToken=token;c.view.facing=face;
   c.view.pic.getAnimations().forEach(a=>a.cancel());c.view.pic.dataset.pose='Attack';
   return {duration,contact,draw(q){
     const dest=position(target),total=q*finishTime;
     let i=0,edge=ticks[0];while(i+1<ticks.length&&total>=edge)edge+=ticks[++i];
     if(c.poseToken===token)frame(c.view.pic,c.id,start+i,face);
     if(echo){const u=Math.min(1,q/contact),x=c.position.x+(dest.x-face*20-c.position.x)*u,y=c.position.y+(dest.y-c.position.y)*u;
       place(echo.el,{x,y});echo.el.style.opacity=String(q<contact?.85:Math.max(0,.85*(1-q)/(1-contact)));
       frame(echo.pic,c.id,start+i,face);}
     if(!ranged||q<release||q>=contact){shot?.remove();shot=undefined;return;}
     const shaman=c.id==='Orc Arch Shaman',monster=!!model,w=shaman?9:7,h=7,n=shaman?5:4;
     if(!shot){shot=make('i','mewtwo-clone-projectile');Object.assign(shot.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated',zIndex:'900',
       width:(monster?w*3:176)+'px',height:(monster?h*3:92)+'px',backgroundSize:monster?w*3*n+'px '+h*3+'px':'704px 644px',
       backgroundImage:'url("'+(monster?(shaman?'../original/src/sprites/projectile/OrcArchShamanattack.png':'../original/src/sprites/enemy/Orcs/MiniThrowingAxe.png'):'../atlas/move-art/mewtwo-bolt.png')+'")'});root.append(shot);}
     const u=(q-release)/(contact-release),x=c.position.x+(dest.x-c.position.x)*u,y=c.position.y+(dest.y-c.position.y)*u-22;
     Object.assign(shot.style,{left:(x-(monster?w*1.5:39))+'px',top:(y-(monster?h*1.5:46))+'px',backgroundPosition:monster?(-Math.min(n-1,Math.floor(u*n))*w*3)+'px 0':(-Math.round(u*25)%4*176)+'px '+(-Math.floor(Math.round(u*25)/4)*92)+'px'});
   },finish(){shot?.remove();echo?.el.remove();if(c.poseToken===token){delete c.poseToken;idlePose(c.view.pic,c.id,c.view.facing);}}};
 }
 return {spawn,follow,attack,impact,advanceFx,clearFx(){for(const f of flashes)f.el.remove();flashes.clear();},remove(c){c.view.pic.getAnimations().forEach(a=>a.cancel());c.view.el.remove();}};
}
