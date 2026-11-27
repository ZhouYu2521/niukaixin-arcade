import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {advanceOriginalItemWardFx, newOriginalSturdyShieldFx, originalItemWard, shieldHit} from './original-ward.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';

const fields = {
  shield: ['_sturdyShield', '_sturdyShieldFx'],
  oathShield: ['_solitaryOathShield', '_solitaryOathFx'],
  escapeShield: ['_escapeCloakShield', '_escapeCloakFx'],
  chaliceShield: ['_chaliceShield', '_chaliceFx'],
  brokenShield: ['_brokenShield', '_brokenShieldFx']
};
const wards = new WeakMap();

export function grantWard(unit, pool) {
  if (!unit[pool]) return;
  const native = wards.get(unit) ?? {};
  const [hp, fx] = fields[pool];
  native[hp] = {hp: unit[pool]};
  native[fx] = newOriginalSturdyShieldFx();
  wards.set(unit, native);
}

// Combat clocks advance in tenths of a second. Only effective healing enters the meter.
export function healBattleUnit(unit,requested,clock,source=unit,label='其他'){
  if(unit.hp<=0||requested<=0)return 0;
  if(unit.endlessHealFactor<1)requested=Math.round(requested*unit.endlessHealFactor);
  if(clock<unit.bucklerUntil)requested=Math.round(requested*(1-unit.bucklerHealCut));
  const healed=Math.min(unit.max-unit.hp,requested);
  unit.hp+=healed;
  if(healed>0){
    source.heal=(source.heal||0)+healed;
    const sources=source.healSources??={};
    sources[label]=(sources[label]??0)+healed;
    const targets=source.healRecipients??=new Map();
    targets.set(unit,(targets.get(unit)??0)+healed);
  }
  unit.onBranchActualHeal?.(source,healed,label,requested-healed,clock);
  if(healed>0){unit.onHeal?.(clock);unit.onEquipmentHeal?.(healed,clock)}
  if(healed>0&&unit.hp>=unit.max)unit.onHealToFull?.(clock);
  const overflow=requested-healed;
  if(!unit.chaliceRatio||overflow<=0)return healed;
  if(clock>=unit.chaliceUntil)unit.chaliceShield=0;
  const existing=unit.chaliceShield||0;
  if(existing)unit.chaliceUntil=clock+50;
  if(clock<unit.chaliceHurtUntil)return healed;
  const capacity=unit.max*.08;
  const budget=Math.min(capacity,(unit.chaliceBudget??capacity)+capacity*(clock-(unit.chaliceBudgetAt??clock))/10);
  const added=Math.min(overflow*unit.chaliceRatio,budget,unit.max*.15-existing);
  if(added>0){
    unit.chaliceBudget=budget-added;unit.chaliceBudgetAt=clock;
    unit.chaliceShield=existing+added;unit.chaliceUntil=clock+50;
    unit.healthHint=Math.max(unit.healthHint||0,1200);
    if(!existing)grantWard(unit,'chaliceShield');
  }
  return healed;
}

export function impactWard(unit, pool) {
  const native = wards.get(unit);
  const fx = fields[pool][1];
  if (!native?.[fx]) return;
  if (pool === 'shield') native[fx].hit = 1;
  else shieldHit(native, fx);
}

function paint(node,fx,facing){
  const scale=2.35;
  const opacity=Math.min(1,fx.t/.15)*Math.max(0,1-(fx.release??0)/.32);
  artFrame(node,p=>{
    p.draw('111-ward',35,35,fx.t,{scale,flip:facing<0,loop:true,opacity});
    if(fx.hit>0)phaseSprite(p,'58-block',35+facing*15,35,1-fx.hit,1.7,{opacity});
  });
}

export function advanceWards(team, delta) {
  for (const unit of team) {
    const native = wards.get(unit);
    if (!native) continue;
    native.alive = unit.hp > 0;
    for (const [pool,[hp]] of Object.entries(fields)) {
      if (native[hp]) native[hp].hp = unit[pool];
    }
    advanceOriginalItemWardFx(native,delta/1000);
    const fx = originalItemWard(native);
    const view = unit.view;
    if (!fx) {
      view?.ward?.remove();
      if (view) delete view.ward;
      wards.delete(unit);
      continue;
    }
    if (!view) continue;
    if (!view.ward) {
      const element = artLayer(view.el,'item-ward');
      element.className = 'item-ward';
      element.setAttribute('aria-hidden','true');

      const bounds = moveAnchors[unit.form??unit.id][1][0];
      element.style.bottom = ((bounds[3]-bounds[1])*1.25-35)+'px';
      view.el.append(element);
      view.ward = element;
    }
    view.ward.style.translate = view.pic.parentElement.style.translate;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    paint(view.ward,reduced ? {...fx,t:1,hit:0,sparks:[]} : fx,view.facing);
  }
}
