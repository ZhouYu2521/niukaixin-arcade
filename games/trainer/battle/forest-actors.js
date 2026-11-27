import {campaignEnemyArt} from './campaignEnemyArt.js';
import {campaignProjectiles} from './campaignProjectiles.js';
import {echoAttackStage,echoContacts,echoCasterFrame} from './forest-mewtwo-echo-stage.js';
import {pressureStage} from './forest-mewtwo-pressure-view.js';
import {branchTerrainSpeed,branchPushScale} from './forest-branch-terrain.js';
import {branchFilm} from './forest-branch-film.js';
import {contacts} from './kanto/branch-films.js';
import {moveAnchors,kantoActorFrame,moveScore,moveActors,skillDuration,skillImpactFraction} from './kanto/choreography.js?v=move-category-1';
import {faintFrames,fallbackFaintFrames,faintSheetWidth} from './kanto/faint.js?v=down-geometry-1';
import {enemyBoundaryX,basicBodyContact} from './forest-combat.js?v=move-category-1';
import {stageRatio} from './forest-stats.js?v=move-category-1';
import {battleMoves,enemySprites,enemyTurnOffset} from './forest-enemies.js?v=move-category-1';
import {skillRepeatCues,untargetableWindup} from './forest-field-skills.js?v=move-category-1';
import {offsetSkillPoint} from './forest-skill-targets.js?v=move-category-1';
import {animateIdle,idleSheet,idleTicks} from './forest-idle.js?v=breathing-1';

const pixel=2.5;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const enemyCelPosition=([x,y],enemy)=>`${-x*pixel*enemy.scale}px ${-y*pixel*enemy.scale}px`;
export function drawCampaignCast(unit,clock){
 const pose=unit.campaignPose;
 if(!pose||!unit.view||unit.hp<=0)return;
 const model=enemySprites[unit.id],clip=model.clips[pose.clip];
 const index=Math.floor((clock-pose.start)*100/clip.ms);
 if(index>=clip.frames.length){delete unit.campaignPose;return;}
 const start=pose.clip===model.attack?model.attackStart:pose.clip==='shield'?model.shieldStart:pose.clip==='attack3'?model.spinStart:model.alternateStart;
 frame(unit.view.pic,unit.id,start+index,unit.view.facing);
}
export function faceSprite(sprite,id,facing){
 sprite.style.scale=facing+' 1';
 const enemy=enemySprites[id];
 if(enemy)sprite.style.left=(46-enemy.size*enemy.scale*pixel/2+enemyTurnOffset(id,facing)*pixel)+'px';
}
export function frame(sprite,id,index,facing){
 const [size,geometry]=moveAnchors[id],home=geometry[0],width=size*pixel;
 sprite.dataset.frame=index;
 sprite.dataset.species=id;
 sprite.style.width=sprite.style.height=width+'px';
 const enemy=enemySprites[id];
 if(enemy){
   const cel=enemy.cels[index]??enemy.cels[0],nativePixel=pixel*enemy.scale;
   sprite.style.bottom=(cel[2]-enemy.size)*nativePixel+'px';
   faceSprite(sprite,id,facing);
   const path=sprite.dataset.lowerTwin?enemy.path.replace(".png","_2.png"):enemy.path;
   sprite.style.backgroundImage=`url("../original/${path}")`;
   sprite.style.backgroundSize=`${enemy.width*nativePixel}px ${enemy.height*nativePixel}px`;
   sprite.style.backgroundPosition=enemyCelPosition(cel,enemy);
   return;
 }
 sprite.style.left=(46-width/2)+'px';
 sprite.style.bottom=(home[3]-size/2)*pixel+'px';
 sprite.style.scale=facing+' 1';
 sprite.style.backgroundImage=`url("kanto/${id}.png?v=basic-roles-1")`;
 sprite.style.backgroundSize=`${4*width}px auto`;
 sprite.style.backgroundPosition=`${-(index%4)*width}px ${-Math.floor(index/4)*width}px`;
}
export function idlePose(sprite,id,facing){
 sprite.getAnimations().forEach(a=>a.cancel());sprite.dataset.pose='Idle';
 frame(sprite,id,0,facing);
 const enemy=enemySprites[id];
 if(enemy){
   if(reduced.matches)return;
   const {frames,ms}=enemy.clips.idle;
   const keyframes=[...frames,frames[0]].map((cel,i)=>({
     offset:i/frames.length,backgroundPosition:enemyCelPosition(cel,enemy),easing:'steps(1,end)',
   }));
   sprite.animate(keyframes,{duration:ms*frames.length,iterations:Infinity});
   return;
 }
 const w=moveAnchors[id][0]*pixel,ticks=idleTicks[id];
 sprite.style.backgroundImage=`url("${idleSheet(id)}")`;
 sprite.style.backgroundSize=`${ticks.length*w}px auto`;
 if(!reduced.matches)animateIdle(sprite,ticks,i=>({backgroundPositionX:-i*w+'px'}));
}

export async function playWolfSummon(unit,wait,interrupted,release){
 const model=enemySprites[unit.id],clip=model.clips.attack2,{pic,facing}=unit.view;
 pic.getAnimations().forEach(animation=>animation.cancel());
 pic.dataset.pose='Summon';
 let released=false;
 function draw(elapsed){
   const index=Math.min(clip.frames.length-1,Math.floor(elapsed/clip.ms));
   if(interrupted())return true;
   frame(pic,unit.id,model.alternateStart+index,facing);
   if(index>=5&&!released){released=true;release()}
 }
 draw(0);
 await wait(clip.ms*clip.frames.length,draw);
 if(unit.hp>0&&!unit.statue)idlePose(pic,unit.id,facing);
}

// Ground shadows use the original battle renderer's pixel mask and strength.
const fieldRigs={9:['jet0','jet1'],64:['recover','port'],78:['gallop','stride'],105:['club'],113:['soloheal'],130:['rush','splash']};
function playFieldFilm(player,score,move,t,layer,poses){
 const draw=(rig,targets=poses,progress=t)=>player.draw({...score,filmKey:score.id+'-skill-'+rig},move,progress,layer,targets);
 const onPoint=(role,x,y)=>({...poses,[role]:{body:[x,y]}});
 if(poses.hydroEnds?.length&&score.id===9){
   poses.hydroEnds.forEach(([x,y],i)=>draw('jet'+i,onPoint('primary',x,y)));
 }else if(poses.waterfallImpacts&&score.id===130){
   draw('rush');
   if(layer==='front')for(const {x,y,age} of poses.waterfallImpacts)draw('splash',onPoint('primary',x,y-7),age/.19);
 }else if(poses.boomerangEnd&&score.id===105){
   draw('club',onPoint('back',...poses.boomerangEnd));
 }else if(poses.recoveryPoints&&score.id===64){
   draw('recover');
   poses.recoveryPoints.forEach(({x,y},i)=>draw('port',onPoint('primary',x,y-7),t-i*.075));
 }else if(poses.pathAllies&&score.id===78){
   draw('gallop');
   for(const {x,y} of poses.pathAllies)draw('stride',onPoint('primary',x,y-7));
 }else if(score.id===113&&poses.relay===false)draw('soloheal');
 else player.draw(score,move,t,layer,poses);
}

export function battleShadow(id){
 const [basic,skill]=battleMoves(id)??[];
 if(basic&&!campaignEnemyArt[id]&&(!enemySprites[id]||basic.rangeMode==='projectile'))kantoMoveFilm.load(id,'basic');
 if(skill){
   kantoMoveFilm.load(id,'skill');
   for(const rig of fieldRigs[id]??[])kantoMoveFilm.load(id,'skill',undefined,id+'-skill-'+rig);
 }
 const [size,frames]=moveAnchors[id],scale=enemySprites[id]?.scale??1;
 const [left,,right]=frames[0];
 const odd=(value,min,max)=>{
   const n=Math.min(max,Math.max(min,Math.round(value)));
   return n%2?n:n===max?n-1:n+1;
 };
 const w=odd(((right-left)/scale+1)*.78*(size/scale>=48?1.25:1),11,30);
 const h=odd(w*.3,6,10),shadow=document.createElement('span');
 shadow.className='battle-shadow';shadow.setAttribute('aria-hidden','true');
 shadow.style.width=w*scale*pixel+'px';
 shadow.style.height=h*scale*pixel+'px';
 shadow.style.background='url("forest/shadows/'+w+'.png") center / 100% 100%';
 return shadow;
}

