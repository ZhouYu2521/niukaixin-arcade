import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
// OriginalCampaignPresentationBrace, drawn in the forest's logical pixels.
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
const pixel=2.5;

export function createChiefBrace(root,reduced){
 const charging=new Set(),impacts=[];
 let surface,time=0;
 function stop(unit){
   charging.delete(unit);unit.view.pic.style.removeProperty('--brace-light');
 }
 function center(unit,charge){
   const {el,pic,facing}=unit.view,frames=moveAnchors[unit.form??unit.id][1];
   const bounds=frames[Number(pic.dataset.frame)]??frames[0];
   const x=el.offsetLeft+56,y=el.offsetTop+111;
   return {x:x/pixel+facing*(charge?-.5*1.6:(bounds[0]+bounds[2])/2),
     y:y/pixel+(charge?(22.5-31)*1.6:(bounds[1]+bounds[3])/2-frames[0][3])};
 }
 function advance(ms){
   time+=ms/1000;
   for(const unit of charging)if(unit.hp<=0||!unit.view.el.isConnected)stop(unit);
   while(impacts.length&&time-impacts[0].start>=.4)impacts.shift();
   if(!charging.size&&!impacts.length){surface?.remove();surface=undefined;return}
   if(!surface?.isConnected)surface=artLayer(root,'kanto-effects chief-brace',{zIndex:'650'});
   const phase=reduced.matches ? .25 : time;
   artFrame(surface,player=>{
     for(const unit of charging){
       unit.view.pic.style.setProperty('--brace-light',.16+.04*Math.sin(phase*12));
       const {x,y}=center(unit,true);
       player.draw('63-shield',x*pixel,y*pixel,phase,{scale:2.25,loop:true});
     }
     for(const {x,y,start} of impacts){
       phaseSprite(player,'90-shatter',x*pixel,y*pixel,(time-start)/.4,2.5);
     }
   });
 }
 return {advance,begin(unit){charging.add(unit);advance(0)},
   release(unit,target){stop(unit);if(target)impacts.push({...center(target,false),start:time});advance(0)},
   clear(){for(const unit of charging)stop(unit);impacts.length=0;surface?.remove();surface=undefined}};
}
