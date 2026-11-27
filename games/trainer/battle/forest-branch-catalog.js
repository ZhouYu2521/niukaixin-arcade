import {copiedEnemySkill} from './forest-copy-skills.js';
import {recruitBranches as previousChoices} from './kanto/recruit-branches.js';
import {branchContracts} from './kanto/branch-contracts.js';

function compile(move){
  move.beats=move.score.split(',').map(beat=>beat.split('+').map(code=>{
    const [,from,to,word,n]=/^([SAFEBC])(?:>([SAFEBC]))?([^0-9]+?)(\d+)?$/.exec(code);
    return {from,to,word,n:n===undefined?undefined:Number(n)};
  }));
  move.actionWords=move.beats.flat().map(event=>event.word);
}
const choices={...previousChoices};
for(const [id,routes] of Object.entries(branchContracts)){
  for(const route of routes){
    for(const move of [route.trait,route.skill,route.basic])if(move)compile(move);
  }
  if(routes.length===1)delete choices[id];
  if(routes.length===2)choices[id]=routes.map(route=>{
    const pair=m=>[m.name,m.effect];
    const [name,role]=route.name.split(/\s*·\s*/,2);
    return {name:route.name,roles:[role||name],basic:pair(route.basic),skill:pair(route.skill),trait:pair(route.trait)};
  });
}
export const recruitBranches=choices;
export function branchRecord(unit){
  if(!unit||unit.enemy||!branchContracts[unit.id])return undefined;
  const routes=branchContracts[unit.id===132?132:unit.form??unit.id];
  if(!routes)return undefined;
  return routes.length===1?routes[0]:routes[unit.recruitBranch??0];
}
export function branchMove(unit,slot){
  const source=slot==='trait'?unit:unit?.branchCopy??unit;
  if(source?.enemy)return slot==='skill'?copiedEnemySkill(source.id,branchRecord(unit)?.skill):undefined;
  if(unit?.id===132&&unit.branchMimicReady&&!unit.branchCopy&&slot!=='trait')return undefined;
  return branchRecord(source)?.[slot];
}

export function branchCooldownSeconds(move){
  return move.cooldownSeconds??(move.key==='p24-a-skill'?11:8);
}
