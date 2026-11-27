// Original item durations are in seconds. The battle clock uses tenths of a second.
export const extraEquipmentKeys=[
  'HuntersLens','AnkleTrap','RicochetStone','GateNet','AntidoteFruit',
  'SpikedBuckler','BrokenPiperMask','HardeningPowder','MudArmor','BrimstoneGust',
  'MagnetBoots','RiftStar','GuardianTotem','DrownedScepter','EyeOfConfusion','Tunnel','ShadowWing','DecoyDummy','GuardianGolem'
];

export function createEquipmentEffects(rewards,{position,distance,targetable,allowed,pulse,push,stone,clearPoison,totemHit,bounds,melee,hide,relocate}){
  const value=(key,field)=>rewards.value(key,field);
  const golemShare=value('GuardianGolem','healShare');
  const decoy=value('DecoyDummy','hpRatio');
  const trap=value('AnkleTrap','bindDuration');
  const lens=value('HuntersLens','retargetDamageBonus');
  const rebound=value('RicochetStone','overkillRatio');
  const maxBinds=value('GateNet','maxActivations');
  const bindDistance=value('GateNet','triggerDistanceFraction');
  const hardening=value('HardeningPowder','hardenDuration');
  const gust=value('BrimstoneGust','hpThreshold');
  const antidote=value('AntidoteFruit','triggerCooldown');
  const piper=value('BrokenPiperMask','maxHpBonus');
  const buckler=value('SpikedBuckler','healCut');
  const totem=value('GuardianTotem','atkRatio');
  const tunnelBonus=value('Tunnel','strikeBonus');
  const shadowCount=value('ShadowWing','crossCount');
  const shadowSeen=new Set();
  let tunnel,shadow,shadowUsed=false;
  const lane=u=>u.riftFlying?(position(u).y<505?'upper':'lower'):u.riftBank;
  const free=(u,clock)=>targetable(u)&&!u.performingAction&&!u.escapeMotion&&!u.summonOwner&&!u.equipmentDecoy&&!u.equipmentGolem&&
    !(u.stunUntil>clock||u.flinchUntil>clock||u.sleepUntil>clock);
  const confusion=value('EyeOfConfusion','damageRatio');
  const drowned=value('DrownedScepter','holdDuration');
  const totemReady=new WeakMap(),drownedFree=new WeakMap();
  let drownedReady=0,totemAttack=0;
  const ankleTrapped=new WeakSet(),pushed=new WeakSet();
  let gateUses=0,gateReady=0;
  const basic=hit=>!hit.skill&&!hit.imprint&&!hit.bloomHit&&!hit.branchSecondary&&
    !hit.selfHit&&!hit.missed&&!hit.itemEffect&&hit.move?.category!=='变化';
  return {
    prepare(team){
      if(totem)totemAttack=Math.max(0,...team.map(u=>u.attack));
      for(const u of team){
        u.magnetFactor=1-value('MagnetBoots','knockbackReduction');
        u.antidoteReady=0;
      }
      if(piper&&team.length){
        const owner=team.reduce((a,b)=>a.attack>=b.attack?a:b);
        const increase=Math.round(owner.max*piper);
        owner.max+=increase;owner.hp+=increase;owner.piperMask=true;
      }
    },
    golemStats(team){
      if(!golemShare)return;
      const top=(key,ratio)=>{
        const values=team.map(unit=>unit[key]).sort((a,b)=>b-a).slice(0,3);
        return Math.max(1,Math.round(values.reduce((a,b)=>a+b,0)*ratio/(values.length||1)));
      };
      return {hp:top('max',.9),attack:top('attack',.4),healShare:golemShare};
    },
    decoyHealth(team){
      const max=Math.max(0,...team.filter(u=>!u.equipmentGolem).map(u=>u.max));
      return decoy&&max>0?Math.max(1,Math.round(max*decoy)):0;
    },
    open(team){
      if(!tunnelBonus)return;
      const u=team.filter(unit=>!unit.equipmentDecoy&&!unit.equipmentGolem&&melee(unit)).sort((a,b)=>position(a).x-position(b).x)[0];
      if(!u)return;
      tunnel={u};u.equipmentTransit=true;
      pulse('Tunnel');
    },
    movement(clock,team,foes){
      if(tunnel){
        const {u}=tunnel;
        if(tunnel.revealAt!==undefined&&clock>=tunnel.revealAt){
          u.tunnelBonus=tunnelBonus;
          delete u.equipmentTransit;
          tunnel=undefined;
        }else if(tunnel.revealAt===undefined){
          if(clock>=4&&!tunnel.hidden){hide(u,true);tunnel.hidden=true}
          if(clock>=20){
            const last=foes.filter(v=>targetable(v)&&allowed(u,v))
              .sort((a,b)=>position(b).x-position(a).x)[0];
            const stillEntering=foes.some(v=>v.hp>0&&v.entering&&allowed(u,v));
            if(last||clock>=(stillEntering?320:40)){
              if(last){
                const p=position(last);
                relocate(u,{x:p.x+25*2.5,y:p.y},clock);
              }
              hide(u,false);tunnel.revealAt=clock+5;
            }
          }
        }
      }
      if(!shadowCount||shadowUsed)return;
      const occupied=new Set();
      for(const v of foes){
        if(v.hp<=0)continue;
        const bank=lane(v);
        if(bank==='upper'||bank==='lower')occupied.add(bank);
        else {occupied.add('upper');occupied.add('lower')}
      }
      for(const bank of occupied)shadowSeen.add(bank);
      if(shadow){
        if(occupied.has(shadow.from)||!occupied.has(shadow.to)){shadow=undefined;return}
        shadow.units=shadow.units.filter(u=>free(u,clock)&&lane(u)===shadow.from);
        if(!shadow.units.length){shadow=undefined;return}
        if(clock<shadow.ready)return;
        for(const u of shadow.units){
          const p=position(u),y=1010-p.y;
          u.riftBank=shadow.to;
          relocate(u,{x:p.x,y},clock);
          delete u.combatTarget;delete u.detectedTarget;
        }
        shadowUsed=true;pulse('ShadowWing');
        return;
      }
      if(occupied.size!==1)return;
      const to=occupied.values().next().value,from=to==='upper'?'lower':'upper';
      if(!shadowSeen.has(from))return;
      const units=team.filter(u=>free(u,clock)&&lane(u)===from&&melee(u))
        .sort((a,b)=>position(b).x-position(a).x).slice(0,shadowCount);
      if(units.length)shadow={from,to,units,ready:clock+10};
    },
    protectsFromControl(u){
      if(!u.piperMask)return false;
      delete u.piperMask;pulse('BrokenPiperMask');
      return true;
    },
    cleanse(u,clock,kind){
      if(!antidote||u.enemy||u.hp<=0||clock<(u.antidoteReady??0))return false;
      if(kind==='poison')clearPoison(u,clock);
      u.antidoteReady=clock+antidote*10;
      pulse('AntidoteFruit');
      return true;
    },
    retarget(hit,foes,fraction){
      if(!lens||hit.lensSearched||!hit.allied||!basic(hit)||hit.areaHits||hit.move.rangeMode!=='projectile'||
         hit.target.hp>0||fraction<=0)return;
      hit.lensSearched=true;
      const start=position(hit.actor),end=position(hit.target);
      const point={position:{x:start.x+(end.x-start.x)*fraction,y:start.y+(end.y-start.y)*fraction}};
      let best=value('HuntersLens','retargetRadius'),chosen;
      for(const foe of foes){
        if(!targetable(foe)||!allowed(hit.actor,foe))continue;
        const gap=distance(point,foe);
        if(gap<best||gap===best&&!chosen){best=gap;chosen=foe}
      }
      if(!chosen)return;
      hit.lensTarget=chosen;hit.lensFraction=fraction;
      hit.lensBonus=lens;pulse('HuntersLens');
      return chosen;
    },
    basicHit(hit,damage,previousHp,foes){
      const {actor,target,clock}=hit;
      if(!hit.allied||!target.enemy||damage<=0||!basic(hit))return;
      if(target.hp>0){
        if(trap&&target.pursuing&&!ankleTrapped.has(target)){
          ankleTrapped.add(target);
          target.rootedUntil=Math.max(target.rootedUntil??0,clock+trap*10);
          pulse('AnkleTrap');
        }
        if(buckler&&actor.bucklerBonus){target.bucklerHealCut=buckler;target.bucklerUntil=clock+30}
        return;
      }
      if(!rebound||clock<(actor.ricochetReady??0))return;
      const overflow=Math.max(0,hit.amount-previousHp);
      const amount=Math.round(Math.min(overflow*rebound,actor.attack*value('RicochetStone','atkCap')));
      if(amount<1)return;
      const nearby=foes.filter(v=>targetable(v)&&allowed(actor,v)&&
        (!target.riftBank||!v.riftBank||target.riftBank===v.riftBank))
        .map(v=>[v,distance(target,v)]).filter(([,gap])=>gap<=70).sort((a,b)=>a[1]-b[1])[0]?.[0];
      if(!nearby)return;
      actor.ricochetReady=clock+15;
      stone(actor,target,nearby,amount,clock);
      pulse('RicochetStone');
    },
    crossedEnemy(hit,foes){
      const {actor,target}=hit;
      if(!confusion||!actor.enemy||target.enemy||!basic(hit)||hit.move.rangeMode!=='projectile')return;
      const a=position(actor),b=position(target),dx=b.x-a.x,dy=b.y-a.y;
      let first=1,chosen;
      for(const foe of foes){
        if(foe===actor||!targetable(foe)||!allowed(actor,foe))continue;
        const box=bounds(foe);
        const entry=segmentBox(a.x,a.y-24,dx,dy,box);
        if(entry!==undefined&&entry<first){first=entry;chosen=foe}
      }
      if(chosen)return {target:chosen,amount:Math.round(actor.attack*confusion)};
    },
    onCast(u,clock,foes,pools){
      if(!drowned||u.enemy||u.summonOwner||!u.campaignMarsh||clock<drownedReady)return;
      const shared=pools.filter(p=>!this.poolHardened(p,clock)&&p.contains(position(u)));
      const targets=foes.filter(foe=>targetable(foe)&&!foe.boss&&!foe.performingAction&&
        !foe.archCasting&&!foe.howling&&clock>=(drownedFree.get(foe)??0)&&
        allowed(u,foe)&&shared.some(p=>p.contains(position(foe))))
        .sort((a,b)=>distance(u,a)-distance(u,b)).slice(0,value('DrownedScepter','holdCount'));
      if(!targets.length)return;
      for(const foe of targets){
        foe.stunUntil=Math.max(foe.stunUntil??0,clock+drowned*10);
        drownedFree.set(foe,clock+drowned*10+40);
      }
      drownedReady=clock+value('DrownedScepter','squadCooldown')*10;
      pulse('DrownedScepter');
    },
    poolHardened(pool,clock){return (pool.hardenedUntil??0)>clock},
    tick(clock,team,foes,pools,width){
      if(maxBinds&&gateUses<maxBinds&&clock>=gateReady){
        const trapped=foes.filter(u=>targetable(u)&&position(u).x<=width*bindDistance)
          .sort((a,b)=>position(a).x-position(b).x).slice(0,value('GateNet','bindTargets'));
        if(trapped.length){
          for(const u of trapped){
            const duration=value('GateNet',u.boss?'bossBindDuration':'bindDuration');
            u.rootedUntil=Math.max(u.rootedUntil??0,clock+duration*10);
          }
          gateUses++;gateReady=clock+value('GateNet','triggerCooldown')*10;
          pulse('GateNet');
        }
      }
      if(hardening)for(const pool of pools){
        if(pool.hardenedUntil!==undefined||!team.some(u=>targetable(u)&&pool.contains(position(u))))continue;
        pool.hardenedUntil=clock+hardening*10;
        pulse('HardeningPowder');
      }
      if(totem){
        const members=team.filter(u=>targetable(u)&&!u.summonOwner&&!u.equipmentDecoy&&!u.equipmentGolem);
        const owner=members.reduce((best,u)=>!best||u.attack>best.attack?u:best,null);
        const amount=Math.round((owner?.attack??totemAttack)*totem);
        if(amount>0)for(const foe of foes){
          if(!targetable(foe)||clock<(totemReady.get(foe)??0))continue;
          const box=bounds(foe);
          if(box.left>57.5||box.right<52.5)continue;
          totemReady.set(foe,clock+20);
          totemHit(owner,foe,amount,clock);
          pulse('GuardianTotem');
        }
      }
      if(gust)for(const u of foes){
        if(!targetable(u)||u.boss||u.knockbackImmune||u.retreatMotion||u.escapeMotion||pushed.has(u)||u.hp>u.max*gust)continue;
        pushed.add(u);
        push(u,value('BrimstoneGust','pushDistance'),clock);
      }
    }
  };
}

// Use the actual combat lane of flying units, which can switch banks in battle.
export function oppositeEquipmentLanes(a,b,position){
  const bank=u=>u.riftFlying&&u.view?(position(u).y<505?'upper':'lower'):u.riftBank;
  const first=bank(a),second=bank(b);
  return first&&second&&first!=='center'&&second!=='center'&&first!==second;
}

// Intersection of the live shot path and the first body rectangle along it.
function segmentBox(x,y,dx,dy,box){
  let inside=0,outside=1;
  for(const [start,step,lo,hi] of [[x,dx,box.left,box.right],[y,dy,box.top,box.bottom]]){
    if(!step){
      if(start<lo||start>hi)return;
      continue;
    }
    const a=(lo-start)/step,b=(hi-start)/step;
    inside=Math.max(inside,Math.min(a,b));
    outside=Math.min(outside,Math.max(a,b));
    if(inside>outside)return;
  }
  return inside;
}
