import {branchShieldFactor} from './forest-branch-rules.js';
import {grantWard,impactWard,healBattleUnit} from './forest-shields.js?v=equipment-1';
import {originalCoreFitsMachine} from './machine-core-models.js';
import {createEcho} from './forest-echo.js';
import {directImprintDefense} from './forest-family-imprints.js?v=move-category-1';
import {combatPosition,currentBasic,inBasicReach,insideMagicCircle,distance} from './forest-combat.js?v=equipment-1';
import {speciesTypes} from './kanto/families.js';
import {moves} from './pokemon-panel-data.js?v=move-category-1';
import {OriginalCoreSelection,originalCoreAvailable} from './OriginalCoreSelection.js';
import {extraEquipmentKeys,oppositeEquipmentLanes} from './forest-equipment.js';
import {lateEquipmentKeys,absorbMount} from './forest-late-equipment.js';
import {OriginalShop,originalItemWeights} from './OriginalShop.js';

const random={unit:Math.random,integer:(min,max)=>min+Math.floor(Math.random()*(max-min+1))};
import {coreKeys,discoverForestCores} from '../upgrades.js';
// Native manual order also determines rounding for Versatile's health increases.
const manuals=[
  ['WarriorTraining','water','水'],['ArcherTraining','fire','火'],
  ['SpearmanTraining','grass','草'],['MageTraining','psychic','超能'],
  ['CavalryTraining','flying','飞行'],['DuelistTraining','dragon','龙']
];
const itemKeys=new Set([...lateEquipmentKeys,...extraEquipmentKeys,...manuals.map(([key])=>key),'SturdyFist','MagicCircle','HealingSpring','RustyBlade','CursedMushroom','RapidFireManual','ShieldManual','NecklaceOfUnity','OverflowingChalice','Spitecap','FirstAid','OathHelm','CrossfireFlare','FrontlineArmor','SturdyShield','BrokenShield','DustCloak','EscapeCloak','HuntingMask','BranchingBloom','Rockfall','VanguardDrum','TenseString','SolitaryOath','ScatterScope','ReapersHourglass','BurningHeart','CommandBanner']);
export const icon=def=>'../original/'+def.icon;
const iconLabels={mouserightsmall:'鼠标右键',hp:'生命',atk:'攻击',aspd:'攻速',gold:'金币',essence:'水晶',joker_tooltip:'百变怪',middle:'中间转轴'};
const inlineIconFiles={joker_tooltip:'joker_tooltip',middle:'tooltip/slot/middle'};
export const description=text=>text.replace(/\{(\w+)\.png\}/g,(_,key)=>iconLabels[key]||key);
export function richDescription(text,highlightNumbers=false,termColors){
  const fragment=document.createDocumentFragment();
  if(termColors){
    let rest=text;
    while(rest){
      const match=Object.keys(termColors).filter(term=>term&&rest.includes(term))
        .sort((a,b)=>rest.indexOf(a)-rest.indexOf(b)||b.length-a.length)[0];
      if(!match){fragment.append(richDescription(rest,highlightNumbers));break}
      const at=rest.indexOf(match),span=document.createElement('span');
      span.className='effect-term';span.textContent=match;
      span.style.setProperty('--term-color','rgb('+termColors[match].slice(0,3).map(v=>Math.round(v*255)).join(' ')+')');
      fragment.append(richDescription(rest.slice(0,at),highlightNumbers),span);
      rest=rest.slice(at+match.length);
    }
    return fragment;
  }
  for(const part of text.split(/(\{\w+\.png\})/)){
    const key=part.match(/^\{(\w+)\.png\}$/)?.[1];
    if(!iconLabels[key]){
      if(!highlightNumbers){fragment.append(part);continue}
      for(const token of part.split(/([+-]?\d+(?:[.,]\d+)*%?)/)){
        if(!/\d/.test(token)){fragment.append(token);continue}
        const value=document.createElement('span');value.className='info-number';value.textContent=token;fragment.append(value);
      }
      continue;
    }
    const img=document.createElement('img');
    img.className='inline-stat';img.alt=iconLabels[key];
    img.src='../original/src/sprites/icons/'+(inlineIconFiles[key]??'tooltip/'+key)+'.png';
    fragment.append(img);
  }
  return fragment;
}
export function createRewards(data,state,upgrades,ready,event=()=>{},mercHost={}){
  state.favoriteCores??=upgrades.getActiveCoreFavorites();
  const fits=c=>coreKeys.has(c.key)&&originalCoreFitsMachine(c,state.machine);
  const cores=data.cores.filter(fits),items=data.items.filter(i=>itemKeys.has(i.key)).map(item=>{
    if(item.key==='RapidFireManual')return {...item,zhEffects:item.zhEffects.map(text=>text.replace('弓手系单位','火系宝可梦'))};
    if(item.key==='ShieldManual')return {...item,zhEffects:item.zhEffects.map(text=>text.replace('战士','水系宝可梦'))};
    const manual=manuals.find(([key])=>key===item.key);
    if(!manual)return item;
    return {...item,zhEffects:item.zhEffects.map(text=>text.replace(/^\S+ /,manual[2]+'系 '))};
  });
  state.cores??=[];
  if(state.chaliceSpinWon===false&&(state.pendingHammer||state.pendingNail||state.pendingCopy&&state.nudgeSpin!==state.spinsUsed)){
    state.chaliceSpinWon=null;
  }
  function clearUnequippedDiscounts(){
    if(!state.cores.includes('GoldTooth')){delete state.goldFree;delete state.goldClaimed;delete state.goldSpinWave}
    if(!state.cores.includes('NutrientLeaf')){delete state.leafDiscount;delete state.leafWave}
    if(!state.cores.includes('RewindClock'))delete state.rewindDiscount;
    if(!state.cores.includes('ResonoscopeChain'))delete state.nudgePreview;
    if(!state.cores.includes('ReboundAxis'))delete state.reboundCol;
    if(!state.cores.includes('BloodlineSeal'))delete state.sealSymbol;
  }
  clearUnequippedDiscounts();
  if(state.cores.includes('GoldTooth'))state.goldSpinWave??=state.waveSpins>0?state.round:0;
  const echo=createEcho(state,cores,mercHost);
  discoverForestCores(cores.filter(c=>state.cores.includes(c.key)));
  state.freeCoreRerolls??=upgrades.getCoreFreeRerollBonus();
  if(state.coreChoices===undefined){
    state.coreChoices=0;
    state.turns=Math.max(0,upgrades.nextCoreSpinRequirement(0)-state.spinsUsed);
  }
  const common={waveId:()=>state.round,essence:()=>state.crystals,setEssence:v=>state.crystals=v,
    canOpen:ready,isTutorialRunning:()=>false,event};
  const selection=new OriginalCoreSelection(cores,random,{...common,now:()=>performance.now()/1000,
    setEssence:(value,immediate)=>{
      state.crystals=value;
      if(immediate)event({kind:'sync-essence',value});
    },
    canChoose:ready,canResume:ready,activeCores:()=>cores.filter(c=>state.cores.includes(c.key)).map(def=>({key:def.key,def})),
    selectionsMade:()=>state.coreChoices,setSelectionsMade:n=>{state.coreChoices=n;if(state.endlessCorePicks>0)state.endlessCorePicks--;state.turns=state.endlessCorePicks>0?0:upgrades.nextCoreSpinRequirement(n)},
    freeRerolls:()=>state.freeCoreRerolls,setFreeRerolls:n=>state.freeCoreRerolls=n,
    mercContractUnlocked:()=>upgrades.getStartingMercContractCount()>0,firstUncommonGuarantee:()=>upgrades.getFirstCoreUncommonGuarantee(),
    favoriteKeys:()=>new Set(state.favoriteCores),
    available:(core,unlocks)=>originalCoreAvailable(core,unlocks,{
      sandbox:false,runtimeUnlocks:{},
      contentUnlocked:c=>upgrades.isContentUnlocked('core',c.id),
      coreFits:fits,
      dynamicUnlock:c=>{
        if(c.key==='EchoShell')return echo.canOffer();
        if(c.key==='JokerGrin'&&state.recruitWeights.special>0)return true;
        return ['advanced','rare','legendary','prism'].some(grade=>state.recruitWeights[grade]>0);
      }
    }),
    select:c=>{
      if(!discoverForestCores([c]))return false;
      state.cores.push(c.key);
      if(c.key==='CrookedFang')state.fangPendingSpin=null;
      if(c.key==='GoldTooth')state.goldSpinWave=0;
      if(c.key==='CoinSack')state.coinSack=0;
      if(c.key==='ChaliceGreed'){state.chalice=0;delete state.chaliceSpinWon}
      if(c.key==='GoldenLever'){state.goldSpinCount=0;delete state.goldCell}
      const waveField={HammerOfFate:'hammerWave',CycleBell:'cycleWave',MultiEchoMirror:'mirrorWave',ReboundAxis:'reboundWave',SpareBattery:'batteryWave'}[c.key];
      if(waveField)delete state[waveField];
      if(c.key==='EchoLantern')delete state.lastWinSymbol;
      if(c.key==='ResonantAnvil')delete state.anvilWave;
      if(c.key==='JokerGrin')delete state.grinWave;
      if(c.key==='TornNote')state.noteCount=0;
      if(state.reelCoreWaves)delete state.reelCoreWaves[c.key];
      return true
    },
    remove:c=>{
      echo.targetRemoved(c.key);
      if(state.blastCores)delete state.blastCores[c.key];
      if(state.echoInstances)delete state.echoInstances[c.key];
      state.cores=state.cores.filter(key=>key!==c.key);
      const fields={
        HammerOfFate:['hammerWave'],FourLeafClover:['clover'],GoldenLever:['goldCell'],
        OldCrown:['crownSymbol'],BanStamp:['banWave','banSymbol'],CrookedFang:['fangWave','fangPendingSpin'],
        TricksterCube:['cubeWave'],WitchTorch:['torchWave'],DoubleLedger:['ledgerSpin'],
        BloodlineSeal:['sealWave','sealSymbol'],GoldenCrest:['crestWave'],GreedyPearl:['pearlGold'],
        ReboundAxis:['reboundCol','reboundWave'],ResonoscopeChain:['nudgePreview'],JesterCandle:['candleCol']
      };
      for(const field of fields[c.key]??[])delete state[field];
      if(c.key==='EchoShell')mercHost.release?.();
      clearUnequippedDiscounts();
      return true;
    }
  });
  const shop=new OriginalShop(items,random,{...common,stage:()=>state.stage,canInteract:ready,isSandbox:()=>false,isDemoMode:()=>false,
    inventoryAdd:()=>upgrades.getItemInventoryAdd(),firstRerollDiscount:()=>upgrades.getShopFirstRerollDiscount(),
    discountEnabled:()=>upgrades.getShopDiscountEnabled(),refundRate:()=>upgrades.getItemRefundRate(),
    isItemUnlocked:i=>upgrades.isContentUnlocked('item',i.id),itemEffectAvailable:i=>itemKeys.has(i.key),
    inventoryChanged:()=>{},prepareTutorialOffers:()=>{}});
  if(state.shopSave)shop.restore(state.shopSave);
  if(state.coreSave){
    const saved=state.coreSave;
    // Earlier detail snapshots inherited the held offer's "deferred" flag.
    if(saved.state?.mode==='detail')saved.state.deferred=false;
    selection.restore(saved);
    if(saved.state?.mode==='detail'&&saved.heldOffer){
      const detail=selection.state;
      selection.restore({...saved,state:saved.heldOffer});
      selection.state=detail;
    }
  }
  let loaned=[];
  return {shop,selection,cores,echo,get battleInventory(){return [...shop.inventory,...loaned]},
    clearLoans(){loaned=[]},
    drawLoans(){
      loaned=[];
      const pack=shop.inventory.find(i=>i.key==='PeddlersPack');
      if(!pack)return loaned;
      const pool=items.filter(i=>i.rarity!=='L'&&!['11','29','40','80'].includes(i.id)&&shop.available(i)&&!shop.owned(i));
      const weights=originalItemWeights(state.round),total=weights.C+weights.U+weights.R;
      let seed=2166136261;
      for(const char of state.runId+':'+state.round)seed=Math.imul(seed^char.charCodeAt(0),16777619);
      const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
      for(let count=0;count<pack.drawCount&&pool.length;count++){
        const roll=next()*total,key=roll<weights.C?'C':roll<weights.C+weights.U?'U':'R';
        const candidates=[key,'C','U','R'].map(k=>pool.filter(i=>i.rarity===k)).find(list=>list.length);
        const item=candidates[Math.floor(next()*candidates.length)];
        pool.splice(pool.indexOf(item),1);loaned.push({...item,level:1,loaned:true});
      }
      return loaned;
    },save(){
      state.shopSave=shop.capture();
      const saved=selection.capture();
      if(saved.state?.mode==='detail'&&selection.deferred){
        saved.state.deferred=false;
        saved.heldOffer=state.coreSave?.heldOffer??state.coreSave?.state;
      }
      state.coreSave=saved;
    },
    value(key,field){const item=shop.inventory.find(i=>i.key===key)??loaned.find(i=>i.key===key);const raw=item?.[field];return (Array.isArray(raw)?raw[item.level-1]:raw)??0}};
}

