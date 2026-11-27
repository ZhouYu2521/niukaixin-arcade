import {skillTargetable} from './forest-skill-targets.js?v=move-category-1';
import {loadMask} from './sprite-alpha.js';
import {runeArt,shamanRune} from './forest-shaman-rune.js?v=move-category-1';
import {shamanSplash} from './forest-shaman-splash.js?v=move-category-1';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {idleSheet} from './forest-idle.js?v=side-1';
import {enemySprites,enemyTurnOffset} from './forest-enemies.js?v=move-category-1';
import {impactBounds,combatPosition} from './forest-combat.js?v=move-category-1';

const pixel=2.5,axePath='../original/src/sprites/enemy/Orcs/MiniThrowingAxe.png';
const axeArt={path:axePath,speed:240,width:7,height:7,frames:[[5,4],[5,5],[4,5],[4,4]]};
const shamanArt={path:'../original/src/sprites/projectile/OrcArchShamanattack.png',speed:210,width:9,height:7,frames:Array(5).fill([4,6])};
function sheet(id){return enemySprites[id]?'../original/'+enemySprites[id].path:'kanto/'+id+'.png'}
function celBounds(mask,sx,sy,size){
 const key=sy*mask.width+sx;
 let box=mask.boxes.get(key);
 if(box)return box;
 box={left:size,top:size,right:0,bottom:0};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   if(!mask.alpha[(sy+y)*mask.width+sx+x])continue;
   box.left=Math.min(box.left,x);box.top=Math.min(box.top,y);
   box.right=Math.max(box.right,x+1);box.bottom=Math.max(box.bottom,y+1);
 }
 mask.boxes.set(key,box);
 return box;
}
export async function createFlyingAxes(root,units){
 const ids=new Set(units.map(u=>u.form??u.id));
 if(ids.has('Grimwolf Orc'))ids.add('Wolf');
 const sheets=new Map(await Promise.all([...ids].map(async id=>{
   const [action,idle]=await Promise.all([loadMask(sheet(id)),enemySprites[id]?null:loadMask(idleSheet(id))]);
   return [String(id),{action,idle}];
 })));
 const shots=new Set(),flashes=new Map(),splashes=new Set(),runes=new Set();
 const arts=new Set(units.filter(u=>u.enemy).map(u=>u.id==='Orc Arch Shaman'?shamanArt:axeArt));
 if(arts.has(shamanArt))arts.add(runeArt);
 const textures=new Map(await Promise.all([...arts].map(async art=>[art,await loadMask(art.path)])));
 let flashSheet;
 if(arts.has(shamanArt)){
   flashSheet=new Image();flashSheet.src='forest/shaman-muzzle.png';await flashSheet.decode();
 }
 function muzzle(x,y,dx,dy){
   const el=document.createElement('i');el.className='shaman-muzzle';el.setAttribute('aria-hidden','true');
   Object.assign(el.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated',zIndex:651,
     width:24*pixel+'px',height:24*pixel+'px',left:(Math.round(x/pixel+dx*6)-12)*pixel+'px',
     top:(Math.round(y/pixel+dy*6)-12)*pixel+'px',backgroundImage:'url("'+flashSheet.src+'")',
     backgroundSize:96*pixel+'px '+24*pixel+'px'});
   root.append(el);flashes.set(el,0);
 }
 function drawShot(shot,frame){
   const {el,x,y,art,scale}=shot,[bx,by]=art.frames[frame];
   const centerX=(bx+art.width/2)*scale,centerY=(by+art.height/2)*scale;
   el.style.left=x-centerX+'px';el.style.top=y-centerY+'px';
   el.style.transformOrigin=centerX+'px '+centerY+'px';
   el.style.backgroundPosition=-frame*16*scale+'px 0';
 }
 function hitPose(unit){
   const {el,pic}=unit.view,id=pic.dataset.species??String(unit.form??unit.id),sheet=sheets.get(id);
   if(!sheet)return;
   const enemy=enemySprites[id],scale=pixel*(enemy?.scale??1),w=enemy?.size??moveAnchors[id][0];
   const idle=sheet.idle&&pic.style.backgroundImage.includes('/idle/');
   const mask=idle?sheet.idle:sheet.action;
   // Idle advances through Web Animations even when the last combat frame index stays at zero.
   const style=idle||enemy&&pic.dataset.pose==='Idle'?getComputedStyle(pic):pic.style;
   const sx=Math.round(-(parseFloat(style.backgroundPositionX)||0)/scale);
   const sy=Math.round(-(parseFloat(style.backgroundPositionY)||0)/scale);
   const facing=parseFloat(pic.style.scale)||unit.view.facing;
   const foot=combatPosition(unit),box=celBounds(mask,sx,sy,w);
   let left=foot.x+enemyTurnOffset(id,facing)*pixel-w*scale/2,top=foot.y-(parseFloat(pic.style.bottom)||0)-w*scale;
   for(const layer of [el,pic.parentElement]){
     if(!layer.style.translate)continue;
     const [dx,dy]=layer.style.translate.split(' ');
     left+=parseFloat(dx)||0;top+=parseFloat(dy)||0;
   }
   const bounds={left:left+(facing<0?w-box.right:box.left)*scale,right:left+(facing<0?w-box.left:box.right)*scale,
     top:top+box.top*scale,bottom:top+box.bottom*scale};
   return {bounds,opaque(x,y,threshold){
     const ux=Math.floor((x-left)/scale),uy=Math.floor((y-top)/scale);
     return ux>=0&&uy>=0&&ux<w&&uy<w&&mask.alpha[(sy+uy)*mask.width+sx+(facing<0?w-1-ux:ux)]>threshold;
   }};
 }
 function targetBounds(unit){return hitPose(unit)?.bounds??impactBounds(unit)}
 function touches(unit,shot,frame){
   if(!unit.view||!skillTargetable(unit))return false;
   const pose=hitPose(unit);
   if(!pose)return false;
   const box=pose.bounds,{art,cos,sin}=shot;
   const halfX=(art.width*Math.abs(cos)+art.height*Math.abs(sin))*shot.scale/2;
   const halfY=(art.width*Math.abs(sin)+art.height*Math.abs(cos))*shot.scale/2;
   if(shot.x+halfX<box.left||shot.x-halfX>box.right||shot.y+halfY<box.top||shot.y-halfY>box.bottom)return false;
   const [bx,by]=art.frames[frame];
   for(let y=Math.ceil(Math.max(box.top,shot.y-halfY));y<=Math.min(box.bottom,shot.y+halfY);y++){
     const sample=art===axeArt?0:.5,dy=y+sample-shot.y;
     for(let x=Math.ceil(Math.max(box.left,shot.x-halfX));x<=Math.min(box.right,shot.x+halfX);x++){
       const dx=x+sample-shot.x;
       const ax=bx+Math.floor(art.width/2+(cos*dx+sin*dy)/shot.scale);
       const ay=by+Math.floor(art.height/2+(cos*dy-sin*dx)/shot.scale);
       if(ax<bx||ax>=bx+art.width||ay<by||ay>=by+art.height)continue;
       if(shot.mask.alpha[ay*shot.mask.width+frame*16+ax]>63&&pose.opaque(x+sample,y+sample,63))return box;
     }
   }
   return false;
 }
 return {
   get active(){return shots.size>0},
   clear(){
     for(const shot of shots)shot.el.remove();
     for(const el of flashes.keys())el.remove();
     for(const splash of splashes)splash.element.remove();
     for(const rune of runes)rune.remove();
     runes.clear();shots.clear();flashes.clear();splashes.clear();
   },
   rune(actor,team,hit){
     const rune=shamanRune(root,actor,team,pixel*enemySprites[actor.id].scale,textures.get(runeArt),targetBounds,touches,hit);
     if(rune)runes.add(rune);
   },
   splash(target,bounds,hit){splashes.add(shamanSplash(root,target,bounds,hit,hitPose))},
   launch(actor,target,impact){
     const art=actor.id==='Orc Arch Shaman'?shamanArt:axeArt;
     const box=impactBounds(actor),aim=targetBounds(target);
     // The native release uses the unshifted sheet center for both facings.
     const facing=actor.view.facing;
     const x=(facing<0?box.left:box.right)-enemyTurnOffset(actor.id,facing)*pixel;
     const y=box.top+(art===shamanArt?.52:.6)*(box.bottom-box.top);
     const dx=(aim.left+aim.right)/2-x,dy=(aim.top+aim.bottom)/2-y,length=Math.hypot(dx,dy);
     const el=document.createElement('i');el.className=art===shamanArt?'shaman-shot':'flying-axe';el.setAttribute('aria-hidden','true');
     const scale=pixel*enemySprites[actor.id].scale;
     Object.assign(el.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated',width:16*scale+'px',height:16*scale+'px',backgroundImage:'url("'+art.path+'")',backgroundSize:16*art.frames.length*scale+'px '+16*scale+'px',zIndex:650});
     const vx=length>1e-5?dx/length:1,vy=length>1e-5?dy/length:0;
     el.style.transform='rotate('+Math.atan2(vy,vx)+'rad)';
     if(art===shamanArt)muzzle(x,y,vx,vy);
     // Both sprites turn along their trajectory. The axe tests an unrotated hit mask.
     const shot={el,x,y,cos:art===axeArt?1:vx,sin:art===axeArt?0:vy,
       art,mask:textures.get(art),scale,vx,vy,age:0,impact};
     drawShot(shot,0);
     root.append(el);shots.add(shot);
   },
   advance(ms,team){
     for(const rune of runes)if(!rune.advance(ms,team))runes.delete(rune);
     for(const splash of splashes)if(!splash.advance(ms,team))splashes.delete(splash);
     for(const [el,age] of flashes){
       const next=age+ms,frame=Math.floor((next+1e-7)/60);
       if(frame>=4){el.remove();flashes.delete(el);continue}
       el.style.backgroundPositionX=-frame*24*pixel+'px';flashes.set(el,next);
     }
     for(const shot of shots){
       shot.age+=ms;shot.x+=shot.vx*shot.art.speed*pixel*ms/1000;shot.y+=shot.vy*shot.art.speed*pixel*ms/1000;
       const frame=Math.floor((shot.age+1e-7)/80)%shot.art.frames.length;
       drawShot(shot,frame);
       if(shot.age<2500&&shot.x>=0&&shot.x<=root.offsetWidth&&shot.y>=0&&shot.y<=root.offsetHeight){
         let hit=false;
         for(const unit of team){
           const bounds=touches(unit,shot,frame);
           if(!bounds)continue;
           shot.impact(unit,bounds);
           hit=true;
           break;
         }
         if(!hit)continue;
       }
       shot.el.remove();shots.delete(shot);
     }
   }
 };
}
