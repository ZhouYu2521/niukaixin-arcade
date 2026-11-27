import {effectiveAttack} from './forest-stats.js?v=move-category-1';
// Timing values below use the combat clock, in tenths of a second.
export const lateEquipmentKeys=[
  'CrownOfBlades','WoodenWatchtower','PeddlersPack','PursuitWedge','RetaliationSigil',
  'WastelandCamel','AncientBoomerang','DemonPact','BlastShield','GaleSword'
];

export const rosterFighter=u=>!u.enemy&&!u.equipmentDecoy&&!u.equipmentGolem&&!u.summonOwner;
const free=(u,clock)=>u.hp>0&&!u.statue&&!u.meltUntil&&!u.equipmentTransit&&!u.skillHidden&&
  !u.caveStone&&!u.piperCharm&&!(u.stunUntil>clock||u.flinchUntil>clock||u.sleepUntil>clock);

export function createLateEquipment(value,{distance,targetable,allowed,inReach,melee,activeSkill,launch,damage,bladeView,pulse}){
  const crownRatio=value('CrownOfBlades','bladeDamage');
  const galeRatio=value('GaleSword','atkRatio');
  const boomRatio=value('AncientBoomerang','atkRatio');
  const boomEvery=value('AncientBoomerang','every');
  const sigilCooldown=value('RetaliationSigil','triggerCooldown')*10;
  const pact=value('DemonPact','hpCost');
  const wedge=value('PursuitWedge','attackSpeedBonus');
  let crown,blades=[],sigilReady=0,crownTime=0,previousTick=0;
  const counts=new WeakMap(),galeReady=new WeakMap();
  const ready=(u,clock)=>!u.performingAction&&free(u,clock);
  const engaged=(u,foes)=>foes.some(v=>targetable(v)&&allowed(u,v)&&inReach(u,v));
  const galeTarget=(u,foes)=>foes.filter(v=>targetable(v)&&distance(u,v)<=150)
    .sort((a,b)=>distance(u,a)-distance(u,b))[0];


  return {
    begin(team){
      const live=team.filter(rosterFighter);
      for(const u of live){
        if(wedge)u.pursuitWedge=wedge;
        if(galeRatio&&melee(u))galeReady.set(u,40);
      }
      if(pact){
        const chosen=live.filter(activeSkill).sort((a,b)=>b.attack-a.attack).slice(0,2);
        for(const u of chosen){u.skillReady=0;u.demonPact=pact}
        if(chosen.length)pulse('DemonPact');
      }
      if(crownRatio&&live.length){
        crown=live.reduce((a,b)=>a.level>=b.level?a:b);
        blades=[{ready:15},{ready:16.5}];
        pulse('CrownOfBlades');
      }
    },
    enemySkill(enemy,team,clock){
      if(!sigilCooldown||clock<sigilReady||!enemy.enemy||!targetable(enemy))return;
      const owner=team.filter(u=>rosterFighter(u)&&u.hp>0&&activeSkill(u))
        .sort((a,b)=>b.attack-a.attack)[0];
      if(!owner)return;
      owner.retaliationPending=(owner.retaliationPending??0)+1;
      if(!owner.performingAction)owner.next=Math.min(owner.next,clock);
      sigilReady=clock+sigilCooldown;
      pulse('RetaliationSigil');
    },
    castCost(actor){
      if(!actor.demonPact)return 0;
      const amount=Math.min(Math.max(0,actor.hp-1),Math.round(actor.hp*actor.demonPact));
      delete actor.demonPact;
      actor.hp-=amount;
      return amount;
    },
    basicLaunched(hit,clock){
      const {actor,target,move}=hit;
      if(!boomRatio||!boomEvery||!rosterFighter(actor)||hit.skill||hit.selfHit||hit.imprint||
         move?.rangeMode!=='projectile'||!target)return;
      const count=(counts.get(actor)??0)+1;
      counts.set(actor,count%boomEvery);
      if(count===boomEvery)launch('boomerang',actor,target,Math.round(effectiveAttack(actor)*boomRatio),clock);
    },
    tick(team,foes,clock,swing){
      const elapsed=Math.max(0,clock-previousTick);
      previousTick=clock;
      const crownActive=crown&&free(crown,clock);
      if(crownActive)crownTime+=elapsed;
      if(crown)for(const [index,blade] of blades.entries()){
        const eligible=v=>targetable(v)&&allowed(crown,v)&&distance(crown,v)<=65;
        if(crown.hp<=0){bladeView(crown,index,null,0,true);continue}
        if(crownActive){
          if(blade.attack){
            if(!blade.attack.hit&&crownTime+1e-7>=blade.attack.start+1.8){
              blade.attack.hit=true;
              if(eligible(blade.attack.target))damage(crown,blade.attack.target,Math.round(effectiveAttack(crown)*crownRatio),clock,'护卫剑');
            }
            if(crownTime+1e-7>=blade.attack.start+6)delete blade.attack;
          }
          if(!blade.attack&&crownTime+1e-7>=blade.ready){
            const candidates=foes.filter(eligible).sort((a,b)=>distance(crown,a)-distance(crown,b));
            const other=blades[1-index].attack?.target??blades[1-index].last;
            const target=candidates.find(u=>u!==other)??candidates[0];
            if(target){
              blade.attack={target,start:crownTime};blade.last=target;blade.ready=crownTime+15;
            }
          }
        }
        bladeView(crown,index,blade.attack?.target,blade.attack?Math.min(1,(crownTime-blade.attack.start)/6):0);
      }

      if(!galeRatio)return;
      for(const u of team){
        if(!galeReady.has(u)||clock<galeReady.get(u)||!ready(u,clock))continue;
        if(engaged(u,foes))continue;
        const target=galeTarget(u,foes);
        if(!target)continue;
        galeReady.set(u,clock+40);
        swing(u,target,{
          pending:(now,current)=>free(u,now)&&!engaged(u,current),
          cancel:now=>galeReady.set(u,now+1),
          release(now,current){
            const recipient=targetable(target)&&distance(u,target)<=150?target:galeTarget(u,current);
            if(recipient)launch('gale',u,recipient,Math.max(1,Math.round(effectiveAttack(u)*galeRatio)),now);
          }
        });
      }
    }
  };
}