import {winLines} from './forest-win-lines.js';
export {winLines};
export function lineSymbol(grid,line){
  const base=line.map(i=>grid[i]).find(s=>s!=='ditto')||'ditto';
  return line.every(i=>grid[i]===base||grid[i]==='ditto')?base:null;
}

export function rockfallOpening(foes,rewards){
  const count=rewards.value('Rockfall','delayedEnemyCount');
  if(!count||foes.length<rewards.value('Rockfall','minimumEnemyCount'))return;
  const rear=foes.filter(unit=>!unit.boss).sort((a,b)=>b.position.x-a.position.x).slice(0,count);
  if(!rear.length)return;
  return {pending:foes.filter(unit=>rear.includes(unit)),remaining:rewards.value('Rockfall','spawnDelaySec')*1000};
}

export function applyTraining(unit,rewards){
  for(const [key,family] of manuals){
    if(unit.reelFamily!==family&&unit.trait?.id!=='26')continue;
    const hp=rewards.value(key,'maxHpBonus'),attack=rewards.value(key,'atkBonus'),speed=rewards.value(key,'aspdBonus');
    if(hp){
      const extra=Math.max(1,Math.round(unit.max*hp));
      unit.max+=extra;unit.hp+=extra;unit.trainingHp=true;
    }
    if(attack){
      unit.attack*=1+attack;unit.trainingAttack=true;
    }
    if(speed){
      unit.delay/=1+speed;unit.trainingSpeed=true;
    }
  }
}
export function equipTenseString(unit,rewards){
  if(moves[unit.id][0].rangeMode!=='projectile')return;
  const bonus=rewards.value('TenseString','basicAttackDamageBonus');
  if(!bonus)return;
  unit.stringBonus=bonus;
  unit.stringInterval=rewards.value('TenseString','attackIntervalMul');
  unit.projectileScale=rewards.value('TenseString','projectileVisualScale');
}

