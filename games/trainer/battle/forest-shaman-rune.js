import {artFrame,phaseSprite} from './forest-art-layer.js';
import {skillTargetable} from './forest-skill-targets.js?v=move-category-1';
import {combatPosition} from './forest-combat.js?v=move-category-1';

const pixel=2.5,cell=pixel*2;
const bounds=[[6,13,3,8],[4,17,7,22],[2,19,11,29],[0,12,15,36],[1,8,15,40]];
export const runeArt={path:'../original/src/sprites/projectile/OrcArchShamanSkill.png',
 width:11,height:29,frames:bounds};

function centerDistance(b,x,y){
 return ((b.left+b.right)/2-x)**2+((b.top+b.bottom)/2-y)**2;
}

// Choose the closest living body on release. The warning stays at that ground point.
export function shamanRune(root,actor,team,scale,mask,targetBounds,touches,hit){
 const from=combatPosition(actor);
 const target=team.filter(skillTargetable).sort((a,b)=>centerDistance(targetBounds(a),from.x,from.y)-centerDistance(targetBounds(b),from.x,from.y))[0];
 if(!target)return;
 const {x,y:ground}=combatPosition(target),start=Math.max(8*pixel,targetBounds(target).top-128*pixel);
 const speed=Math.max(62*pixel,(ground-start)/.95);
 const el=document.createElement('i');el.className='shaman-rune';
 const effect=document.createElement('div');
 effect.className='shaman-rune-mark';
 for(const node of [el,effect]){
   node.setAttribute('aria-hidden','true');
   Object.assign(node.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated'});
 }
 Object.assign(el.style,{backgroundImage:'url("'+runeArt.path+'")',width:16*scale+'px',height:48*scale+'px',
   backgroundSize:80*scale+'px '+48*scale+'px',zIndex:650});
 Object.assign(effect.style,{width:41*cell+'px',height:41*cell+'px',left:x-20.5*cell+'px',top:ground-20.5*cell+'px',zIndex:0});
 root.append(effect,el);
 const shot={x,y:start,scale,mask,art:runeArt,cos:1,sin:0},seen=new Set();
 let age=0,phase='hover',impactMs=0;
 function draw(frame){
   const [bx,by,w,h]=bounds[frame];
   el.dataset.phase=phase;el.style.left=x-(bx+w/2)*scale+'px';
   el.style.top=shot.y-(by+h/2)*scale+'px';el.style.backgroundPositionX=-frame*16*scale+'px';
 }
 function groundMark(impact){
   artFrame(effect,p=>{
     if(impact)phaseSprite(p,'100-blast',20.5*cell,20.5*cell,impactMs/480,1.24);
     else p.draw('126-fire-ring',20.5*cell,20.5*cell,age/1000,{scale:.52+.66*Math.min(1,age/1300),loop:true});
   });
 }
 function remove(){el.remove();effect.remove()}
 draw(0);groundMark(false);
 return {remove,advance(ms,allies){
   age+=ms;
   if(phase==='impact'){
     impactMs+=ms;
     if(impactMs>=780){remove();return false}
     const t=impactMs/780;
     draw(t<.58?3:4);el.style.opacity=1-Math.max(0,(t-.54)/.46);
     const frame=Math.floor(impactMs/60);
     if(frame>0&&frame<8){
       effect.style.top=ground-8*pixel-20.5*cell+'px';
       groundMark(true);
     }else if(frame>=8)effect.hidden=true;
     return true;
   }
   groundMark(false);
   if(phase==='hover'&&age+1e-7<280){draw(Math.floor(age/140));return true}
   if(phase==='fall')shot.y=Math.min(ground-29*scale/2,shot.y+speed*ms/1000);
   phase='fall';draw(2);
   if(seen.size<3){
     const hits=allies.filter(unit=>skillTargetable(unit)&&!seen.has(unit)&&touches(unit,shot,2));
     hits.sort((a,b)=>centerDistance(targetBounds(a),x,shot.y)-centerDistance(targetBounds(b),x,shot.y));
     for(const unit of hits.slice(0,3-seen.size)){seen.add(unit);hit(unit)}
   }
   if(shot.y>=ground-29*scale/2){
     phase='impact';draw(3);effect.style.zIndex=651;groundMark(true);
   }
   return true;
 }};
}
