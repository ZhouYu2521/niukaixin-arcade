import {OriginalEndlessCombat,endlessDoorPicks,endlessEnemyScale,decorateEndlessEnemy,decorateEndlessWave,endlessDoorGold,endlessDoorEssence,chooseEndlessDoor,createEndlessDoorOffer} from './endless-rules.js';
const tribes={deep:'深渊',blood:'血族',frost:'霜冻',ash:'灰烬',venom:'剧毒',royal:'王族',shadow:'暗影',sand:'流沙'};
export const endlessContext=state=>({stage:state.stage,wave:{id:state.round},endless:state.endless});
export function prepareEndlessEnemies(state,enemies,host){
  const context=endlessContext(state),[hp,attack]=endlessEnemyScale(context);
  const mapped=new WeakMap();
  function actor(unit){
    if(mapped.has(unit))return mapped.get(unit);
    const result={
      unit,side:unit.enemy?'enemy':'ally',isBoss:unit.boss,distance:host.range(unit),
      get alive(){return unit.hp>0},get dying(){return unit.hp<=0},
      get x(){return host.position(unit).x/2.5},get y(){return host.position(unit).y},
      get maxhp(){return unit.max},set maxhp(n){unit.max=n},
      get hp(){return unit.hp},set hp(n){unit.hp=n},
      get dmg(){return unit.attack},set dmg(n){unit.attack=n},
      get speed(){return unit.speed},set speed(n){unit.speed=n},
      get atkPeriod(){return unit.delay/10},set atkPeriod(n){unit.delay=n*10}
    };
    mapped.set(unit,result);return result;
  }
  const seen=state.endless.seen??={};
  const hooks={
    markSeen(category,stage,key){(seen[category]??={})[key]=true},
    applyLook(){},random:Math.random,overtimeHealMultiplier:()=>1,
    isDirectDamage:(source,metadata)=>!metadata.indirect,
    damage:(target,amount,source,meta)=>host.damage(target.unit,amount,source.unit,meta),
    slow:(target,key,fraction,seconds)=>host.slow(target.unit,fraction,seconds),
    spawnSplit:(source,count,fraction)=>host.spawn(source.unit,count,fraction)
  };
  const native=new OriginalEndlessCombat(hooks);
  const actors=enemies.map((unit,index)=>{
    unit.hp=unit.max=Math.max(1,Math.round(unit.max*hp));unit.attack*=attack;
    const entry=actor(unit);decorateEndlessEnemy(context,entry,index+1,hooks);return entry;
  });
  decorateEndlessWave(context,actors,hooks);
  for(const entry of actors)if(entry.endlessElite)entry.unit.name+=' · 精英';
  return {
    incoming(hit){
      const target=actor(hit.target),source=actor(hit.actor);
      const indirect=!!(hit.conditionTick||hit.seedTick||hit.itemEffect||hit.imprint||hit.indirect);
      const n=target.side==='enemy'?native.modifyDamageToEnemy(context,target,source,hit.amount,{indirect}):native.modifyDamageToAlly(context,target,source,hit.amount);
      return Math.max(0,Math.round(n));
    },
    tick(dt,team,foes){
      context.allies=team.map(actor);context.enemies=foes.map(actor);
      for(const entry of context.enemies)native.updateEnemy(context,entry,dt);
      native.updateWorld(context,dt);
      for(const unit of team)unit.endlessHealFactor=native.healMultiplier(actor(unit));
    },
    death(unit){if(unit.enemy)native.onEnemyDeath(context,actor(unit))},
    gold:()=>native.takeWaveGold(context)
  };
}
export function showEndlessDoor(state,{dialog,choice,store,render,close,core}){
  const context=endlessContext(state),cards=state.fateStones?.cards??[],eligible=[3,2].filter(n=>cards[n-1]?.phase==='quest'),offer=createEndlessDoorOffer(context,eligible);
  if(!offer)return;
  store();
  dialog('无尽之门 · 深度 '+offer.depth,()=>{
    for(const [index,door] of offer.doors.entries()){
      const amount=door.reward==='gold'?endlessDoorGold(door.depth):endlessDoorEssence(door.depth);
      const reward=door.reward==='gold'?amount+' 金币':door.reward==='essence'?amount+' 水晶':door.reward==='fate'?'完成命运石任务':'核心三选一 ×'+endlessDoorPicks(door.depth);
      const tribe=tribes[door.body]+(door.gear!==door.body?' / '+tribes[door.gear]:'');
      const key=choice(tribe+'　'+reward,()=>{
        const previous={endless:structuredClone(state.endless),coins:state.coins,crystals:state.crystals,turns:state.turns,endlessCorePicks:state.endlessCorePicks};
        const stoneBackup=cards.map(card=>card&&structuredClone(card));
        const completedBackup=structuredClone(state.fateStones?.completed);
        if(!chooseEndlessDoor(context,index+1))return;
        if(door.reward==='gold')state.coins+=amount;
        else if(door.reward==='essence')state.crystals+=amount;
        else if(door.reward==='fate'){
          let granted=false;
          for(const n of door.cards??[door.card]){
            const card=cards[n-1];
            if(card?.phase!=='quest'||!card.quest)continue;
            card.quest.current=card.count=card.quest.target;card.quest.completed=true;
            card.completedWave=card.quest.completedWave=state.round-1;card.phase='ready';
            (state.fateStones.completed??={})[card.quest.id]=state.round-1;granted=true;
          }
          if(!granted)state.crystals+=amount;
        }else{state.endlessCorePicks=(state.endlessCorePicks??0)+endlessDoorPicks(door.depth);state.turns=0}
        if(!store()){
          Object.assign(state,previous);context.endless=state.endless;
          cards.splice(0,cards.length,...stoneBackup);
          if(state.fateStones)state.fateStones.completed=completedBackup;
          const status=document.createElement('p');status.role='status';status.textContent='选门进度保存失败，请重试。';
          document.querySelector('#panel-body').append(status);return;
        }
        close();render();if(door.reward==='core')core();
      });
      key.classList.add('door-choice');
      const name=document.createElement('strong');name.textContent=tribe;
      const prize=document.createElement('span');prize.textContent=reward;
      key.replaceChildren(name,prize);
    }
  });
}