export function prepareBattleItems(duel,positions,rewards){
  const frontline=duel.team.reduce((best,_,i)=>{
    const a=positions[i]??{x:0,y:0},b=positions[best]??{x:0,y:0};
    return a.x>b.x||a.x===b.x&&a.y>b.y?i:best;
  },0);
  duel.bleedRatio=rewards.value('RustyBlade','bleedRatio');
  duel.mushroomRatio=rewards.value('CursedMushroom','transferRatio');
  duel.mushroomRadius=rewards.value('CursedMushroom','transferRadius');
  duel.mudReduction=rewards.value('MudArmor','marshDamageReduction');
  duel.riftAllyCut=rewards.value('RiftStar','allyCut');
  duel.riftEnemyBonus=rewards.value('RiftStar','enemyBonus');
  duel.unity=rewards.value('NecklaceOfUnity','damagePerType');
  for(const [i,u] of duel.team.entries()){
    if(duel.unity)u.unityTeam=true;
    if(u.reelFamily==='fire'){
      u.rapidBonus=rewards.value('RapidFireManual','attackSpeedBonus');
      u.rapidBurst=rewards.value('RapidFireManual','burstDuration')*10;
      u.rapidReload=rewards.value('RapidFireManual','reloadDuration')*10;
    }
    if(speciesTypes[u.form??u.id]?.includes('水')){
      u.manualReduction=rewards.value('ShieldManual','damageReduction');
      u.manualDuration=rewards.value('ShieldManual','engagementDuration')*10;
    }
    u.bucklerBonus=currentBasic(u).castRange<100?rewards.value('SpikedBuckler','basicAttackBonus'):0;
    u.attackBonus=u.bucklerBonus+rewards.value('SturdyFist','basicAttackDamageBonus')+rewards.value('BurningHeart','basicAttackBonus');
    u.spiteBonus=rewards.value('Spitecap','basicAttackBonus');
    if(u.spiteBonus)u.spiteInterval=rewards.value('Spitecap','triggerCooldown')*10;
    u.chaliceRatio=rewards.value('OverflowingChalice','overflowRatio');
    u.bloomRatio=rewards.value('BranchingBloom','extraTargetDamageRatio');
    u.ranged=currentBasic(u).rangeMode==='projectile';
    if(moves[u.id][0].castRange>=(rewards.value('DustCloak','rangeThreshold')||100))u.dustBlocks=rewards.value('DustCloak','blocks');
    if(u.ranged){
      u.scatterBonus=rewards.value('ScatterScope','damageBonus');
      equipTenseString(u,rewards);
      if(u.stringBonus)u.attackBonus+=u.stringBonus;
    }
    u.oathShield=duel.team.length<=3?Math.round(u.max*rewards.value('SolitaryOath','shieldMaxHpRatio')):0;
    u.armor=i===frontline?rewards.value('FrontlineArmor','damageReduction'):0;
    u.shield=Math.round(u.max*rewards.value('SturdyShield','shieldMaxHpRatio'));
    grantWard(u,'shield');grantWard(u,'oathShield');
  }
  const ratio=rewards.value('EscapeCloak','shieldMaxHpRatio');
  if(ratio)duel.escapeCloak={ratio,threshold:rewards.value('EscapeCloak','hpThreshold'),
    distance:rewards.value('EscapeCloak','retreatDistance'),duration:rewards.value('EscapeCloak','retreatDuration')};
  const huntBonus=rewards.value('HuntingMask','damageBonus');
  if(huntBonus&&duel.team.length){
    const owner=duel.team.reduce((best,unit)=>unit.attack>best.attack?unit:best);
    owner.huntBonus=huntBonus;
  }
  const interval=rewards.value('CrossfireFlare','triggerInterval');
  if(interval)duel.flare={interval:interval*10,ready:0,members:duel.team.map(unit=>({unit,ranged:unit.ranged,attack:unit.attack}))};
  const focusDuration=rewards.value('CommandBanner','focusDuration');
  if(focusDuration)duel.banner={next:60,duration:focusDuration*10};
  duel.drum=rewards.value('VanguardDrum','basicAttackBonus');
  duel.drumDuration=rewards.value('VanguardDrum','buffDuration')*10;
  duel.refundRatio=rewards.value('ReapersHourglass','refundRatio');
  duel.oathDuration=rewards.value('OathHelm','survivalDuration')*1000;
  duel.oathHeal=rewards.value('OathHelm','healPct');
  duel.aid=rewards.value('FirstAid','healPct');
  duel.transfer=rewards.value('BrokenShield','shieldMaxHpRatio');
  duel.transferDuration=rewards.value('BrokenShield','shieldDuration')*10;
  duel.transferCooldown=rewards.value('BrokenShield','triggerCooldown')*10;
}
export function triggerDrum(duel,clock){
  if(!duel.drum)return;
  for(const u of duel.team)if(u.hp>0){u.drumBonus=duel.drum;u.drumUntil=clock+duel.drumDuration}
  duel.drum=0;return true;
}
export function engageShieldManual(unit,duel,clock){
  if(!unit.manualReduction||unit.manualUntil!==undefined)return;
  unit.manualUntil=clock+unit.manualDuration;
  if(!duel.manualShown){
    duel.manualShown=true;
    duel.pulseEquipment?.('ShieldManual');
  }
}
export function applyBattleItems(hit,duel){
  const {actor,target,clock}=hit;
  if(hit.move.category==='变化')return;
  let power=hit.amount;
  if(actor.tunnelBonus&&hit.allied&&!hit.imprint&&!hit.bloomHit&&!hit.selfHit&&power>0){
    power+=Math.round(hit.moveDamage*actor.tunnelBonus);
    delete actor.tunnelBonus;
  }
  if(hit.lensBonus)power+=Math.round(hit.moveDamage*hit.lensBonus);
  if(hit.allied&&!hit.skill&&!hit.imprint&&!hit.itemEffect){
    power+=Math.round(hit.moveDamage*((actor.attackBonus||0)+(clock<actor.drumUntil?actor.drumBonus:0)+(actor.spiteCharge||0)));
    actor.drumBonus=0;actor.spiteCharge=0;
  }
  if(power>0 && !hit.selfHit && !hit.allied && target.dustBlocks>0 && hit.basicAttack!==false && !hit.skill && hit.move.rangeMode==='projectile'){
    target.dustBlocks--;hit.dustBlocked=true;hit.absorbed=power;power=0;
  }
  power=absorbBattleDamage(hit,duel,power);
  hit.amount=power;
  hit.base=Math.min(target.hp,Math.max(0,power-hit.bonus));
  hit.item=Math.min(target.hp-hit.base,Math.max(0,power-hit.base),hit.bonus);
}
export function absorbBattleDamage(hit,duel,power){
  const {target,clock}=hit;
  if(target.archExhaustMs>0)power=Math.round(power*1.15);
  if(hit.selfHit)return power;
  if(!hit.conditionTick&&!hit.seedTick&&hit.move?.category==='伤害'&&target.lightScreenUntil>hit.clock)
    power=Math.round(power*.65);
  if(!target.enemy&&target.campaignMarsh&&duel.mudReduction&&!hit.conditionTick&&!hit.seedTick)power=Math.round(power*(1-duel.mudReduction));
  if(hit.actor&&!hit.conditionTick&&!hit.seedTick&&oppositeEquipmentLanes(hit.actor,target,combatPosition)){
    if(hit.actor.enemy&&!hit.actor.boss&&!target.enemy&&duel.riftAllyCut)power=Math.round(power*(1-duel.riftAllyCut));
    if(!hit.actor.enemy&&target.enemy&&!target.boss&&duel.riftEnemyBonus)power=Math.round(power*(1+duel.riftEnemyBonus));
  }
  let multiplier=hit.actor?.huntTarget===target?1+(hit.actor.huntBonus||0):1;
  if(!hit.itemEffect&&duel.unity&&hit.allied&&hit.move&&!hit.skill&&target.hp>0){
    const types=new Set();
    for(const unit of duel.team){
      if(!unit.reelFamily||unit.reelFamily==='ditto'||unit.combatTarget!==target)continue;
      if(unit.hp<=0||unit.statue||unit.escapeMotion||unit.flinchUntil>clock)continue;
      if(inBasicReach(unit,target))types.add(unit.reelFamily);
    }
    multiplier*=1+Math.max(0,Math.min(3,types.size-1))*duel.unity;
  }
  if(multiplier!==1){
    const itemDamage=hit.bonus||0;
    power=itemDamage+Math.round((power-itemDamage)*multiplier);
  }
  if(clock<target.retreatUntil)power=Math.round(power*(1-target.retreatReduction));
  const direct=!hit.conditionTick&&!hit.seedTick;
  if(direct)power=directImprintDefense(hit,target.enemy?duel.foes:duel.team,power,distance);
  if(direct&&!hit.breaksImprints&&power>0&&target.dragonScaleUntil>clock&&target.dragonScale){
    power=Math.round(power*(1-target.dragonScale/100));target.shieldPulse=350;
    const owner=target.dragonScaleOwner;
    if(owner)owner.onImprintFx?.(147,owner,target,hit.actor,'break');

  }
  if(!hit.allied&&power>0){
    engageShieldManual(target,duel,clock);
    const reduction=clock<target.manualUntil?target.manualReduction:0;
    const exposed=insideMagicCircle(target,duel.circle)?1.1:1;
    power=Math.round(power*exposed*(1-reduction)*(direct?1-(target.armor||0):1));
  }
  if(hit.allied&&target.enemy)hit.outgoingDamage=power;
  power=absorbMount(target,power,hit);
  if(hit.pierceShield)return power;
  const shieldFactor=branchShieldFactor(hit);
  for(const [pool,until] of [['flexibleShield','flexibleUntil'],['clearShield','clearUntil'],['foresightShield','foresightUntil']]){
    if(!target[pool]||clock>=target[until]||hit.breaksImprints&&pool==='foresightShield')continue;
    const absorbed=Math.min(power*shieldFactor,target[pool]);
    target[pool]-=absorbed;hit.absorbed=(hit.absorbed||0)+absorbed;power-=shieldFactor===1?absorbed:Math.ceil(absorbed/shieldFactor);
    if(absorbed>0)target.shieldPulse=350;
  }
  if(hit.allied)return power;
  if(clock>=target.shieldUntil)target.shield=0;
  if(clock>=target.brokenUntil)target.brokenShield=0;
  for(const pool of ['shield','oathShield','escapeShield','chaliceShield','brokenShield']){
    if(pool==='chaliceShield'&&target.chaliceRatio&&power>0){
      target.chaliceHurtUntil=clock+20;
      if(clock>=target.chaliceUntil)target.chaliceShield=0;
    }
    if(!target[pool]||power<=0)continue;
    const absorbed=Math.min(power*shieldFactor,target[pool]);
    impactWard(target,pool);target.shieldPulse=350;
    hit.absorbed=(hit.absorbed||0)+absorbed;target[pool]-=absorbed;power-=shieldFactor===1?absorbed:Math.ceil(absorbed/shieldFactor);
    if(pool==='shield')target.shieldUntil??=clock+50;
    if(target[pool]||pool==='brokenShield'||!duel.transfer||clock<(duel.transferReady??0))continue;
    const ally=duel.team.filter(u=>u!==target&&u.hp>0).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
    if(ally){
      const retained=clock<ally.brokenUntil?ally.brokenShield:0;
      ally.brokenShield=Math.max(retained,Math.round(ally.max*duel.transfer));
      grantWard(ally,'brokenShield');hit.transferredWard=ally;
      ally.brokenUntil=clock+duel.transferDuration;duel.transferReady=clock+duel.transferCooldown;
    }
  }
  return power;
}
export function triggerEscapeCloak(duel,hit,previousHp){
  const unit=hit.target,cfg=duel.escapeCloak;
  if(!cfg||unit.enemy||unit.escapeUsed||hit.selfHit||unit.hp<=0||unit.hp>=previousHp||unit.hp>unit.max*cfg.threshold)return false;
  unit.escapeUsed=true;
  unit.escapeShield=Math.max(1,Math.round(unit.max*cfg.ratio));
  grantWard(unit,'escapeShield');
  unit.healthHint=Math.max(unit.healthHint||0,2000);
  unit.next=Math.max(unit.next,hit.clock+cfg.duration*10);
  return true;
}
export function recordFirstAid(duel,target,previousHp){
  if(duel.aid&&!target.statue&&previousHp>target.hp&&target.hp>0&&target.hp<=target.max*.3&&duel.team.includes(target)){
    (duel.aidCandidates??=new Set()).add(target);
  }
}
export function finishFirstAid(duel){
  const candidates=duel.aidCandidates;
  if(!candidates)return;
  delete duel.aidCandidates;
  let chosen;
  for(const u of duel.team){
    if(candidates.has(u)&&u.hp>0&&u.hp<=u.max*.3&&(!chosen||u.hp/u.max<chosen.hp/chosen.max))chosen=u;
  }
  if(!chosen)return;
  const amount=healBattleUnit(chosen,Math.max(1,Math.round(chosen.max*duel.aid)),duel.clock,chosen,'急救包');
  duel.aid=0;
  return {unit:chosen,amount};
}

