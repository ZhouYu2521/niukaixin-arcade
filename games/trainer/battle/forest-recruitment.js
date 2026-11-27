import {recruitCandidates} from './forest-symbols.js?v=initial-form-recruit-1';
import {coreAvailable,coreUsed} from './forest-echo.js';
// Ordinary draws follow Recruitment.rollGrade's order. Special is awarded
// explicitly by the Joker rule and has no weight in the ordinary pool.
export const gradeNames={normal:'普通',advanced:'高级',rare:'稀有',legendary:'传说',prism:'棱彩',special:'特殊'};
const order=['normal','advanced','rare','legendary','prism'];
export function recruitableGrades(symbol,weights){
  const available=order.filter(key=>recruitCandidates(symbol,key).length);
  const weighted=available.filter(key=>weights[key]>0);
  // Keep the reel type when its lowest recruit grade is above the unlocked weights.
  return weighted.length?weighted:available.slice(0,1);
}

export function recruitGrade(symbol,weights,jackpotFinal,random=Math.random){
  if(symbol==='ditto')return 'special';
  if(jackpotFinal)return 'prism';
  const pool=recruitableGrades(symbol,weights);
  if(pool.length<2)return pool[0]??'normal';
  const total=pool.reduce((sum,key)=>sum+weights[key],0);
  let roll=random()*total;
  for(const grade of pool){
    roll-=weights[grade];
    if(roll<0)return grade;
  }
  return pool.at(-1);
}

export function cloverCell(state,random=Math.random){
  if(!state.cores.includes('FourLeafClover'))return;
  if(state.clover?.wave!==state.round){
    const choices=[0,1,2,3,4,5,6,7,8].filter(cell=>cell!==state.clover?.cell);
    state.clover={wave:state.round,cell:choices[Math.floor(random()*choices.length)],used:false};
  }
  if(coreAvailable(state,'FourLeafClover',state.clover.used?state.round:undefined))return state.clover.cell;
}

// WinSequence consumes all pending extras for a symbol on its first matching line.
export function recruitWinningLines(state,grid,lines,lineSymbol,jackpot,spawn,random=Math.random,baseCount=1){
  const symbols=lines.map(line=>lineSymbol(grid,line)),extras=[];
  const first=symbols[0];
  if(!first)return [];
  const cell=cloverCell(state,random);
  const cloverLine=cell===undefined?-1:lines.findIndex(line=>line.includes(cell));
  if(cloverLine>=0){
    coreUsed(state,'FourLeafClover');state.clover.used=true;
    const instance=state.echoInstances?.FourLeafClover;if(instance)instance._cloverIndex=cell+1;
  }
  for(const core of state.cores){
    if(core==='EchoLantern'){
      if(state.lastWinSymbol===first)extras.push(first);
      state.lastWinSymbol=first;
    }else if(core==='ResonantAnvil'&&coreAvailable(state,'ResonantAnvil',state.anvilWave)){
      const match=symbols.find(sym=>sym!=='ditto'&&grid.filter(value=>value===sym).length>=4);
      if(match){extras.push(match);state.anvilWave=coreUsed(state,'ResonantAnvil')}
    }else if(core==='Wildcard'){
      for(const [i,line] of lines.entries())if(line.some(cell=>grid[cell]==='ditto'))extras.push(symbols[i]);
    }
  }
  return lines.map((line,i)=>{
    const symbol=symbols[i],prism=jackpot&&i===lines.length-1;
    const awards=[];
    function recruit(base){
      let grade,rolls;
      if(base&&state.cores.includes('JokerGrin')&&coreAvailable(state,'JokerGrin',state.grinWave)&&symbol!=='ditto'&&line.some(cell=>grid[cell]==='ditto')){
        const a=recruitGrade(symbol,state.recruitWeights,false,random),b=recruitGrade(symbol,state.recruitWeights,false,random);
        rolls=[a,b];grade=prism?'prism':order[Math.max(order.indexOf(a),order.indexOf(b))];state.grinWave=coreUsed(state,'JokerGrin');
      }else grade=recruitGrade(symbol,state.recruitWeights,prism,random);
      if(base&&symbol!=='ditto'&&line.includes(state.goldCell)&&state.cores.includes('GoldenLever')){
        const rank=order.indexOf(grade);
        const ceiling=order.findLastIndex(g=>state.recruitWeights[g]>0);
        if(rank>=0&&rank<ceiling)grade=order[rank+1];
      }
      const award=spawn(symbol,grade);
      awards.push(rolls?{...award,grinRolls:rolls}:award);
    }
    const count=baseCount*(state.doubleBaseRecruit?2:1);
    for(let n=0;n<count;n++)recruit(true);
    if(i===cloverLine){
      for(let beat=0;beat<2;beat++){
        const award=spawn(symbol,recruitGrade(symbol,state.recruitWeights,false,random));
        awards.push({...award,cloverBeat:beat,cloverCell:cell});
      }
    }
    for(let j=0;j<extras.length;j++)if(extras[j]===symbol){extras[j]=null;recruit(false)}
    return awards;
  });
}
