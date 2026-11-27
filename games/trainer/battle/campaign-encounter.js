import {campaignRosterSkills} from './campaign-roster-skills.js';
import {specialEnemies} from './campaign-special-enemies.js?v=all-equipment-1';
// Battle clock uses tenths of a second. Each scheduled cast owns its effects until wave end.
const casts={
 Gazer:['压制凝视',60,60,130],
 'Eye Warlock':['击退魔眼',30,60,180],
 'Wasteland Warrior':['撕咬',30,50,55],
 'Clawed Demon':['利爪飞扑',60,60,80],
 Succubus:['魅惑',70,70,45],
 'Space Knight':['破阵冲击',70,70,90],
 'Space Hunter':['重力箭',40,70,155],
 Beholder:['凝视',40,40,160],
 'Venom Maw':['毒液喷吐',30,60,130],
 'Cave Basilisk':['石化凝视',40,80,140],
 Dunefang:['血月斩',35,60,150],
 Bloodtail:['吸血刺',40,70,60],
 'Wasteland Piper':['荒原旋律',50,120,Infinity],
 'Dragonkin Shaman':['沸腾泥沼',70,70,Infinity],
 'Spine Tyrant':['逆刺甲壳',70,70,Infinity],
 'Razorscale Elder':['刀鳞暴雨',50,90,165],
 'Dark Lord':['恐惧重击',40,60,65],
 'Skeleton Dragon':['灵魂逆流',30,60,60],
 'Doom Dragon':['毁灭灼烧',40,70,65],
 'Twin Star Lords':['双星屏障',60,120,Infinity],
 'Star Judge':['星之天平',70,70,Infinity],
 'Cosmic Sovereign':['宇宙重压',60,100,Infinity]
};
const living=u=>u.hp>0&&!u.entering&&!u.statue&&!u.meltUntil;
const paused=(u,t)=>u.sleepUntil>t||u.flinchUntil>t||u.stunUntil>t;
const hold=(u,t)=>{u.stunUntil=Math.max(u.stunUntil||0,t)};
const releaseDelay={Beholder:3,Dunefang:4,Bloodtail:2.4,'Dark Lord':3.2,'Doom Dragon':3.2,'Skeleton Dragon':2.4,'Dragonkin Shaman':4.8};
const direct=hit=>!hit.skill&&!hit.imprint&&!hit.selfHit&&!hit.branchSecondary&&!hit.itemEffect;
export function createCampaignEncounter(foes,team,api){
 const roster=campaignRosterSkills(foes,team,api);
 const special=specialEnemies(foes,team,api);
 const casters=foes.filter(u=>casts[u.id]);
 const matrons=foes.filter(u=>u.id==='Bat Matron');
 const twins=casters.filter(u=>u.id==='Twin Star Lords');
 if(twins.length===2){
   let health=twins[0].hp;
   for(const unit of twins){
     Object.defineProperty(unit,'hp',{enumerable:true,configurable:true,get:()=>health,set:value=>{health=Math.max(0,value)}});
   }
   twins[1].sharedHealthWith=twins[0];
 }
 const next=new Map(casters.map(b=>[b,casts[b.id][1]+(b.sharedHealthWith?60:0)]));
 const scheduled=[];
 let now=0;
 const later=(source,delay,run)=>scheduled.push({source,at:now+delay,run});
 const around=(u,list)=>list.filter(living).sort((a,b)=>api.distance(u,a)-api.distance(u,b));
 const hit=(u,v,mul,label)=>living(u)&&living(v)?api.damage(u,v,mul,label,now):0;
 const heal=(u,amount)=>{if(living(u))api.heal(u,Math.round(amount),now)};
 function cast(u,label,targets){
   const a=targets[0];
   const nearby=(radius,count)=>around(a,targets.filter(v=>v!==a)).filter(v=>api.distance(a,v)<=radius).slice(0,count);
   const area=(count,first,other)=>{hit(u,a,first,label);for(const v of nearby(55,count))hit(u,v,other,label)};
   switch(u.id){
     case 'Gazer':
       if(!api.cleanse?.(a,now,'attack'))a.gazeUntil=now+25;break;
     case 'Eye Warlock':
       hit(u,a,1.3,label);api.push(a,u,22);
       for(const v of around(a,targets.filter(t=>t!==a)).filter(t=>api.distance(a,t)<=45).slice(0,2))hit(u,v,.6,label);
       break;
     case 'Wasteland Warrior':hit(u,a,1.5,label);break;
     case 'Clawed Demon':api.approach(u,a);hit(u,a,1.5,label);break;
     case 'Succubus':if(!api.blockControl?.(a))a.piperCharm={owner:u,end:now+12,next:now};break;
     case 'Space Knight':api.approach(u,a);hit(u,a,1,label);api.push(a,u,25);break;
     case 'Space Hunter':hit(u,a,1,label);if(!api.cleanse?.(a,now,'range'))a.gravityRangeUntil=now+30;break;
     case 'Beholder':
       hit(u,a,1.2,label);slow(a,.2);break;
     case 'Venom Maw': {
       const center=api.position(a);api.bossFx?.puddle(u,center,now);
       hit(u,a,.8,label);
       for(let i=1;i<=4;i++)later(u,i*10,()=>{
         for(const v of team.filter(living).filter(v=>nearPoint(v,center,42)).slice(0,3))hit(u,v,.2,'毒池');
       });
       break;
     }
     case 'Cave Basilisk':
       if(a.petrifyImmune>now)break;
       later(u,10.8,()=>{if(living(a)&&!api.blockControl?.(a)){a.caveStone={owner:u,hits:0,end:now+100};api.signal(a,label)}});
       break;
     case 'Dunefang': {
       const origin=api.position(u),end=api.position(a),dx=(end.x-origin.x)/2.5,dy=end.y-origin.y;
       const length=Math.hypot(dx,dy)||1;
       for(const v of targets.filter(v=>{const p=api.position(v),x=(p.x-origin.x)/2.5,y=p.y-origin.y;return x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)/length<=18}).slice(0,3))hit(u,v,1.25,label);
       break;
     }
     case 'Bloodtail':
       hit(u,a,1.7,label);heal(u,u.max*.05);break;
     case 'Wasteland Piper': {
       const v=targets.reduce((x,y)=>x.attack*x.max/x.delay>=y.attack*y.max/y.delay?x:y);
       later(u,10,()=>{if(living(v)&&!api.blockControl?.(v)){v.piperCharm={owner:u,end:now+30,next:now};api.signal(v,'魅惑')}});
       break;
     }
     case 'Dragonkin Shaman':
       for(const pool of api.marshes(targets).slice(0,2)){
         pool.boilingUntil=now+40;
         for(let i=1;i<=4;i++)later(u,10*i,()=>{
           for(const v of team.filter(living))if(pool.contains(api.position(v)))hit(u,v,.2,label);
         });
       }
       break;
     case 'Spine Tyrant':
       u.spineUntil=now+30;break;
     case 'Razorscale Elder':
       for(let i=0;i<8;i++)later(u,5*i,()=>{
         const victims=around(u,team);
         if(!victims.length)return;
         const v=victims[i%victims.length],p=api.position(v);api.bossFx?.blade(u,p,now);
         later(u,4.5,()=>{for(const other of team.filter(living))if(nearPoint(other,p,12))hit(u,other,.5,label)});
       });
       break;
     case 'Dark Lord':
       hit(u,a,.8,label);api.push(a,u,35);if(!api.blockControl?.(a))hold(a,now+10);break;
     case 'Skeleton Dragon':
       area(2,1.2,.5);a.soulReturn={owner:u,end:now+25,budget:u.max*.25};break;
     case 'Doom Dragon':
       for(const v of [a,...nearby(55,3)])if(hit(u,v,v===a?1.4:.7,label)>0){
         const burn=v.doomBurn={};
         for(let i=1;i<=4;i++)later(u,i*10,()=>{if(v.doomBurn===burn)hit(u,v,.25,label)});
       }
       break;
     case 'Twin Star Lords':
       hold(u,now+35.4);u.barrierFrom=now+3.6;u.barrierUntil=now+33.6;break;
     case 'Star Judge': {
       const upper=targets.filter(v=>api.upper(v)),lower=targets.filter(v=>!api.upper(v));
       const bank=upper.length>lower.length?upper:lower;
       const equal=upper.length===lower.length,upperChosen=bank===upper;
       api.bossFx?.judgment(u,equal?0:upperChosen?-1:1,now);
       hold(u,now+26.4);u.airUntil=now+26.4;
       later(u,17,()=>{if(equal)u.vulnerableUntil=now+30;else for(const v of bank.slice(0,3))if(api.upper(v)===upperChosen)hit(u,v,1.2,label)});
       break;
     }
     case 'Cosmic Sovereign':
       u.pressureUntil=now+30;
       later(u,90/7,()=>{if(living(u)&&now<u.pressureUntil)api.pressureImpact?.()});
       break;
   }
 }
 function nearPoint(v,p,r){
   const q=api.position(v);return Math.hypot((q.x-p.x)/2.5,q.y-p.y)<=r;
 }
 function slow(v,fraction){
   if(api.cleanse?.(v,now,'slow'))return;
   if(!v.eyeSlow)v.eyeSlow={speed:v.speed,fraction:0};
   v.eyeSlow.fraction=Math.max(fraction,v.eyeSlow.fraction);
   v.eyeSlow.end=now+20;v.speed=v.eyeSlow.speed*(1-v.eyeSlow.fraction);
 }
 function tick(clock){
   now=clock;special.tick(clock);roster.tick(clock);
   for(const u of matrons){
     if(!living(u)||!u.view)continue;
     const crisis=u.hp<=u.max*.5&&!u.crisisCall;
     if((now>=25&&!u.firstCall||crisis)&&!(u.bats??[]).some(living)){
       if(crisis)u.crisisCall=true;
       else u.firstCall=true;
       api.enemySkill?.(u,now);
       hold(u,now+7.2);api.signal(u,'呼唤眼蝠');
       later(u,7.2,()=>{u.bats=api.bats(u)});
     }
   }
   for(const u of casters){
     if(!living(u)||u.performingAction||paused(u,now))continue;
     const targets=around(u,team).sort((a,b)=>
       Number(a.equipmentMount?.kind==='tower')-Number(b.equipmentMount?.kind==='tower'));
     if(!targets.length)continue;
     if(u.id==='Venom Maw'&&now>=(u.throwAt??70)&&(u.throws||0)<2&&api.distance(u,targets[0])<=55){
       const a=targets[0];u.throws=(u.throws||0)+1;u.throwAt=now+110;
       api.enemySkill?.(u,now);
       api.signal(u,'吞噬投掷');api.throwFlight?.(u,a,now);hold(a,now+20);hold(u,now+20);u.chewUntil=now+20;
       later(u,20,()=>{if(living(a)){api.push(a,u,65);hit(u,a,.8,'吞噬投掷');hold(a,now+10);
         for(const v of around(a,team.filter(v=>v!==a)).filter(v=>api.distance(a,v)<=55).slice(0,2))hit(u,v,.5,'落地冲击')}});
       continue;
     }
     const [label,,cooldown,range]=casts[u.id];
     if(now<next.get(u)||api.distance(u,targets[0])>range)continue;
     next.set(u,now+cooldown);u.next=Math.max(u.next,now+u.delay);
     api.enemySkill?.(u,now);
     api.signal(u,label);
     const delay=releaseDelay[u.id]??0;
     if(delay){
       hold(u,now+delay);
       later(u,delay,()=>{const alive=targets.filter(living);if(alive.length)cast(u,label,alive)});
     }else cast(u,label,targets);
   }
   for(const task of scheduled.filter(t=>t.at<=now)){
     scheduled.splice(scheduled.indexOf(task),1);
     if(task.source.hp>0)task.run();
   }
   const pressure=casters.some(u=>living(u)&&u.pressureUntil>now);
   const front=pressure?team.filter(living).sort((a,b)=>api.position(b).x-api.position(a).x)[0]:null;
   for(const v of team){
     if(v.eyeSlow?.end<=now){v.speed=v.eyeSlow.speed;delete v.eyeSlow}
     api.bossFx?.pressure(v,pressure&&living(v)&&v!==front,now);
     if(pressure&&living(v)&&v!==front)hold(v,now+.2);
     if(v.caveStone){
       const s=v.caveStone;
       if(s.end<=now||s.hits>=10||s.owner.hp<=0){delete v.caveStone;v.petrifyImmune=now+30}
       else hold(v,now+.2);
     }
     const c=v.piperCharm;
     if(c&&living(v)&&living(c.owner)&&now<c.end){
       hold(v,now+.2);
       const ally=around(v,team.filter(a=>a!==v))[0];
       if(ally&&now>=c.next&&api.distance(v,ally)<=api.reach(v)){c.next=now+v.delay;hit(v,ally,1,'魅惑普攻')}
     }else if(c)delete v.piperCharm;
   }
 }
 function before(hitData){
   const {actor,target,clock,move}=hitData;
   if(target.id==='Shield Gnoll'&&(target.shieldBlocks??0)<2){
     target.shieldBlocks=(target.shieldBlocks??0)+1;return .5;
   }
   if(target.id==='Lizard Guard'&&target.inMarsh)return .8;
   if(direct(hitData)&&actor.soulReturn?.end>clock&&living(actor.soulReturn.owner)){
     const s=actor.soulReturn,amount=Math.min(s.budget,Math.round(hitData.amount*.6),s.owner.max-s.owner.hp);
     heal(s.owner,amount);s.budget-=amount;return 0;
   }
   if(target.spineUntil>clock&&move.rangeMode==='projectile'&&!hitData.campaignMove){
     api.damage(target,actor,.5,'逆刺反射',clock,Math.round(hitData.amount*.5));return 0;
   }
   if(target.airUntil>clock&&move.rangeMode==='body')return 0;
   if(target.barrierFrom<=clock&&clock<target.barrierUntil)return .35;
   if(target.chewUntil>clock)return .65;
   if(target.vulnerableUntil>clock||target.caveStone)return 1.2;
   return actor?.gazeUntil>clock?.8:1;
 }
 function after(h,damage){
   if(damage<=0)return;
   special.after(h,damage);roster.after(h);
   if(h.actor.id==='Observer'&&direct(h))slow(h.target,.2);
   if(h.actor.id==='Beholder'&&direct(h))slow(h.target,.1);
   for(const v of team)if(v.caveStone?.owner===h.target)v.caveStone.hits++;
 }
 return {tick,before:h=>roster.before(h)*before(h),after,pending:()=>special.pending()||roster.pending(),close:special.close};
}
