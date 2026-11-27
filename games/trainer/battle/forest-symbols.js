import {initialSpeciesIds,reelRecruits,speciesTypes} from './kanto/families.js?v=initial-form-recruit-1';

import {atlasSpeciesGrade} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';

export const codes={water:'W',fire:'A',grass:'S',flying:'H',psychic:'M',dragon:'D',ditto:'Joker'};
export const faces=Object.fromEntries(Object.entries(codes).map(([face,code])=>[code,face]));

// 旧存档保留原队员物种，战斗及任务按当时招募它的转轴符号归类。
export const legacyReelSymbols={bow:'fire',spear:'grass',horse:'flying',shield:'water',crown:'dragon'};
const recruitedFamilies=Object.fromEntries(Object.entries(reelRecruits).flatMap(([family,ids])=>ids.map(id=>['dex'+id,family])));
export function reelFamily(symbol){
  return symbol==='nidoran'?'grass':legacyReelSymbols[symbol]??recruitedFamilies[symbol]??symbol;
}

const reelTypes={water:'水',fire:'火',grass:'草',flying:'飞行',psychic:'超能力',dragon:'龙'};
export function matchesRecruitType(family,id){
  return family==='ditto'?id===132:speciesTypes[id]?.includes(reelTypes[family])??false;
}

const baseIds={water:7,fire:4,grass:1,flying:16,psychic:63,dragon:147,ditto:132};
const recruitPools=Object.fromEntries(Object.keys(reelTypes).map(family=>[
  family,[family,...reelRecruits[family].map(id=>'dex'+id)].filter(symbol=>{
    const id=baseIds[symbol]??Number(symbol.slice(3));
    return initialSpeciesIds.has(id)&&matchesRecruitType(family,id);
  })
]));

export function recruitCandidates(family,grade){
  if(family==='ditto')return !grade||grade==='special'?['ditto']:[];
  const pool=recruitPools[family]??[];
  if(!grade)return pool;
  return pool.filter(symbol=>atlasSpeciesGrade(baseIds[symbol]??Number(symbol.slice(3)))===grade);
}

export function rollRecruitSymbol(family,grade,random=Math.random){
  let pool=recruitCandidates(family,grade);
  // 固定品质奖励（大奖、命运石）优先同属性，空档时仍兑现指定品质。
  if(!pool.length)pool=Object.keys(baseIds).flatMap(key=>recruitCandidates(key,grade));
  if(!pool.length)throw new Error('招募池缺少品质 '+grade);
  return pool.length===1?pool[0]:pool[Math.floor(random()*pool.length)];
}
