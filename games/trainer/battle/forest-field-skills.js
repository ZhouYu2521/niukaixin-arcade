import {createBranchActions} from './forest-branch-actions.js';
import {imprintValue,immuneToType,weatherAt} from './forest-family-imprints.js?v=move-category-1';
import {battleMoves} from './forest-enemies.js?v=move-category-1';
import {skillDirection,skillStatusEligible,skillTargetable,skillTargets,positionDistance,offsetSkillPoint,withinSkillShape} from './forest-skill-targets.js?v=move-category-1';

const zoneRules={
 12:{duration:30,status:'sleep'},44:{duration:30,status:'paralysis'},49:{duration:30,status:'poison'},
 71:{duration:30,status:'sleep'},89:{duration:30,slow:true},117:{duration:30,status:'accuracy'},
 126:{duration:20,status:'burn',chance:.1},131:{duration:30,status:'sleep',follow:true},
 136:{duration:30,damage:true,edge:true},144:{duration:20,damage:true}
};
const statusMoves={24:'paralysis',40:'sleep',47:'sleep',53:'defense',61:'sleep',93:'sleep',94:'sleep',103:'sleep',124:'sleep'};
const boundMoves=new Set([70,73,91,108,136]);
const selfBuffs={
 8:['defenseStage',1],11:['defenseStage',1],14:['defenseStage',1],33:['critStage',2],
 75:['defenseStage',1],80:['defenseStage',2],83:['attackStage',2],89:['defenseStage',2],
 122:['defenseStage',2],123:['attackStage',2],134:['defenseStage',2]
};
export const skillRepeatCues={
 30:[[2.5,.76]],31:[[3,.69]],45:[[7.5,.76]],57:[[6,.76]],105:[[5,.73]],110:[[2.5,.68]],149:[[3.5,.58],[7,.76]]
};
const movementDash=new Set([59,85,128,130]);
const followDash=new Set([15,42,106,119]);
const air=new Set([18,28,51,142]);
export const untargetableWindup=id=>air.has(id);
const hpRatio=unit=>unit.hp/unit.max;

