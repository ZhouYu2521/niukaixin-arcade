// Only transparent, offline-rendered atlas layers are shared with the encyclopedia.
// Source and recipient anchors are read from the actual encounter on every draw.
import {films,sheets} from './kanto/branch-films.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
const pixel=2.5;

function body(unit){
 const {el,pic,facing}=unit.view;
 const geometry=moveAnchors[unit.form??unit.id]?.[1];
 const cel=geometry?.[Number(pic.dataset.frame)]??geometry?.[0];
 return {x:el.offsetLeft+56+(cel?.[4]??0)*pixel*facing,y:el.offsetTop+111+((cel?.[5]??-12)-(cel?.[3]??0))*pixel};
}
export function branchFilm(owner,recipient,move){
 // Older films include status badges. The live health HUD owns those layers.
 const timeline=films[move?.key]?.map(frame=>frame.filter(([id])=>!/^ability-(up|down)-|^accuracy-down\.png$/.test(sheets[id])));
 if(!timeline||!owner?.view||!recipient?.view)return;
 const host=document.createElement('div'),nodes=[];
 host.className='kanto-effects';host.dataset.branchFilm=move.key;
 host.style.zIndex='650';host.setAttribute('aria-hidden','true');owner.view.el.parentElement.append(host);
 function draw(progress){
   const layer=timeline[Math.min(timeline.length-1,Math.max(0,Math.round(progress*(timeline.length-1))))];
   const source=body(owner),target=body(recipient),dx=target.x-source.x,dy=target.y-source.y;
   const facing=owner===recipient?owner.view.facing:Math.sign(dx)||owner.view.facing;
   for(let i=0;i<Math.max(layer.length,nodes.length);i++){
     if(!layer[i]){nodes[i].hidden=true;continue}
     if(!nodes[i]){
       const node=document.createElement('span');
       node.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;image-rendering:pixelated;background-repeat:no-repeat;pointer-events:none';
       host.append(node);nodes.push(node);
     }
     const [texture,sx,sy,w,h,t,x,y,a,b,c,d,span]=layer[i],node=nodes[i];
     node.hidden=false;
     if(node.dataset.sheet!==sheets[texture]){
       node.dataset.sheet=sheets[texture];node.style.backgroundImage='url("../atlas/move-art/'+sheets[texture]+'")';
     }
     node.style.width=w+'px';node.style.height=h+'px';node.style.backgroundPosition=-sx+'px '+(-sy)+'px';
     const ax=span===undefined?a*pixel*facing:span*dx/1000;
     const ay=span===undefined?b*pixel:span*dy/1000;
     const cx=c*pixel*facing,cy=d*pixel;
     const px=source.x+dx*t+x*pixel*facing,py=source.y+dy*t+y*pixel;
     node.style.transform='matrix('+[ax,ay,cx,cy,px-w*ax/2-h*cx/2,py-w*ay/2-h*cy/2].join(',')+')';
   }
 }
 return {draw,remove:()=>host.remove()};
}
