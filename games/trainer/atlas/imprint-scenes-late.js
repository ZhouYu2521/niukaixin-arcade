// Choreography is sampled at the scrubber time. Art is authored and lit in pixelfx.
(()=>{
  function show(unit,x,y=100){
    Object.assign(unit,{visible:true,x,y});
    return unit;
  }
  function move(f,unit,x0,y0,x1,y1,start,end,pose='walk'){
    const p=f.phase(start,end),u=p*p*(3-2*p);
    unit.x=x0+(x1-x0)*u;unit.y=y0+(y1-y0)*u;
    if(p>0&&p<1){
      unit.pose=pose;unit.progress=p;
      unit.walkDistance=Math.hypot(x1-x0,y1-y0)*u;
      if(pose==='walk')unit.facing=Math.sign(x1-x0)||unit.facing;
    }
  }
  function effect(f,key,unit,start,end=1,options={}){
    if(f.t>=start&&f.t<end)f.fx(key,unit,(f.t-start)*f.duration,options);
  }
  function travel(f,key,source,target,start,end,lift=0,options={}){
    if(f.t<start||f.t>=end)return;
    const u=f.phase(start,end);
    const point={x:source.x+(target.x-source.x)*u,y:source.y+(target.y-source.y)*u-9-lift*Math.sin(Math.PI*u)};
    f.fx(key,point,(f.t-start)*f.duration,{...options,loop:true});
  }
  function hit(f,owner,target,at,key='115-follow',options={scale:.55}){
    if(f.t>=at-.07&&f.t<at+.04)owner.pose='attack';
    effect(f,key,target,at,at+.13,options);
  }
  function cue(f,...events){
    const cue=events.filter(([start])=>f.t>=start).at(-1);
    if(cue)f.note(cue[1]);
  }
  const scenes={
    102(f){
      const {self:s,ally:a}=f;show(a,134);f.foe.visible=false;
      if(f.t>.16&&f.t<.30)s.pose='brace';
      a.health=.36+.08*f.phase(.28,.31);
      effect(f,'102-harvest',a,.28);effect(f,'102-fruit',s,.75);
      cue(f,[0,'持有树果'],[.28,'吃下树果，最近队友回复8%生命'],[.75,'波末成功补回一枚同种树果']);
    },
    104(f){
      const {self:s,foe:e,back:b}=f;show(b,146,99);b.id=23;
      for(const at of [.10,.22,.36])hit(f,s,e,at);
      travel(f,'104-bone',s,e,.39,.61,18);
      travel(f,'104-bone',e,s,.61,.92,3);
      effect(f,'115-follow',b,.745,.84);
      b.health=1-.19*f.phase(.745,.76);
      cue(f,[0,'连续普攻命中'],[.36,'第三击命中，掷出骨棒'],[.61,'骨棒折返'],[.745,'回程击中途中的敌人']);
    },
    106(f){
      const {self:s,foe:e}=f;
      move(f,s,76,100,179,100,.04,.44);move(f,e,201,100,225,100,.55,.67,'brace');
      effect(f,'106-spring',s,.42,.96,{dx:3,dy:7});hit(f,s,e,.55,'107-knuckle',{scale:.7});
      cue(f,[0,'主动接近目标'],[.42,'移动满60单位，普攻强化'],[.55,'普攻命中，击退目标']);
    },
    107(f){
      const {self:s,foe:e}=f;s.x=177;
      for(const at of [.17,.35,.61])hit(f,s,e,at,'107-knuckle',{scale:at===.61?1:.58});
      if(f.t>=.41&&f.t<.61)e.cast=f.phase(.41,.61);
      cue(f,[0,'普攻和拳招累计次数'],[.41,'目标开始施法'],[.61,'第三击命中，打断施法']);
    },
    108(f){
      const {self:s,foe:e,ally:a}=f;show(a,119,117);s.x=171;
      move(f,e,206,100,189,101,.47,.60,'brace');
      for(const at of [.13,.28,.45])hit(f,s,e,at,'108-coil',{scale:.85});
      effect(f,'142-mark',e,.48,.92,{dy:-16,scale:.75});hit(f,a,e,.76);
      effect(f,'108-mend',a,.76);a.health=.39+f.value/100*f.phase(.76,.79);
      cue(f,[0,'普攻累计命中'],[.45,'第三击将目标拉近'],[.76,'最近队友命中标记，回复生命']);
    },
    109(f){
      const {self:s,foe:e}=f;s.pose='idle';
      effect(f,'109-seal',e,.05,.82,{dy:-8});hit(f,e,s,.57);
      cue(f,[0,'开场寻找最近敌人'],[.05,'敌方刻印被封锁'],[.57,'目标仍可普攻'],[.82,'封锁结束']);
    },
    111(f){
      const {self:s,foe:e,ally:a}=f;show(a,95,113);s.x=140;
      if(f.t>.19&&f.t<.39)e.pose='attack';
      travel(f,'125-arc',e,s,.25,.40,2,{scale:.6});
      effect(f,'111-rod',s,.40);effect(f,'111-ward',a,.41,.95);
      cue(f,[0,'单体电招瞄准队友'],[.40,'电击由持有者吸收'],[.41,'最近队友获得护盾'],[.95,'护盾结束']);
    },
    113(f){
      const {self:s,foe:e}=f;move(f,s,136,100,180,100,.04,.32);hit(f,s,e,.41);
      effect(f,'113-flinch',e,.41,.56,{dy:-13});
      if(f.t>=.41&&f.t<.56)e.pose='brace';
      cue(f,[0,'普攻原本没有随机附带效果'],[.41,'本次普攻使目标畏缩'],[.56,'目标恢复行动']);
    },
    114(f){
      const {ally:a,foe:e,back:b}=f;show(a,164,101);show(b,145,83);e.x=186;
      a.health=.56-.12*f.phase(.17,.19)+.12*f.phase(.30,.34);
      for(const target of [e,b])effect(f,'114-root',target,.29,.68,{dy:5});
      effect(f,'114-mend',a,.30);
      cue(f,[0,'最近队友遭到攻击'],[.19,'队友生命降至一半以下'],[.30,'两名敌人被定身，队友回复生命'],[.68,'藤根松开']);
    },
    115(f){
      const {self:s,foe:e}=f;s.x=151;
      for(const at of [.12,.30,.48]){
        // The parent leans into contact then settles back on her mark.
        s.x+=24*Math.sin(Math.PI*f.phase(at-.075,at+.075));
        hit(f,s,e,at);
      }
      if(f.t>=.54&&f.t<.91)f.childHop=f.phase(.54,.91);
      effect(f,'107-knuckle',e,.735,.86,{dx:-6,dy:-2,scale:.96});
      e.health=1-.1*(f.phase(.12,.14)+f.phase(.30,.32)+f.phase(.48,.50))-.1*f.value/100*f.phase(.735,.75);
      cue(f,[0,'母兽普攻命中计数'],[.48,'第三击命中'],[.54,'幼兽跃出育儿袋'],[.735,'幼兽跟击同一目标'],[.83,'幼兽跳回育儿袋']);
    },
    116(f){
      const {self:s,foe:e,back:b,ally:a}=f;show(a,108,117);show(b,239,94);
      hit(f,s,e,.33,'107-knuckle');effect(f,'116-sight',b,.33,.93,{dx:10,dy:-5});
      hit(f,a,b,.70);
      cue(f,[0,'瞄准前方敌人'],[.33,'暴击，标记其后方敌人'],[.70,'队友普攻标记目标'],[.93,'标记结束']);
    },
    118(f){
      const {self:s,foe:e}=f;e.x=175;
      move(f,s,138,100,108,103,.12,.29,'brace');
      if(f.t>=.44)move(f,s,108,103,154,99,.44,.64);
      effect(f,'118-current',s,.28,.42,{dy:6});effect(f,'118-current',s,.45,.68,{dy:6});
      hit(f,s,e,.67);
      cue(f,[0,'持有者遭到推离'],[.28,'进入逆流状态'],[.45,'近战普攻突进'],[.67,'普攻增伤']);
    },
    120(f){
      const {self:s,ally:a}=f;show(a,143,106);f.foe.visible=false;s.health=.83;
      a.health=.22+f.value/100*f.phase(.54,.57);
      effect(f,'109-seal',a,.01,.54,{scale:.6,dy:-15});effect(f,'120-cleanse',a,.54);
      cue(f,[0,'队友带有异常状态'],[.54,'净化异常并回复生命']);
    },
    122(f){
      const {self:s,ally:a,foe:e}=f;show(a,115,115);hit(f,e,s,.35);
      effect(f,'122-filter',s,.35,.55);effect(f,'122-filter',a,.36,.94);
      s.health=.89-.2*(1-f.value/100)*f.phase(.35,.38);
      cue(f,[0,'克制属性攻击袭来'],[.35,'本次受伤减少'],[.36,'首次触发，队友共享减伤'],[.94,'共享结束']);
    },
    123(f){
      const {self:s,foe:e,back:b,side:d}=f;s.x=177;show(b,214,77);show(d,215,116);
      for(const at of [.15,.36,.67])hit(f,s,e,at);
      for(const at of [.36,.67])for(const u of [b,d])effect(f,'123-blade',u,at,at+.14,{flip:u===d});
      cue(f,[0,'普攻同一敌人'],[.36,'第二击开启双刃，当击分斩两侧'],[.67,'持续期间普攻再次分斩']);
    },
    124(f){
      const {self:s,foe:e}=f;
      effect(f,'124-dream',s,.15,.53);hit(f,e,s,.53);effect(f,'124-slow',e,.53,.94);
      cue(f,[0,'敌方技能开始锁定'],[.15,'首次被锁定，获得护盾'],[.53,'盾破，攻击者普攻减速'],[.94,'减速解除']);
    },
    125(f){
      const {self:s,foe:e,back:b}=f;show(b,227,85);
      for(const at of [.15,.36]){hit(f,e,s,at,'111-rod');effect(f,'125-charge',s,at,at+.17);}
      hit(f,s,e,.62,'125-arc');travel(f,'125-arc',e,b,.63,.72,0,{scale:.55});effect(f,'111-rod',b,.72);
      cue(f,[0,'电击来袭'],[.15,'积蓄第一层电荷'],[.36,'积满两层'],[.62,'普攻追加电弧'],[.72,'电弧击中附近敌人']);
    },
    126(f){
      const {self:s,foe:e,back:b}=f;s.x=163;show(b,228,94);e.x=188;
      hit(f,e,s,.27);effect(f,'136-flash-fire',e,.28,.78,{scale:.7});
      effect(f,'126-fire-ring',e,.30);b.health=1-.22*f.phase(.34,.37);
      cue(f,[0,'受到接触攻击'],[.28,'攻击者被灼伤'],[.30,'首次引爆火圈，波及附近敌人']);
    },
    127(f){
      const {self:s,foe:e}=f;s.x=177;effect(f,'122-filter',e,.02,.90);
      hit(f,s,e,.53,'127-break',{scale:1});e.health=.92-.28*f.phase(.53,.55);
      cue(f,[0,'目标持有刻印护盾'],[.53,'本击穿透护盾，本体失去生命']);
    },
    128(f){
      const {self:s,foe:e,back:b}=f;show(b,241,102);
      move(f,s,74,100,178,100,.04,.45);move(f,e,201,100,225,102,.49,.63,'brace');
      hit(f,s,e,.48);effect(f,'128-crash',{x:232,y:96},.63);
      e.health=1-.14*f.phase(.48,.50)-.10*f.phase(.63,.65);b.health=1-.1*f.phase(.63,.65);
      cue(f,[0,'累计主动移动'],[.48,'普攻击退主目标'],[.63,'两敌发生碰撞，同时受伤']);
    },
    129(f){
      const {self:s,foe:e,back:b,side:d}=f;s.id=130;show(b,238,82);show(d,237,117);
      for(const u of [e,b,d])effect(f,'129-intimidate',u,.12,.38,{dy:-7});
      effect(f,'113-flinch',e,.65,.78,{dy:-14});effect(f,'129-intimidate',e,.65,.88);
      cue(f,[0,'暴鲤龙入场'],[.12,'最近敌人的物攻降低一级'],[.65,'造成畏缩，再降低该敌物攻']);
    },
    131(f){
      const {self:s,foe:e,ally:a,back:b}=f;s.x=109;show(a,161,109);a.health=.23;show(b,174,82);
      effect(f,'131-tide',a,.29,.59,{dy:5});
      move(f,e,182,102,211,107,.39,.54,'brace');move(f,b,174,82,198,70,.39,.54,'brace');
      for(const u of [s,a])effect(f,'131-ward',u,.41,.94);
      cue(f,[0,'找到最虚弱的队友'],[.29,'以队友为中心掀浪'],[.41,'附近敌人被击退，友军得盾']);
    },
    132(f){
      const {self:s,foe:e}=f;e.id=4;
      if(f.t>=.18)s.form=4;
      for(const at of [.25,.40,.55])hit(f,s,e,at);
      effect(f,'132-mimic',s,.55,.69);travel(f,'136-flash-fire',s,e,.65,.78,3,{scale:.48});
      effect(f,'115-follow',e,.78);
      cue(f,[0,'示例对手为小火龙'],[.18,'变身后使用火花'],[.55,'第三次伤害普攻'],[.78,'单独结算模仿的火花']);
    },
    133(f){
      const {self:s,foe:e}=f;s.x=179;
      for(const at of [.15,.31,.47,.72])hit(f,s,e,at);
      effect(f,'133-adapt',s,.47,.93,{scale:.75});
      e.health=1-.09*(f.phase(.15,.17)+f.phase(.31,.33)+f.phase(.47,.49))-.09*(1+f.value/100)*f.phase(.72,.74);
      cue(f,[0,'伊布只有本系普攻'],[.47,'连续命中三次，获得增伤'],[.72,'强化期间再次命中']);
    },
    134(f){
      const {self:s,ally:a}=f;show(a,175,115);f.foe.visible=false;
      s.health=.62-.22*f.phase(.15,.18)+f.value/100*f.phase(.63,.66);a.health=.31+f.value/100*f.phase(.63,.66);
      move(f,s,72,100,151,114,.25,.63);s.visible=f.t<.25||f.t>=.63;
      if(!s.visible)effect(f,'134-melt',{x:s.x,y:s.y-2},.25,.63);
      for(const u of [s,a])effect(f,'134-heal',u,.63);
      cue(f,[0,'生命下降'],[.18,'首次降至40%生命'],[.25,'化水脱险'],[.63,'在队友旁现身，双方回血']);
    },
    135(f){
      const {self:s,ally:a,foe:e,back:b}=f;show(a,112,116);show(b,225,80);
      for(const at of [.12,.25,.38])hit(f,s,e,at);
      effect(f,'135-relay',a,.38,.92,{scale:.77});hit(f,a,e,.59);
      effect(f,'125-arc',e,.60);travel(f,'125-arc',e,b,.62,.72,2,{scale:.55});effect(f,'111-rod',b,.72);
      cue(f,[0,'主目标已麻痹'],[.38,'第三次普攻，最近队友带电'],[.60,'队友普攻追加电击'],[.72,'电弧跳至附近敌人']);
    },
    136(f){
      const {self:s,ally:a,foe:e}=f;show(a,116,116);a.id=4;e.id=77;
      travel(f,'136-flash-fire',e,s,.12,.33,3,{scale:.65});
      effect(f,'136-flash-fire',s,.33,1,{dy:-8});effect(f,'136-flash-fire',a,.33,.91,{dy:-8});
      cue(f,[0,'火招来袭'],[.33,'吸收火招，本场火伤提升；最近队友共享四秒'],[.91,'共享结束，持有者仍获增幅']);
    },
    137(f){
      const {self:s,foe:e}=f;s.x=177;hit(f,s,e,.22);effect(f,'137-download',e,.22,.42);
      effect(f,'133-adapt',s,.36,.71,{scale:.72});
      cue(f,[0,'首次命中'],[.22,'下载比较目标的物防与特防'],[.36,'本例提升物攻一级']);
    },
    138(f){
      const {self:s,foe:e}=f;for(const at of [.13,.26,.39])hit(f,e,s,at);
      s.health=.90-.1*(f.phase(.13,.15)+f.phase(.26,.28)+f.phase(.39,.41))+f.value/200*f.phase(.78,.81);
      effect(f,'138-shell',s,.39,.78);effect(f,'138-heal',s,.78);
      cue(f,[0,'承受直接攻击'],[.39,'第三次受击，获得护盾'],[.78,'护盾到期，剩余盾量的一半转为治疗']);
    },
    140(f){
      const {self:s,foe:e,back:b}=f;s.x=178;show(b,244,83);
      hit(f,s,e,.32);e.health=.23*(1-f.phase(.32,.34));if(f.t>.40)e.visible=false;
      if(f.t>.43)move(f,s,178,100,222,84,.43,.68);
      hit(f,s,b,.73);b.health=1-.28*f.phase(.73,.76);
      for(const [u,at] of [[e,.32],[b,.73]])travel(f,'140-feed',u,s,at,at+.095,5,{scale:.75});
      s.health=.33+f.value/100*(.23*f.phase(.32,.34)+.28*f.phase(.73,.76));
      cue(f,[0,'攻击半血以下的目标'],[.32,'击倒并吸血'],[.73,'击倒后三秒内，攻击满血目标也能吸血']);
    },
    142(f){
      const {self:s,foe:e,back:b}=f;show(b,239,85);
      effect(f,'142-mark',e,.07,.47,{dy:-16});
      move(f,s,78,100,180,99,.21,.46,'fly');hit(f,s,e,.47,'142-hunt');
      e.health=.17*(1-f.phase(.47,.49));if(f.t>.55)e.visible=false;
      if(f.t>.56)move(f,s,180,99,223,85,.56,.76,'fly');
      hit(f,s,b,.76,'142-hunt');b.health=1-.22*f.phase(.76,.78);
      cue(f,[0,'寻找射程内残血敌人'],[.07,'锁定目标'],[.47,'击倒锁定目标'],[.76,'向新目标追加一次普攻']);
    },
    143(f){
      const {self:s,foe:e,ally:a}=f;show(a,115,114);
      travel(f,'136-flash-fire',e,s,.14,.32,0,{scale:.6});
      effect(f,'143-insulate',s,.31,.54);effect(f,'134-heal',s,.35);
      effect(f,'143-insulate',a,.35,.95);
      s.health=.60-.11*f.phase(.32,.34)+.15*f.phase(.35,.39);
      cue(f,[0,'火属性攻击来袭'],[.32,'减免火伤，首次低于半血'],[.35,'回复生命，最近队友共享火冰减伤']);
    },
    144(f){
      const {foe:e,back:b,side:d}=f;show(b,230,77);show(d,254,115);
      for(const [x,y] of [[55,49],[171,70],[284,39]])effect(f,'144-snow',{x,y},.025,.97,{scale:1.10});
      for(const u of [e,b,d])effect(f,'124-slow',u,.45,.89,{scale:.60,dy:4});
      for(const u of [e,b])effect(f,'144-frost',u,.46,.74);
      cue(f,[0,'开场降雪'],[.45,'全体敌人移速和攻速下降'],[.46,'首轮冻结其中两名敌人'],[.74,'冻结解除']);
    },
    145(f){
      const {self:s,ally:a,foe:e,back:b,side:d}=f;show(a,108,116);show(b,235,82);show(d,261,112);f.rain='storm';
      for(const [unit,at] of [[s,.10],[a,.28],[s,.46]])if(f.t>=at&&f.t<at+.075)unit.pose='attack';
      for(const u of [e,b,d]){
        effect(f,'145-storm',u,.50,.82,{dy:-23});
        u.health=.94-.2*f.phase(.55,.58);
      }
      cue(f,[0,'入场降雨'],[.28,'队友施放第二次主动技能'],[.46,'第三次主动触发雷暴'],[.57,'最多三敌各中一道雷']);
    },
    146(f){
      const {self:s,ally:a,foe:e}=f;show(a,151,111);a.id=6;
      for(const u of [s,a])effect(f,'146-ember',u,.04,u===a?.55:1,{dx:-10,dy:-8});
      hit(f,e,a,.55);effect(f,'146-revive',a,.55);
      a.health=.57-.56*f.phase(.55,.565)+f.value/100*f.phase(.565,.59);
      cue(f,[0,'入场分发余烬'],[.55,'队友承受致命伤害'],[.565,'消耗该队友的余烬，保命并回复生命']);
    },
    147(f){
      const {self:s,ally:a,foe:e}=f;show(a,153,112);
      for(const u of [s,a])effect(f,'147-scales',u,.025,.50,{dx:-9,dy:0});
      hit(f,e,a,.32);effect(f,'134-heal',a,.68);effect(f,'147-scales',a,.69,1,{dx:-9});
      a.health=1-.2*(1-f.value/100)*f.phase(.32,.35)+.2*(1-f.value/100)*f.phase(.68,.69);
      cue(f,[0,'全队获得龙鳞'],[.32,'直接受击减伤'],[.50,'初始龙鳞到期'],[.69,'队友回满生命，重新获得龙鳞']);
    },
    150(f){
      const {foe:e,back:b}=f;show(b,244,82);b.id=64;
      for(const [u,at] of [[e,.38],[b,.73]]){
        effect(f,'150-helix',u,.02,1);
        if(f.t>=at-.13&&f.t<at){u.cast=f.phase(at-.13,at);u.pose='attack';}
        effect(f,'150-rebuke',u,at,at+.19);
        u.health=.90-.21*f.phase(at,at+.035);
      }
      cue(f,[0,'念场笼罩敌方，主动技能冷却恢复减慢'],[.38,'首敌施法完毕，念力反击'],[.73,'另一敌人施法完毕，独立结算反击']);
    },
    151(f){
      const {self:s,ally:a,foe:e,back:b,side:d}=f;show(a,111,116);show(b,234,82);show(d,259,115);
      for(const u of [s,a]){
        effect(f,'111-ward',u,.015,.34,{scale:.8});
        u.health=.46+.05*(f.phase(.24,.26)+f.phase(.42,.44)+f.phase(.64,.66));
        for(const at of [.24,.42,.64])effect(f,'151-heal',u,at,at+.12);
      }
      for(const [at,key] of [[.24,'136-flash-fire'],[.42,'114-root'],[.64,'134-melt']]){
        travel(f,key,at===.42?s:a,e,at-.08,at,2,{scale:.4});
        hit(f,at===.42?s:a,e,at);
      }
      effect(f,'151-resonate',s,.49,.79);
      for(const u of [e,b,d]){effect(f,'131-tide',u,.68,.85,{scale:.43});u.health=1-.19*f.phase(.68,.72);}
      cue(f,[0,'全队获得开场护盾'],[.24,'首次命中火属性，全队回复'],[.42,'记录草属性'],[.64,'水属性命中，集齐三种'],[.68,'全体敌人受到水属性共鸣伤害']);
    }
  };
  Object.assign(imprintScenes,scenes);
})();
