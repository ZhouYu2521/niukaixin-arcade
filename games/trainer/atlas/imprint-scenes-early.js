// Positions describe the action. Each effect is a rendered pixelfx sheet;
// time is derived from the playhead so pausing and seeking replay identical hits.
(()=>{
  const mix=(a,b,u)=>a+(b-a)*u;
  const ease=u=>u*u*(3-2*u);
  function during(f,start,end,draw){
    if(f.t>=start&&f.t<end)draw(f.phase(start,end));
  }
  function note(f,...beats){
    const beat=beats.filter(([time])=>time<=f.t).at(-1);
    f.note(beat[1]);
  }
  function effect(f,key,anchor,start,end,options){
    during(f,start,end,()=>f.fx(key,anchor,(f.t-start)*f.duration,options));
  }
  function effectSpan(f,key,anchor,start,end,clipLength,options){
    during(f,start,end,u=>f.fx(key,anchor,u*clipLength,options));
  }
  function ground(a){return {x:a.x,y:a.y};}
  function walk(f,a,from,to,start,end){
    const u=ease(f.phase(start,end));
    a.x=mix(from[0],to[0],u);a.y=mix(from[1],to[1],u);
    if(f.t>=start&&f.t<end){
      a.pose='walk';a.facing=Math.sign(to[0]-from[0])||a.facing;
      a.walkDistance=Math.hypot(to[0]-from[0],to[1]-from[1])*u;
    }
  }
  function attack(f,a,start,end){during(f,start,end,()=>a.pose='attack');}
  function hit(f,target,start,color='#fff0d2'){
    during(f,start,start+.034,()=>target.tint=color);
  }
  function shot(f,key,from,to,start,end,{lift=0,scale=1,muzzle=8}={}){
    const dir=Math.sign(to.x-from.x)||1;
    attack(f,from,start-.044,start+.075);
    during(f,start,end,u=>{
      const x=mix(from.x+muzzle*dir,to.x-6*dir,u);
      const y=mix(from.y-12,to.y-10,u)-lift*Math.sin(Math.PI*u);
      f.fx(key,{x,y},(f.t-start)*f.duration,{scale,flip:dir<0});
    });
  }
  function lunge(f,a,start,impact,reach=7){
    during(f,start,impact+.05,u=>{
      a.pose='attack';a.x+=a.facing*reach*Math.sin(Math.PI*u);
    });
  }
  function blocked(f,a,start,end){during(f,start,end,u=>{a.pose='brace';a.progress=u;});}

  imprintScenes[1]=f=>{
    const {self,foe,ally}=f;ally.visible=true;self.health=.30;
    ally.health=f.t<.452?.28:.31;foe.health=f.t<.452?1:.78;
    walk(f,self,[79,100],[146,100],.015,.20);
    effect(f,'1-overgrow',self,0,1.01);
    attack(f,self,.26,.56);
    effectSpan(f,'1-vine',{x:self.x+2,y:self.y-11},.26,.56,1);
    hit(f,foe,.452);effect(f,'1-heal',ally,.452,.73);
    note(f,[0,'生命≤1/3，茂盛生效'],[.26,'妙蛙种子使出藤鞭'],[.452,'藤鞭命中，最虚弱的队友回复生命']);
  };
  imprintScenes[4]=f=>{
    const {self,foe,back}=f;self.health=.29;back.visible=true;back.id=19;
    walk(f,back,[249,84],[204,101],.53,.76);foe.health=f.t<.19?1:.78;
    shot(f,'4-ember',self,foe,.055,.19,{lift:4});hit(f,foe,.19);
    effect(f,'4-blaze',ground(foe),.19,Math.min(1.01,.19+3/f.duration));
    effect(f,'4-pilot',self,0,1.01);
    hit(f,back,.72,'#ffb47d');back.health=f.t<.72?1:.90;
    note(f,[0,'首次降至1/3生命，猛火生效'],[.19,'火花命中，脚下留下火区'],[.72,'后来踏进火区的敌人受到灼伤'],[.19+3/f.duration,'火区消散']);
  };
  imprintScenes[7]=f=>{
    const {self,foe}=f;self.x=93;self.health=.30;foe.x=201;
    effect(f,'7-rill',self,0,1.01);
    const travel=ease(f.phase(.43,.63));foe.x+=35*travel;
    attack(f,self,.17,.58);
    effectSpan(f,'7-jet',{x:self.x+9,y:self.y-12},.16,.61,1);
    effectSpan(f,'7-torrent',foe,.43,.66,.60,{dy:6});
    hit(f,foe,.43);foe.health=f.t<.43?1:.77;
    blocked(f,foe,.43,.63);
    note(f,[0,'生命≤1/3，激流生效'],[.17,'杰尼龟使出水枪'],[.43,'水枪命中并击退目标']);
  };
  imprintScenes[10]=f=>{
    const {self,foe}=f;foe.id=4;self.health=f.t<.47?.86:.63;
    shot(f,'4-ember',foe,self,.19,.47);hit(f,self,.47);
    effectSpan(f,'10-scales',self,.47,.74,.60,{dx:5});
    note(f,[0,'敌方火花来袭'],[.47,'生命下降，鳞粉挡住本次灼伤']);
  };
  imprintScenes[13]=f=>{
    const {self,foe}=f;walk(f,self,[147,100],[foe.x-22,100],.06,.3);
    lunge(f,self,.33,.44,7);hit(f,foe,.44);
    if(f.t>=.44)foe.poisonEnd=Infinity;
    foe.health=f.t<.44?1:f.t<.70?.86:.78;
    if(f.t>=.70)foe.poisonTick=.70*f.duration;
    note(f,[0,'独角虫接近主目标'],[.44,'毒针扎中，目标中毒'],[.70,'目标承受毒伤']);
  };
  imprintScenes[16]=f=>{
    const {self,foe,ally}=f;ally.visible=true;
    const hits=[.13,.29,.45],until=.45+3/f.duration;
    for(const at of hits){shot(f,'16-gust',self,foe,at-.09,at);hit(f,foe,at);}
    effect(f,'16-hawkeye',foe,.45,until,{dx:-17,dy:-7});
    shot(f,'25-spark',ally,foe,.65,.77);hit(f,foe,.77);
    foe.health=1-.07*hits.filter(at=>f.t>=at).length-(f.t>=.77?.21:0);
    note(f,[0,'波波连续攻击同一敌人'],[.45,'第三击命中，目标被标记3秒'],[.77,'队友命中标记，直接伤害提高'+f.value+'%'],[until,'标记解除']);
  };
  imprintScenes[19]=f=>{
    const {self,foe}=f;foe.id=4;self.x=112;foe.x=209;
    shot(f,'4-ember',foe,self,.06,.22);hit(f,self,.22);
    self.health=f.t<.22?.40:f.t<.63?.29:.25;
    blocked(f,self,.22,.27);
    function turn(start,end,reverse){during(f,start,end,u=>{
      const step=Math.min(4,Math.floor(u*5)),angle=reverse?4-step:step;
      self.turnFrame=[0,1,2,1,0][angle];self.facing=angle>2?-1:1;
    });}
    turn(.27,.32,false);
    if(f.t>=.32)walk(f,self,[112,100],[72,100],.32,.50);
    if(f.t>=.50&&f.t<.55)self.facing=-1;
    turn(.55,.61,true);
    effect(f,'19-retreat',self,.22,.22+2/f.duration);
    shot(f,'4-ember',foe,self,.50,.63);hit(f,self,.63);
    note(f,[0,'敌方火花来袭'],[.22,'首次降到30%生命，减伤生效'],[.32,'向后撤退40单位'],[.63,'再次受击，本次伤害降低'],[.22+2/f.duration,'减伤结束']);
  };
  imprintScenes[21]=f=>{
    const {self,foe}=f;self.x=foe.x-23;
    lunge(f,self,.15,.27);hit(f,foe,.27);
    lunge(f,self,.52,.64,9);hit(f,foe,.64);
    effectSpan(f,'21-peck',foe,.64,.84,.60);
    foe.health=f.t<.27?1:f.t<.64?.85:.85-.15*(1+f.value/100);
    note(f,[0,'烈雀盯住同一目标'],[.27,'第一次啄击命中'],[.64,'第二次啄击增伤'+f.value+'%']);
  };
  imprintScenes[23]=f=>{
    const {self,foe}=f;
    walk(f,foe,[190,100],[self.x+19,100],.04,.31);
    lunge(f,foe,.31,.38,4);hit(f,self,.38);
    const until=.38+f.value/f.duration;
    effect(f,'23-coil',ground(foe),.38,until);
    if(f.t>=until)walk(f,foe,[self.x+19,100],[self.x+12,100],until,until+.14);
    note(f,[0,'攻击者靠近阿柏蛇'],[.38,'接触命中，攻击者定身'+f.value+'秒'],[until,'蛇纹松开，定身结束']);
  };
  imprintScenes[25]=f=>{
    const {self,foe}=f,count=f.level===5?3:4;
    for(let i=0;i<count;i++){
      const at=.16+i*.42/(count-1);
      shot(f,'25-spark',self,foe,at-.085,at,{scale:.72});hit(f,foe,at);
    }
    effect(f,'25-static',foe,.58,.74);
    effect(f,'25-numb',foe,.62,.96);
    note(f,[0,'皮卡丘累计普攻命中'],[.58,'第'+count+'次命中，追加电击'],[.62,'这次电击使目标麻痹']);
  };
  imprintScenes[27]=f=>{
    const {self,foe}=f;foe.id=4;
    shot(f,'4-ember',foe,self,.08,.24);hit(f,self,.24);self.health=f.t<.24?1:.79;
    const until=.24+3/f.duration;
    effect(f,'27-sandveil',self,.24,until,{dy:5});
    shot(f,'4-ember',foe,{x:self.x-14,y:self.y-5},.51,.74);
    note(f,[0,'穿山鼠遭遇本波首次攻击'],[.24,'直接受伤，沙隐生效3秒'],[.74,'火花落空，生命保持不变'],[until,'沙隐结束']);
  };
  imprintScenes[29]=f=>{
    const {self,ally,foe}=f;self.x=94;Object.assign(ally,{visible:true,id:7,x:144,y:105});
    walk(f,foe,[210,104],[165,104],.04,.23);
    lunge(f,foe,.21,.27,6);hit(f,ally,.27);ally.health=f.t<.27?1:.76;
    blocked(f,self,.27,.36);
    shot(f,'29-barb',self,foe,.36,.53,{lift:9});
    hit(f,foe,.53);if(f.t>=.53)foe.poisonEnd=Infinity;
    const ticks=[.74,.96];for(const at of ticks)if(f.t>=at)foe.poisonTick=at*f.duration;
    foe.health=1-(f.t>=.53?.23:0)-.07*ticks.filter(at=>f.t>=at).length;
    note(f,[0,'最近队友站在前方'],[.27,'队友受到接触攻击'],[.36,'尼多兰发射毒刺反击'],[.53,'毒刺命中攻击者，本次触发中毒'],[.74,'中毒持续造成伤害']);
  };
  imprintScenes[32]=f=>{
    const {self,foe}=f;self.form=34;self.x=120;
    // Nidoking's Earth Power has a random defense drop to trade for direct damage.
    attack(f,self,.23,.51);
    effectSpan(f,'32-fissure',ground(foe),.39,.57,.60);
    effectSpan(f,'32-sheer',foe,.43,.61,.60);
    hit(f,foe,.43);foe.health=f.t<.43?1:1-.25*(1+f.value/100);
    note(f,[0,'尼多王准备大地之力'],[.39,'大地之力在目标脚下爆发'],[.43,'舍弃随机降防，换取直接增伤']);
  };
  imprintScenes[35]=f=>{
    const {self,ally,back,foe}=f;ally.visible=back.visible=true;back.id=27;back.facing=1;back.x=35;back.y=123;ally.x=102;ally.y=109;foe.id=4;
    ally.health=f.t<.38?.63:.45;
    effect(f,'35-ward',ally,0,1.01);effect(f,'35-ward',back,.38,1.01);
    shot(f,'4-ember',foe,ally,.17,.38);hit(f,ally,.38);
    note(f,[0,'最近队友获得减伤'],[.38,'受击后低于半血，第二近的队友也获得减伤']);
  };
  imprintScenes[37]=f=>{
    const {self,ally,foe}=f;ally.visible=true;ally.id=6;ally.x=111;foe.x=220;foe.y=111;
    // Compress a complete weather example into the preview independently of the game clock.
    const expiry=.85,elapsed=f.t*f.duration;
    f.sunAge=elapsed;f.sunTail=Math.max(0,(f.t-expiry)*f.duration);
    effect(f,'37-dawn',self,0,.30,{flip:self.facing<0});
    effect(f,'37-sunlit',self,.18,expiry);
    attack(f,ally,.39,.69);
    effectSpan(f,'37-flamethrower',{x:ally.x+12,y:ally.y-18},.39,.71,1);
    hit(f,foe,.52);foe.health=f.t<.52?1:.73;
    note(f,[0,'六尾的日照使战场逐渐放晴'],[.39,'队友首次施放火系主动技能，晴天延长3秒'],[expiry,'晴天结束，光照恢复']);
  };
  imprintScenes[39]=f=>{
    const {self,foe}=f;self.x=foe.x-29;
    for(const at of [.10,.21,.32,.43]){lunge(f,self,at-.05,at,5);hit(f,foe,at);}
    shot(f,'39-lullaby',self,foe,.44,.55,{lift:9});
    const until=.55+f.value/f.duration;
    during(f,.55,until,()=>foe.pose='sleep');
    effect(f,'39-asleep',foe,.55,until,{dx:4});
    note(f,[0,'胖丁普攻累计次数'],[.43,'第四次普攻，胖丁唱起安眠曲'],[.55,'最近的清醒敌人入睡'],[until,'睡眠解除']);
  };
  imprintScenes[41]=f=>{
    const {self,foe,back}=f;back.visible=true;back.x=201;back.y=83;foe.x=146;foe.y=112;foe.health=.78;back.health=f.t<.62?.30:.19;self.health=f.t<.62?.48:.48+.11*f.value/100;
    const until=.23+3/f.duration;
    effect(f,'41-echo',self,.12,.29,{dx:7});
    effect(f,'41-trace',back,.23,until);
    walk(f,self,[80,100],[back.x-24,back.y],.30,.56);
    lunge(f,self,.57,.62,7);hit(f,back,.62);effect(f,'1-heal',self,.62,.81,{scale:.8});
    note(f,[0,'两名敌人的生命比例不同'],[.23,'回声标出生命比例最低的敌人'],[.62,'持有者命中标记目标，回复生命'],[until,'回声标记解除']);
  };
  imprintScenes[43]=f=>{
    const {self,foe}=f;const seconds=f.t*7.2,sunny=seconds>=4.4,active=seconds<3||sunny;
    if(active)f.fx('43-leafspeed',self,sunny?seconds-4.4:seconds);
    if(sunny)f.sunAge=seconds-4.4;
    const rate=1+f.value/100,opening=3*rate,gapEnd=opening+1.4;
    for(let work=.28;work<=gapEnd+2.8*rate;work+=1.05){
      const at=(work<opening?work/rate:work<gapEnd?3+work-opening:4.4+(work-gapEnd)/rate)/7.2;
      attack(f,self,at,at+.033);
      if(active)effectSpan(f,'1-heal',self,at,at+.04,.60,{dy:5,scale:.62});
      shot(f,'1-leaf',foe,self,at+.02,at+.068,{lift:3,scale:.66});
      // Absorb returns life to Oddish; the target is only reacting to the hit.
      foe.pose='idle';hit(f,foe,at+.02,'#bbdd99');
    }
    f.note(sunny?'晴天，叶绿素再次生效，普攻攻速提高'+f.value+'%':active?'开场3秒，普攻攻速提高'+f.value+'%':'开场加速结束，恢复正常攻速');
  };
  imprintScenes[46]=f=>{
    const {self,foe}=f;walk(f,foe,[193,100],[self.x+22,100],.10,.34);
    lunge(f,foe,.32,.39,7);hit(f,self,.39);
    effectSpan(f,'46-spores',{x:(self.x+foe.x)/2,y:self.y-10},.39,.61,.60);
    const until=.47+1/f.duration;
    during(f,.47,until,()=>foe.pose='sleep');effect(f,'39-asleep',foe,.47,until);
    note(f,[0,'攻击者近身接触派拉斯'],[.39,'接触触发孢子'],[.47,'本次孢子使攻击者睡眠1秒'],[until,'攻击者醒来']);
  };
  imprintScenes[48]=f=>{
    const {self,ally,foe}=f;ally.visible=true;
    for(const at of [.12,.27,.435]){shot(f,'48-psywave',self,foe,at-.09,at);hit(f,foe,at);}
    const until=.435+4/f.duration;
    effect(f,'48-facets',foe,.435,until,{dx:-15,dy:-4});
    shot(f,'25-spark',ally,foe,.59,.71);hit(f,foe,.71);
    effectSpan(f,'32-sheer',foe,.71,.80,.60,{scale:.87});
    foe.health=1-.06*[.12,.27,.435].filter(at=>f.t>=at).length-(f.t>=.71?.26:0);
    note(f,[0,'毛球用念力攻击目标'],[.435,'第三次普攻暴露弱点4秒'],[.71,'队友暴击后，弱点继续生效'],[until,'弱点解除']);
  };
  imprintScenes[50]=f=>{
    const {self,foe}=f;
    walk(f,foe,[216,112],[199,96],0,.27);
    walk(f,self,[154,98],[177,98],.035,.23);
    lunge(f,self,.235,.30,5);hit(f,foe,.30);
    const until=.30+f.value/f.duration;
    effect(f,'50-sandpit',ground(foe),.30,until);
    if(f.t>=until)walk(f,foe,[199,96],[172,70],until,until+.14);
    note(f,[0,'地鼠接近敌人'],[.30,'普攻命中，沙穴定身'+f.value+'秒'],[until,'沙穴消散，目标恢复移动']);
  };
})();