export function beginDeathPose(unit,hitFeedback){
 const sprite=unit.view?.pic;
 if(!sprite||unit.deathElapsed!==undefined)return;
 sprite.getAnimations().forEach(animation=>animation.cancel());
 sprite.dataset.pose='Down';
 sprite.style.removeProperty('visibility');
 // Drop the attack pose offset. The fighter retains its battlefield position.
 sprite.parentElement.style.removeProperty('translate');
 unit.view.el.classList.add('down');
 // Keep the visible knockback offset at impact. No pending movement owns the body now.
 delete unit.escapeMotion;
 delete unit.retreatMotion;
 delete unit.spinKnockback;
 unit.view.el.classList.remove('imprint-preparing');
 sprite.classList.remove('casting');
 unit.deathElapsed=0;
 unit.deathHitFeedback=hitFeedback;
 if(!enemySprites[fieldSpecies(unit)]){
   const id=fieldSpecies(unit);
   const [,w,h]=faintFrames[id]??fallbackFaintFrames[id];
   sprite.style.width=w*pixel+'px';sprite.style.height=h*pixel+'px';
   sprite.style.left=(46-w*pixel/2)+'px';
   sprite.style.bottom=(moveAnchors[id][1][0][3]-h/2)*pixel+'px';
   sprite.style.scale=unit.view.facing+' 1';
   sprite.style.backgroundImage='url("kanto/faint.png?v=defeat-tumble-1")';
   sprite.style.backgroundSize=faintSheetWidth*pixel+'px auto';
 }
 advanceDeathPose(unit,0);
}
export function advanceDeathPose(unit,delta){
 if(unit.deathElapsed===undefined)return;
 unit.deathElapsed+=delta;
 const sprite=unit.view.pic;
 if(unit.deathHitFeedback){
   const age=unit.deathElapsed;
   const poison=unit.deathHitFeedback==='poison';
   const flash=Math.max(0,1-age/(poison?180:160))*(reduced.matches ? .22 : .85);
   const amplitude=unit.enemy&&!reduced.matches?Math.round((poison?2.4:4)*Math.max(0,1-age/180)):0;
   const direction=Math.floor(age*60/1000+1e-7)%2?1:-1;
   sprite.style.setProperty('--death-flash',String(flash));
   sprite.style.setProperty('--death-shake',amplitude*direction+'px');
   if(age>=180)delete unit.deathHitFeedback;
 }
 const appearance=fieldSpecies(unit);
 if(enemySprites[appearance]){
   const enemy=enemySprites[appearance],{frames,ms}=enemy.clips.death;
   const index=Math.floor((unit.deathElapsed+1e-7)/ms);
   if(index<frames.length){
     const visibleIndex=reduced.matches?frames.length-1:index;
     frame(sprite,appearance,enemy.deathStart+visibleIndex,unit.view.facing);
     return;
   }
 }else{
   const id=fieldSpecies(unit);
   const [row,width,,ticks,geometry]=faintFrames[id]??fallbackFaintFrames[id];
   let remaining=unit.deathElapsed*60/1000+1e-7,index=0;
   while(index<ticks.length&&remaining>=ticks[index])remaining-=ticks[index++];
   if(index<ticks.length){
     const visibleIndex=reduced.matches?ticks.length-1:index;
     unit.deathGeometry=geometry[visibleIndex];
     sprite.style.backgroundPosition=-visibleIndex*width*pixel+'px '+(-row*pixel)+'px';
     return;
   }
 }
 delete unit.deathGeometry;
 delete unit.deathElapsed;
 unit.view.el.hidden=true;
}

