// 中段刻印均以秒编排。进度条可以向前、向后跳到同一结算帧。
(()=>{
  const now=f=>f.t*f.duration;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const phase=(time,start,end)=>clamp((time-start)/(end-start));
  const active=(f,start,end)=>now(f)>=start&&now(f)<end;
  const mix=(a,b,u)=>a+(b-a)*u;
  const foot=unit=>({x:unit.x,y:unit.y+1});
  const chest=unit=>({x:unit.x,y:unit.y-10});
  const point=(x,y)=>({x,y});

  function cue(f,...phases){
    const stage=phases.filter(([at])=>now(f)>=at).at(-1);
    if(stage)f.note(stage[1]);
  }
  function at(f,key,receiver,start,end,options){
    if(active(f,start,end))f.fx(key,receiver,now(f)-start,options);
  }
  function flash(f,unit,start,color='#fff1cf'){
    if(active(f,start,start+.105))unit.tint=color;
  }
  function attack(f,unit,start,end){
    if(active(f,start,end))unit.pose='attack';
  }
  function walk(f,unit,from,to,start,end){
    const raw=phase(now(f),start,end),u=raw*raw*(3-2*raw);
    unit.x=mix(from.x,to.x,u);unit.y=mix(from.y,to.y,u);
    if(active(f,start,end)){
      unit.pose='walk';unit.facing=Math.sign(to.x-from.x)||unit.facing;
      unit.walkDistance=Math.hypot(to.x-from.x,to.y-from.y)*u;
    }
  }
  function reel(f,unit,start,end){
    if(active(f,start,end)){unit.pose='brace';unit.progress=phase(now(f),start,end);}
  }
  // 轨迹由实际演示中的释放点和接触点决定；弹体本身取自 pixelfx 帧图集。
  function throwFx(f,key,from,to,start,end,lift=0,options={}){
    if(!active(f,start,end))return;
    const u=phase(now(f),start,end);
    const anchor=point(mix(from.x,to.x,u),mix(from.y,to.y,u)-Math.sin(Math.PI*u)*lift);
    f.fx(key,anchor,now(f)-start,{flip:to.x<from.x,...options});
  }
  function strike(f,target,hit,key='66-hit',scale=.7){
    flash(f,target,hit);
    at(f,key,target,hit,hit+.40,{scale});
    reel(f,target,hit,hit+.16);
  }
  function jab(f,source,target,hit,key='66-hit'){
    attack(f,source,hit-.24,hit+.09);
    strike(f,target,hit,key);
  }
  function hp(f,base,change,start,end){
    return clamp(base+change*phase(now(f),start,end));
  }

  imprintScenes[52]=f=>{
    const {self,foe}=f;
    self.x=161;foe.x=184;
    jab(f,self,foe,.88);
    foe.health=hp(f,.12,-.12,.88,.91);foe.visible=now(f)<1.04;
    // Victory is the source; rewards come to the holder even while standing still.
    for(const [i,x] of [179,190,199].entries()){
      const start=1.16+i*.16,end=1.83+i*.16;
      throwFx(f,'52-coin',point(x,96),point(self.x,self.y-10),start,end,12+i*3,{scale:.77});
    }
    at(f,'52-collect',self,2.12,2.5);
    cue(f,[0,'最后一名敌人生命见底'],[1.04,'本波获胜'],[2.12,'全队额外获得'+f.value+'金币']);
  };
  imprintScenes[54]=f=>{
    const rainEnd=6*(1-f.value/100);
    if(now(f)<rainEnd)f.rain='rain';
    at(f,'54-clear',f.self,0,.70);
    cue(f,[0,'降雨持续时间缩短'+f.value+'%'],[rainEnd,'降雨提前结束']);
  };
  imprintScenes[56]=f=>{
    const {self,foe}=f;
    self.x=153;foe.x=179;foe.id=39;
    attack(f,foe,.22,.64);flash(f,self,.64,'#bc95c7');
    at(f,'56-defy',self,.65,3.65);
    if(active(f,1.5,2.37))foe.cast=.84*phase(now(f),1.5,2.37);
    jab(f,self,foe,2.37,'56-break');
    cue(f,[0,'敌人使用降低能力的招式'],[.65,'攻击升2级，普攻可打断施法'],[1.5,'敌人准备施法'],[2.37,'普攻打断施法'],[3.65,'打断窗口结束，攻击等级保留']);
  };
  imprintScenes[58]=f=>{
    const {self,foe,ally}=f;
    self.x=152;self.y=86;ally.visible=true;ally.x=105;ally.y=118;foe.x=220;foe.id=72;
    ally.health=.23;self.health=hp(f,.89,-.20*(1-f.value/100),2.24,2.35);
    at(f,'58-guard',ally,.62,3.62);
    attack(f,foe,1.60,1.98);
    throwFx(f,'72-needle',chest(foe),chest(self),1.91,2.24,0,{scale:.6});
    at(f,'58-block',self,2.24,2.59);flash(f,self,2.24);
    cue(f,[0,'队友生命最低'],[.62,'开始守护队友'],[2.24,'守护者承伤，减伤'+f.value+'%'],[3.62,'守护结束']);
  };
  imprintScenes[60]=f=>{
    const {self,foe,ally}=f;
    self.x=112;ally.visible=true;ally.x=155;ally.y=114;foe.id=7;
    const hit=1.58;
    attack(f,foe,.63,1.08);
    throwFx(f,'60-water',chest(foe),chest(self),.92,hit,4);
    at(f,'60-absorb',self,hit,hit+.42);
    for(const unit of [self,ally])at(f,'60-heal',unit,hit,hit+.6);
    self.health=hp(f,.51,f.value/100,hit,hit+.2);ally.health=hp(f,.36,f.value/100,hit,hit+.2);
    cue(f,[0,'水属性攻击来袭'],[hit,'储水吸收攻击，自己与最近队友同时回血']);
  };
  imprintScenes[63]=f=>{
    const {self,ally,foe}=f;ally.visible=true;ally.x=127;self.x=now(f)<1.16?154:97;foe.id=64;
    // 已经锁地的招式继续飞向原落点。
    if(active(f,.32,.91))foe.cast=phase(now(f),.32,.91);
    attack(f,foe,.83,1.14);
    throwFx(f,'96-dream',chest(foe),point(154,90),1.00,1.75,4);
    at(f,'63-blink',point(154,90),1.15,1.57);at(f,'63-blink',self,1.16,1.58);
    for(const unit of [self,ally])at(f,'63-shield',unit,1.16,4.16);
    at(f,'66-hit',point(154,90),1.75,2.13,{scale:.7});
    cue(f,[0,'敌方主动技能锁定凯西'],[1.16,'闪到队友身后，两人获得护盾'],[1.75,'攻击落在旧位置'],[4.16,'护盾解除']);
  };
  imprintScenes[66]=f=>{
    const {self,foe}=f;self.x=161;foe.x=184;
    foe.health=hp(f,.88,-.20*(1+f.value/100),1.10,1.19);
    self.health=hp(f,.86,-.16,2.64,2.74);
    jab(f,self,foe,1.1);jab(f,foe,self,2.64);
    cue(f,[0,'双方互攻'],[1.10,'自己的攻击必中，伤害提高'+f.value+'%'],[2.64,'对手反攻同样必中']);
  };
  imprintScenes[69]=f=>{
    const {self,foe}=f;self.x=130;foe.x=155;
    jab(f,foe,self,.83);
    self.health=clamp(.58-.18*phase(now(f),.83,.91)+f.value/100*phase(now(f),1.41,1.53));
    const mouth=point(self.x+6,self.y-12);
    throwFx(f,'69-berry',point(self.x+12,self.y-5),mouth,.91,1.41,3);
    at(f,'69-heal',self,1.41,2.01);
    cue(f,[0,'生命接近触发线'],[.91,'生命降至40%，自动吃树果'],[1.41,'回复'+f.value+'%最大生命']);
  };
  imprintScenes[72]=f=>{
    const {self,foe,back,ally}=f;
    self.x=105;foe.x=198;back.visible=true;back.x=221;back.y=94;ally.visible=true;ally.x=154;ally.y=115;ally.id=72;
    for(const hit of [.56,1.00,1.44]){
      attack(f,self,hit-.3,hit-.12);
      throwFx(f,'72-needle',chest(self),chest(foe),hit-.22,hit,0,{scale:.63});
      flash(f,foe,hit);
    }
    at(f,'72-cloud',foot(foe),1.44,4.44);
    if(now(f)>=1.44)for(const unit of [foe,back])unit.poisonEnd=6;
    attack(f,ally,2.36,2.66);
    throwFx(f,'72-needle',chest(ally),chest(foe),2.56,2.92,0,{scale:.68});
    strike(f,foe,2.92);
    foe.health=hp(f,.8,-.16*(1+f.value/100),2.92,3.01);
    cue(f,[0,'普攻连续命中'],[1.44,'第三击放出毒幕，幕中两敌中毒'],[2.92,'队友对幕内中毒目标增伤'+f.value+'%'],[4.44,'毒幕消散']);
  };
  imprintScenes[74]=f=>{
    const {self,foe}=f;self.x=155;foe.x=181;foe.id=66;
    attack(f,foe,1.21,1.72);reel(f,self,1.58,1.76);
    self.health=now(f)<1.58?1:Math.min(1,.01+f.value/100);
    flash(f,self,1.58);at(f,'74-rock',self,1.58,2.06);at(f,'74-heal',self,1.58,2.10);
    cue(f,[0,'满血承受致命一击'],[1.58,'结实保命，立即回复'+f.value+'%最大生命']);
  };
  imprintScenes[77]=f=>{
    const {self,foe,back}=f;foe.x=189;back.visible=true;
    walk(f,self,point(69,108),point(173,97),.12,1.39);
    walk(f,back,point(145,77),point(145,104),1.69,3.16);
    at(f,'77-hoof',self,1.39,4.39);jab(f,self,foe,1.88);
    at(f,'77-trail',point(self.x-36,self.y+2),1.88,3.88);
    strike(f,back,2.64);back.health=hp(f,.9,-.22,2.64,2.72);
    cue(f,[0,'主动移动'],[1.39,'累计移动100单位，踏焰生效'],[1.88,'普攻在身后留下火道'],[2.64,'进入火道的敌人受伤'],[3.88,'火道熄灭'],[4.39,'踏焰状态结束']);
  };
  imprintScenes[79]=f=>{
    const {self,foe}=f;self.x=150;foe.x=175;
    const t=now(f),hit=2.5,ticks=t<hit?Math.floor(t):2+Math.floor(t-hit);
    self.health=clamp(.54+ticks*f.value/100-(t>=hit?.15:0));
    jab(f,foe,self,hit);
    for(const s of [1,2,3.5,4.5,5.5])at(f,'79-regen',self,s,s+.56);
    cue(f,[0,'每满1秒未受伤就回血'],[hit,'受到伤害，重新计时'],[3.5,'继续每秒回复'+f.value+'%最大生命']);
  };
  imprintScenes[81]=f=>{
    const {self,foe,back}=f;self.x=125;foe.id=81;back.visible=true;
    const u=phase(now(f),1.13,1.59),max=f.value;
    foe.x=198-Math.min(38,max)*u;back.x=224-Math.min(63,max)*u;back.y=88+Math.min(12,max*.19)*u;
    for(const unit of [foe,back]){
      at(f,'81-pull',unit,1.12,1.72);reel(f,unit,1.13,1.60);
    }
    at(f,'81-fracture',foe,1.59,f.duration+.01);
    cue(f,[0,'主目标为钢属性，附近还有一名敌人'],[1.13,'两敌被磁力拉向同一处'],[1.59,'主目标防御下降1级']);
  };
  imprintScenes[83]=f=>{
    const {self,foe}=f;foe.x=176;
    walk(f,self,point(153,100),point(132,108),3.78,4.55);
    if(active(f,.84,2)){self.pose='charge';self.progress=phase(now(f),.84,2);}
    if(active(f,2,3.78))self.tint='#ff3838';
    at(f,'83-stance',self,2,3.78);
    jab(f,self,foe,2.95);
    cue(f,[0,'站定蓄势'],[2,'暴击率提高'+f.value+'个百分点'],[3.78,'开始移动，架势解除']);
  };
  imprintScenes[84]=f=>{
    const {self,foe,back}=f;foe.x=162;foe.y=119;back.visible=true;back.x=218;back.y=84;
    walk(f,self,point(140,117),point(195,83),.78,1.36);
    const first=.51,second=1.52,until=second+4;
    jab(f,self,foe,first);jab(f,self,back,second);
    const interval=.79/(1+2*f.value/100);
    for(let hit=second+interval;hit<until;hit+=interval)jab(f,self,back,hit);
    at(f,'84-speed',self,first,until,{dx:-3,dy:1});
    at(f,'84-speed',self,second,until,{dx:-6,dy:-7});
    cue(f,[0,'准备攻击'],[first,'首次普攻，获得1层攻速'],[second,'普攻新目标，叠至2层'],[until,'4秒结束，攻速加成解除']);
  };
  imprintScenes[86]=f=>{
    const {self}=f;f.rain='rain';
    self.poisonEnd=3;at(f,'86-confusion',self,.48,f.duration+.01);
    at(f,'86-rinse',self,3,3.50);at(f,'86-heal',self,3,3.60);
    self.health=hp(f,.38,f.value/100,3,3.12);
    cue(f,[0,'雨天，已中毒'],[.48,'随后又陷入混乱'],[3,'清除最早获得的中毒并回血，混乱仍在']);
  };
  imprintScenes[88]=f=>{
    const {self,foe,back}=f;self.x=174;foe.x=196;back.visible=true;
    const t=now(f),hit=1.44,end=hit+2;
    const travel=Math.min(t,hit)*9+Math.max(0,Math.min(t,end)-hit)*7.2+Math.max(0,t-end)*9;
    back.x=236-travel;back.y=86;back.pose='walk';back.walkDistance=travel;
    jab(f,self,foe,hit,'88-flinch');reel(f,foe,hit,hit+.5);
    at(f,'88-slow',back,hit,end);
    cue(f,[0,'敌人接近'],[hit,'主目标畏缩，邻近敌人减速'],[hit+.5,'主目标恢复行动'],[end,'邻近敌人恢复移动速度']);
  };
  imprintScenes[90]=f=>{
    const {self,foe,back}=f;back.visible=true;back.x=242;back.y=88;
    const hits=[.7,1.2,1.7,2.2,2.7];
    for(const hit of hits){
      attack(f,self,hit-.36,hit-.15);
      throwFx(f,'90-shard',chest(self),chest(foe),hit-.4,hit,0,{scale:.47});
      flash(f,foe,hit);
    }
    foe.health=.95-hits.filter(t=>now(f)>=t).length*.06;
    throwFx(f,'90-shard',chest(foe),chest(back),1.70,2.00,3);at(f,'90-shatter',back,2,2.36);
    back.health=hp(f,.85,-.14*f.value/40,2,2.12);flash(f,back,2);
    cue(f,[0,'多段招式打满五段'],[1.7,'连续第三段命中，冰刺飞向另一敌人'],[2,'冰刺命中，主目标连击继续']);
  };
  imprintScenes[92]=f=>{
    const {self,foe}=f;self.x=109;foe.id=64;
    const hit=1.12,release=hit+f.value,slowEnd=release+2;
    attack(f,foe,.47,.78);
    throwFx(f,'96-dream',chest(foe),chest(self),.70,hit,3);
    strike(f,self,hit);self.health=hp(f,.85,-.19,hit,hit+.14);
    at(f,'92-seal',foe,hit,release);
    at(f,'92-slow',foe,release,slowEnd);
    cue(f,[0,'敌方主动技能来袭'],[hit,'承受伤害，同时封锁刚才的招式'+f.value+'秒'],[release,'封锁结束，敌人减速2秒'],[slowEnd,'减速解除']);
  };
  imprintScenes[95]=f=>{
    const {self,foe,ally}=f;self.x=115;ally.visible=true;ally.x=160;foe.id=72;
    const hit=1.18,nextHit=2.34,end=hit+3;
    for(const [unit,atTime] of [[self,hit],[ally,nextHit]]){
      attack(f,foe,atTime-.62,atTime-.34);
      throwFx(f,'72-needle',chest(foe),chest(unit),atTime-.47,atTime,0,{scale:.62});
    }
    self.health=hp(f,.87,-.14,hit,hit+.1);ally.health=.61;flash(f,self,hit);
    for(const who of [self,ally]){
      if(active(f,hit,end))f.fx('95-shield',who,now(f)-hit,{scale:(who===self?1.34:1)*(now(f)<nextHit?1:.79)});
    }
    at(f,'95-chip',ally,nextHit,nextHit+.35);
    cue(f,[0,'本波首次受击'],[hit,'自己和最近队友共享护盾'],[nextHit,'盾牌吸收队友受到的伤害，共享盾量减少'],[end,'共享护盾解除']);
  };
  imprintScenes[96]=f=>{
    const {self,foe}=f;self.x=99;foe.x=192;
    const shots=[.64,1.18,1.72,2.39];
    for(const hit of shots){
      attack(f,self,hit-.40,hit-.18);
      throwFx(f,'96-dream',chest(self),chest(foe),hit-.30,hit,2,{scale:.72});
      flash(f,foe,hit);
    }
    if(active(f,1.72,2.39))foe.pose='sleep';
    at(f,'96-sleep',foe,1.72,2.39);
    throwFx(f,'96-dream',chest(foe),chest(self),2.39,2.83,8);
    at(f,'96-feed',self,2.39,2.97);
    self.health=hp(f,.42,.32*f.value/100,2.39,2.51);
    foe.health=.94-shots.filter(t=>now(f)>=t).length*.10;
    cue(f,[0,'普攻连续命中'],[1.72,'第三击使目标睡眠'],[2.39,'自己命中睡眠目标并吸血'+f.value+'%']);
  };
  imprintScenes[98]=f=>{
    const {self,foe}=f;self.x=150;foe.x=183;foe.y=95;
    const hits=[.71,1.12,1.53,2.26,3.16],end=4.53;
    for(const hit of hits)jab(f,self,foe,hit,'98-claw');
    at(f,'98-crack',foe,1.53,end,{dx:5,dy:-2});
    let health=.98;
    hits.forEach((hit,i)=>{if(now(f)>=hit)health-=i<3?.065:.10*(1+f.value/100);});
    foe.health=health;
    cue(f,[0,'连续钳击同一目标'],[1.53,'第三击使目标破壳3秒'],[2.26,'破壳期间受到直接伤害提高'+f.value+'%'],[end,'破壳解除']);
  };
  imprintScenes[100]=f=>{
    const {self,foe,back,side}=f;self.x=149;foe.x=173;back.visible=true;back.x=189;back.y=85;side.visible=true;side.x=126;side.y=109;
    const fall=1.40;attack(f,foe,fall-.34,fall+.08);
    self.health=now(f)<fall?.12:0;self.visible=now(f)<fall;
    at(f,'100-blast',point(self.x,self.y-7),fall,fall+.78);
    for(const enemy of [foe,back,side]){
      enemy.health=hp(f,.88,-f.value/100,fall,fall+.09);
      flash(f,enemy,fall);reel(f,enemy,fall,fall+.22);
    }
    cue(f,[0,'生命见底，敌人即将命中'],[fall,'本波首次倒下，附近三名敌人各受到一次诱爆伤害']);
  };
})();
