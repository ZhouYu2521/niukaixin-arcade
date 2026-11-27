import {battleMoves} from './forest-enemies.js';
import {branchMove} from './forest-branch-catalog.js';
import {skillTargetable,positionDistance,skillDirection} from './forest-skill-targets.js';
import {drawSkillZone} from './forest-skill-zone-view.js';
import {inflict} from './forest-combat.js';

const memories=new WeakMap();
const traitOf=u=>branchMove(u,'trait')?.name;
function memory(u){
 if(!memories.has(u))memories.set(u,{zones:[],speed:1});
 return memories.get(u);
}
function lengthToSegment(point,start,end){
 const ax=(end.x-start.x)/2.5,ay=end.y-start.y,px=(point.x-start.x)/2.5,py=point.y-start.y;
 const f=Math.max(0,Math.min(1,(px*ax+py*ay)/(ax*ax+ay*ay||1)));
 return Math.hypot(px-f*ax,py-f*ay);
}
function crosses(a,b,c,d){
 const turn=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
 return turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0||
   Math.min(lengthToSegment(a,c,d),lengthToSegment(b,c,d),lengthToSegment(c,a,b),lengthToSegment(d,a,b))<=8;
}
export function addTerrainTrail(owner,kind,start,end,clock,duration,radius){
 const z={kind,start:{...start},end:{...end},until:clock+duration,radius,ticks:new WeakMap()};
 const layer=owner.view?.el?.parentElement;
 if(layer){
   z.center={x:(start.x+end.x)/2,y:(start.y+end.y)/2};
   z.view=drawSkillZone(layer,{cast:{move:{name:kind==='dust'?'散粉':'灼蹄'}},began:clock,
     shape:{kind:'circle',radius},aim:z.center,origin:z.center,direction:{x:1,y:0},rule:{status:kind==='ice'?'ice':kind==='dust'?'slow':'burn'}});
 }
 const m=memory(owner);
 if(kind==='ice'&&traitOf(owner)==='冻土')m.zones=m.zones.filter(old=>{if(old.kind!=='ice')return true;old.view?.remove();return false;});
 m.zones.push(z);
 return z;
}
export const branchTerrainSpeed=unit=>memory(unit).speed;
export const branchPushScale=unit=>traitOf(unit)==='稳固下盘'?.5:1;
export function branchTerrainTick(unit,friends,enemies,clock,position){
 const m=memory(unit),p=position(unit),name=traitOf(unit);
 m.friends=friends;
 if(m.at===clock)return;
 const last=m.last??p,dist=positionDistance(last,p),mobile=dist>.5;
 const before=m.at??clock;
 m.at=clock;m.last={...p};
 const pursuit=unit.walkTarget??unit.combatTarget??unit.detectedTarget;
 m.speed=unit.branchMoveSpeedUntil>clock?1.35:1;
 if(name==='紧追不舍'&&skillTargetable(pursuit))m.speed=1.22;
 if(name==='悠游自如'&&unit.familyWeather?.kind==='rain'&&unit.familyWeather.until>clock)m.speed*=1.3;
 if(name==='长步'&&skillTargetable(pursuit)){
   const basic=branchMove(pursuit,'basic')??battleMoves(pursuit.form??pursuit.id)?.[0];
   if(basic?.rangeMode==='projectile')m.speed=1.25;
 }
 if(name==='疾驰'&&!unit.branchLastBasicTarget)m.speed=1.3;
 if(name==='滚动惯性'&&mobile){
   const dir=skillDirection(last,p);
   m.travel=(m.dir&&m.dir.x*dir.x+m.dir.y*dir.y>.8?m.travel||0:0)+dist;
   m.dir=dir;m.speed=1+Math.min(.5,m.travel/120);
 }else if(name==='滚动惯性'&&clock-before<3)m.speed=1+Math.min(.5,(m.travel||0)/120);
 const approaching=skillTargetable(pursuit)&&enemies.includes(pursuit)&&(!mobile||positionDistance(p,position(pursuit))<positionDistance(last,position(pursuit)));
 if(approaching&&friends.some(v=>v!==unit&&skillTargetable(v)&&traitOf(v)==='领飞'&&(position(v).x-p.x)*(v.view?.facing??1)>0&&positionDistance(position(v),p)<=90))m.speed*=1.2;
 if(mobile&&(unit.currentUntil??-1)<=before){
   const type={'散粉':'dust','灼蹄':'hoof','焰翼':'hoof'}[name];
   if(type&&(!m.anchor||positionDistance(m.anchor,p)>=8)){addTerrainTrail(unit,type,last,p,clock,22,15);m.anchor={...p};}
 }
}
export function advanceTerrainZones(unit,enemies,clock,position,wave){
 const m=memories.get(unit);
 if(!m)return;
 const reset=m.wave!==undefined&&wave!==m.wave;
 m.wave=wave;
 if(!reset&&m.zoneClock===clock)return;
 m.zoneClock=clock;
 m.zones=m.zones.filter(z=>{
   if(reset||clock>=z.until){z.view?.remove();return false;}
   z.view?.move(z.center,clock);
   for(const enemy of enemies){
     if(!skillTargetable(enemy)||lengthToSegment(position(enemy),z.start,z.end)>z.radius||(z.ticks.get(enemy)??-Infinity)>clock)continue;
     z.ticks.set(enemy,clock+10);
     if(z.kind==='dust'||z.kind==='ice')enemy.skillMudUntil=Math.max(enemy.skillMudUntil||0,clock+12);
     if(z.kind==='hoof')inflict(unit,enemy,'burn',clock,true);
     unit.onBranchEffect?.(unit,enemy,'trait');
   }
   return true;
 });
}
export function branchTerrainHit(hit,actual,friends,enemies,position){
 if(!actual||!hit.actor||!hit.target||hit.imprint||hit.branchSecondary)return;
 const {actor:a,target:t,clock}=hit,name=traitOf(a),m=memory(a);
 if(name==='归骨护阵'&&(hit.move?.name==='骨头回力镖'||hit.move?.name==='回身掷骨')&&!(m.returnUntil>clock)){
   m.returnUntil=clock+5;
   m.returning={from:{...position(t)},until:m.returnUntil};
 }
}
export function branchProjectileBlocked(hit,clock,position){
 if(!hit.actor||!hit.target||hit.skill||hit.imprint||!['projectile','beam'].includes(hit.move?.rangeMode))return false;
 for(const owner of memory(hit.target).friends??[]){
   const m=memory(owner),bone=m.returning;
   if(!skillTargetable(owner)||!bone||clock>=bone.until)continue;
   if(crosses(position(hit.actor),position(hit.target),bone.from,position(owner))){
     delete m.returning;owner.onBranchEffect?.(owner,hit.target,'trait');return true;
   }
 }
 return false;
}
