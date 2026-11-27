// 独立编排以 320×144 的图鉴舞台和归一化进度为坐标。拖动进度条时直接重绘该帧。
const branchPreview=(()=>{
  const clamp=value=>Math.max(0,Math.min(1,value));
  const phase=(t,begin,end)=>clamp((t-begin)/(end-begin));
  const mix=(a,b,t)=>a+(b-a)*t;
  const arc=t=>Math.sin(Math.PI*t);
  const at=(t,begin,end)=>t>=begin&&t<end;
  const point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];

  // 复用当前角色的出手、招式和走路帧，出手时间由每项编排决定。
  function action(id,t,begin,contact,hold,end,skill=false){
    const [, ,active,basic]=moveAnchors[id];
    const [offset, ,hit,ticks]=active??[];
    return nativeActionFrame(skill&&active?
      [offset,[begin,contact,hold,end],hit,ticks]:
      [basic[0],[begin,contact,hold,end],basic[1],basic[2]],t)??undefined;
  }
  function pose(x,y,frameOverride,pokemonId){
    return {x,y,visible:true,frameOverride,pokemonId};
  }
  function walk(actor,distance){
    actor.walkDistance=distance;
    return actor;
  }
  function receive(actor,t,...beats){
    actor.damageAt=beats.filter(beat=>beat<=t).at(-1);
    return actor;
  }

  function pixelInk(ctx){
    function dot(x,y,color,w=1,h=w){
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function line(a,b,color,w=1){
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));
      for(let i=0;i<=steps;i++)dot(...point(a,b,i/steps),color,w);
    }
    function path(points,color,w=1){
      for(let i=1;i<points.length;i++)line(points[i-1],points[i],color,w);
    }
    function ellipse(x,y,rx,ry,color,w=1,start=0,end=2*Math.PI){
      const points=Array.from({length:25},(_,i)=>{
        const angle=mix(start,end,i/24);
        return [x+rx*Math.cos(angle),y+ry*Math.sin(angle)];
      });
      path(points,color,w);
    }
    return {dot,line,path,ellipse};
  }

  function hp({dot},actor,fraction,fill='#9ee28c'){
    const x=actor.x-14,y=actor.bounds[1]-10;
    dot(x,y,'#253e46',28,4);
    dot(x+1,y+1,'#52656a',26,2);
    dot(x+1,y+1,fill,Math.max(1,Math.round(fraction*26)),2);
  }
  function diamond({path},x,y,r,color,w=1){
    path([[x,y-r],[x+r,y],[x,y+r],[x-r,y],[x,y-r]],color,w);
  }
  function poisonMark(ink,p,t){
    const x=p.x+9,y=p.bounds[1]-12-2*Math.sin(t*24);
    ink.dot(x-3,y,'#51275e',8,5);
    ink.dot(x-2,y-1,'#aa509e',5,5);
    ink.dot(x-1,y,'#efbcf0',2);
  }
  function waterDrop({dot},x,y,size=1){
    dot(x,y-4*size,'#a6f4fa',size,3*size);
    dot(x-size,y-size,'#428fb2',3*size,3*size);
    dot(x-size,y+2*size,'#286788',3*size,size);
    dot(x,y-size,'#d6fff7',size,2*size);
  }

  const wing={
    type:'飞行',duration:1250,poster:.55,
    actors({id},t){
      const approach=phase(t,.06,.40),sweep=phase(t,.37,.67),land=phase(t,.54,.81);
      const x=104+80*approach+12*sweep;
      const self=pose(x,104-15*arc(phase(t,.32,.81)),action(id,t,.32,.53,.57,.81));
      self.groundY=104;
      if(at(t,.06,.32))walk(self,80*approach);
      const primary=receive(pose(225+15*phase(t,.54,.76),104-7*arc(land)),t,.54);
      primary.groundY=104;
      return {self,primary};
    },
    front(ink,t,{self,primary}){
      if(!at(t,.41,.69))return;
      const sweep=phase(t,.41,.66),[ ,top,right]=self.bounds;
      const x=mix(right-18,primary.bounds[0]+3,sweep),y=mix(top+2,primary.body[1]+2,sweep);
      ink.ellipse(x-4,y,15-6*sweep,12,'#3c677b',3,-1.72,1.12);
      ink.ellipse(x-3,y,14-6*sweep,11,'#badff1',2,-1.74,1.05);
      ink.ellipse(x+1,y-1,11-5*sweep,10,'#fcfff4',1,-1.46,.48);
      if(t>.54){
        const drift=phase(t,.54,.69);
        for(let i=0;i<3;i++)ink.path([[x+i*7,y-4-i*3+11*drift],[x+4+i*7,y-8-i*3+11*drift]],'#e6f0d4',2);
      }
    },
    outcome:(t)=>t>=.54?'翅膀抽中小拉达 · 小幅后仰':'靠近目标后抬翼',
  };

  const web={
    type:'电',duration:1880,poster:.57,
    actors({id},t){
      const approach=phase(t,.08,.51),caught=phase(t,.60,1);
      const primary=walk(pose(250-45*approach-8*caught,105),45*approach+8*caught);
      return {self:pose(76,105,action(id,t,.12,.31,.33,.51,true)),primary:receive(primary,t,.53)};
    },
    front(ink,t,{self,primary}){
      if(!at(t,.31,.91))return;
      const fly=phase(t,.31,.53),lock=phase(t,.53,.65),[x,y]=point(self.emit,primary.body,fly);
      const width=5+14*fly+5*lock,height=3+9*fly+4*lock;
      for(let i=-2;i<=2;i++){
        ink.line([x-width,y+i*height/3],[x+width,y+(i+1)*height/3],'#7e562a',2);
        ink.line([x+i*width/3-width/5,y-height],[x+i*width/3+width/5,y+height],'#ffdd62');
        ink.line([x-width,y+i*height/3-1],[x+width,y+(i+1)*height/3-1],'#fff2a3');
      }
      if(t>=.53){
        const z=2*Math.sin(t*60);
        ink.path([[x-width,y+5],[x-width-4,y+1+z],[x-width,y-2],[x-width-6,y-7]],'#ffed9f',2);
        ink.path([[x+width,y-6],[x+width+5,y-1],[x+width,y+2+z],[x+width+6,y+6]],'#fff7c9');
      }
    },
    outcome:(t)=>t>=.53?'电网缠住小拉达 · 移动减速':'小拉达正在全速接近',
  };

  function note(ink,x,y,color){
    ink.dot(x-3,y, color,4,3);
    ink.line([x,y+1],[x,y-7],color,2);
    ink.line([x,y-7],[x+4,y-5],color,2);
  }
  const singing={
    type:'妖精',duration:1510,poster:.57,
    actors({id},t){
      const shove=phase(t,.61,.76);
      return {self:pose(83,105-3*arc(phase(t,.22,.62)),action(id,t,.15,.31,.43,.68,true)),
        primary:receive(pose(221+8*shove,105-3*arc(shove)),t,.60)};
    },
    back(ink,t,{self,primary}){
      for(let i=0;i<3;i++){
        const begin=.28+i*.07;
        if(!at(t,begin,.77))continue;
        const flight=phase(t,begin,.64+i*.02),[x,y]=point(self.emit,primary.body,flight);
        ink.ellipse(x,y,5+13*flight,6+10*flight,'#8f558c',2,-1.5,1.5);
        ink.ellipse(x+2,y,5+13*flight,6+10*flight,i===1?'#fcb1d4':'#ffe1ec',1,-1.4,1.4);
      }
    },
    front(ink,t,{self,primary}){
      for(let i=0;i<3;i++){
        const start=.28+i*.075;
        if(!at(t,start,.60+i*.07))continue;
        const flight=phase(t,start,.58+i*.07),[x,y]=point(self.emit,primary.body,flight);
        note(ink,x-5,y-8-i*5-7*arc(flight),'#fff0d6');
      }
      if(at(t,.60,.79))ink.ellipse(primary.x,primary.y-13,5+14*phase(t,.60,.79),12,'#ffa8d5',2,-1.1,1.1);
    },
    outcome:t=>t>=.60?'声波命中小拉达':'歌声化成接连扩散的音波',
  };

  function windStreaks(ink,p,t,color,vertical=0){
    for(let i=0;i<3;i++){
      const f=(t*7+i/3)%1,x=p.x-38+24*f,y=p.y-2-i*4+vertical;
      ink.path([[x,y],[x+12,y],[x+16,y-2]],color,i===0?2:1);
    }
  }
  const silk={
    type:'虫',duration:2420,poster:.64,
    actors({id},t){
      const slow=phase(t,.04,.52),fast=phase(t,.52,.88);
      const x=84+48*slow+88*fast;
      return {self:pose(72,80,action(id,t,.12,.25,.36,.49,true)),
        ally:walk(pose(x,112),x-84),ally2:walk(pose(86+88*t,91),88*t),primary:pose(253,112)};
    },
    back(ink,t,{self}){
      if(!at(t,.23,.94))return;
      const width=101*phase(t,.24,.46);
      for(let i=0;i<3;i++){
        const y=110+i*3;
        ink.path([[121,y],[121+width*.48,y+i-2],[121+width,y-5]],i===1?'#fff1bf':'#b0c690',2);
      }
      for(let x=128;x<121+width;x+=12)ink.line([x,110],[x+4,116],'#f3f2cc');
      if(t<.46)ink.path([self.emit,[111,92],[121+width,107]],'#f4eac4');
    },
    front(ink,t,{ally}){
      if(at(t,.52,.91))windStreaks(ink,ally,t,'#ffeab1',2);
    },
    outcome:t=>t>=.52?'皮卡丘踩上丝带后加速 · 上方皮皮维持原速':
      t>=.24?'丝带沿前排路线铺开':'两只队友以正常步速接敌',
  };

  const tailwind={
    type:'飞行',duration:2480,poster:.59,
    actors({id},t){
      const walkUp=phase(t,.04,.35),rush=phase(t,.35,.79);
      const x=99+19*walkUp+105*rush,x2=105+16*walkUp+92*rush;
      return {self:pose(76,96-8*arc(phase(t,.10,.55)),action(id,t,.08,.24,.27,.62,true)),
        ally:walk(pose(x,112),x-99),ally2:walk(pose(x2,88),x2-105),primary:pose(252,115)};
    },
    back(ink,t,{self}){
      if(!at(t,.21,.80))return;
      for(let i=0;i<4;i++){
        const f=phase(t,.21+i*.025,.71+i*.035),x=self.x+150*f,y=89+(i-1)*9;
        if(f>0&&f<1)ink.path([[x-25,y+6],[x-15,y],[x+4,y],[x+17,y-5]],i%2?'#91cfcd':'#b4eeee',2);
      }
    },
    front(ink,t,{ally,ally2}){
      if(!at(t,.35,.85))return;
      for(const p of [ally,ally2]){
        windStreaks(ink,p,t,'#b3eee8');
        ink.path([[p.x-7,p.y+4],[p.x,p.y+8],[p.x+7,p.y+4]],'#e8faf0');
      }
    },
    outcome:t=>t>=.79?'队友已抢到敌人身前':t>=.35?'皮卡丘、皮皮获顺风 · 同时加速前进':'队友以正常步速接敌',
  };

  const help={
    type:'一般',duration:2860,poster:.48,
    actors({id},t){
      const usesSkill=id===113,receiver=usesSkill?26:25;
      const first=action(receiver,t,.42,.56,.59,.72,usesSkill);
      const second=action(receiver,t,.78,.86,.87,.98,usesSkill);
      return {self:pose(62,106,action(id,t,.11,.23,.28,.40,true)),
        ally:pose(139,108,first??second,receiver),ally2:pose(112,82,undefined,7),
        primary:receive(pose(238+6*phase(t,.66,.73),107),t,.66,.94)};
    },
    front(ink,t,{self,ally,primary},plan){
      const skill=plan.id===113;
      if(at(t,.23,.36)){
        const [x,y]=point(self.hand,[ally.x,ally.bounds[1]-8],phase(t,.23,.36));
        diamond(ink,x,y,4,'#fff1aa',2);
        ink.dot(x-12,y+3,'#efaf57',4,1);
      }
      if(at(t,.34,.66)){
        const top=ally.bounds[1]-12;
        ink.path([[ally.x-5,top-2],[ally.x,top+3],[ally.x+5,top-2]],'#714727',3);
        ink.path([[ally.x-5,top-2],[ally.x,top+3],[ally.x+5,top-2]],'#fff1ae',1);
        ink.ellipse(ally.x,ally.y+1,13,4,'#ffda70',1,0,Math.PI);
      }
      const empowered=at(t,.56,.71),regular=at(t,.86,.96);
      if(empowered||regular){
        const begin=empowered?.56:.86,impact=empowered?.66:.94;
        const progress=phase(t,begin,impact),end=point(ally.emit,primary.body,progress);
        if(skill){
          const [x,y]=end;
          ink.path([[x-8,y-33],[x+2,y-22],[x-5,y-18],[x,y]],empowered?'#eca345':'#c0aa4a',empowered?5:2);
          ink.path([[x-8,y-33],[x+2,y-22],[x-5,y-18],[x,y]],'#fff5a9',empowered?2:1);
        }else{
          const [x,y]=end;
          ink.path([[x-12,y+4],[x-7,y-4],[x-5,y+2],[x+4,y-3]],empowered?'#ed9e43':'#dbbd5d',empowered?4:2);
          ink.path([[x-10,y+3],[x-6,y-4],[x-5,y+2],[x+4,y-3]],'#fff6b2',empowered?2:1);
        }
      }
      hp(ink,primary,t<.66?1:t<.94?.62:.47);
    },
    outcome(t,{id}){
      const isSkill=id===113,subject=isSkill?'雷丘':'皮卡丘';
      const attack=isSkill?'主动技能「十万伏特」':'普攻「电击」';
      if(t>=.94)return '第二次'+attack+'恢复普通伤害';
      if(t>=.66)return subject+'的强化'+attack+'命中 · 强化已消耗';
      if(t>=.34)return '仅'+subject+'获得帮助 · 下一次'+attack+'增强';
      return '选定一名队友';
    },
  };

  const bulk={
    type:'格斗',duration:2520,poster:.49,
    actors({id},t){
      const wind=phase(t,.47,.64),recoil=phase(t,.64,.70),punch=phase(t,.72,.82);
      const flex=at(t,.13,.54)?12+Math.min(3,Math.floor(phase(t,.13,.43)*4)):undefined;
      const counter=action(id,t,.70,.82,.84,.95,id===68);
      return {self:pose(143+20*punch,108,counter??flex),
        primary:receive(pose(232-62*wind+14*recoil+23*phase(t,.82,.98),108,
          action(56,t,.50,.64,.65,.73),56),t,.82)};
    },
    back(ink,t,{self}){
      if(!at(t,.19,.93))return;
      const lift=phase(t,.19,.48),[x,y]=self.body;
      for(const side of [-1,1]){
        ink.path([[x+side*8,y+9],[x+side*15,y+3],[x+side*15,y-4-14*lift],[x+side*9,y-6-14*lift]],'#ba7846',3);
        ink.path([[x+side*9,y+5],[x+side*14,y],[x+side*14,y-7-14*lift]],'#ffe0a1',1);
      }
    },
    front(ink,t,{self,primary}){
      if(at(t,.64,.72)){
        const [x,y]=self.body;
        ink.path([[x+15,y-10],[x+20,y-6],[x+20,y+2],[x+15,y+7]],'#f5d59a',3);
      }
      if(at(t,.82,.91)){
        const [x,y]=primary.body;
        const f=phase(t,.82,.91);
        for(const k of [-1,0,1])ink.line([x-4,y+k*3],[x+6+11*f,y+k*(5+8*f)],'#fff2bc',2);
      }
      hp(ink,self,t<.64?.83:.76);
      hp(ink,primary,t<.82?1:.61);
    },
    outcome:t=>t>=.82?'强化反击命中 · 攻击提升':t>=.64?'硬接抓击 · 防御提升':t>=.36?'健美完成 · 攻击与防御上升':'原地发力',
  };

  const toxic={
    type:'毒',duration:2800,poster:.72,
    actors({id},t){
      return {self:pose(84,97+3*Math.sin(t*13),action(id,t,.09,.26,.29,.49,true)),
        primary:receive(pose(220,106),t,.55,.72,.89)};
    },
    front(ink,t,{self,primary}){
      if(at(t,.26,.45)){
        const f=phase(t,.26,.45),[x,y]=point(self.hand,primary.body,f);
        const high=y-22*arc(f);
        ink.path([[x-10,high-6],[x-1,high-2],[x+2,high+2]],'#633277',3);
        ink.dot(x-2,high-3,'#994a9e',5,6);
        ink.dot(x-1,high-2,'#f1b6ed',2);
      }
      if(t>=.45){
        poisonMark(ink,primary,t);
        for(const tick of [.55,.72,.89]){
          if(!at(t,tick,tick+.09))continue;
          const f=phase(t,tick,tick+.09),[x,y]=primary.body;
          for(const side of [-1,1]){
            ink.ellipse(x+side*(6+7*f),y+2-14*f,2+2*f,3+f,'#df89dc',2);
            ink.dot(x+side*(8+7*f),y-1-15*f,'#f3c4ed',2);
          }
        }
      }
      const loss=[.55,.72,.89].reduce((sum,tick,i)=>sum+(t>=tick?.05+i*.045:0),0);
      hp(ink,primary,1-loss,t>=.45?'#bd7ac2':'#9ee28c');
    },
    outcome:t=>t>=.55?'剧毒持续扣血 · 每次伤害递增':t>=.45?'小拉达陷入剧毒':'凝聚毒液，瞄准一名敌人',
  };

  const sludge={
    type:'毒',duration:1910,poster:.62,
    actors({id},t){
      return {self:pose(81,104,action(id,t,.12,.29,.32,.52,true)),
        primary:receive(pose(219+8*phase(t,.57,.72),106),t,...(id===94?[.56,.64]:[.56]))};
    },
    back(ink,t,{primary}){
      if(!at(t,.59,.97))return;
      const f=phase(t,.59,.97),[x,y]=[primary.x,primary.y+1];
      ink.ellipse(x,y,10+19*f,2+f,'#683568',2);
      ink.dot(x-9-12*f,y,'#ac6599',4+Math.round(22*f),2);
    },
    front(ink,t,{self,primary},{id}){
      if(at(t,.29,.56)){
        const f=phase(t,.29,.56),[x,baseline]=point(self.emit,primary.body,f),y=baseline-27*arc(f);
        ink.dot(x-8,y-4,'#54305c',16,10);
        ink.dot(x-5,y-7,'#54305c',11,16);
        ink.dot(x-6,y-5,'#a25388',12,10);
        ink.dot(x-3,y-5,'#e68fb3',6,3);
        ink.dot(x-13,y+3,'#a45d8d',3);
      }else if(at(t,.56,.82)){
        const f=phase(t,.56,.82),[x,y]=primary.body;
        for(let i=0;i<9;i++){
          const side=i%2===0?1:-1,xx=x+side*(4+i*4)*f,yy=y-(8+i*2)*arc(f)+12*f;
          ink.dot(xx,yy,'#582854',i%3===0?5:3);
          ink.dot(xx,yy-1,i%2?'#a75a89':'#dd83aa',2);
        }
      }
      if(id===94||t>=.56)poisonMark(ink,primary,t);
      if(id===94&&at(t,.64,.77))ink.ellipse(primary.x,primary.y-11,12,6,'#ebb4e5',1,.18,Math.PI-.18);
      hp(ink,primary,t<.56?(id===94?.82:1):id===94&&t>=.64?.46:.60,'#bd7ac2');
    },
    outcome:(t,{id})=>id===94&&t>=.64?'余毒触发 · 提前结算并消耗一跳毒伤':
      t>=.56?'污泥炸开 · 小拉达受伤，本次演示触发中毒':'向目标抛出污泥炸弹',
  };

  const reflect={
    type:'超能力',duration:2380,poster:.58,
    actors({id},t){
      const charge=phase(t,.34,.61),recoil=phase(t,.62,.89);
      const primary=pose(245-66*charge+23*recoil,108,action(56,t,.44,.61,.63,.81),56);
      if(at(t,.34,.44))walk(primary,66*charge);
      return {self:pose(82,99,action(id,t,.06,.22,.28,.53,true)),
        ally:receive(pose(142-3*phase(t,.62,.68),108),t,.62),primary};
    },
    back(ink,t){
      if(!at(t,.20,.94))return;
      const growth=phase(t,.20,.38)*(1-phase(t,.83,.94));
      const top=106-34*growth,bottom=111;
      const left=[160,top+5],right=[173,top];
      ink.path([left,right,[173,bottom-5],[160,bottom],left],'#675f9d',3);
      ink.path([[162,top+6],[171,top+3],[171,bottom-6],[162,bottom-3],[162,top+6]],'#ccc2f1');
      for(let i=1;i<4;i++){
        const y=mix(top+6,bottom-3,i/4);
        ink.line([162,y],[171,y-4],'#a799d5');
      }
    },
    front(ink,t,{ally}){
      if(at(t,.58,.78)){
        const f=phase(t,.58,.78);
        ink.path([[171,96-14*f],[178+12*f,99],[172,104+10*f]],'#e1d1fb',2);
        if(t<.66)ink.path([[169,93],[177,97],[171,101],[176,104]],'#fff5de',3);
      }
      hp(ink,ally,t<.62?.82:.74);
    },
    outcome:t=>t>=.62?'近战抓击撞上反射壁 · 皮卡丘只掉少量生命':
      t>=.36?'皮卡丘位于墙后 · 敌人正在近身':'魔墙人偶为前排架起反射壁',
  };

  const dew={
    type:'水',duration:2510,poster:.67,
    actors({id},t){
      return {self:pose(91,98,action(id,t,.06,.27,.32,.68,true)),
        ally:pose(169,107),ally2:pose(216,100)};
    },
    back(ink,t,{self,ally,ally2}){
      if(!at(t,.24,.49))return;
      const reach=phase(t,.24,.49);
      for(const [index,friend] of [ally,ally2].entries()){
        const [x,y]=point(self.head,[friend.x,51+index*5],reach);
        waterDrop(ink,x,y,2);
        for(let i=1;i<=3;i++)ink.dot(x-i*6,y-2*i,'#c8f4ed',2);
      }
    },
    front(ink,t,{ally,ally2}){
      for(const [index,friend] of [ally,ally2].entries()){
        const count=index===0?5:3;
        for(let i=0;i<count;i++){
          const begin=.42+i*.04,land=.62+i*.05;
          const x=friend.x+(i-1)*7;
          if(at(t,begin,land))waterDrop(ink,x,mix(57+index*5,friend.y-4,phase(t,begin,land)),i===3?2:1);
          if(at(t,land,land+.10)){
            const f=phase(t,land,land+.10), y=friend.y+1;
            ink.ellipse(x,y,2+9*f,1+2*f,'#98e8e0');
            ink.dot(x+8*f,y-8*f,'#f0fff1',2);
          }
        }
        const health=index===0?.28+.31*phase(t,.62,.75)+.21*phase(t,.77,.84):.57+.28*phase(t,.62,.75);
        hp(ink,friend,health);
        if(at(t,.62,.88)){
          const x=friend.x-5,y=friend.bounds[1]-13-15*phase(t,.62,.88);
          ink.dot(x,y,'#a5efb5',2,7);
          ink.dot(x-2,y+2,'#dcffe0',6,2);
        }
      }
    },
    outcome:t=>t>=.77?'低血量皮卡丘获得额外治疗 · 血条再次回升':
      t>=.62?'皮卡丘和皮皮的生命同时回升':'水滴飞向附近受伤的队友',
  };

  const sun={
    kind:'sun',type:'火',duration:1540,poster:.52,
    actors({id},t){return {self:pose(82,104,action(id,t,.12,.31,.41,.72,true))};},
  };
  function goldCoin(ink,x,y,t,size=1){
    const edge=Math.abs(Math.sin(t));
    const width=Math.max(1,Math.round((2+4*edge)*size)),height=Math.round(7*size);
    ink.dot(x-width/2,y-height/2,'#835528',width,height);
    ink.dot(x-width/2+1,y-height/2,'#f0b43e',Math.max(1,width-2),height-1);
    if(width>3)ink.dot(x-1,y-height/2+1,'#fff1a5',1,height-3);
  }
  const coinCasts={
    52:[{key:'primary',launch:.30,hit:.53}],
    53:[{key:'primary',launch:.20,hit:.36},{key:'side',launch:.41,hit:.56},{key:'back',launch:.61,hit:.76}],
  };
  const payDay={
    type:'一般',duration:3280,poster:.68,
    actors({id},t){
      const strikes=coinCasts[id];
      const cast=strikes.find(({launch,hit})=>at(t,launch-.09,hit-.025));
      const frame=cast&&action(id,t,cast.launch-.09,cast.launch,cast.launch+.025,cast.hit-.025,true);
      const actors={self:pose(79,102,frame)};
      const positions={primary:[202,82],side:[223,111],back:[268,94]};
      for(const {key,hit} of strikes){
        const [x,y]=positions[key];
        actors[key]=receive(pose(x+5*phase(t,hit,hit+.07),y),t,hit);
      }
      return actors;
    },
    front(ink,t,actors,{id}){
      const casts=coinCasts[id];
      for(const {key,launch,hit} of casts){
        const target=actors[key];
        if(at(t,launch,hit)){
          const [x,y]=point(actors.self.hand,target.body,phase(t,launch,hit));
          ink.path([[x-13,y+3],[x-8,y],[x-3,y-1]],'#ecb658',2);
          goldCoin(ink,x,y,15*t,1.5);
        }
        if(!at(t,launch,launch+.17))continue;
        const collect=phase(t,launch,launch+.17);
        const [x,y]=actors.self.body;
        for(let i=-1;i<=1;i++){
          const coinX=mix(x,138,collect)+i*9*arc(collect);
          const coinY=mix(y-12,27,collect)-(12+Math.abs(i)*4)*arc(collect);
          goldCoin(ink,coinX,coinY,t*20+i,1);
        }
      }
      if(t>=casts[0].launch){
        ink.dot(125,16,'#34434a',26,22);
        ink.dot(125,16,'#c48d40',26,1);
        goldCoin(ink,138,27,1.6,1.35);
      }
    },
    outcome(t,{id}){
      return t>=coinCasts[id][0].launch?'出手时金币立即入账':'准备施放聚宝功';
    },
  };

  const roar={
    type:'一般',duration:1730,poster:.53,
    actors({id},t){
      const pushed=phase(t,.47,.74);
      return {self:pose(113,106,action(id,t,.11,.30,.45,.64,true)),
        primary:pose(180+54*pushed,106-6*arc(pushed)),ally:pose(68,116)};
    },
    front(ink,t,{self,primary}){
      if(!at(t,.29,.76))return;
      for(let i=0;i<3;i++){
        const f=phase(t,.29+i*.04,.62+i*.04);
        if(f===0||f===1)continue;
        const x=mix(self.emit[0]+2,primary.x,f),y=self.emit[1],h=8+19*f;
        ink.path([[x-8,y-h],[x,y-h*.68],[x+4,y],[x,y+h*.68],[x-8,y+h]],'#ede0a6',i===0?3:2);
      }
      if(t>=.47){
        const d=phase(t,.47,.74);
        for(let i=0;i<3;i++)ink.line([primary.x-15-i*6,primary.y+2],[primary.x-11-i*6-7*d,primary.y+2+i],'#bdb785',2);
      }
    },
    outcome:t=>t>=.47?'小拉达被吼退 · 皮卡丘身前重新拉开距离':'正面发出吼声，保护身后队友',
  };

  const teleport={
    type:'超能力',duration:1800,poster:.64,
    actors({id},t){
      const self=pose(t<.45?170:70,106,action(id,t,.08,.28,.31,.41,true));
      self.visible=!at(t,.31,.57);
      return {self,primary:walk(pose(237-36*phase(t,.08,.47),106),36*phase(t,.08,.47)),ally:pose(103,110)};
    },
    front(ink,t,{ally}){
      hp(ink,ally,.27,'#e5a453');
      for(const [x,start,end,inward] of [[170,.21,.41,true],[70,.49,.70,false]]){
        if(!at(t,start,end))continue;
        const f=phase(t,start,end),r=1+14*(inward?1-f:f);
        ink.ellipse(x,100,r,22-r/3,'#a77ada',2);
        ink.line([x,74+10*f],[x,116-11*f],'#f5d7ff',2);
        for(const side of [-1,1])ink.dot(x+side*(r+3),97+side*4,'#f0cbfc',2,5);
      }
    },
    outcome:t=>t>=.57?'凯西在低血量皮卡丘身旁现身':t>=.31?'原地消失 · 敌人的攻击落空':'锁定友军身边的安全位置',
  };

  const bounce={
    type:'飞行',duration:2180,poster:.64,
    actors({id},t){
      const flight=phase(t,.21,.66);
      const x=mix(150,80,flight), y=105-56*arc(flight);
      const self=pose(x,y,action(id,t,.12,.22,.37,.72));
      self.groundY=105;
      return {self,ally:pose(44,113),primary:receive(pose(94+8*phase(t,.66,.84),108),t,.66),back:pose(185,109,undefined,56)};
    },
    back(ink,t,{self}){
      if(at(t,.21,.66)){
        const f=phase(t,.21,.66);
        ink.ellipse(self.x,self.groundY+2,5+9*f,2,'#96d6df',1);
        if(t<.35)ink.path([[144,103],[149,97],[154,104]],'#bcf7f4',2);
      }
    },
    front(ink,t,{self}){
      if(!at(t,.66,.88))return;
      const d=phase(t,.66,.88),[x,y]=[self.x,self.y];
      ink.ellipse(x,y+2,5+19*d,2+4*d,'#aadfe9');
      for(let i=-2;i<=2;i++)waterDrop(ink,x+i*8*d,y-12*arc(d)+(i%2)*4,1);
    },
    outcome:t=>t>=.66?'鲤鱼王落到同侧友军附近 · 打到落点边缘的敌人':
      t>=.21?'腾空避开后方攻击者 · 地面影子向队友移动':'原地蓄力，准备弹跳',
  };

  function openingCopy(enemy){
    const origin=[155,107];
    const finish=.44;
    const candidates=enemy?[
      {key:'primary',id:150,name:'首领超梦',x:214,y:106,boss:true},
      {key:'back',id:19,name:'小拉达',x:267,y:83},
    ]:[
      {key:'ally',id:26,name:'雷丘',x:105,y:109},
      {key:'ally2',id:7,name:'杰尼龟',x:51,y:84},
    ];
    const [x,y]=origin;
    const distance=p=>Math.hypot(p.x-x,p.y-y);
    const target=candidates.reduce((near,p)=>distance(p)<distance(near)?p:near);
    const color=enemy?'#ff9db2':'#90e9ce';
    return {
      type:'一般',duration:1500,poster:.56,
      actors({id},t){
        const copied=t>=finish;
        const self=pose(x,y,copied?undefined:action(id,t,0,.17,.23,finish),copied?target.id:id);
        const actors={self};
        for(const p of candidates){
          actors[p.key]=pose(p.x,p.y,undefined,p.id);
          if(p.boss)actors[p.key].scale=1.2;
        }
        return actors;
      },
      front(ink,t,actors){
        for(const p of candidates.filter(p=>p.boss)){
          const boss=actors[p.key],top=boss.bounds[1]-7;
          ink.path([[boss.x-5,top+3],[boss.x-5,top],[boss.x-2,top+2],[boss.x,top-2],
            [boss.x+2,top+2],[boss.x+5,top],[boss.x+5,top+3],[boss.x-5,top+3]],'#ffdd80');
        }
        const source=actors[target.key],self=actors.self;
        if(at(t,.08,.60)){
          const width=source.bounds[2]-source.bounds[0];
          ink.ellipse(source.x,source.y+3,width*.65,4,color,2);
        }
        if(at(t,.19,finish)){
          const f=phase(t,.19,finish);
          const [xx,yy]=point(source.body,self.body,f);
          diamond(ink,xx,yy,4,color,2);
          diamond(ink,xx,yy,2,'#fff4fa');
        }
        if(at(t,.36,.67)){
          const f=phase(t,.36,.67);
          ink.ellipse(self.x,self.body[1],5+17*f,22-11*f,color,2);
          ink.ellipse(self.x,self.body[1],3+13*f,18-11*f,'#fff4fa');
        }
      },
      outcome(t){
        if(t>=finish)return '已变身为'+target.name+' · 使用百变怪自身数值';
        if(t>=.08)return '选中最近'+(enemy?'敌方':'友方')+'：'+target.name;
        return '开战 · 检查'+(enemy?'敌方':'友方')+'的站位';
      },
    };
  }

  const moves={
    翅膀攻击:wing,电网:web,魅惑之声:singing,吐丝:silk,顺风:tailwind,帮助:help,
    健美:bulk,剧毒:toxic,污泥炸弹:sludge,反射壁:reflect,生命水滴:dew,大晴天:sun,
    聚宝功:payDay,吼叫:roar,瞬间移动:teleport,弹跳:bounce,
    "变身·友方复制":openingCopy(false),"变身·敌方复制":openingCopy(true),
  };

  return {
    create:(name,id)=>({...moves[name],id}),
    actors:(plan,t)=>plan.actors(plan,t),
    draw(ctx,plan,t,layer,actors){
      plan[layer]?.(pixelInk(ctx),t,actors,plan);
    },
  };
})();
