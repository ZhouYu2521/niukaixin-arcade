// Original battlefield p31 and combat.separation.apply, in native field units.
import {skillTargetable} from './forest-skill-targets.js?v=move-category-1';
import {combatBody,combatPosition} from './forest-combat.js?v=move-category-1';
import {enemySprites} from './forest-enemies.js?v=move-category-1';

const pixel=2.5;

function collectBodies(team,opponents,dt,clock){
 const hasTarget=opponents.some(skillTargetable);
 const bodies=[];
 for(const unit of team){
   if(!unit.view||unit.passThrough||unit.hp<=0||unit.equipmentTransit||unit.escapeMotion||unit.retreatMotion||unit.meltUntil||unit.spinKnockback)continue;
   const foot=combatPosition(unit);
   const x=(foot.x+(unit.walkRemainderX??0))/pixel,y=(foot.y+(unit.walkRemainderY??0))/pixel;
   const fixed=unit.equipmentMount?.kind==='tower'||unit.equipmentDecoy||unit.performingAction||unit.summoning||unit.howling||unit.archCasting||unit.statue||unit.rootedUntil>clock;
   const resting=!unit.pursuing&&unit.view.pic.dataset.pose==='Idle'&&
     (unit.next>clock||(unit.enemy?hasTarget:skillTargetable(unit.detectedTarget)));
   bodies.push({unit,x,y,initialX:x,initialY:y,half:unit.enemy?enemySprites[unit.id].size:32,fixed,resting,budget:2*dt});
 }
 return bodies;
}
function allowance(body,amount,excess){
 if(body.fixed)return 0;
 if(!body.resting)return amount;
 const allowed=Math.min(amount,Math.max(0,excess),body.budget);
 body.budget-=allowed;return allowed;
}
function spaceTeam(bodies,dt,ground){
 function shift(body,dx,dy,requested,excess){
   const amount=allowance(body,requested,excess);
   if(amount<=0)return;
   body.x+=dx*amount;
   body.y=Math.max(ground.back/pixel,Math.min(ground.front/pixel,body.y+dy*amount));
 }
 for(let i=0;i<bodies.length;i++){
   const a=bodies[i];
   for(let j=i+1;j<bodies.length;j++){
     const b=bodies[j],dx=a.x-b.x,dy=a.y-b.y;
     const diameter=Math.max(a.half,b.half)/2,distance=Math.hypot(dx,dy);
     if(distance>=diameter)continue;
     let nx,ny;
     if(distance>.5){
       nx=dx/distance;ny=dy/distance;
       if(Math.abs(nx)<.01)nx+=(Math.random()-.5)*.1;
       if(Math.abs(ny)<.01)ny+=(Math.random()-.5)*.1;
       const length=Math.hypot(nx,ny);nx/=length;ny/=length;
     }else{
       const angle=Math.random()*2*Math.PI;nx=Math.cos(angle);ny=Math.sin(angle);
     }
     const penetration=diameter-distance,excess=penetration-diameter*.35;
     const step=Math.min(penetration/2,10*dt);
     const fixedA=a.fixed||(a.resting&&excess<=0),fixedB=b.fixed||(b.resting&&excess<=0);
     shift(a,nx,ny,step*(fixedB?2:1),excess);
     shift(b,-nx,-ny,step*(fixedA?2:1),excess);
   }
 }
}
function prepareContact(body,dt){
 const bounds=combatBody(body.unit),foot=combatPosition(body.unit);
 body.left=(bounds.left-foot.x)/pixel;body.right=(bounds.right-foot.x)/pixel;
 body.top=(bounds.top-foot.y)/pixel;body.bottom=(bounds.bottom-foot.y)/pixel;
 body.bossBudget=body.unit.boss?2*dt:Infinity;
}
function spaceOpponents(allies,enemies,dt,width){
 if(!allies.length||!enemies.length)return;
 for(const body of allies)prepareContact(body,dt);
 for(const body of enemies)prepareContact(body,dt);
 const minX=22,maxX=width/pixel-22;
 for(const a of allies)for(const b of enemies){
   if(b.unit.entering||Math.abs(a.y-b.y)>64*.35)continue;
   if(Math.min(a.y+a.bottom,b.y+b.bottom)<=Math.max(a.y+a.top,b.y+b.top))continue;
   const depth=Math.min(a.x+a.right,b.x+b.right)-Math.max(a.x+a.left,b.x+b.left)-5;
   if(depth<=0)continue;
   const excess=depth-Math.max(0,Math.min(a.right-a.left,b.right-b.left)/2-5);
   const fixedA=a.fixed||(a.resting&&excess<=0),fixedB=b.fixed||(b.resting&&excess<=0);
   if(fixedA&&fixedB)continue;
   const sign=a.x<=b.x?-1:1,total=Math.min(depth,(5+depth*.6)*dt);
   let share=.5;
   if(Boolean(a.unit.boss)!==Boolean(b.unit.boss))share=a.unit.boss ? .05 : .95;
   if(fixedA)share=0;
   if(fixedB)share=1;
   function move(body,direction,requested){
     const amount=Math.min(allowance(body,requested,excess),body.bossBudget);
     const room=direction<0?body.x-minX:maxX-body.x;
     const moved=Math.min(amount,Math.max(0,room));
     body.x+=direction*moved;body.bossBudget-=moved;
     return moved;
   }
   const first=move(a,sign,total*share),second=move(b,-sign,total*(1-share));
   let left=total-first-second;
   if(left>.0001)left-=move(a,sign,left);
   if(left>.0001)move(b,-sign,left);
 }
}
export function spaceBattleUnits(team,foes,elapsed,clock,ground,width){
 const dt=Math.min(elapsed/1000,1/30);
 const allies=collectBodies(team,foes,dt,clock),enemies=collectBodies(foes,team,dt,clock);
 spaceTeam(allies,dt,ground);spaceTeam(enemies,dt,ground);
 spaceOpponents(allies,enemies,dt,width);
 for(const {unit,x,y,initialX,initialY} of [...allies,...enemies]){
   if(x===initialX&&y===initialY)continue;
   const px=Math.round(x*pixel),py=Math.round(y*pixel);
   unit.walkRemainderX=x*pixel-px;unit.walkRemainderY=y*pixel-py;
   const el=unit.view.el;
   el.style.left=px-56+'px';el.style.top=py-111+'px';el.style.zIndex=py;
 }
}