export function pursuitFactor(unit,target,clock){
  return unit.pursuitWedge&&target?.passThrough&&target.pursuing&&target.hp>0&&
    !(target.rootedUntil>clock||target.stunUntil>clock||target.sleepUntil>clock||
      target.flinchUntil>clock||target.retreatMotion)?1+unit.pursuitWedge:1;
}

export function mountStats(kind,unit,value){
  if(kind==='tower'){
    const range=value('WoodenWatchtower','rangeBonus');
    return range?{kind,range,hp:Math.max(1,Math.round(unit.max*.6)),speed:1,attack:1}:undefined;
  }
  const ratio=value('WastelandCamel','camelHpRatio');
  if(!ratio)return;
  return {kind,hp:Math.max(1,Math.round(unit.max*ratio)),range:0,
    speed:1+value('WastelandCamel','speedBonus'),attack:1+value('WastelandCamel','atkBonus')};
}

export function installMount(unit,kind,value){
  const mount=mountStats(kind,unit,value);
  if(!mount)return;
  unit.equipmentMount=mount;
  unit.speed*=mount.speed;unit.attack*=mount.attack;
  return mount;
}

export function absorbMount(unit,amount,hit){
  const mount=unit.equipmentMount;
  if(!mount?.hp||amount<=0||hit.selfHit||hit.actor===unit||
     mount.kind==='camel'&&(hit.conditionTick||hit.seedTick))return amount;
  const absorbed=Math.min(amount,mount.hp);
  mount.hp-=absorbed;
  hit.absorbed=(hit.absorbed??0)+absorbed;
  unit.onMountHit?.(mount,hit.clock);
  if(!mount.hp){
    unit.attack/=mount.attack;unit.speed/=mount.speed;
    delete unit.equipmentMount;
  }
  return amount-absorbed;
}

export function explosionDamage(value,target,amount){
  const ratio=target.enemy?1+value('BlastShield','enemyBonus'):1-value('BlastShield','allyCut');
  return Math.round(amount*ratio);
}