export function createFieldSkills(world,ops){
 const jobs=[],zones=[];
 const branches=createBranchActions(world,ops,strike,schedule);
 const {position,shift,relocate,land,tick,inflict,sleep,confuse,clearStatus,heal,interrupt,notifyStage,pushAt,guardLine,drawZone}=ops;
 const d=(a,b)=>positionDistance(position(a),position(b));
 const side=unit=>unit.enemy?world.foes:world.team;
 const foes=unit=>unit.enemy?world.team:world.foes;
 const nearest=(point,units,range=Infinity)=>units.filter(skillTargetable)
   .filter(u=>positionDistance(point,position(u))<=range)
   .sort((a,b)=>positionDistance(point,position(a))-positionDistance(point,position(b)))[0];

 function adjust(target,field,levels,clock,source){
   const previous=target[field]??0;
   const next=Math.max(field==='critStage'?0:-6,Math.min(field==='critStage'?3:6,previous+levels));
   if(next===previous)return false;
   target[field]=next;
   if(next<previous)notifyStage(target,clock,source,true);
   return true;
 }
 function condition(cast,target,status,clock,chance=1){
   const {actor,fieldCast:{skillId:id}}=cast;
   const move=battleMoves(id)[1];
   if(!skillTargetable(target))return false;
   if(chance<1&&(imprintValue(actor,32)||Math.random()>=Math.min(1,chance*(imprintValue(actor,113)||1))))return false;
   if(chance<1&&Math.random()*100<imprintValue(target,10))return false;
   if(status==='sleep'){
     const budget=cast.hardControl??=new Set();
     if(!skillStatusEligible(target,id,clock)||(!budget.has(target)&&budget.size>=3))return false;
     if(!sleep(target,2,clock,null,actor))return false;
     budget.add(target);
     interrupt(target,clock);
     return true;
   }
   if(status==='confusion'){confuse(target,clock,actor);return true}
   if(status==='defense')return adjust(target,'defenseStage',-2,clock,actor);
   if(status==='accuracy')return adjust(target,'accuracyStage',-1,clock,actor);
   if(status==='paralysis'&&move.type==='电'&&immuneToType('电',target))return false;
   return inflict(actor,target,status,clock,true);
 }
 function schedule(clock,offset,apply,owner){
   jobs.push({at:clock+offset,apply,owner});
 }
 function delayed(cast,clock,eventIndex,apply){
   const [offset]=skillRepeatCues[cast.fieldCast.skillId][eventIndex];
   cast.actor.skillSequenceUntil=Math.max(cast.actor.skillSequenceUntil??0,clock+offset);
   schedule(clock,offset,apply,cast.actor);
 }
 function strike(cast,target,clock,options={}){
   if(!skillTargetable(target))return;
   const part=cast.makeSkillPart(target,clock,options);
   if(part.missed||part.immune)return;
   part.visualHitPoint=position(target);
   if(part.move.category!=='变化'&&!land(part))return;
   (cast.areaHits??=[]).push(part);
   return part;
 }
 function knock(target,cast,clock,units=30,origin=cast.fieldCast.origin,direction){
   if(skillTargetable(target))pushAt(target,cast.actor,units,origin,clock,direction);
 }
 function hurt(actor,target,amount,clock,sacrifice=false){
   if(amount<=0||target.hp<=0)return;
   tick({actor,target,amount,clock,allied:!actor.enemy&&target.enemy,conditionTick:true,skill:true,skillRecoil:actor===target,sacrifice});
 }
 function bind(cast,target,clock){
   const {actor,fieldCast:{skillId:id}}=cast,tether=id===91?actor:null;
   target.rootedUntil=Math.max(target.rootedUntil??0,clock+30);
   if(tether)tether.rootedUntil=Math.max(tether.rootedUntil??0,clock+30);
   target.visualBindUntil=clock+30;
   const effect={target,tether};
   for(const step of [10,20,30])schedule(clock,step,now=>{
     if(effect.broken||target.hp<=0||tether?.hp===0){effect.broken=true;return}
     hurt(actor,target,ops.periodicDamage(target,.02),now);
   });
   if(tether){(target.skillTethers??=[]).push({effect,other:tether,until:clock+30});(tether.skillTethers??=[]).push({effect,other:target,until:clock+30})}
 }
 function addZone(cast,clock,origin,aim,direction,shape,rule,seen=new Set()){
   const zone={cast,began:clock,until:clock+rule.duration,origin,aim,direction,shape,rule,seen};
   if(rule.edge||rule.laterEntrants)zone.membership=new Map();
   zone.view=drawZone(zone);
   zones.push(zone);
   advanceZone(zone,clock);
   return zone.view;
 }
 function advanceZone(zone,clock){
   const {cast,rule,shape,seen,direction}=zone;
   const {actor,fieldCast:{skillId:id,castSpec:spec}}=cast;
   const origin=rule.follow?position(actor):zone.origin;
   const aim=rule.follow?origin:zone.aim;
   const limit=spec.maxAffectedEnemies??Infinity;
   zone.view?.move(shape.kind==='circle'?aim:origin,clock);
   if(rule.visualOnly)return;
   let members=foes(actor).filter(skillTargetable);
   const contains=unit=>withinSkillShape(position(unit),origin,aim,direction,shape);
   if(zone.membership){
     members=members.filter(unit=>{
       const inside=contains(unit);
       const previous=zone.membership.get(unit);
       zone.membership.set(unit,inside);
       if(rule.edge)return previous!==undefined&&previous!==inside;
       return inside&&previous!==true&&clock>zone.began;
     });
   }else members=members.filter(contains);
   members.sort((a,b)=>Number(b===cast.target)-Number(a===cast.target)||
     positionDistance(position(a),origin)-positionDistance(position(b),origin));
   for(const target of members){
     if(rule.slow){
       if(!target.boss)target.skillMudUntil=clock+.2;
       continue;
     }
     if(seen.has(target)||seen.size>=limit)continue;
     seen.add(target);
     if(rule.damage)strike(cast,target,clock,{splash:true});
     else if(rule.chance)condition(cast,target,rule.status,clock,rule.chance);
     else if(strike(cast,target,clock))condition(cast,target,rule.status,clock);
   }
 }

 function advance(clock){
   for(let index=0;index<jobs.length;){
     const job=jobs[index];
     if(job.at>clock){index++;continue}
     jobs.splice(index,1);
     if(!job.owner||job.owner.hp>0&&!job.owner.statue)job.apply(job.at);
   }
   for(let index=zones.length-1;index>=0;index--){
     const zone=zones[index];
     if(zone.until<=clock||zone.rule.follow&&zone.cast.actor.hp<=0){
       zone.view?.remove();
       zones.splice(index,1);
     }else advanceZone(zone,clock);
   }
 }
 function onDeath(unit,clock){
   for(const {effect,other,until} of unit.skillTethers??[]){
     effect.broken=true;
     if(other.rootedUntil===until)other.rootedUntil=clock;
   }

 }
 function selfCast(cast,clock){
   const {actor,target,fieldCast:{skillId:id,origin,direction}}=cast;
   if(selfBuffs[id])adjust(actor,...selfBuffs[id],clock,actor);
   if(id===8){
     const behind=side(actor).filter(u=>u!==actor&&skillTargetable(u)&&
       (position(u).x-origin.x)*(actor.view?.facing??1)<0);
     actor.guarding=nearest(origin,behind,60);
     actor.guardUntil=clock+20;
   }
   if([11,14].includes(id)){
     actor.receivedDirectHit=false;
   }
   if(id===33)actor.skillBasicAim={kind:'weak'};
   if(id===36)for(const ally of side(actor))if(skillTargetable(ally))ally.lightScreenUntil=clock+40;
   if(id===64){
     heal(actor,.5*actor.max,clock,actor,cast.move.name);
     const ahead=side(actor).filter(u=>u!==actor&&skillTargetable(u)&&
       (position(u).x-origin.x)*(actor.view?.facing??1)>0);
     const cover=nearest(origin,ahead,120);
     if(cover)relocate(actor,offsetSkillPoint(position(cover),{x:-(actor.view?.facing??1),y:0},30),clock);
   }
   if(id===75){
     const line={kind:'line',length:30,width:30};
     relocate(actor,offsetSkillPoint(origin,direction,30),clock);
     for(const enemy of foes(actor)){
       if(!skillTargetable(enemy)||!withinSkillShape(position(enemy),origin,origin,direction,line))continue;
       const point=position(enemy),side=Math.sign((point.x-origin.x)/2.5*-direction.y+(point.y-origin.y)*direction.x)||1;
       knock(enemy,cast,clock,22,origin,{x:-direction.y*side,y:direction.x*side});
     }
   }
   if(id===78){
     ops.raiseSpeed(actor,2,clock);
     const point=position(target),perp={x:-direction.y,y:direction.x};
     const to=offsetSkillPoint(point,perp,24),vector=skillDirection(origin,to);
     const length=Math.min(90,positionDistance(origin,to));
     relocate(actor,offsetSkillPoint(origin,vector,length),clock);
     for(const ally of side(actor)){
       if(ally!==actor&&skillTargetable(ally)&&withinSkillShape(position(ally),origin,to,vector,{kind:'line',length,width:30}))
         ally.agilityUntil=clock+20;
     }
   }
   if(id===80)clearStatus(actor,clock,'confusion');
   if(id===89)addZone(cast,clock,origin,origin,direction,{kind:'ring',radius:60},zoneRules[id]);
   if(id===122){
     const point=offsetSkillPoint(origin,direction,30),perp={x:-direction.y,y:direction.x};
     const start=offsetSkillPoint(point,perp,-45);
     actor.skillWall?.view?.remove();
     const view=addZone(cast,clock,start,point,perp,{kind:'line',length:90,width:5},{duration:30,visualOnly:true,status:'wall'});
     actor.skillWall={point,direction,until:clock+30,view};
   }
   if(id===123&&skillTargetable(target)){
     relocate(actor,offsetSkillPoint(position(target),{x:-direction.y,y:direction.x},24),clock);
     ops.extraBasic(cast,target,clock);
   }
   if(id===134){
     const cover=side(actor).filter(u=>u!==actor&&skillTargetable(u)&&u.hp<u.max&&d(actor,u)<=150)
       .sort((a,b)=>hpRatio(a)-hpRatio(b)||d(actor,a)-d(actor,b))[0];
     if(cover){
       relocate(actor,offsetSkillPoint(position(cover),{x:0,y:1},24),clock);
       actor.skillCover={target:cover,until:clock+30};
     }
   }
   if(id===143){
     actor.restUsed=true;
     if(actor.condition)clearStatus(actor,clock,actor.condition);
     heal(actor,actor.max*.65,clock,actor,cast.move.name);
     actor.beforeSleep=actor.next;
     actor.restSleep=true;
     actor.sleepUntil=clock+25;
     actor.controlReady=Math.max(actor.controlReady??0,clock+33);
     actor.next=Math.max(actor.next,actor.sleepUntil);
     for(const unit of foes(actor))if(d(actor,unit)<=45)knock(unit,cast,clock);
   }
 }

 function chain(cast,clock){
   const {actor,target,fieldCast:{skillId:id,castSpec:{shape}}}=cast;
   if(id===38){
     const other=nearest(position(target),foes(actor).filter(unit=>unit!==target&&!(unit.sleepUntil>clock)),shape.jumpRadius);
     for(const unit of [target,other].filter(Boolean)){
       if(strike(cast,unit,clock))condition(cast,unit,'confusion',clock);
     }
     return;
   }
   const paralyzed=target.condition==='paralysis';
   const status=id===82?'paralysis':null;
   const root=strike(cast,target,clock);
   if(!root||status&&!condition(cast,target,status,clock))return;
   if(!status&&(id===145?weatherAt(actor,clock)!=='rain':!paralyzed))return;
   let from=target;
   const hit=new Set([target]);
   for(let index=0;index<shape.additionalTargets;index++){
     const pool=foes(actor).filter(unit=>!hit.has(unit));
     const next=nearest(position(from),pool,shape.jumpRadius);
     if(!next)break;
     hit.add(next);
     const part=strike(cast,next,clock,{scale:.5,splash:true});
     if(id===82&&(!part||!condition(cast,next,status,clock)))break;
     if(id!==145)from=next;
   }
 }

 function sample(cast,clock,options={}){
   const {actor,target,fieldCast:{skillId:id,castSpec:spec,aim,direction,origin}}=cast;
   return skillTargets(id,options.shape?{...spec,shape:options.shape}:spec,target,foes(actor),options.origin??origin,options.aim??aim,
     options.direction??direction,position,clock,options.limit!==false);
 }
 function hydroLines(cast,clock,first){
   const {actor,fieldCast:{castSpec:spec,origin,direction}}=cast;
   let second=[],secondDirection=direction;
   for(const unit of foes(actor).filter(skillTargetable).filter(u=>positionDistance(origin,position(u))<=spec.castRange)){
     const aim=skillDirection(origin,position(unit));
     const extra=sample(cast,clock,{direction:aim,limit:false}).filter(u=>!first.includes(u));
     if(extra.length>second.length){second=extra;secondDirection=aim}
   }
   return {targets:[...first,...second].slice(0,spec.maxAffectedEnemies),directions:[direction,secondDirection]};
 }
 function healRecipients(cast){
   const {actor,target}=cast;
   if(!skillTargetable(target))return [];
   const next=nearest(position(target),side(actor).filter(u=>u!==actor&&u!==target&&u.hp<u.max),60);
   return next?[target,next]:[target];
 }
 function preview(cast,clock){
   if(cast.fieldCast.branchMove)return branches.preview(cast);
   const {actor,target,fieldCast:{skillId:id,castSpec:spec}}=cast;
   if(id===113)return healRecipients(cast);
   if(id===9){
     const plan=hydroLines(cast,clock,sample(cast,clock));
     cast.hydroDirections=plan.directions;
     return plan.targets;
   }
   if(spec.shape.kind==='chain')return skillTargetable(target)?[target]:[];
   return sample(cast,clock);
 }
 function standard(cast,clock){
   const {actor,target,fieldCast:{skillId:id,castSpec:spec,origin,aim,direction}}=cast;
   let candidates=sample(cast,clock);
   const shape=spec.shape;
   if(id===9){
     const {targets,directions}=hydroLines(cast,clock,candidates);
     cast.hydroDirections=directions;
     candidates=targets;
   }
   if(id===62&&skillTargetable(target)){
     const pool=foes(actor).filter(u=>u!==target&&skillTargetable(u));
     let landing=position(target);
     const part=cast.makeSkillPart(target,clock);
     if(part.missed||part.immune)return;
     if(!target.boss){
       const goal=nearest(landing,pool);
       const throwDirection=goal?skillDirection(landing,position(goal)):direction;
       relocate(target,offsetSkillPoint(landing,throwDirection,60),clock,true);
       landing=position(target);
     }
     land(part);
     cast.areaHits.push(part);
     for(const unit of pool.filter(u=>positionDistance(position(u),landing)<=shape.radius).slice(0,spec.maxAffectedEnemies-1))
       strike(cast,unit,clock,{scale:.5,splash:true,accuracy:100});
     hurt(actor,actor,Math.floor((part.damageDealt??0)*.25),clock);
     return;
   }
   if(id===127){
     const from=position(target);
     const part=strike(cast,target,clock);
     if(part&&!target.boss&&skillTargetable(target)){
       relocate(target,offsetSkillPoint(from,direction,90),clock,true);
       for(const unit of foes(actor)){
         if(unit!==target&&skillTargetable(unit)&&withinSkillShape(position(unit),from,from,direction,shape))
           pushSide(cast,unit,clock,from,direction);
       }
     }
     return;
   }
   if(id===68){
     const part=strike(cast,target,clock);
     if(part){
       condition(cast,target,'confusion',clock);
       const at=position(target);
       for(const unit of foes(actor)){
         if(unit!==target&&skillTargetable(unit)&&withinSkillShape(position(unit),at,at,direction,shape)&&
            !cast.makeSkillPart(unit,clock).missed)condition(cast,unit,'confusion',clock);
       }
     }
     return;
   }
   if(id===95){
     candidates=candidates.filter(u=>!immuneToType(cast.move.type,u));
     if(!candidates.length)return;
     const total=cast.fieldCast.stored*2,base=Math.floor(total/candidates.length),extra=total%candidates.length;
     candidates.sort((a,b)=>(a.view?.el.dataset.slot??0)-(b.view?.el.dataset.slot??0));
     candidates.forEach((unit,index)=>strike(cast,unit,clock,{fixed:base+Number(index<extra)}));
     return;
   }
   const guarded=shape.kind==='line'?[...candidates].map(unit=>cast.makeSkillPart(unit,clock)):null;
   if(guarded)guardLine(guarded,foes(actor),clock,unit=>cast.makeSkillPart(unit,clock));
   for(let index=0;index<candidates.length;index++){
     const unit=candidates[index],before=unit.condition,confused=unit.confusedUntil>clock;
     const options={splash:unit!==target};
     if(id===5){options.crit=1;options.burnCrit=true}
     if(id===99){options.crit=1;options.scale=unit===target?1:.5}
     if(id===107){options.scale=unit===target?1:.5;if(unit!==target&&!cast.areaHits.some(hit=>hit.target===target))break}
     if(id===139)options.scale=positionDistance(origin,position(unit))<=75?1:.5;
     if(id===126&&unit!==target||id===136&&unit!==target)continue;
     if(id===142&&unit!==target){knock(unit,cast,clock,30,aim);continue}
     let part;
     if(guarded){
       const roll=guarded[index];
       if(roll.missed||roll.immune||roll.intercepted&&!roll.guardHit)continue;
       part=roll.guardHit??roll;
       part.visualHitPoint=position(part.target);
       land(part);
       cast.areaHits.push(part);
     }else part=strike(cast,unit,clock,options);
     if(!part)continue;
     if(id===2){unit.seed={actor,allied:!actor.enemy,next:clock+10,remaining:6,transferred:false};notifyStage(unit,clock)}
     if(statusMoves[id])condition(cast,unit,statusMoves[id],clock);
     if(id===94)actor.skillBasicAim={kind:'status'};
     if(id===55&&!(unit.skillLock>clock)){interrupt(unit,clock);unit.skillLock=clock+20}
     if(id===17)knock(unit,cast,clock,60);
     if(id===9)knock(unit,cast,clock);
     if(id===18)knock(unit,cast,clock,30,aim);
     if([65,76].includes(id)&&part.damageDealt>0)interrupt(unit,clock);
     if(id===67&&!unit.boss)relocate(unit,offsetSkillPoint(position(actor),direction,-30),clock,true);
     if(id===112)pushSide(cast,unit,clock,origin,direction);
     if(id===114&&!before&&condition(cast,unit,'paralysis',clock))shift(unit,actor,30,clock);
     if(boundMoves.has(id)){
       if([70,108].includes(id))shift(unit,actor,Infinity,clock,{gap:30});
       bind(cast,unit,clock);
     }
     if(id===115){
       condition(cast,unit,'confusion',clock);
       if(confused&&!unit.boss&&skillTargetable(unit)){
         const other=nearest(position(unit),foes(actor).filter(v=>v!==unit),60);
         if(other){
           shift(unit,other,60,clock);
           if(d(unit,other)<=10)for(const recipient of [unit,other])recipient.rootedUntil=Math.max(recipient.rootedUntil??0,clock+4);
         }
       }
     }
     if(id===146&&before==='burn')knock(unit,cast,clock);
     if(id===150&&unit===target&&unit.hp<=0){
       for(const enemy of foes(actor)){
         if(skillTargetable(enemy)&&enemy.activeSkill&&!enemy.activeSkill.released&&d(unit,enemy)<=75)interrupt(enemy,clock);
       }
     }
   }
 }

 function pushSide(cast,unit,clock,origin,direction){
   const point=position(unit);
   const side=Math.sign((point.x-origin.x)/2.5*-direction.y+(point.y-origin.y)*direction.x)||1;
   knock(unit,cast,clock,30,origin,{x:-direction.y*side,y:direction.x*side});
 }

 function multiHit(cast,clock){
   const {actor,target,fieldCast:{skillId:id}}=cast;
   const used=new Set();
   function pulse(now,options,extras={}){
     for(const unit of sample(cast,now,{...extras,limit:false})){
       if(extras.dedup&&used.has(unit)||!used.has(unit)&&used.size>=(cast.fieldCast.castSpec.maxAffectedEnemies??Infinity))continue;
       if(extras.inner!==undefined&&d(actor,unit)>extras.inner||extras.outer!==undefined&&d(actor,unit)<=extras.outer)continue;
       used.add(unit);
       const part=strike(cast,unit,now,options);
       if(part&&id===31)knock(unit,cast,now,30,position(actor));
     }
   }
   if(id===30){
     function kick(now,first){
       if(!skillTargetable(target)||d(actor,target)>60)return;
       shift(actor,target,60,now,{gap:16,voluntary:true});
       if(strike(cast,target,now,{power:30})&&first)knock(target,cast,now);
     }
     kick(clock,true);
     delayed(cast,clock,0,now=>kick(now,false));
   }
   if(id===31||id===110){
     pulse(clock,{}, {inner:45,dedup:true,origin:position(actor)});
     delayed(cast,clock,0,now=>{
       pulse(now,{}, {dedup:true,origin:position(actor),outer:id===31?45:undefined});
       if(id===110)hurt(actor,actor,actor.hp,now,true);
     });
   }
   if(id===45){
     pulse(clock,{power:60},{origin:position(actor)});
     delayed(cast,clock,0,now=>{pulse(now,{power:60},{origin:position(actor)});confuse(actor,now)});
   }
   if(id===57){
     strike(cast,target,clock,{scale:.6});
     delayed(cast,clock,0,now=>{
       const follow=skillTargetable(target)?target:nearest(position(target),foes(actor),60);
       if(follow){shift(actor,follow,60,now,{gap:16,voluntary:true});strike(cast,follow,now,{scale:.6})}
       confuse(actor,now);
     });
   }
   if(id===105){
     pulse(clock,{power:50});
     delayed(cast,clock,0,now=>pulse(now,{power:50}));
   }
   if(id===149){
     function outrage(now){
       const enemy=nearest(position(actor),foes(actor),75);
       if(enemy){shift(actor,enemy,75,now,{gap:16,voluntary:true});strike(cast,enemy,now,{power:40})}
     }
     outrage(clock);
     delayed(cast,clock,0,outrage);
     delayed(cast,clock,1,now=>{outrage(now);confuse(actor,now)});
   }
 }

 function release(cast,clock){
   if(cast.fieldCast.branchMove)return branches.release(cast,clock);
   const {actor,target,fieldCast:{skillId:id,castSpec:spec,origin,aim,direction}}=cast;
   cast.areaHits=[];
   if(['self','team'].includes(spec.shape.kind)){selfCast(cast,clock);return}
   if(id===113){
     cast.healedTargets=healRecipients(cast);
     const [primary,next]=cast.healedTargets;
     if(!primary)return;
     const amount=heal(primary,primary.max*.35,clock,actor,cast.move.name);
     if(next&&amount>0)heal(next,amount*.25,clock,actor,cast.move.name);
     else cast.healedTargets.length=1;
     return;
   }
   if(id===97){
     if(!(target.sleepUntil>clock)){actor.skillReady=clock+10;return}
     const part=strike(cast,target,clock);
     if(part)heal(actor,(part.damageDealt??0)*.5,clock,actor,cast.move.name);
     return;
   }
   if(id===101){relocate(actor,aim,clock);standard(cast,clock);hurt(actor,actor,actor.hp,clock,true);return}
   if(air.has(id))relocate(actor,aim,clock);
   if(skillRepeatCues[id]){multiHit(cast,clock);return}
   if(followDash.has(id)){
     const start=position(actor);
     if(!skillTargetable(target)){if(id===106)hurt(actor,actor,Math.floor(actor.max*.5),clock);return}
     const at=position(target);
     const goal=id===119?offsetSkillPoint(at,{x:-direction.y,y:direction.x},24):offsetSkillPoint(at,direction,-16);
     relocate(actor,goal,clock);
     const hit=strike(cast,target,clock);
     if(id===106&&!hit)hurt(actor,actor,Math.floor(actor.max*.5),clock);
     if(id===42&&hit&&heal(actor,(hit.damageDealt??0)*.5,clock,actor,cast.move.name)>0)relocate(actor,start,clock);
     return;
   }
   if(movementDash.has(id))return;
   if(spec.shape.kind==='chain'){chain(cast,clock);return}
   const zone=zoneRules[id];
   if(zone){
     if(id===71)actor.skillBasicAim={kind:'trap',point:aim,radius:spec.shape.radius,until:clock+30};
     const hasDirect=id===126||id===136;
     if(hasDirect)standard(cast,clock);
     addZone(cast,clock,origin,aim,direction,spec.shape,zone,hasDirect?new Set([target]):undefined);
     return;
   }
   standard(cast,clock);
   if(id===6)addZone(cast,clock,origin,aim,direction,{kind:'line',length:150,width:30},
     {duration:20,status:'burn',chance:.1,laterEntrants:true},new Set(cast.areaHits.map(hit=>hit.target)));
 }

 function dashImpact(cast,unit,clock,index){
   const {skillId:id,origin,direction}=cast.fieldCast;
   const part=strike(cast,unit,clock,{scale:id===85&&index>0?.5:1,splash:index>0});
   if(part&&id===128)pushSide(cast,unit,clock,origin,direction);
   if(part&&id===130)knock(unit,cast,clock,30,origin,direction);
 }
 function finishDash(cast,clock){
   if([59,128].includes(cast.fieldCast.skillId)){
     const peak=Math.max(0,...cast.areaHits.map(part=>part.damageDealt??0));
     hurt(cast.actor,cast.actor,Math.floor(peak/3),clock);
   }
 }
 return {release,preview,branchBasicImpact:branches.basicImpact,advance,onDeath,dashImpact,finishDash,clear(){branches.clear();for(const zone of zones)zone.view?.remove()}};
}
