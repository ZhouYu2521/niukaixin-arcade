import {beginOriginalCombatDetour,midOriginalCombatDetour,finishOriginalCombatDetour,presentOriginalCombatDetour} from './forest/original-combat-detour.js';
import {combatBody,combatPosition} from './forest-combat.js?v=move-category-1';
import {enemySprites} from './forest-enemies.js?v=move-category-1';
import {idlePose} from './forest-actors.js?v=move-category-1';

const pixel=2.5;

// Native movement intent, post-spacing displacement and sprite presentation use
// separate samples. The proxy stays attached to the same unit across all three.
export function createBattleDetour(duel,ground,width){
 const world={mode:'battle',allies:[],enemies:[]};
 const bounds={top:ground.back/pixel-32,bot:ground.front/pixel+32,allyHalf:32,enemyHalf:32,
   enemyHalfOf:actor=>enemySprites[actor.unit.id].size,minX:22,maxX:width/pixel-22};
 const actors=new WeakMap();
 function actorFor(unit){
   let actor=actors.get(unit);
   if(!actor){actor={unit,anim:{name:'idle',frame:1,t:0}};actors.set(unit,actor)}
   return actor;
 }
 function sample(actor){
   const u=actor.unit,foot=combatPosition(u);
   actor.x=(foot.x+(u.walkRemainderX??0))/pixel;
   actor.y=(foot.y+(u.walkRemainderY??0))/pixel;
   actor.passThrough=u.passThrough;actor.alive=u.hp>0;actor._entryAttackBlocked=u.entering;
   actor._posLerp=!!(u.performingAction||u.archCasting||u.summoning||u.howling||u.statue||u.rootedUntil>duel.clock);
   actor._kb=!!(u.retreatMotion||u.spinKnockback);actor._escapeCloakRetreat=u.escapeMotion;
   actor._dimensionalPocket=!!(u.skillHidden||u.meltUntil);
 }
 function each(fn){world.allies.forEach(fn);world.enemies.forEach(fn)}
 function begin(){
   world.allies=duel.team.filter(u=>u.view).map(actorFor);
   world.enemies=duel.foes.filter(u=>u.view).map(actorFor);
   each(actor=>{sample(actor);actor.unit.walkTarget=null});
   beginOriginalCombatDetour(world);
 }
 function beforeSpacing(){
   each(actor=>{
     sample(actor);
     const u=actor.unit;
     actor.anim.name=u.pursuing?'walk':'idle';
     actor.target=actors.get(u.walkTarget);
     const form=u.form??u.id;
     if(actor.bodyForm!==form){
       const box=combatBody(u);actor._bodyColW=(box.right-box.left)/pixel;
       actor.bodyForm=form;
     }
   });
   midOriginalCombatDetour(world);
 }
 function afterSpacing(ms){
   each(actor=>{sample(actor);actor.beforeX=actor.x;actor.beforeY=actor.y});
   finishOriginalCombatDetour(world,ms/1000,bounds);
   each(actor=>{
     if(actor.x===actor.beforeX&&actor.y===actor.beforeY)return;
     const u=actor.unit,x=actor.x*pixel,y=actor.y*pixel;
     const px=Math.round(x),py=Math.round(y);
     u.walkRemainderX=x-px;u.walkRemainderY=y-py;
     const el=u.view.el;el.style.left=px-56+'px';el.style.top=py-111+'px';el.style.zIndex=py;
   });
 }
 function present(ms){
   presentOriginalCombatDetour(world,ms/1000,()=>({frames:1,speed:1}));
   each(actor=>{
     const u=actor.unit,pic=u.view.pic;
     if(actor._detourShown&&u.hp>0&&u.pursuing&&!u.performingAction&&['Idle','Walk'].includes(pic.dataset.pose)){
       actor.idleTime=(actor.idleTime??0)+ms;
       idlePose(pic,u.form??u.id,u.view.facing);
       for(const animation of pic.getAnimations()){animation.pause();animation.currentTime=actor.idleTime}
       u.detourIdle=true;
     }else{
       if(u.detourIdle&&u.hp>0&&pic.dataset.pose==='Idle'){
         for(const animation of pic.getAnimations())if(animation.playState==='paused')animation.play();
       }
       u.detourIdle=false;
       if(!actor._detourWait)actor.idleTime=0;
     }
   });
 }
 return {begin,beforeSpacing,afterSpacing,present};
}
