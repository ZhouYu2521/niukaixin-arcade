// Both players sample these same pixelFX sheets from simulation time (milliseconds).
globalThis.poisonVisual=(()=>{
  const flags=['capVenom','poisoned','nidoPoison','contactVenom','sporePoison','beePoison','residualPoison'];
  const timers=['mukPoisonUntil','venomUntil','gasPoisonEnd','poisonUntil'];
  function end(actor,now){
    if(actor.mark==='中毒'||flags.some(key=>actor[key]))return Infinity;
    return Math.max(-Infinity,...timers.map(key=>key==='poisonUntil'&&actor.poisonSince>now?-Infinity:actor[key]??-Infinity),...Object.values(actor.poisons||{}));
  }
  function clear(actor,now){
    actor.poisonClearedAt=now;
    if(actor.mark==='中毒')actor.mark='';
    for(const key of [...flags,...timers,'poisons','poisonSince','venomTick','gasNextTick','mukNextTick'])delete actor[key];
  }
  function frames(now,until,tick,cleared,emit){
    const age=now-Math.max(cleared??-Infinity,until<=now?until:-Infinity);
    const fade=until>now?0:Math.min(1,Math.max(0,age/480));
    if(fade<1)emit('mist',Math.floor(now/40)%25,1-fade,Math.round(7*fade));
    const pulse=(now-tick)/240;
    if(pulse>=0&&pulse<1)emit('pulse',Math.floor(pulse*25),1,0);
  }
  return {frames,end,clear};
})();
