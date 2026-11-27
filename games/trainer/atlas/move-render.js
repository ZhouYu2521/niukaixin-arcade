// 火招的受热反馈跟随每个目标的接触时刻，退色不延长实际灼伤状态。
function kantoHitHeat(score,entry,t,at,duration){
  if(entry.type!=='火' || entry.category==='变化' || at===undefined || t<at)return 0;
  const age=(t-at)*duration;
  if(score.slot==='skill' && score.id===6){
    const rise=Math.min(1,age/64);
    const cool=Math.max(0,Math.min(1,(.975-t)/(.975-.76)));
    return rise*cool;
  }
  return Math.max(0,1-age/(score.slot==='basic'?245:400));
}
  const legendaryScenes = {
    144:{shade:'23,43,84',depth:.39,ms:2570},
    145:{shade:'24,29,61',depth:.50,ms:2290},
    146:{shade:'71,31,49',depth:.36,ms:2570},
    150:{shade:'35,17,70',depth:.53,ms:2460},
    151:{shade:'41,38,77',depth:.36,ms:2710}
  };
  const showcaseScenes = {
    3:{shade:'49,64,53',depth:.36,ms:1960,peak:.51,clear:.84},
    9:{shade:'23,64,90',depth:.32,ms:1630,peak:.31,clear:.76},
    26:{shade:'48,36,69',depth:.48,ms:1790,peak:.36,clear:.74},
    135:{shade:'22,35,67',depth:.50,ms:1850,peak:.42,clear:.79}
  };
  // The clock includes the travel, impact and recovery, not just the attacker's gesture.
  function skillDuration(s){
    const scene=legendaryScenes[s.id] || showcaseScenes[s.id];
    if(scene)return scene.ms;
    if(s.hits>1)return 1760;
    if(['solar','echo','counter','double-sacrifice','follow-slash'].includes(s.pattern))return 1920;
    if(['melee','dash'].includes(s.kind))return 1050;
    if(['throw','dive'].includes(s.kind))return 1390;
    if(s.pattern==='linger' || s.shape==='chain' || s.shape==='triple')return 1620;
    return 1350;
  }
