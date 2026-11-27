/* Fixed orthogonal layout for the 26 talents. Labels have their own clear gutters. */
(() => {
  'use strict';
  const nodes={
    time:[800,80,'时','root'],
    capacity:[160,280,'量','energy'],sharp:[480,280,'斩','blade'],supply:[800,280,'速','supply'],value:[1280,280,'财','fortune'],
    recharge:[160,500,'回','energy'],range:[480,500,'域','blade'],pack2:[800,500,'贰','supply'],fallSlow:[1040,500,'缓','supply'],spirit:[1280,500,'灵','fortune'],cardGain:[1520,500,'叠','fortune'],
    infiniteUnlock:[160,720,'启','energy'],boss:[480,720,'丑','blade'],pack3:[800,720,'叁','supply'],packBurst:[1040,720,'群','supply'],shinyUnlock:[1280,720,'异','fortune'],luck:[1520,720,'幸','fortune'],
    infinite:[160,940,'∞','energy'],pack4:[800,940,'肆','supply'],packRain:[1040,940,'雨','supply'],shinyChance:[1280,940,'彩','fortune'],experience:[1520,940,'历','fortune'],
    pack5:[800,1160,'伍','supply'],goldEvent:[1760,1160,'金','fortune'],tenPull:[1760,1380,'抽','fortune'],hundredPull:[1760,1600,'百','fortune']
  };
  const routes={
    'time:capacity':[[800,80],[320,80],[320,220],[160,220],[160,280]],
    'time:sharp':[[800,80],[600,80],[600,200],[480,200],[480,280]],
    'time:supply':[[800,80],[980,80],[980,200],[800,200],[800,280]],
    'time:value':[[800,80],[1100,80],[1100,220],[1280,220],[1280,280]],
    'capacity:recharge':[[160,280],[60,280],[60,500],[160,500]],
    'capacity:infiniteUnlock':[[160,280],[280,280],[280,720],[160,720]],
    'recharge:infiniteUnlock':[[160,500],[240,500],[240,670],[160,670],[160,720]],
    'infiniteUnlock:infinite':[[160,720],[60,720],[60,940],[160,940]],
    'sharp:range':[[480,280],[360,280],[360,500],[480,500]],
    'sharp:boss':[[480,280],[580,280],[580,650],[480,650],[480,720]],
    'supply:boss':[[800,280],[640,280],[640,720],[480,720]],
    'supply:fallSlow':[[800,280],[1040,280],[1040,500]],
    'supply:packBurst':[[800,280],[1120,280],[1120,720],[1040,720]],
    'packBurst:packRain':[[1040,720],[960,720],[960,940],[1040,940]],
    'supply:pack2':[[800,280],[920,280],[920,500],[800,500]],
    'pack2:pack3':[[800,500],[700,500],[700,720],[800,720]],
    'pack3:pack4':[[800,720],[920,720],[920,940],[800,940]],
    'pack4:pack5':[[800,940],[680,940],[680,1160],[800,1160]],
    'spirit:pack5':[[1280,500],[1400,500],[1400,1160],[800,1160]],
    'tenPull:hundredPull':[[1760,1380],[1880,1380],[1880,1600],[1760,1600]],
    'goldEvent:tenPull':[[1760,1160],[1640,1160],[1640,1380],[1760,1380]],
    'value:goldEvent':[[1280,280],[1840,280],[1840,1160],[1760,1160]],
    'value:spirit':[[1280,280],[1160,280],[1160,500],[1280,500]],
    'value:cardGain':[[1280,280],[1520,280],[1520,500]],
    'spirit:shinyUnlock':[[1280,500],[1400,500],[1400,720],[1280,720]],
    'shinyUnlock:shinyChance':[[1280,720],[1160,720],[1160,940],[1280,940]],
    'cardGain:luck':[[1520,500],[1640,500],[1640,720],[1520,720]],
    'cardGain:experience':[[1520,500],[1680,500],[1680,940],[1520,940]]
  };
  const groups={all:Object.keys(nodes),energy:['capacity','recharge','infiniteUnlock','infinite'],blade:['sharp','range','boss'],supply:['supply','packBurst','packRain','fallSlow','pack2','pack3','pack4','pack5'],fortune:['value','spirit','cardGain','shinyUnlock','shinyChance','luck','experience','goldEvent','tenPull','hundredPull']};
  globalThis.PackSkillLayout={width:1960,height:1740,nodes,routes,groups};
})();
