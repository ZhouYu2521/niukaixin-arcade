/* Approved launch pets and their paired palettes; independent of player progress. */
(() => {
  'use strict';
  const mix=(hex,target,amount)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-amount)+parseInt(target.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
  const palette=(id,name,accent,ink,secondary)=>({id,name,accent,vars:{
    '--launch-ground':'#030205','--launch-ink':ink,'--launch-purple':accent,'--launch-pink':secondary,
    '--launch-title':mix(accent,'#ffffff',.10),'--launch-stroke':ink,'--launch-depth':mix(accent,'#000000',.57),
    '--launch-backdepth':mix(accent,'#000000',.77),'--launch-crystal':mix(accent,'#000000',.65),
    '--launch-crystal-inner':mix(accent,'#000000',.82),'--launch-facet':mix(accent,'#000000',.30),
    '--launch-shade':mix(secondary,'#000000',.65),'--launch-muted':mix(ink,'#777777',.58)
  }});
  const variants=[
    {id:'blink-fox',landscape:'night-forest',name:'瞬刃灵狐',motion:'奔跑',source:'./fx/launch/phantom-fox-run-v2-source.png',crop:[0,130,384,312],fps:12,alpha:240,themes:[palette('phantom','幻影紫','#7851d4','#c6a9ff','#e99fd5'),palette('moon','月光银蓝','#789de4','#d4e3ff','#b7b5ef')]},
    {id:'bloom-fawn',landscape:'forest',name:'繁花灵鹿',motion:'轻跃',source:'./fx/launch/bloom-fawn-run-source-v1.png',crop:[0,96,384,336],fps:12,alpha:240,themes:[palette('spring','春芽绿','#78b975','#d3f0b6','#ebc7a3'),palette('blossom','樱花粉','#d982ac','#ffe0ed','#b9d5a1')]},
    {id:'charge-gecko',landscape:'highlands',name:'雷脊龙',motion:'小跑',source:'./fx/launch/charge-gecko-run-source-v1.png',crop:[0,110,384,312],fps:14,alpha:240,themes:[palette('thunder','雷霆金','#d8b64f','#ffedb0','#94cce5'),palette('volt','电光蓝','#56b0dc','#c4efff','#f4dd83')]},
    {id:'astral-lion',landscape:'grassland',name:'永曜星狮',motion:'奔跑',source:'./fx/launch/astral-lion-run-source-v1.png',crop:[0,130,384,312],fps:12,alpha:240,themes:[palette('starlight','星芒金','#dcb65f','#fff0bf','#d3b7ed'),palette('dusk','暮星蓝','#7e8ed7','#dfe0ff','#f0d5a1')]},
    {id:'frost-seal',landscape:'ice-coast',name:'霜晶海豹',motion:'游动',source:'./fx/launch/frost-seal-run-source-v1.png',crop:[0,120,384,312],fps:8,alpha:240,themes:[palette('ice','冰晶青','#63bed1','#d0f6ff','#a8c8f1'),palette('aurora','极光绿','#66c7ad','#d0ffef','#b3c8ed')]}
  ];
  const ids=variants.map(v=>v.id);
  function next(state={},random=Math.random){
    const last=ids.includes(state.last)?state.last:null;
    let remaining=Array.isArray(state.remaining)?state.remaining.filter((id,i,a)=>ids.includes(id)&&a.indexOf(id)===i&&id!==last):[];
    if(!remaining.length){remaining=[...ids];for(let i=remaining.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[remaining[i],remaining[j]]=[remaining[j],remaining[i]];}if(remaining[0]===last)[remaining[0],remaining[1]]=[remaining[1],remaining[0]];}
    const id=remaining.shift();return {id,state:{version:1,last:id,remaining}};
  }
  globalThis.KaikaLaunchConfigs=variants;
  globalThis.KaikaLaunchRotation={next,key:'kailegekai.launch.rotation.v1'};
})();
