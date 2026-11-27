/* First art study: original creatures, display-only card descriptions. */
(() => {
  window.KaikaCreatureVariants=Object.freeze([
    {id:'a-soft',name:'A · 软萌豆丁',note:'大头短腿，偏软萌幼崽。',art:'./fx/creatures/chibi-a-soft-v2.png'},
    {id:'b-round',name:'B · 圆润团子',note:'身体更圆，像一颗小团子。',art:'./fx/creatures/chibi-b-round-v2.png'},
    {id:'c-bold',name:'C · 酷萌幼兽',note:'保留小爪与尖牙，表情更有小脾气。',art:'./fx/creatures/chibi-c-bold-v2.png'}
  ].map(v=>Object.freeze(v)));
  const art=window.KaikaCreatureVariants[0].art;
  window.KaikaCreatures=Object.freeze([
    {id:'coin-scarab',name:'拾金甲',rarity:1,element:'虫 · 金',effect:'金壳生财',description:'对卡包造成伤害时获得金币。',art,artFrame:[0,0,.5,.5]},
    {id:'triple-mantis',name:'三锋螳',rarity:3,element:'草 · 刃',effect:'三锋连斩',description:'刀的划痕变为三道。',art,artFrame:[.5,0,.5,.5]},
    {id:'charge-gecko',name:'蓄电蜥',rarity:2,element:'电',effect:'静电积蓄',description:'刀静止时，仍会恢复能量。',art,artFrame:[0,.5,.5,.5]},
    {id:'frost-seal',name:'霜晶海豹',rarity:4,element:'水 · 冰',effect:'霜环',description:'周期性冰冻刀周围的卡包。',art,artFrame:[.5,.5,.5,.5]}
  ].map(c=>Object.freeze({...c,artFrame:Object.freeze(c.artFrame)})));
})();
