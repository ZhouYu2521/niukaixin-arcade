import {artFrame,phaseSprite} from './forest-art-layer.js';
import {combatPosition} from './forest-combat.js?v=move-category-1';
import {healBattleUnit} from './forest-shields.js?v=move-category-1';

const scale=2.5,rx=30,ry=12;
const snap=p=>(Math.floor(p/scale/2)*2+1)*scale;
export function fieldPosition(state,item,width,ground,kind){
 if(!item){delete state[kind];return}
 const saved=state[kind];
 if(saved?.key===item.panelKey&&Number.isFinite(saved.x)&&Number.isFinite(saved.y))return saved;
 const magic=kind==='circle',radius=magic?28:30,other=state[magic?'spring':'circle'];
 const low=ground.back,high=ground.front-(radius*.4+1)*scale;
 const bands=magic?[]:[[width*.44,width*.56],[width*.34,width*.66]];
 bands.push([Math.max(ground.left,(radius+2)*scale),Math.min(ground.right,width-(radius+2)*scale)]);
 function candidate(x,y){
   x=snap(x);y=snap(y);
   if(other&&Math.hypot(x-other.x,(y-other.y)/.4)<(28+30+4)*scale)return;
   return state[kind]={key:item.panelKey,x,y};
 }
 for(const [left,right] of bands){
   for(let i=0;i<160;i++){
     const spot=candidate(left+(right-left)*Math.random(),low+(high-low)*Math.random());
     if(spot)return spot;
   }
   // When the random samples all miss, choose uniformly among legal grid cells.
   const cells=[];
   for(let y=low;y<=high;y+=2*scale)for(let x=left;x<=right;x+=2*scale){
     if(!other||Math.hypot(snap(x)-other.x,(snap(y)-other.y)/.4)>=(28+30+4)*scale)cells.push([x,y]);
   }
   if(cells.length)return candidate(...cells[Math.floor(Math.random()*cells.length)]);
 }
}
export function healSpringTick(duel,spot,clock,ratio,feedback){
 let total=0;
 for(const unit of duel.team){
   if(unit.hp<=0||unit.statue)continue;
   const {x,y}=combatPosition(unit);
   if(((x-spot.x)/(rx*scale))**2+((y-spot.y)/(ry*scale))**2>1)continue;
   const amount=healBattleUnit(unit,Math.max(1,Math.round(unit.max*ratio)),clock,unit,'治愈之泉');
   if(amount){total+=amount;feedback(unit)}
 }
 return total;
}

export function fieldView(element,paused,kind='spring',occupied=()=>false){
 const ground=document.createElement('div');
 ground.style.cssText='position:absolute;left:87.5px;top:62.5px;transform:scale(2.34,.9375);transform-origin:0 0';
 element.append(ground);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let key,frame,last,time=0,pulse;
 function draw(now){
   frame=undefined;
   if(element.hidden)return;
   frame=requestAnimationFrame(draw);
   if(paused()||document.hidden){last=now;return}
   if(now-last<1000/24)return;
   time+=Math.min(100,now-last)/1000;last=now;
   const active=kind==='circle'&&occupied();
   if(reduced.matches&&element.dataset.still===String(active))return;
   const magic=kind==='circle',age=reduced.matches ? .3 : time;
   artFrame(ground,p=>p.draw(magic?'field-magic':'field-spring',0,0,age,{
     scale:magic?28/30:1,opacity:magic&&!active ? .75 : 1,loop:true
   }));
   artFrame(element,p=>{
     if(!reduced.matches&&pulse!==undefined&&time-pulse<.52)phaseSprite(p,'79-regen',87.5,58,(time-pulse)/.52,1.75);
   });
   element.dataset.still=reduced.matches?String(active):'';
 }
 return {sync(spot){
   element.hidden=!spot;
   if(!spot){cancelAnimationFrame(frame);frame=key=undefined;return}
   if(key!==spot.key){key=spot.key;pulse=undefined}
   element.style.left=(spot.x-35*scale)+'px';element.style.top=(spot.y-25*scale)+'px';
   if(frame===undefined){last=performance.now();frame=requestAnimationFrame(draw)}
 },pulse(){pulse=time}};
}