function effectLayer(root,depth,sign,width){
 const layer=document.createElement('div');layer.className='kanto-effects';
 layer.setAttribute('aria-hidden','true');layer.style.zIndex=depth;
 const stage=document.createElement('div');
 stage.style.transformOrigin='0 0';
 stage.style.transform=(sign<0?'translateX('+width*pixel+'px) ':'')+'scale('+sign*pixel+','+pixel+')';
 layer.append(stage);root.append(layer);
 return {player:kantoMoveFilm.mount(stage),remove:()=>layer.remove(),element:layer};
}
// Positions belong to the live encounter. The saved deployment is restored between waves.
function foot(unit){
 const el=unit.view.el;
 return {x:el.offsetLeft+56,y:el.offsetTop+111};
}
function plant(unit,p,forced=false,clock){
 const el=unit.view.el,from=foot(unit);
 if(unit.riftBank&&!unit.riftFlying){
   const scale=el.parentElement.clientHeight/130;
   if(unit.riftBank==='upper')p={...p,y:Math.min(p.y,100.5*scale)};
   if(unit.riftBank==='lower')p={...p,y:Math.max(p.y,108.5*scale)};
   if(unit.riftBank==='center')p={...p,y:104.5*scale};
 }
 const x=unit.enemy?enemyBoundaryX(unit,p.x):p.x;
 const dx=Math.round(x)-from.x,dy=Math.round(p.y)-from.y;
 if(dx||dy){
   const now=clock??unit.lastSimulationTime??0;
   if(forced)unit.currentUntil=now+30;
   else{
     const prior=unit.imprintTravel??0;
     unit.imprintTravel=prior+Math.hypot(dx/pixel,dy);
     for(const [distance,key] of [[60,'springUntil'],[90,'bullUntil'],[100,'fireTrailUntil']]){
       if(Math.floor(prior/distance)<Math.floor(unit.imprintTravel/distance))unit[key]=now+30;
     }
   }
   if(clock!==undefined)unit.stationarySince=clock;
 }
 el.style.left=Math.round(x-56)+'px';el.style.top=Math.round(p.y-111)+'px';
 el.style.zIndex=Math.round(p.y);
 return x;
}
export function relocateSkillUnit(unit,point,clock,forced=false){
 if(!unit.view||unit.hp<=0||unit.statue||forced&&(unit.boss||unit.knockbackImmune))return;
 const x=Math.max(20,Math.min(unit.view.el.parentElement.offsetWidth-20,point.x));
 const y=Math.max(407,Math.min(574,point.y));
 plant(unit,{x,y},forced,clock);
}
export function pushSkillUnit(unit,source,units,from,clock,direction){
 if(!unit.view||unit.hp<=0||unit.statue||unit.boss||unit.knockbackImmune)return;
 const start=foot(unit);
 knockBack(unit,source,units,from,direction);
 const end=foot(unit);
 if(end.x!==start.x||end.y!==start.y)unit.stationarySince=clock;
}
export function knockBackLanding(unit,source,units,from=foot(source),direction){
 const point=foot(unit),dx=(point.x-from.x)/pixel,dy=point.y-from.y;
 const length=Math.hypot(dx,dy),facing=source.view.facing;
 const nx=direction?.x??(length?dx/length:facing),ny=direction?.y??(length?dy/length:0);
 units*=branchPushScale(unit)*(source.enemy?(unit.magnetFactor??1):1);
 const nextX=point.x+pixel*units*nx;
 const x=Math.max(24,unit.enemy?enemyBoundaryX(unit,nextX):Math.min(unit.view.el.parentElement.offsetWidth-24,nextX));
 const y=Math.max(407,Math.min(574,point.y+units*ny));
 return {x,y};
}
export function knockBack(unit,source,units,from=foot(source),direction){
 const point=foot(unit),{x,y}=knockBackLanding(unit,source,units,from,direction);
 plant(unit,{x,y},true);
 if(unit.escapeMotion){
   unit.escapeMotion.origin.x+=x-point.x;
   unit.escapeMotion.origin.y+=y-point.y;
 }
 if(!reduced.matches&&(x!==point.x||y!==point.y)){
   if(unit.retreatMotion?.walk&&!unit.escapeMotion)restAfterRetreat(unit,unit.retreatMotion.restFacing);
   unit.retreatMotion={time:0,offset:point.x-x,offsetY:point.y-y};
   advanceRetreat(unit,0);
 }
}
export function shiftByImprint(unit,source,amount,clock,{voluntary=false,gap=0,direction}={}){
 if(!unit.view||unit.hp<=0||unit.statue||unit.boss||unit.knockbackImmune||!amount)return;
 const start=foot(unit);
 if(amount<0)knockBack(unit,source,-amount,undefined,direction);
 else{
   const from=foot(unit),to=foot(source),dx=(to.x-from.x)/pixel,dy=to.y-from.y;
   const length=Math.hypot(dx,dy);
   const ratio=Math.min(amount,Math.max(0,length-gap))/(length||1);
   plant(unit,{x:from.x+dx*pixel*ratio,y:from.y+dy*ratio},!voluntary,clock);
   const end=foot(unit);
   if(gap>0&&!reduced.matches&&(end.x!==from.x||end.y!==from.y)){
     if(unit.retreatMotion?.walk&&!unit.escapeMotion)restAfterRetreat(unit,unit.retreatMotion.restFacing);
     unit.retreatMotion={time:0,offset:from.x-end.x,offsetY:from.y-end.y};
     advanceRetreat(unit,0);
   }
 }
 const end=foot(unit);
 if(end.x!==start.x||end.y!==start.y)unit.stationarySince=clock;
}
export function moveBehind(unit,ally){
 const point=foot(ally),edge=unit.view.el.parentElement.offsetWidth;
 plant(unit,{x:Math.max(24,Math.min(edge-24,point.x+(unit.enemy?1:-1)*30*pixel)),y:point.y});
}
export function retreatOneBody(unit,distance){
 const el=unit.view.el,from=foot(unit),bounds=moveAnchors[fieldSpecies(unit)][1][0];
 const width=(bounds[2]-bounds[0]+1)*pixel;
 const half=Math.ceil(width/2);
 const x=Math.max(half,Math.min(el.parentElement.offsetWidth-half,from.x+(unit.enemy?1:-1)*(distance===undefined?width:distance*pixel)));
 plant(unit,{x,y:from.y});
 if(!reduced.matches&&x!==from.x){
   const restFacing=unit.retreatMotion?.restFacing??unit.view.facing;
   unit.retreatMotion={time:0,offset:from.x-x,walk:Math.sign(x-from.x),restFacing};
   unit.view.pic.getAnimations().forEach(a=>a.cancel());
   advanceRetreat(unit,0);
 }
}
function restAfterRetreat(unit,facing){
 unit.view.facing=facing;
 if(unit.hp>0)idlePose(unit.view.pic,fieldSpecies(unit),facing);
}
function runPose(unit,distance,duration,facing){
 const id=fieldSpecies(unit),pic=unit.view.pic;
 unit.view.facing=facing;
 pic.dataset.pose=reduced.matches?'Idle':'Walk';
 const index=reduced.matches?0:kantoActorFrame({id},0,'self',{walkDistance:distance/pixel},duration,id);
 frame(pic,id,index,facing);
}
function pursuitSpeed(unit,clock){
 const age=Math.max(0,(clock-(unit.spawnClock??0))/10);
 const ramp=unit.enemy&&unit.spawnRamp>0?Math.min(1,age/unit.spawnRamp)**2:1;
 const marsh=unit.campaignMarsh?(['Canyon Raptor','Crimson Raptor'].includes(unit.id)?.75:.5):1;
 return unit.speed*ramp*marsh*branchTerrainSpeed(unit)*stageRatio(unit.speedStage)*(unit.condition==='paralysis'?.75:1)*
   (unit.agilityUntil>clock?1.25:1)*(unit.skillMudUntil>clock?.5:1);
}
export function drawPursuit(step,elapsed){
 const {unit,start,dx,dy,length}=step;
 unit.walkTarget=step.target??null;
 const speed=pursuitSpeed(unit,step.clock);
 const travel=Math.min(length,speed*pixel*elapsed/1000);
 const incremental=step.clock!==undefined;
 const fromX=start.x+(incremental?(unit.walkRemainderX??0):0);
 const fromY=start.y+(incremental?(unit.walkRemainderY??0):0);
 const y=fromY+dy*travel;
 const x=plant(unit,{x:fromX+dx*travel,y},false,step.clock);
 if(incremental){unit.walkRemainderX=x-Math.round(x);unit.walkRemainderY=y-Math.round(y)}
 const facing=Math.abs(dx*length)>.05*pixel?Math.sign(dx):unit.view.facing;
 const pic=unit.view.pic;
 if(Math.max(Math.abs(x-fromX),Math.abs(y-fromY))<=.01*pixel){
   unit.view.facing=facing;
   faceSprite(pic,unit.id,facing);
   stopPursuit(unit,elapsed,step.clock,true);
   return;
 }
 unit.walkGraceMs=80;
 if(unit.enemy||unit.equipmentGolem){
   drawEnemyWalk(unit,elapsed,facing);
 }else{
   unit.pursuing=true;
   if(pic.dataset.pose!=='Walk'){
     pic.getAnimations().forEach(a=>a.cancel());
     if(!unit.detourIdle)unit.walkDistance=0;
   }
   unit.walkDistance=(unit.walkDistance??0)+travel;
   unit.walkStrideSpeed=speed;
   runPose(unit,unit.walkDistance,1000,facing);
 }
}
export function drawEnemyWalk(unit,elapsed,facing){
 unit.pursuing=true;
 const pic=unit.view.pic,walk=enemySprites[unit.id].clips.walk;
 if(pic.dataset.pose!=='Walk')pic.getAnimations().forEach(a=>a.cancel());
 unit.view.facing=facing;pic.dataset.pose='Walk';
 const index=moveAnchors[unit.id][4][0];
 unit.walkTime=(unit.walkTime??0)+elapsed;
 const phase=reduced.matches?0:Math.floor(unit.walkTime/walk.ms)%walk.frames.length;
 frame(pic,unit.id,index+phase,facing);
}
export function stopPursuit(unit,elapsed,clock,hasTarget){
 const {pic,facing}=unit.view;
 if(!unit.pursuing)return;
 if(hasTarget&&pic.dataset.pose==='Walk'&&unit.walkGraceMs>0&&
    !unit.performingAction&&!unit.escapeMotion&&!unit.retreatMotion&&!unit.statue&&
    !(unit.enemy&&(unit.archCasting||unit.summoning||unit.howling||unit.meltUntil||unit.rootedUntil>clock))&&
    !(unit.stunUntil>clock||unit.sleepUntil>clock||unit.flinchUntil>clock)){
   unit.walkGraceMs=Math.max(0,unit.walkGraceMs-elapsed);
   if(unit.enemy){drawEnemyWalk(unit,elapsed,facing);return}
   unit.walkDistance+=unit.walkStrideSpeed*pixel*elapsed/1000;
   runPose(unit,unit.walkDistance,1000,facing);
   return;
 }
 unit.pursuing=false;
 unit.walkGraceMs=0;
 if((pic.dataset.pose==='Walk'||reduced.matches&&pic.dataset.pose==='Idle')&&!unit.escapeMotion&&!unit.retreatMotion)
   idlePose(pic,fieldSpecies(unit),facing);
}
export function enemyExitPath(unit,clock){
 const start=foot(unit),model=enemySprites[unit.id];
 const length=start.x+model.size*model.scale*pixel/2;
 const speed=pursuitSpeed(unit,clock);
 return {unit,start,length,clock,dx:-1,dy:0,duration:1000*length/(speed*pixel)};
}
export function startEscapeMotion(unit,cfg){
 const origin=foot(unit),id=fieldSpecies(unit),bounds=moveAnchors[id][1][0];
 const half=(bounds[2]-bounds[0]+1)*pixel/2,edge=unit.view.el.parentElement.offsetWidth;
 const facing=unit.enemy?1:-1,space=facing<0?origin.x-half:edge-half-origin.x;
 const restFacing=unit.retreatMotion?.restFacing??unit.view.facing;
 unit.escapeMotion={origin,distance:Math.min(cfg.distance*pixel,Math.max(0,space)),time:0,
   duration:cfg.duration*1000,facing,restFacing,half,edge};
 unit.view.pic.getAnimations().forEach(a=>a.cancel());
 advanceRetreat(unit,0);
}
export function advanceRetreat(unit,delta){
 const escape=unit.escapeMotion;
 if(escape){
   escape.time=Math.min(escape.duration,escape.time+delta);
   const t=escape.time/escape.duration,offset=escape.distance*t*t*(3-2*t);
   if(unit.hp>0&&escape.distance>0){
     const x=Math.max(escape.half,Math.min(escape.edge-escape.half,escape.origin.x+escape.facing*offset));
     plant(unit,{x,y:escape.origin.y});
     runPose(unit,offset,escape.duration,escape.facing);
   }
   if(t===1||unit.hp<=0){
     delete unit.escapeMotion;
     restAfterRetreat(unit,escape.restFacing);
   }
 }
 const motion=unit.retreatMotion;
 if(!motion)return;
 motion.time+=delta;
 if(motion.time>=200){
   unit.view.el.style.removeProperty('translate');delete unit.retreatMotion;
   if(motion.walk&&!escape)restAfterRetreat(unit,motion.restFacing);
   return;
 }
 const remaining=(1-motion.time/200)**2;
 unit.view.el.style.translate=Math.round(motion.offset*remaining)+'px '+Math.round((motion.offsetY||0)*remaining)+'px';
 if(motion.walk&&!escape&&unit.hp>0)runPose(unit,Math.abs(motion.offset)*(1-remaining),200,motion.walk);
}
// Horizontal scene pixels and vertical lane pixels use the combat range scale.
export function agilityPath(start,goal,arenaWidth,facing){
 const dx=(goal.x-start.x)/pixel,dy=goal.y-start.y,length=Math.hypot(dx,dy);
 const nx=length?-dy/length:0,ny=length?dx/length:facing;
 const side=goal.y+ny*24>574||goal.y+ny*24<407?-1:1;
 const x=Math.max(20,Math.min(arenaWidth-20,goal.x+nx*24*pixel*side));
 const y=Math.max(407,Math.min(574,goal.y+ny*24*side));
 const vx=(x-start.x)/pixel,vy=y-start.y;
 const limit=Math.min(1,90/(Math.hypot(vx,vy)||1));
 const end={x:start.x+vx*limit*pixel,y:start.y+vy*limit};
 return {end,crosses(p){
   const px=(p.x-start.x)/pixel,py=p.y-start.y;
   const fraction=Math.max(0,Math.min(limit,(px*vx+py*vy)/(vx*vx+vy*vy||1)));
   return Math.hypot(px-vx*fraction,py-vy*fraction)<=15;
 }};
}
export async function playBerserkerSpin(unit,wait,interrupted,release){
 const model=enemySprites[unit.id],clip=model.clips.attack3,{pic,facing}=unit.view;
 pic.getAnimations().forEach(a=>a.cancel());
 pic.dataset.pose='Spin';
 frame(pic,unit.id,model.spinStart,facing);
 let fired=false;
 await wait(clip.ms*clip.frames.length,t=>{
   if(interrupted())return true;
   const index=Math.min(clip.frames.length-1,Math.floor(t/clip.ms));
   frame(pic,unit.id,model.spinStart+index,facing);
   if(index>=2&&!fired){fired=true;release()}
 });
 if(unit.hp>0&&!unit.statue)idlePose(pic,unit.id,unit.view.facing);
}
export function drawHowl(unit,index){
 const {pic,facing}=unit.view;
 if(!index&&pic.dataset.pose!=='Howl')pic.getAnimations().forEach(a=>a.cancel());
 pic.dataset.pose='Howl';frame(pic,unit.id,enemySprites[unit.id].spinStart+index,facing);
}
export function startSpinKnockback(unit,source,horizontal=480,vertical=216,duration=.35){
 const from=foot(source),to=foot(unit),dx=(to.x-from.x)/pixel,dy=to.y-from.y,length=Math.hypot(dx,dy);
 const kb=unit.spinKnockback??={vx:0,vy:0,rx:0,ry:0};
 const scale=source.enemy?(unit.magnetFactor??1):1;
 kb.duration=duration;kb.vx+=scale*horizontal*(length?dx/length:1);kb.vy+=scale*vertical*(length?dy/length:0);kb.age=0;
}
export function advanceSpinKnockback(unit,delta,clock){
 const kb=unit.spinKnockback;
 if(!kb||unit.escapeMotion)return;
 const dt=delta/1000,damp=Math.exp(-6*dt),start=foot(unit);
 kb.age+=dt;kb.vx*=damp;kb.vy*=damp;
 const x=Math.max(24,Math.min(unit.view.el.parentElement.offsetWidth-24,start.x+kb.vx*dt*pixel+kb.rx));
 const y=Math.max(407,Math.min(574,start.y+kb.vy*dt+kb.ry));
 plant(unit,{x,y},true,clock);
 kb.rx=x-Math.round(x);kb.ry=y-Math.round(y);
 if(kb.age>=kb.duration||Math.abs(kb.vx)+Math.abs(kb.vy)<5)delete unit.spinKnockback;
}
// The native palette overlay affects only the two green skin tones.
export async function castArchRune(unit,wait,release){
 const model=enemySprites[unit.id],clip=model.clips.attack2,{pic,facing}=unit.view;
 unit.archRuneMs=0;
 pic.getAnimations().forEach(a=>a.cancel());pic.dataset.pose='ArchRune';
 frame(pic,unit.id,model.alternateStart,facing);
 let fired=false;
 await wait(clip.ms*clip.frames.length,elapsed=>{
   if(unit.hp<=0||unit.archCasting||unit.statue)return true;
   const index=Math.min(clip.frames.length-1,Math.floor((elapsed+1e-7)/clip.ms));
   frame(pic,unit.id,model.alternateStart+index,facing);
   if(index>=4&&!fired){fired=true;release()}
 });
 if(unit.hp>0&&!unit.archCasting&&!unit.statue)idlePose(pic,unit.id,unit.view.facing);
}
export function advanceArchRage(unit,delta,clock){
 if(unit.hp<=0)return;
 unit.archRuneMs=Math.min(unit.archRageMs>0?4000:6000,(unit.archRuneMs??0)+delta);
 if(unit.entering)return;
 const {pic,facing}=unit.view,model=enemySprites[unit.id],clip=model.clips.attack3;
 if(!unit.archRageUsed&&unit.hp<=unit.max*.5){
   unit.archRageUsed=true;unit.archCasting=true;unit.archCastMs=0;
   unit.next=Math.max(unit.next,clock+5.5);
   pic.getAnimations().forEach(a=>a.cancel());pic.dataset.pose='ArchRage';
   pic.style.setProperty('--arch-palette','url("forest/arch-rage.png")');
 }
 if(unit.archCasting){
   const index=Math.floor((unit.archCastMs+1e-7)/clip.ms);
   if(index<clip.frames.length){
     frame(pic,unit.id,model.spinStart+index,facing);
     unit.archCastMs+=delta;return;
   }
   unit.archCasting=false;unit.archRageMs=5000;unit.archBlend=0;
   idlePose(pic,unit.id,facing);return;
 }
 if(unit.archRageMs>0){
   unit.archBlend=Math.min(1,unit.archBlend+delta/550);
   if((unit.archRageMs-=delta)<1e-6){unit.archRageMs=0;unit.archExhaustMs=3000}
 }else if(unit.archExhaustMs>0){
   unit.archExhaustMs=Math.max(0,unit.archExhaustMs-delta);
   unit.archBlend=Math.max(0,unit.archBlend-delta/700);
 }else return;
 pic.classList.toggle('arch-rage',unit.archBlend>.001);
 pic.style.setProperty('--arch-blend',unit.archBlend**2);
}
function rangedAttackClip(id){return id==='Orc Arch Shaman'?'attack':'attack2'}
function axeFrame(id,elapsed){
 const model=enemySprites[id],name=rangedAttackClip(id),clip=model.clips[name];
 const offset=model.attack===name?model.attackStart:model.alternateStart;
 return offset+Math.min(clip.frames.length-1,Math.floor(elapsed/clip.ms));
}
export function drawAxeWindup(unit,elapsed){
 const {pic,facing}=unit.view;
 if(!elapsed)pic.getAnimations().forEach(animation=>animation.cancel());
 pic.dataset.pose='Attack';
 frame(pic,unit.id,axeFrame(unit.id,elapsed),facing);
 return (unit.id==='Orc Arch Shaman'?4:2)*enemySprites[unit.id].clips[rangedAttackClip(unit.id)].ms;
}
export async function finishAxeThrow(actor,releaseAt,wait,interrupted){
 const clip=enemySprites[actor.id].clips[rangedAttackClip(actor.id)];
 await wait(clip.ms*clip.frames.length-releaseAt,t=>{
   if(interrupted())return true;
   drawAxeWindup(actor,releaseAt+t);
 });
 if(actor.hp>0&&!actor.statue&&!actor.archCasting)idlePose(actor.view.pic,actor.id,actor.view.facing);
}
// Forest melee attacks use the source sheet's frame clock and contact gate.
function enemyMeleeStage(hit){
 const {actor,id}=hit,model=enemySprites[id],clipName=hit.enemyClip??model.attack;
 const clip=model.clips[clipName],offset=clipName===model.attack?model.attackStart:clipName==='attack'?model.secondaryMeleeStart:model.alternateStart;
 const {pic,facing}=actor.view;
 pic.getAnimations().forEach(animation=>animation.cancel());
 const duration=clip.ms*clip.frames.length/(actor.howlSpeed??1),contactIndex=(hit.enemyContactFrame??model.contact)-1;
 return {duration,contact:contactIndex/clip.frames.length,windupAt:0,companions:[],
   draw(t){
     const index=reduced.matches?contactIndex:Math.min(clip.frames.length-1,Math.floor(t*clip.frames.length));
     frame(pic,id,offset+index,facing);
   },
   finish(){if(actor.hp>0&&!actor.howling&&!actor.summoning)idlePose(pic,id,actor.view.facing)}
 };
}
function campaignRangedStage(hit){
 const pose=enemyMeleeStage(hit),shot=campaignProjectiles[hit.id];
 const from=foot(hit.actor),to=foot(hit.target),travel=Math.max(100,Math.hypot(to.x-from.x,to.y-from.y)*.9);
 const release=pose.contact*pose.duration,duration=Math.max(pose.duration,release+travel);
 const bolt=document.createElement('i');
 Object.assign(bolt.style,{position:'absolute',pointerEvents:'none',zIndex:'12',imageRendering:'pixelated'});
 if(shot){
   Object.assign(bolt.style,{backgroundImage:'url("../original/'+shot.path+'")',backgroundRepeat:'no-repeat',
     width:shot.frameW+'px',height:shot.frameH+'px',scale:'2'});
 }else{
   Object.assign(bolt.style,{height:'3px',background:'#ffbde9',transformOrigin:'left center'});
 }
 return {duration,releaseAt:release,contact:(release+travel)/duration,windupAt:0,companions:[],
   draw(t){
     const ms=t*duration;pose.draw(Math.min(1,ms/pose.duration));
     if(ms<release||ms>release+travel){bolt.remove();return}
     if(!bolt.isConnected)hit.actor.view.el.parentNode.append(bolt);
     const step=(ms-release)/travel,end=foot(hit.target),dx=end.x-from.x,dy=end.y-from.y;
     if(shot){
       bolt.style.left=(from.x+dx*step-shot.frameW/2)+'px';
       bolt.style.top=(from.y+dy*step-43-shot.frameH/2)+'px';
       const cel=Math.floor((ms-release)/(shot.period*1000))%shot.frames;
       bolt.style.backgroundPosition=(-cel*shot.frameW)+'px '+(-shot.rowY)+'px';
       bolt.style.rotate=Math.atan2(dy,dx)+'rad';
     }else{
       bolt.style.left=from.x+'px';bolt.style.top=(from.y-43)+'px';
       bolt.style.width=Math.hypot(dx,dy)*step+'px';bolt.style.rotate=Math.atan2(dy,dx)+'rad';
     }
   },finish(){bolt.remove();pose.finish()}
 };
}
export function fieldSpecies(unit){
 const copied=unit.branchCopy??unit;
 return copied.form??copied.id;
}
// The extra sword uses the unit's basic clip, without its usual strike or movement.
export async function playGaleSwing(unit,target,wait,callbacks,world){
 const id=fieldSpecies(unit),[first,contact,durations]=moveAnchors[id][3];
 const {pic}=unit.view;
 const facing=Math.sign(foot(target).x-foot(unit).x)||unit.view.facing;
 const frameTime=1000/60;
 const total=durations.reduce((sum,frames)=>sum+frames,0)*frameTime;
 let impact=0;
 for(let index=0;index<contact;index++)impact+=durations[index]*frameTime;
 let launched=false;
 pic.getAnimations().forEach(animation=>animation.cancel());
 unit.view.facing=facing;
 pic.dataset.pose='Attack';
 frame(pic,id,first,facing);
 try{
   await wait(total,ms=>{
     const {clock,foes}=world();
     if(!launched&&!callbacks.pending(clock,foes)){
       callbacks.cancel(clock);
       return true;
     }
     if(unit.hp<=0||unit.statue||unit.meltUntil)return true;
     let index=0,rest=ms/frameTime;
     while(index<durations.length-1&&rest>=durations[index])rest-=durations[index++];
     const atContact=ms>=impact-1e-7;
     if(atContact)index=Math.max(index,contact);
     frame(pic,id,first+(reduced.matches?Math.min(index,contact):index),facing);
     if(!launched&&atContact){
       launched=true;
       callbacks.release(clock,foes);
     }
   });
 }finally{
   if(unit.hp>0&&!unit.statue&&!unit.meltUntil&&pic.dataset.pose==='Attack')idlePose(pic,id,facing);
 }
}
function stageBranchStrike(hit){
 const {actor,move,target}=hit,id=fieldSpecies(actor),pic=actor.view.pic;
 const pressure=move.key==='p150-a-basic'||move.key==='p150-a-skill';
 const echo=move.key==='p150-b-basic'||move.key==='p150-b-skill';
 const isSkill=move.slot==='skill',contact=echo?echoContacts[move.slot]:pressure?(isSkill?.37:.42):contacts[move.key]??.64;
 const clip=moveAnchors[id][isSkill?2:3]??moveAnchors[id][3];
 const offset=clip[0],frames=clip[isSkill&&clip===moveAnchors[id][2]?3:2],hitIndex=clip[isSkill&&clip===moveAnchors[id][2]?2:1];
 const clipDuration=Math.max(isSkill?700:420,Math.min(isSkill?1100:940,frames.reduce((a,b)=>a+b,0)*1000/60));
 const windup=hit.fieldCast?.spec?.windupSeconds;
 const duration=pressure?1000:move.key==='p38-a-skill'&&windup>0?windup*1000/contact:clipDuration;
 const mewtwoFilm=echo?echoAttackStage(hit):pressure?pressureStage(hit):null;
 const players=new Map(),origin=foot(actor),self=actor===target;
 const targetFoot=foot(target),dir=self?actor.view.facing:Math.sign(targetFoot.x-origin.x)||actor.view.facing;
 const dash=move.rangeMode==='dash'&&!isSkill&&!self;
 const length=Math.hypot((targetFoot.x-origin.x)/pixel,targetFoot.y-origin.y);
 const limit=length>0?Math.min(1,move.castRange/length):0;
 let arrived=false;
 pic.getAnimations().forEach(animation=>animation.cancel());
 actor.view.facing=dir;
 function draw(progress){
   if(dash&&!arrived){
     const fraction=Math.min(1,progress/contact);
     let advance=limit*fraction;
     const point=q=>({x:origin.x+(targetFoot.x-origin.x)*q,y:origin.y+(targetFoot.y-origin.y)*q});
     if(basicBodyContact(actor,target,point(advance))){
       let left=0,right=advance;
       for(let i=0;i<10;i++){const mid=(left+right)/2;if(basicBodyContact(actor,target,point(mid)))right=mid;else left=mid}
       advance=right;arrived=true;
     }
     relocateSkillUnit(actor,point(advance),hit.clock);
   }
   if(actor.hp>0){
     const index=progress<=contact?Math.round(hitIndex*progress/contact):hitIndex+Math.round((frames.length-1-hitIndex)*(progress-contact)/(1-contact));
     if(pressure&&id===150)frame(pic,id,globalThis.mewtwoPressureMotion.pose(progress,isSkill),dir);
     else if(id===24&&move.key==='p24-a-skill'&&progress>=.04&&progress<.86){
       const pose=progress<.12||progress>=.78?0:progress<.32||progress>=.69?1:progress<.45?2:3;
       frame(pic,id,0,dir);
       pic.style.backgroundImage='url("../atlas/move-art/arbok-front-native.png")';
       pic.style.backgroundPosition=(-pose*moveAnchors[id][0]*pixel)+'px 0';
     }else frame(pic,id,echo?echoCasterFrame(isSkill,progress):offset+Math.max(0,Math.min(frames.length-1,index)),dir);
     if(move.key==='p129-a-basic')pic.style.translate='0 '+Math.round(-36*Math.sin(Math.PI*progress))+'px';
     if(move.key==='p6-a-skill'&&!target.boss&&!reduced.matches){
       const lift=progress<contact?Math.sin(Math.PI*progress/contact):0;
       pic.style.translate='0 '+Math.round(-55*lift)+'px';
       target.view.pic.style.translate='0 '+Math.round(-75*lift)+'px';
     }
   }
   if(mewtwoFilm){mewtwoFilm.draw(progress);return progress;}
   const parts=hit.areaHits?.length?hit.areaHits.filter(p=>!p.missed).map(p=>(p.guardHit??p).target):
     hit.visualTargets?.length?hit.visualTargets:hit.missed?[]:[hit.lensTarget??target];
   const visible=new Set(parts);
   for(const [u,player] of players)if(!visible.has(u)){player.remove();players.delete(u)}
   for(const u of visible){
     if(!u?.view)continue;
     if(!players.has(u))players.set(u,branchFilm(actor,u,move));
     players.get(u)?.draw(progress);
   }
   return progress;
 }
 return {duration,contact,sampleFollowMs:echo&&!isSkill?(echoContacts.follow-contact)*duration:undefined,windupAt:0,releaseAt:move.rangeMode==='projectile'?duration*contact*.45:undefined,companions:[],draw,splash(){},finish(){
   mewtwoFilm?.remove();
   for(const film of players.values())film?.remove();
   if(['p129-a-basic','p6-a-skill'].includes(move.key))pic.style.removeProperty('translate');
   if(move.key==='p6-a-skill'&&!target.boss)target.view.pic.style.removeProperty('translate');
   if(actor.hp>0&&!actor.statue&&!actor.pursuing)idlePose(pic,fieldSpecies(actor),actor.view.facing);
 }};
}
export function stageStrike(hit,combatants=[hit.actor,hit.target]){
 if(hit.move?.key&&!hit.imprint)return stageBranchStrike(hit);
 const {actor,target,skill,move,id}=hit,targetId=target.form??target.id;
 if(campaignEnemyArt[id]&&!skill&&move.rangeMode==='projectile')return campaignRangedStage(hit);
 if(enemySprites[id]&&!skill&&(move.rangeMode==='body'||move.rangeMode==='direct'))return enemyMeleeStage(hit);
 const score=moveScore(id,skill?'skill':'basic',move);
 if(enemySprites[id])score.id=id;
 score.targetId=targetId;
 const clipMs=skill?skillDuration(score):score.timing.duration;
 const posesAtRest=moveActors(score,move,0);
 const waterfall=hit.waterfall,fieldDash=hit.fieldDash,fieldCast=hit.fieldCast,waterfallImpacts=[];
 const borrowed=fieldCast&&fieldCast.skillId!==id?battleMoves(fieldCast.skillId)[1]:null;
 const borrowedScore=borrowed?moveScore(fieldCast.skillId,'skill',borrowed):null;
 let waterfallTime;
 const start=waterfall?.origin??foot(actor),goal=hit.groundLocked?hit.groundAim:foot(target);
 const basicDash=!skill&&!actor.enemy&&move.rangeMode==='dash';
 const dashDx=goal.x-start.x,dashDy=goal.y-start.y;
 const dashDistance=Math.hypot(dashDx/pixel,dashDy);
 const dashLimit=basicDash&&dashDistance>0?Math.min(1,move.castRange/dashDistance):0;
 const dashPoint=fraction=>({x:start.x+dashDx*fraction,y:start.y+dashDy*fraction});
 let dashContact=dashLimit,dashArrived=false;
 if(basicDash&&basicBodyContact(actor,target,start))dashContact=0;
 else if(basicDash&&basicBodyContact(actor,target,dashPoint(dashLimit))){
   let lo=0,hi=dashLimit;
   // Leave enough room for rounding the displayed feet to whole pixels.
   for(let i=0;i<10;i++){
     const mid=(lo+hi)/2;
     if(basicBodyContact(actor,target,dashPoint(mid)))hi=mid;
     else lo=mid;
   }
   dashContact=Math.min(dashLimit,hi+2/Math.max(1,Math.hypot(dashDx,dashDy)));
 }
 const waterfallTravel=waterfall?moveActors(score,move,1).self.x-posesAtRest.self.x:0;
 const recovering=skill&&id===64&&!fieldCast;
 const coverFoot=hit.recoveryAlly&&foot(hit.recoveryAlly);
 const landing=coverFoot&&{x:Math.max(20,Math.min(actor.view.el.parentElement.offsetWidth-20,coverFoot.x+(actor.enemy?1:-1)*30*pixel)),y:coverFoot.y};
 const dash=skill&&id===78&&!fieldCast?agilityPath(start,goal,actor.view.el.parentElement.offsetWidth,actor.view.facing):null;
 const companions=dash?combatants.filter(u=>u!==actor&&u.hp>0&&Boolean(u.enemy)===Boolean(actor.enemy)&&dash.crosses(foot(u))):[];
 const dashTravel=dash?moveActors(score,move,.54).self.x-posesAtRest.self.x:0;
 const skip=!skill?score.timing.gather||0:0;
 const endTime=1;
 const rate=skill?1:1+(actor.rapidBonus||0);
 // Faster attack poses keep the authored flight time from release to impact.
 const release=score.timing?.release??0;
 const flightEnd=!skill&&score.rangeMode==='projectile'?score.timing.contact:release;
 const timeAt=t=>clipMs*(t/rate+Math.max(0,Math.min(t,flightEnd)-release)*(1-1/rate));
 const elapsedAtRelease=timeAt(release),elapsedAtContact=timeAt(flightEnd);
 function positionAt(ms){
   if(ms<elapsedAtRelease)return ms*rate/clipMs;
   if(ms<elapsedAtContact)return release+(ms-elapsedAtRelease)/clipMs;
   return flightEnd+(ms-elapsedAtContact)*rate/clipMs;
 }
 // The atlas starts the dash at .17. Use the combat contract's windup before that frame.
 const waterfallStart=.17,waterfallEnd=.64,waterfallWindup=waterfall?.windupSeconds*1000;
 const waterfallTravelMs=250;
 const fieldCue=fieldCast?Math.min(.95,Math.max(.05,skillImpactFraction(score))):0;
 const borrowedCue=borrowed?skillImpactFraction(borrowedScore):0;
 const landingAt=fieldCast&&untargetableWindup(fieldCast.skillId)
   ?time=>moveActors(borrowedScore??score,borrowed??move,time).self:null;
 const landingRest=landingAt?.(0),landingPose=landingAt?.(borrowed?borrowedCue:fieldCue);
 const skyFlight=landingRest?.skyFlight;
 const flightShadow=skyFlight?actor.view.el.querySelector('.battle-shadow'):null;
 const fieldWindup=fieldCast?(fieldCast.skillId===3&&hit.fastSolar?.15:fieldCast.spec.windupSeconds)*1000:0;
 const fieldTravel=fieldDash?250:0,fieldDashEnd=Math.max(.64,fieldCue+.10);
 const fieldCues=[[0,0],[fieldWindup,fieldCue]];
 if(fieldDash)fieldCues.push([fieldWindup+fieldTravel,fieldDashEnd]);
 for(const [delay,cue] of skillRepeatCues[fieldCast?.skillId]??[]){
   const fraction=borrowed?fieldCue+(cue-borrowedCue)*(1-fieldCue)/(1-borrowedCue):cue;
   fieldCues.push([fieldWindup+delay*100,fraction]);
 }
 const lastCue=fieldCues.at(-1);
 const fieldDuration=lastCue[0]+(1-lastCue[1])*clipMs;
 fieldCues.push([fieldDuration,1]);
 function fieldPosition(elapsed){
   for(let i=1;i<fieldCues.length;i++){
     const [end,finish]=fieldCues[i];
     if(elapsed>=end)continue;
     const [start,begin]=fieldCues[i-1];
     return begin+(finish-begin)*(elapsed-start)/(end-start);
   }
   return 1;
 }
 const duration=waterfall?waterfallWindup+waterfallTravelMs+(1-waterfallEnd)*clipMs:
   fieldCast?fieldDuration:timeAt(endTime)-timeAt(skip);
 const root=actor.view.el.parentElement;
 const width=Math.ceil(root.offsetWidth/pixel);
 const sign=(waterfall??fieldDash)?.x?Math.sign((waterfall??fieldDash).x):actor.view.facing,mapX=x=>sign===1?x:width-x;
 const back=effectLayer(root,0,sign,width),front=effectLayer(root,650,sign,width);
 front.element.dataset.move=back.element.dataset.move=move.name;
 kantoMoveFilm.load(score.id,score.slot);
 if(borrowedScore)kantoMoveFilm.load(borrowedScore.id,borrowedScore.slot);
 const anchor=(p,species)=>({x:p.x/pixel,y:p.y/pixel-moveAnchors[species][1][0][3]+7});
 const dest=anchor(goal,targetId);
 actor.view.pic.getAnimations().forEach(a=>a.cancel());
 // Basic attacks read the defender's live pose to anchor effects. The defender
 // keeps its own idle, walk or attack animation throughout the incoming shot.
 const animateTarget=skill&&!waterfall&&!fieldCast;
 if(animateTarget&&!target.performingAction&&!target.archCasting&&!target.howling)
   target.view.pic.getAnimations().forEach(a=>a.cancel());
 const place=(key,u,species,home,poses,t)=>{
   const p=poses[key],rest=posesAtRest[key];
   const walking=(!skill&&score.rangeMode!=='self'||dash||recovering||waterfall||fieldCast&&hit.skillReleased)&&key==='self';
   const primary=hit.areaHits?.[0];
   const untouched=key==='primary'&&(fieldCast||recovering||primary?.missed||primary?.intercepted);
   let dx=walking||untouched?0:p.x-rest.x,dy=walking||untouched?0:p.y-rest.y;
   if(key==='self'&&landingPose&&u.hp>0){
     // The preview travels between fixed demo positions. Project its path onto
     // the locked battlefield destination, retaining the authored height.
     const landingTime=borrowed?(t<=fieldCue?t*borrowedCue/fieldCue:
       borrowedCue+(1-borrowedCue)*(t-fieldCue)/(1-fieldCue)):t;
     const path=borrowed?landingAt(landingTime):p;
     if(!hit.skillReleased&&landingPose.x!==landingRest.x){
       const fraction=Math.max(0,Math.min(1,(path.x-landingRest.x)/(landingPose.x-landingRest.x)));
       dx=sign*(fieldCast.aim.x-start.x)*fraction/pixel;
       const groundDy=(fieldCast.aim.y-start.y)*fraction/pixel;
       const height=path.groundY-path.y;
       const climb=skyFlight?Math.max(1,(Math.max(start.y,fieldCast.aim.y)/pixel+26)/130):1;
       dy=groundDy-height*climb-(landingRest.y-landingRest.groundY);
       if(skyFlight){
         if(flightShadow&&!reduced.matches)flightShadow.style.translate=(sign*dx*pixel)+'px '+(groundDy*pixel)+'px';
         p.groundX=mapX(start.x/pixel)+dx;
         p.groundY=start.y/pixel+groundDy;
       }
     }
     if(skyFlight&&hit.skillReleased){
       flightShadow?.style.removeProperty('translate');
       const ground=foot(u);
       p.groundX=mapX(ground.x/pixel);
       p.groundY=ground.y/pixel;
     }
     if(path.visible===false)u.view.pic.style.visibility='hidden';
     else u.view.pic.style.removeProperty('visibility');
   }
   const retreat=u.stunUntil>u.imprintClock||u.escapeMotion||u.retreatMotion?.walk||key==='primary'&&(u.pursuing||u.performingAction||u.archCasting||u.howling);
   const observe=u.deathElapsed!==undefined||key==='primary'&&!animateTarget;
   if(retreat||observe&&!hit.groundLocked)home=anchor(foot(u),species);
   const relativeFacing=u.view.facing*sign;
   const index=untouched?Math.floor(t*clipMs/140)%4:kantoActorFrame(score,t,key,p,clipMs,species);
   const rendered=retreat||observe?Number(u.view.pic.dataset.frame):reduced.matches?0:index;
   const geometry=moveAnchors[species][1],g=u.deathGeometry??geometry[rendered]??geometry[0];
   if(!observe&&!retreat&&u.hp>0&&!u.statue)frame(u.view.pic,species,rendered,u.view.facing);
   const mx=reduced.matches||retreat||observe?0:dx,my=reduced.matches||retreat||observe?0:dy;
   if(!observe&&u.hp>0&&(key==='self'||!u.performingAction))u.view.pic.parentElement.style.translate=(sign*mx*pixel)+'px '+(my*pixel)+'px';
   p.x=mapX(home.x+enemyTurnOffset(species,u.view.facing))+mx;
   p.y=home.y+my-(u.mountLift??0)/pixel;
   const port=(x,y)=>[p.x+(x+.5)*relativeFacing,p.y-7+y+.5];
   p.head=port(g[6],g[7]);p.body=port(g[4],g[5]);p.hand=port(g[8],g[9]);p.emit=p.head;
   const left=g[0]*relativeFacing,right=g[2]*relativeFacing;
   p.bounds=[p.x+Math.min(left,right),p.y-7+g[1],p.x+Math.max(left,right),p.y-7+g[3]];
 };
 function targetPose(unit,point){
   const species=fieldSpecies(unit);
   const geometry=moveAnchors[species][1],g=unit.deathGeometry??geometry[Number(unit.view.pic.dataset.frame)]??geometry[0];
   const home=anchor(point??foot(unit),species),x=mapX(home.x+enemyTurnOffset(species,unit.view.facing)),y=home.y;
   const facing=unit.view.facing*sign;
   const port=(dx,dy)=>[x+(dx+.5)*facing,y-7+dy+.5];
   const head=port(g[6],g[7]),hand=port(g[8],g[9]),body=port(g[4],g[5]);
   const left=g[0]*facing,right=g[2]*facing;
   return {x,y,head,hand,body,emit:head,bounds:[x+Math.min(left,right),y-7+g[1],x+Math.max(left,right),y-7+g[3]]};
 }
 function placeFieldTargets(poses){
   const parts=hit.skillReleased?hit.areaHits??[]:[];
   const actual=new Map(parts.map(part=>[part.target,part.visualHitPoint]));
   const recipients=hit.skillReleased?(hit.healedTargets??[...actual.keys()]):hit.visualTargets??[];
   const sourceScore=borrowedScore??score;
   if(fieldCast.skillId===113){
     poses.ally=targetPose(recipients[0]??target);
     poses.ally2=targetPose(recipients[1]??recipients[0]??target);
     poses.relay=recipients.length>1;
     return sourceScore;
   }
   poses.primary=targetPose(target,hit.groundLocked?goal:actual.get(target));
   const isChain=fieldCast.castSpec?.shape.kind==='chain';
   const secondary=recipients.filter(unit=>unit!==target);
   const slots=(sourceScore.targets??[]).filter(key=>key==='side'||key==='back');
   for(const [index,key] of slots.entries()){
     const unit=secondary[index];
     poses[key]=unit?targetPose(unit,actual.get(unit)):poses.primary;
   }
   for(const key of ['side','back'])if(!slots.includes(key))poses[key]=poses.primary;
   if(fieldCast.skillId===105&&fieldCast.castSpec&&fieldCast.direction){
     const end=offsetSkillPoint(fieldCast.origin,fieldCast.direction,fieldCast.castSpec.shape.length);
     const reach=anchor(end,targetId);
     poses.boomerangEnd=[mapX(reach.x),reach.y-7];
     poses.boomerangTargets=recipients.map(unit=>targetPose(unit,actual.get(unit)));
   }
   if(hit.hydroDirections){
     poses.hydroEnds=hit.hydroDirections.map(direction=>{
       const point=offsetSkillPoint(fieldCast.origin,direction,fieldCast.castSpec.shape.length);
       return [mapX(point.x/pixel),point.y/pixel];
     });
   }
   poses.ally=poses.self;
   if(!isChain)return sourceScore;
   return {...sourceScore,liveChain:true,targets:['primary',...slots.slice(0,secondary.length)]};
 }
 const basicData=moveAnchors[id][3];
 const rimFrame=skill?0:Math.floor(score.timing.contact*clipMs/140)%4;
 const targetRim=moveAnchors[targetId][3]?.[5]?.[rimFrame]||moveAnchors[targetId][1][rimFrame].slice(4,6);
 function draw(progress){
   const elapsed=progress*duration;
   const t=waterfall
     ? elapsed<waterfallWindup?waterfallStart*elapsed/waterfallWindup:
       elapsed<waterfallWindup+waterfallTravelMs?waterfallStart+(waterfallEnd-waterfallStart)*(elapsed-waterfallWindup)/waterfallTravelMs:
       Math.min(1,waterfallEnd+(elapsed-waterfallWindup-waterfallTravelMs)/clipMs)
     : fieldCast?fieldPosition(elapsed)
       : Math.min(endTime,positionAt(timeAt(skip)+elapsed));
   const poses=moveActors(score,move,t);
   let source=fieldCast||basicDash?foot(actor):start,waterfallProgress;
   if(basicDash&&!dashArrived){
     const launch=Math.max(0,release-145/clipMs);
     const advance=Math.max(0,Math.min(1,(t-launch)/(release-launch)));
     relocateSkillUnit(actor,dashPoint(dashContact*(reduced.matches?Number(advance===1):advance*advance)),hit.clock);
     source=foot(actor);
     dashArrived=advance===1;
   }
   if(waterfall){
     waterfallTime=t;
     waterfallProgress=elapsed>=waterfallWindup+waterfallTravelMs?1:Math.max(0,Math.min(1,(poses.self.x-posesAtRest.self.x)/waterfallTravel));
     const travel=waterfall.length*waterfallProgress;
     source={x:start.x+waterfall.x*travel*pixel,y:start.y+waterfall.y*travel};
     plant(actor,source,false,hit.clock);
   }else if(fieldDash&&elapsed>=fieldWindup&&actor.hp>0){
     waterfallProgress=Math.min(1,(elapsed-fieldWindup)/fieldTravel);
     const travel=fieldDash.length*waterfallProgress;
     source={x:start.x+fieldDash.x*travel*pixel,y:start.y+fieldDash.y*travel};
     plant(actor,source,false,hit.clock);
   }else if(landing&&t>=.635){
     source=landing;
     plant(actor,landing,false,hit.clock);
   }else if(dash){
     const fraction=reduced.matches?Number(t>=.54):Math.max(0,Math.min(1,(poses.self.x-posesAtRest.self.x)/dashTravel));
     source={x:start.x+(dash.end.x-start.x)*fraction,y:start.y+(dash.end.y-start.y)*fraction};
     plant(actor,source,false,hit.clock);
   }
   actor.view.facing=sign;
   if(actor.hp>0&&!(actor.stunUntil>actor.imprintClock)&&!actor.escapeMotion&&!actor.retreatMotion?.walk)actor.view.pic.dataset.pose=poses.self.walkDistance!==undefined?'Walk':skill?'Skill':'Attack';
   const displayed=poses.self.form==='primary'?targetId:id;
   const poseTime=waterfall||fieldCast?t:Math.min(endTime,skip+elapsed*rate/clipMs);
   place('self',actor,displayed,anchor(source,displayed),poses,poseTime);
   if(waterfall){
     poses.waterfallImpacts=waterfallImpacts.map(({point,time})=>({...point,x:mapX(point.x),age:t-time}));
   }else if(!fieldCast)place('primary',target,targetId,hit.groundLocked?dest:anchor(foot(target),targetId),poses,t);
   const visualScore=fieldCast?placeFieldTargets(poses):score;
   if(!skill){
     poses.projectileScale=actor.projectileScale;
     const [offset,,hitIndex]=score.timing.clip;
     const origin=basicData?.[4]||moveAnchors[id][1][offset+hitIndex].slice(6,8);
     poses.self.release=[poses.self.x+origin[0],poses.self.y-7+origin[1]];
     poses.primary.contactEdge=[poses.primary.x-targetRim[0]-1,poses.primary.y-7+targetRim[1]];
     if(hit.lensTarget){
       const aim=targetPose(hit.lensTarget);
       const fraction=Math.max(0,Math.min(1,(t-release)/(score.timing.contact-release)));
       const bend=Math.max(0,(fraction-hit.lensFraction)/(1-hit.lensFraction||1))/Math.max(fraction,.001);
       const edge=poses.primary.contactEdge;
       poses.primary.contactEdge=[edge[0]+(aim.body[0]-edge[0])*bend,edge[1]+(aim.body[1]-edge[1])*bend];
     }
   }
   if(!fieldCast){
     const secondary=hit.areaHits?.find(part=>part.target!==target)?.target;
     poses.back=secondary?targetPose(secondary):poses.primary;
     poses.side=poses.primary;
     poses.ally=poses.self;
   }
   if(recovering)poses.recoveryPoints=landing?[start,landing].map(p=>{
     const at=anchor(p,id);
     return {x:mapX(at.x),y:at.y};
   }):[];
   if(dash)poses.pathAllies=companions.map(u=>{
     const at=anchor(foot(u),fieldSpecies(u));
     return {x:mapX(at.x),y:at.y};
   });
   const useBorrowed=borrowed&&(hit.skillReleased||skyFlight);
   const filmTime=useBorrowed?(t<=fieldCue?t*borrowedCue/fieldCue:
      borrowedCue+(1-borrowedCue)*(t-fieldCue)/(1-fieldCue)):t;
   for(const [layer,{player}] of [['back',back],['front',front]]){
     player.begin();
     playFieldFilm(player,borrowed&&!useBorrowed?score:visualScore,useBorrowed?borrowed:move,filmTime,layer,poses);
     player.end();
   }
   return waterfallProgress;
 }
 const strikeAt=recovering ? .55 : dash ? .54 : (skill ? .7566 : score.timing.contact);
 const contact=fieldCast?fieldWindup/duration:(timeAt(strikeAt)-timeAt(skip))/duration;
 function splash(unit){
   const point=anchor(foot(unit),fieldSpecies(unit));
   waterfallImpacts.push({point,time:waterfallTime});
 }
 return {duration,contact,splash,castReadyAt:waterfallWindup,releaseAt:score.rangeMode==='projectile'&&!skill?timeAt(release)-timeAt(skip):undefined,windupAt:0,draw,companions,finish(){
   back.remove();front.remove();
   flightShadow?.style.removeProperty('translate');
   if(landingPose)actor.view.pic.style.removeProperty('visibility');
   for(const u of animateTarget?[actor,target]:[actor]){
     if(u.hp<=0||u!==actor&&(u.performingAction||u.archCasting||u.howling))continue;
     u.view.pic.parentElement.style.removeProperty('translate');
     if(u.hp>0&&!u.statue&&!u.pursuing&&!u.escapeMotion&&!u.retreatMotion?.walk)idlePose(u.view.pic,fieldSpecies(u),u.view.facing);
   }
 }};
}
