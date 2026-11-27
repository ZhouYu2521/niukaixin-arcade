import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {drawHowl,idlePose,startSpinKnockback} from './forest-actors.js?v=move-category-1';
import {distance,combatPosition,howlStrike} from './forest-combat.js?v=move-category-1';
import {enemySprites} from './forest-enemies.js?v=move-category-1';

function feedback(unit,ms){
 const fx=unit.howlFx;if(!fx)return;
 fx.age+=ms;
 if(fx.age>=1400||unit.hp<=0&&fx.burst===undefined){fx.element.remove();delete unit.howlFx;return}
 artFrame(fx.element,player=>{
   const age=fx.age-fx.burst;
   if(age>=0&&age<420){
     const foot=combatPosition(unit),model=enemySprites[unit.id];
     const y=foot.y-2.5*(model.clips.idle.frames[0][2]-model.size/2)*model.scale;
     phaseSprite(player,'41-echo',foot.x,y,age/420,2.8);
   }
   for(const {x,y,side,at} of fx.struck){
     const t=(fx.age-at)/470;
     if(t>=0&&t<1)phaseSprite(player,'95-chip',x+side*t*32,y,t,1.6);
   }
 });
}
export function advanceHowl(unit,team,ms,clock,hit,releaseFactor){
 feedback(unit,ms);
 if(unit.hp<=0||unit.entering)return;
 if(!team.some(u=>u.hp>0)){
   unit.howlMs=0;
   if(unit.howling){unit.howling=false;idlePose(unit.view.pic,unit.id,unit.view.facing)}
   return;
 }
 if(unit.sleepUntil>clock||unit.flinchUntil>clock||unit.statue)return;
 unit.howlMs=(unit.howlMs??0)+ms;
 if(!unit.howling&&!(unit.skillLock>clock)&&unit.howlMs+1e-7>=3000){
   unit.howlMs-=3000;unit.howling=true;unit.howlCastMs=0;unit.howlApplied=false;
   unit.howlFx?.element.remove();
   const element=artLayer(unit.view.el.parentElement,'kanto-effects howl-roar',{zIndex:'651'});
   unit.howlFx={element,age:0,struck:[]};
 }
 if(!unit.howling)return;
 const clip=enemySprites[unit.id].clips.attack3,index=Math.floor((unit.howlCastMs+1e-7)/clip.ms);
 if(index>=clip.frames.length){unit.howling=false;idlePose(unit.view.pic,unit.id,unit.view.facing);return}
 drawHowl(unit,index);unit.howlCastMs+=ms;
 const fx=unit.howlFx;
 if(index>=2&&fx&&fx.burst===undefined){fx.burst=fx.age;feedback(unit,0)}
 if(index<4||unit.howlApplied)return;
 unit.howlApplied=true;
 if(releaseFactor)unit.howlMs-=3000*(releaseFactor(unit)-1);
 const targets=team.filter(u=>{
   if(u.hp<=0||u.statue||u.meltUntil)return false;
   const d=distance(unit,u);return d>0&&d<=44;
 }).slice(0,3);
 for(const target of targets){
   const p=combatPosition(target);
   if(fx)fx.struck.push({...p,at:fx.age,side:p.x<combatPosition(unit).x?-1:1});
   startSpinKnockback(target,unit,320,112,.3);
   hit(howlStrike(unit,target,clock));
 }
 unit.howlBaseDelay??=unit.delay;
 unit.howlSpeed=Math.min(1.5,(unit.howlSpeed??1)*1.08);
 unit.delay=Math.max(1,Math.round(unit.howlBaseDelay*6/unit.howlSpeed))/6;
}
