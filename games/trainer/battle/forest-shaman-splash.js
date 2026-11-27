import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {skillTargetable} from './forest-skill-targets.js?v=move-category-1';
const pixel=2.5;
function radius(age){
 const u=Math.min(1,age/460/.82);
 return 7+19*(1-(1-u)**2);
}
export function shamanSplash(root,target,box,hit,hitPose){
 const x=(box.left+box.right)/2,y=(box.top+box.bottom)/2;
 const element=artLayer(root,'shaman-splash',{left:x+'px',top:y+'px',zIndex:'651'});
 const seen=new Set([target]);
 let age=0,previous=7;
 function paint(){artFrame(element,p=>phaseSprite(p,'100-blast',0,0,age/460,1.3))}
 paint();
 return {element,advance(ms,team){
   age+=ms;
   const next=Math.round(radius(age)),inner=(previous-1.5)*pixel,outer=(next+1.5)*pixel;
   previous=next;
   const candidates=[];
   for(const unit of team){
     if(seen.size>=3||seen.has(unit)||!skillTargetable(unit))continue;
     const pose=hitPose(unit);
     if(!pose)continue;
     const b=pose.bounds;
     let touched=false;
     for(let j=Math.floor(Math.max(b.top,y-outer));!touched&&j<Math.min(b.bottom,y+outer);j++)
       for(let i=Math.floor(Math.max(b.left,x-outer));i<Math.min(b.right,x+outer);i++){
         const d=(i+.5-x)**2+(j+.5-y)**2;
         if(d>=inner**2&&d<=outer**2&&pose.opaque(i+.5,j+.5,0)){touched=true;break}
       }
     if(touched)candidates.push({unit,d:((b.left+b.right)/2-x)**2+((b.top+b.bottom)/2-y)**2});
   }
   candidates.sort((a,b)=>a.d-b.d);
   for(const {unit} of candidates.slice(0,3-seen.size)){seen.add(unit);hit(unit)}
   if(age>=460){element.remove();return false}
   paint();
   return true;
 }};
}
