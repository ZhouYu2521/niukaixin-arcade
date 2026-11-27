// Timings in tenths of a battle second, on the same clock as movement and hits.
import {families} from './kanto/families.js';
const parents=new Map(Object.entries(families).flatMap(([id,f])=>(f.next?.slice(1)??[]).map(child=>[child,Number(id)])));
const rank=v=>parents.has(parents.get(v.id))?3:parents.has(v.id)?2:1;
const cycle={
 'Crystal Guard':[80,80],'Starlight Paladin':[50,100],
 'Cackle Shaman':[40,80], 'Pack Chief':[40,90], 'Space Assassin':[50,50],
 'Crescent Raider':[40,80], 'Space Guardian':[30,60], 'Space Wizard':[50,80],
 'Lizard Warlord':[80,80], 'Lizard Shaman':[40,70], 'Lizard Brute':[60,60],
 'High Demon':[50,50], 'Hell Enforcer':[60,60]
};
const demons=new Set(['Imp','Ember Imp','Rascal Imp','Clawed Demon','High Demon','Hell Warden','Hell Witch','Hell Enforcer','Demon Lord','Succubus']);
const explosionPower={'Imp':30,'Ember Imp':34,'Rascal Imp':38,'Clawed Demon':65,'Hell Enforcer':110,'Succubus':55};
const gnoll=u=>/Gnoll|Hyena/.test(u.id)||['Cackle Shaman','Wasteland Warrior','Pack Chief','Blood Assassin'].includes(u.id);
const alive=u=>u&&u.hp>0&&!u.entering&&!u.statue&&!u.meltUntil&&!u.skillHidden;
const direct=h=>!h.skill&&!h.imprint&&!h.itemEffect&&!h.branchSecondary&&!h.selfHit;
const power=u=>Math.sqrt(Math.max(0,u.max*u.attack/(u.delay/10+.08)));
const random=list=>list[Math.floor(Math.random()*list.length)];
export function campaignRosterSkills(foes,team,api){
 let now=0,last=0,roarEnd=0;
 const thefts=new Map();
 const jobs=[],pools=[],dead=new WeakSet(),queued=new Map();
 const states=new Map();
 const near=(u,list)=>list.filter(alive).sort((a,b)=>api.distance(u,a)-api.distance(u,b));
 const later=(u,delay,run)=>jobs.push({u,time:now+delay,run});
 const damage=(u,v,m,label)=>alive(v)&&api.damage(u,v,m,label,now);
 const cast=(u,label,clip='attack2')=>{api.signal(u,label,clip);api.enemySkill?.(u,now)};
 const lock=(u,time)=>{u.stunUntil=Math.max(u.stunUntil||0,now+time)};
 const move=(u,p,bank)=>api.relocate(u,p,bank);
 function use(u,s,allies,enemies){
   const a=allies[0],position=api.position;
   switch(u.id){
   case 'Crystal Guard':{
     if(alive(u.wall)||!enemies.some(v=>v!==u&&!v.wallOwner)||!allies.some(v=>api.upper(v)===api.upper(u)))return;
     cast(u,'水晶屏障');lock(u,3.3);
     later(u,3.3,()=>{const p=position(u),dir=u.view?.facing??-1;
       const w=api.spawn('Crystal Wall',{x:p.x+dir*85,y:p.y},u);
       w.wallOwner=u;w.wallFacing=dir;w.noBaseDamage=true;w.wallEnd=now+60;u.wall=w;u.campaignCasting=true;
     });break;
   }
   case 'Starlight Paladin':{
     const candidates=allies.filter(v=>rank(v)>1&&!thefts.has(v)&&!v.equipmentMount);
     const highest=Math.max(...candidates.map(rank));const v=random(candidates.filter(v=>rank(v)===highest));if(!v)return;
     cast(u,'星光窃取');later(u,4+api.distance(u,v)/17,()=>{if(!alive(v)||thefts.has(v)||api.cleanse?.(v,now,'theft'))return;
       const current=families[v.id].stats,prior=families[parents.get(v.id)].stats;
       const hp=prior[0]/current[0],atk=(prior[1]+prior[3])/(current[1]+current[3]),rate=(1.8-1.34*Math.exp(-prior[5]/69))/(1.8-1.34*Math.exp(-current[5]/69));
       v.max*=hp;v.hp*=hp;v.attack*=atk;v.delay/=rate;v.starTheft=true;thefts.set(v,{hp,atk,rate,end:now+40});
     });break;
   }
   case 'Cackle Shaman':{
     if(!a)return;
     const v=allies.reduce((a,b)=>power(a)>=power(b)?a:b);
     cast(u,'诅咒人偶','attack3');lock(u,5);
     later(u,15,()=>{if(alive(v)){damage(u,v,1.4,'诅咒人偶');v.curseBlindUntil=now+8}});
     break;
   }
   case 'Pack Chief':
     if(!a)return;
     cast(u,'狩猎号令','attack3');lock(u,6);
     later(u,6,()=>{for(const v of [u,...enemies.filter(v=>v!==u&&gnoll(v))].slice(0,5))v.huntingCommand=true});
     break;
   case 'Gnoll Berserker':
     if(s.used||u.hp>u.max*.5)return;
     s.used=true;cast(u,'狂暴震击','attack3');lock(u,10);
     later(u,7.2,()=>{for(const v of near(u,team).filter(v=>api.distance(u,v)<=60).slice(0,3)){damage(u,v,1.2,'狂暴震击');api.push(v,u,12)}});
     break;
   case 'Cave Devourer':{
     if(s.used||u.hp>u.max*.5)return;
     const food=enemies.filter(v=>v!==u&&!v.boss&&v.id!==u.id&&!v.wallOwner);
     const v=food.filter(v=>api.distance(u,v)<=55).sort((a,b)=>(api.enemyPower?.(a)??power(a))-(api.enemyPower?.(b)??power(b)))[0];
     if(!v){u.devourTarget=food[0];return}
     delete u.devourTarget;s.used=true;cast(u,'虚空吞噬');lock(u,9);
     later(u,4.5,()=>{if(!alive(v)){s.used=false;return}const p=api.enemyPower?.(v)??power(v);
       v.hp=0;v.devoured=true;if(v.view?.el)v.view.el.hidden=true;
       api.heal(u,Math.round(u.max*(p<100?.04:p<300?.06:p<600?.08:p<1000?.1:.12)),now)});
     break;
   }
   case 'Space Assassin':{
     const v=allies.find(v=>api.upper(v)!==api.upper(u)&&api.distance(u,v)<=140);
     if(!v)return;
     cast(u,'裂隙手里剑');lock(u,8);later(u,7.7,()=>damage(u,v,.7,'裂隙手里剑'));break;
   }
   case 'Space Guardian':
     cast(u,'星光守护');lock(u,16.8);later(u,8.4,()=>{u.starGuardUntil=now+25});break;
   case 'Crescent Raider':
     cast(u,'新月乱舞','attack3');u.flurryUntil=now+20;lock(u,20);break;
   case 'Space Wizard':{
     const up=random(allies.filter(api.upper)),down=random(allies.filter(v=>!api.upper(v)));
     if(!up||!down)return;
     cast(u,'空间交换');lock(u,24.6);later(u,6.6,()=>{
       if(!alive(up)||!alive(down))return;
       const p=position(up),q=position(down);lock(up,18);lock(down,18);
       later(null,9,()=>{if(alive(up)&&alive(down)){move(up,q,'lower');move(down,p,'upper')}});
     });break;
   }
   case 'Hell Enforcer':{
     const v=allies.filter(v=>api.distance(u,v)<=100).at(-1);if(!v)return;
     cast(u,'地狱处决');lock(u,17.4);
     later(u,6,()=>{if(!alive(v))return;api.approach(u,v);lock(v,11.4);
       for(let i=0;i<6;i++)later(u,2.9+1.5*i,()=>damage(u,v,.4,'地狱处决'))});break;
   }
   case 'High Demon':{
     cast(u,'恶魔驱策');lock(u,5.6);later(u,2.4,()=>{for(const v of near(u,foes).filter(v=>v!==u&&demons.has(v.id)&&api.distance(u,v)<=35).slice(0,2)){
       const p=position(v);move(v,{x:p.x+(v.view?.facing??-1)*95,y:p.y});
     }});break;
   }
   case 'Lizard Warlord':
     if(!a)return;
     cast(u,'沼泽咆哮');later(u,7.1,()=>{roarEnd=now+40});break;
   case 'Lizard Shaman':{
     if(!a)return;
     const score=v=>allies.filter(q=>api.distance(v,q)<=54).length;
     const v=allies.reduce((x,y)=>score(x)>=score(y)?x:y);
     cast(u,'泥沼种子');later(u,4,()=>{if(!alive(v))return;
       const own=pools.filter(p=>p.owner===u);if(own.length>=2)pools.splice(pools.indexOf(own[0]),1);
       pools.push({owner:u,point:position(v),end:now+50})});break;
   }
   case 'Lizard Brute':{
     if(!a||api.distance(u,a)>api.reach(u))return;
     cast(u,'泥沼驱赶');lock(u,5);later(u,4,()=>{if(!alive(a))return;
       const p=api.nearestMarsh?.(a);damage(u,a,p?1:1.3,'泥沼驱赶');if(p)move(a,p)});break;
   }
   case 'Greatsword Rider':{
     if(!a||s.used||!u.inMarsh)return;
     s.used=true;cast(u,'跃出泥沼');lock(u,13);
     const p=position(u),q=position(a),d=api.distance(u,a)||1,scale=Math.min(1,76/d);
     later(u,13,()=>{move(u,{x:p.x+(q.x-p.x)*scale,y:p.y+(q.y-p.y)*scale});
       const v=near(u,team)[0];if(v&&api.distance(u,v)<=65)damage(u,v,1.3,'跃出泥沼')});break;
   }
   default:return;
   }
   return true;
 }
 function tick(clock){
   now=clock;const dt=now-last;last=now;
   for(const [v,s] of thefts)if(now>=s.end){v.max/=s.hp;v.hp/=s.hp;v.attack/=s.atk;v.delay*=s.rate;delete v.starTheft;thefts.delete(v)}
   for(const w of foes)if(w.wallOwner&&!w.shattered&&(w.hp<=0||now>=w.wallEnd)){
     w.hp=0;w.shattered=true;if(w.view?.el)w.view.el.hidden=true;
     w.wallOwner.campaignCasting=false;
     for(const v of near(w,team).filter(v=>api.distance(w,v)<=35).slice(0,2))later(null,3,()=>damage(w.wallOwner,v,.6,'水晶碎片'));
   }
   for(const u of [...foes,...team]){
     if(u.hp>0||u.deathElapsed===undefined||u.devoured||dead.has(u))continue;
     dead.add(u);
     if(foes.includes(u)){
       if(explosionPower[u.id])later(null,2.5,()=>{api.explosionStarted?.(u,now);
         for(const v of [...team,...foes].filter(alive))if(api.impContact(u,v))api.damage(u,v,1,'恶魔自爆',now,api.nativeDamage(u,v,explosionPower[u.id]))});
       if(u.id==='Greatsword Rider')api.spawn('Crimson Raptor',api.position(u),u);
       if(demons.has(u.id))for(const lord of foes.filter(v=>alive(v)&&v.id==='Demon Lord')){
         if((lord.dominion??0)>=5)continue;
         lord.dominionBase??={hp:lord.max,attack:lord.attack};lord.dominion=(lord.dominion??0)+1;
         const old=lord.max;lord.max=Math.round(lord.dominionBase.hp*(1+.05*lord.dominion));lord.hp+=lord.max-old;
         lord.attack=lord.dominionBase.attack*(1+.07*lord.dominion);
         if(lord.view?.pic?.parentElement)lord.view.pic.parentElement.style.scale=String(1+.08*lord.dominion);
         cast(lord,'恶魔统御');
       }
     }else{
       const witch=near(u,foes).filter(v=>v.id==='Hell Witch').sort((a,b)=>(queued.get(a)?.length??0)-(queued.get(b)?.length??0))[0];
       if(witch){if(!queued.has(witch))queued.set(witch,[]);queued.get(witch).push(api.position(u))}
     }
   }
   for(const [u,q] of queued)if(alive(u)&&q.length&&!u.performingAction&&!(u.stunUntil>now)){
     const point=q.shift();cast(u,'灵魂掳掠','attack3');lock(u,12);
     later(u,6,()=>api.spawn('Imp',point,u));
   }
   for(const u of foes){
     if(!alive(u)||u.stunUntil>now||u.sleepUntil>now||u.flinchUntil>now)continue;
     if(u.id==='Deceiver'&&u.unmaskAt&&now>=u.unmaskAt&&!u.unmasked){
       u.unmasked=true;u.attack*=1.25;cast(u,'揭开兜帽');api.unmask?.(u);
     }
     if(u.id==='Lizard Guard'&&u.marshOpening&&!u.guardFinished){
       const v=near(u,team)[0];
       if(u.inMarsh){
         u.guardSeeking=false;u.guardSettled=true;
         u.guardWait=v&&api.distance(u,v)<=55?0:(u.guardWait??0)+dt;
         if(u.guardWait>=10){u.guardFinished=true;u.guardSettled=false}
       }else if(!u.performingAction){
         const p=api.nearestMarsh?.(u,Infinity);
         if(p){const q=api.position(u),dist=Math.hypot((q.x-p.x)/2.5,q.y-p.y);
           const step=Math.min(1,u.speed*.45*dt/10/(dist||1));move(u,{x:q.x+(p.x-q.x)*step,y:q.y+(p.y-q.y)*step});u.guardSeeking=true;
           if(dist<(u.seekBest??Infinity)-2){u.seekBest=dist;u.seekStall=0}else u.seekStall=(u.seekStall??0)+dt;
           if(u.seekStall>30){u.guardSeeking=false;u.guardFinished=true}
         }else{u.guardFinished=true;u.guardSeeking=false}
       }
     }
     const cfg=cycle[u.id];
     if(!cfg&&!['Gnoll Berserker','Cave Devourer','Greatsword Rider'].includes(u.id))continue;
     if(!states.has(u))states.set(u,{time:0,next:cfg?.[0]??0});
     const s=states.get(u);s.time+=dt;
     if(s.used||s.time<s.next||u.performingAction)continue;
     if(use(u,s,near(u,team),near(u,foes))&&cfg)s.next=s.time+cfg[1];
   }
   for(const job of jobs.filter(j=>j.time<=now)){
     jobs.splice(jobs.indexOf(job),1);if(!job.u||alive(job.u))job.run();
   }
   for(let i=pools.length-1;i>=0;i--)if(pools[i].end<=now)pools.splice(i,1);
   if(!pools.length&&roarEnd<=now)return;
   for(const u of [...team,...foes].filter(alive)){
     const p=api.position(u);
     if(pools.some(m=>((p.x-m.point.x)/42.5)**2+((p.y-m.point.y)/15)**2<=1)){u.inMarsh=true;u.campaignMarsh=u.id!=='Lizard Guard'}
     if(roarEnd>now&&u.inMarsh&&!u.enemy)u.marshSkillLock=now+.2;
   }
 }
 function before(h){
   const {actor:u,target:v,move,clock}=h;
   if(!u)return 1;
   if(v.id==='Deceiver'&&!v.unmasked&&!u.enemy){
     v.unmaskAt??=clock+30;
     if(direct(h)&&Math.random()<.35)return 0;
   }
   if(u.id==='Deceiver')u.unmaskAt??=clock+30;
   if(!u.enemy&&v.enemy&&!v.wallOwner&&foes.some(w=>w.wallOwner&&alive(w)&&api.upper(w)===api.upper(v)&&(v===w.wallOwner||(api.position(v).x-api.position(w).x)*w.wallFacing < -5)))return 0;
   if(v.starGuardUntil>clock&&api.upper(u)!==api.upper(v)&&move.rangeMode==='projectile')return 0;
   if(v.flurryUntil>clock&&direct(h)){
     const other=random(team.filter(t=>alive(t)&&api.upper(t)!==api.upper(v)));
     if(move.rangeMode==='projectile'&&other)api.damage(v,other,1,'新月反射',clock,Math.round(h.amount*.4));return 0;
   }
   if(u.curseBlindUntil>clock&&!h.imprint&&!h.itemEffect&&!h.selfHit&&!h.ailment)return 0;
   if(direct(h)&&u.id==='Blood Assassin'&&!u.bloodScentUsed){
     u.bloodScentUsed=true;
     const bonus=u.huntingCommand?1.96:1.4;u.huntingCommand=false;return bonus;
   }
   if(direct(h)&&u.huntingCommand&&move.rangeMode!=='projectile'){u.huntingCommand=false;return 1.4}
   return 1;
 }
 function after(h){
   if(!direct(h))return;
   const {actor:u,target:v}=h;
   if(u.id==='Lizard Guard')u.marshOpening=true;
   if(u.id==='Cave Basilisk'&&!(u.sweepReady>now)&&Math.random()<.2){
     u.sweepReady=now+30;
     for(const target of [v,...near(v,team).filter(t=>t!==v&&api.distance(v,t)<=55).slice(0,2)])api.push(target,u,25);
   }
   if(u.id==='Demon Lord'&&u.dominion>=3)for(const other of near(v,team).filter(t=>t!==v&&api.distance(v,t)<=35).slice(0,2))damage(u,other,(u.dominion+1)/10,'统御溅射');
   if(u.id==='Starlight Paladin'&&!(u.starPushReady>now)&&Math.random()<.25){u.starPushReady=now+25;api.push(v,u,48)}
   if(u.id==='Space Cavalry'&&!u.gravityChecked){
     u.gravityChecked=true;const upper=api.upper(u),same=team.filter(v=>alive(v)&&api.upper(v)===upper).length;
     if(same>team.filter(alive).length-same){const p=api.position(u);cast(u,'重力跃迁');lock(u,10.5);later(u,10.5,()=>move(u,{x:p.x,y:1010-p.y},upper?'lower':'upper'))}
   }
   if(u.id==='Rascal Imp'){
     const p=api.position(u),q=api.position(v);
     const other=near(v,team).find(t=>{const r=api.position(t);return t!==v&&api.distance(v,t)<=48&&(r.x-q.x)*(q.x-p.x)+(r.y-q.y)*(q.y-p.y)>0});
     if(other)damage(u,other,.6,'贯穿');
   }
 }
 return {tick,before,after,pending:()=>jobs.some(j=>!j.u&&j.time>now)};
}
