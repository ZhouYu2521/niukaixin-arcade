// Stage fields and expiry clocks are read from the beneficiary, in the caller's time units.
globalThis.abilityBoosts=(()=>{
  const types=[
    ['attack','攻击提升','attackStage',['swordBuffUntil','rageUntil','attackBuffUntil','branchBoostUntil']],
    ['defense','防御提升','defenseStage',['defenseUntil','defenseBuffUntil','branchGuardUntil']],
    ['speed','速度提升','speedStage',['speedBuffUntil']],
    ['attackSpeed','攻速提升',null,['featherUntil','hasteUntil','gravelBuffUntil','hasteEnd','branchHasteUntil','pressureEnd']],
    ['movement','移速提升',null,['hasteEnd','branchMoveSpeedUntil']],
    ['critical','暴击率提升','critStage',[]],
    ['accuracy','命中提升','accuracyStage',[]],
    ['evasion','闪避提升','evasionStage',[]]
  ];
  function active(unit,clock){
    const gains=types.filter(([kind,,field,expires])=>(field&&unit[field]>0)||unit.stages?.[kind]>0||unit.statStages?.[kind]>0||
      (kind==='defense'&&(unit.ironSkin||unit.cocoonHardened))||expires.some(key=>unit[key]>clock)).map(row=>row[0]);
    const losses=types.filter(([kind,,field])=>(field&&unit[field]<0)||unit.stages?.[kind]<0||unit.statStages?.[kind]<0||
      (kind==='accuracy'&&(unit.blurUntil>clock||unit.smokeUntil>clock||unit.sandEyes||unit.mark==='命中下降'))||
      (kind==='attackSpeed'&&unit.branchSlowAttackUntil>clock));
    return gains.concat(losses.map(([kind])=>'down-'+kind));
  }
  function sprite(kind){
    const file=kind==='down-accuracy'?'accuracy-down':kind.startsWith('down-')?'ability-'+kind:'ability-up-'+kind;
    return {file,w:7,h:7,cols:4};
  }
  function frames(kinds,ms,paint){
    const frame=Math.floor(ms*12/1000)%12;
    for(let i=0;i<kinds.length;i++){
      const row=Math.floor(i/4),columns=Math.min(4,kinds.length-row*4);
      paint(kinds[i],frame,(i%4-(columns-1)/2)*7,row*7);
    }
  }
  return {types,active,frames,sprite};
})();