// A cycling reel can bring the same three paid tiles back on a different line.
export function settleReelLines(state,grid,column,up,cycle,copy){
 const nudge=column!==undefined;
 const freshTokens=()=>({ids:Array.from({length:9},(_,i)=>i+1),last:9,paid:[],cycled:false});
 const tokens=nudge||copy?(state.reelTokens??freshTokens()):freshTokens();
 if(copy?.cell!=null)tokens.ids[copy.cell]=++tokens.last;
 const key=line=>line.map(i=>tokens.ids[i]).sort((a,b)=>a-b).join(':');
 if(nudge){
   // Existing saves already received their visible wins.
   if(!state.reelTokens)tokens.paid=winLines.filter(line=>lineSymbol(state.grid,line)).map(key);
   const cells=[column,column+3,column+6];
   if(up)cells.reverse();
   const [a,b,c]=cells,ids=tokens.ids;
   [ids[a],ids[b],ids[c]]=[cycle?ids[c]:++tokens.last,ids[a],ids[b]];
   if(cycle)tokens.cycled=true;
 }
 const affected=winLines.filter(line=>lineSymbol(grid,line)&&(!nudge||line.some(i=>i%3===column)));
 const unpaid=affected.filter(line=>!tokens.paid.includes(key(line)));
 const wins=copy?affected.filter(line=>copy.paid[winLines.indexOf(line)]!==lineSymbol(grid,line)):tokens.cycled?unpaid:affected;
 for(const line of unpaid)tokens.paid.push(key(line));
 state.reelTokens=tokens;
 return {wins,fresh:unpaid.length>0};
}
