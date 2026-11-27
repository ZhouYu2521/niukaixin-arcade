// 预览使用逻辑坐标判定，最后投影到 320×144 森林舞台。所有距离来自该分支的 aim。
const reviewAim = (() => {
  const progress=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const branchKey=(id,i)=>id+(i?'b':'a');
  const number=(text,re)=>{const m=text.match(re);return m?Number(m[1]):null;};
  const names=Object.fromEntries(reviewRoster.map(p=>[p.id,p.name]));
  function spec(mon,i,slot){
    const group=mon.aim[i],aim=group[slot],rangeType=mon.ranges[i][slot]||'';
    let d=aim.distance,target=aim.target;
    const follow=slot==='trait'&&/沿用本流派普攻|普攻射程|本流派火星弹|藤鞭的伸展|主目标须在|两侧水流沿用|普攻沿用本流派/.test(d);
    if(follow){
      d=group.basic.distance+'；'+d;
      if(/按本流派普攻|跟随普攻目标/.test(target))target=group.basic.target;
    }
    const key=branchKey(mon.id,i),copy=mon.id===132;
    const event=slot==='trait'&&/自身受击|本次普攻的攻击者|这次攻击及其来源|本次被击倒|实际碰撞|回飞骨棒相交|与墙面相交|第五次远程/.test(aim.distance+target);
    const global=/全场|无距离限制/.test(d)||copy;
    const selfArea=/自身周围|近敌半径|自身后方|前后各|只影响身边|自己周围|以自身为中心|以自身为圆心/.test(d)&&!follow;
    const centered=/自身起手|自身施放|只作用于自身|作用于自身|自身施法|自身位移/.test(d);
    const self=!copy&&key!=='65b'&&(rangeType==='自身'||/只作用于自己|只检查自己是否仍守在原位/.test(target)||rangeType==='全场天气')&&!selfArea;
    const contact=/碰撞|碰到目标身体|贴身接触/.test(d)&&!self;
    const ally=copy?!i:rangeType==='队友辅助'||/^(保护|治疗|检查身后队友|范围内的友军|只加速位于身后|只保护身后|只替范围内|选相邻队友|只治疗|在范围内选一名受伤友军|范围内刚受治疗|连接最近|只为|只替|优先选择正被攻击)/.test(target)||
      /队友半径|友方半径|友方施放|治疗距离|结对队友在|身后队友遭受|附近.*受伤.*队友|作用于受疗者|受疗者周围/.test(d+target)||
      (slot==='trait'&&['146b','151a','148b','136b','125a','97b','44b','45b','148a','114b'].includes(key))||
      (slot==='skill'&&['144b','148b','151a','136b'].includes(key));
    const first=number(d,/(\d+)/);
    const radius=number(d,/(?:半径|落点周围|距首目标|距主目标(?:建议)?不超过|身后延伸)\s*(?:建议\s*)?(\d+)/);
    const length=number(d,/(?:直线长|路径长)\s*(\d+)/);
    const width=number(d,/(?:全宽|宽)\s*(\d+)/);
    const degrees=number(d,/扇形\s*(\d+)°/);
    const cast=global?Infinity:self||centered||selfArea?0:contact?0:first;
    const area=radius??(selfArea?first:null);
    const team=ally?'友方':'敌方';
    const inherited=mon.id===132&&slot!=='trait';
    const aoe=area!==null||length!==null||/扇形|扇面/.test(d+target);
    const rule=targetRule(target,key,slot,copy,ally,event,self);
    return {key,i,slot,mon,aim,d,target,team,copy,inherited,global,self,selfArea,centered,event,contact,cast,area,length,width,degrees,aoe,rule,
      behind:/自身后方|只保护身后|只加速位于身后/.test(d+target),
      reserve:/保留技能|不建立连接|保持原形|仅有睡敌|只选择睡眠|无搭档|没有安全落点/.test(target),
      selfFallback:/独自作战时给自己|独自作战时绕自身/.test(target),
      phaseMs:self||event?2000:3900};
  }
  function targetRule(t,key,slot,copy,ally,event,self){
    if(copy)return 'copy';
    if(event)return 'source';
    if(self)return 'self';
    if(key==='65b'&&slot==='skill')return 'escape';
    if(key==='93b'&&slot==='skill')return 'sleep';
    if(key==='149b'&&slot!=='basic')return 'rescue';
    if(key==='5b'&&slot!=='skill')return 'burn';
    if(key==='2b'&&slot==='skill')return 'unseeded';
    if(/远离队友集火点/.test(t))return 'apart';
    if(/最远.*远程|最远.*射手/.test(t))return 'farRanged';
    if(/最远/.test(t))return 'far';
    if(/远程敌人|远程攻击的敌人/.test(t))return 'ranged';
    if(/靠近.*后排|逼近|威胁|正接近|后排最近|接近友军|接近己方后排|向友军移动|绕到队友身后/.test(t))return 'threat';
    if(/基础最大生命最高|基础生命最高/.test(t))return 'maxHp';
    if(/攻击最高|攻击力最高/.test(t))return 'attack';
    if(/生命比例最低|血量比例最低|血量最低|剩余生命最低|剩余生命值最低|最虚弱|受伤最重|重伤|低血量|一名残敌|半血以下/.test(t))return 'lowest';
    if(/生命最高|生命值最高/.test(t))return 'highest';
    if(/最密|密集|覆盖敌人最多|覆盖敌人数最多|靠近同伴|离其队友最近|敌群中心/.test(t))return 'cluster';
    if(/落单/.test(t))return 'alone';
    if(/未.*交手/.test(t))return 'fresh';
    if(/基础攻击|攻击最高/.test(t))return 'attack';
    if(/最近释放|最近使用/.test(t))return 'recent';
    if(/优先.*带盾|带盾敌人/.test(t))return 'shield';
    if(/优先.*强化/.test(t))return 'buff';
    if(/已减速/.test(t))return 'slow';
    if(/优先.*中毒/.test(t))return 'poison';
    if(/身后一敌|第二排|后排一敌|身后的目标|其后最靠近/.test(t))return 'second';
    if(/结对|搭档|连接中的|当前连接|受护队友/.test(t))return 'partner';
    if(/不同敌|分别|轮流向不同/.test(t))return 'split';
    if(/可复制攻击主动/.test(t))return 'recent';
    if(/队伍|全队|集火|当前目标|当前交手/.test(t)&&!ally)return 'team';
    return 'nearest';
  }
  const states={
    burn:'灼伤',sleep:'睡眠',shield:'带盾',buff:'有强化',slow:'减速',poison:'中毒',fresh:'初次交手',recent:'刚刚施法',
    farRanged:'射手',ranged:'射手',partner:'搭档',rescue:'受击',source:'来袭者',threat:'逼近后排',apart:'远离集火点',unseeded:'未寄生'
  };
  function actorsFor(s){
    // 摄像机比例随本招的最长可视距离统一缩放，纵轴沿用森林的 40% 投影。
    const effective=s.contact?Math.max(11,moveAnchors[s.mon.id][1][0][2]+moveAnchors[19][1][0][2])/.93:s.cast===Infinity?135:(s.cast||s.area||80);
    const scale=Math.min(.93,191/(effective+40),105/Math.max(1,s.area||0));
    const world=(key,id,x,y)=>({key,id,x,y,hp:100,maxHp:100,attack:15,tags:[],active:true});
    const me=world('S',s.mon.id,0,0),enemySide=s.team==='敌方';
    const k=enemySide?['E','B','C']:['A','F','G'];
    const ids=enemySide?[19,16,27]:[25,35,7];
    const [near,pick,far]=[.36,.81,1.3].map((rel,j)=>world(k[j],ids[j],effective*rel,j===1?-15:j===2?18:9));
    const ally=world(enemySide?'A':'E',enemySide?25:19,-37,30);
    const base={me,near,pick,far,opposite:ally,scale,effective};
    if(s.rule==='self'){near.active=pick.active=far.active=ally.active=false;return base;}
    if(s.rule==='source'){pick.active=far.active=false;near.tags=['来袭者'];return base;}
    far.x=Math.max(effective+48,effective*1.39);far.y=8;
    near.y=Math.min(35,effective*.23);pick.y=-Math.min(40,effective*.22);
    near.tags=['队伍目标'];pick.tags=states[s.rule]?[states[s.rule]]:[];far.tags=states[s.rule]?[states[s.rule]]:[];
    near.hp=82;pick.hp=33;far.hp=11;
    if(s.rule==='highest'||s.rule==='unseeded'){near.hp=48;pick.hp=90;far.hp=100;}
    if(s.rule==='unseeded')near.tags.push('已寄生');
    if(s.rule==='attack'){pick.attack=40;far.attack=65;}
    if(s.rule==='maxHp'){pick.maxHp=180;far.maxHp=230;}
    if(s.rule==='team'){
      near.tags=['其他敌人'];pick.tags=['队伍目标'];pick.id=ids[0];near.id=ids[1];far.active=false;
      near.x=effective*.55;near.y=Math.max(43,effective*.50);pick.hp=100;near.hp=100;
    }
    if(s.rule==='cluster'||s.rule==='alone'){near.x=effective*.42;pick.x=effective*.91;far.x=near.x+13;far.y=near.y+9;}
    if(s.rule==='threat'){ally.x=pick.x+13;ally.y=pick.y-28;}
    if(s.rule==='copy'){near.x=effective*.39;near.y=36;near.id=132;near.tags=['未变身'];pick.id=enemySide?150:26;pick.tags=[enemySide?'首领':'友军'];far.id=enemySide?19:7;far.tags=[];far.hp=pick.hp=near.hp=100;}
    if(s.behind){near.x=-effective*.4;pick.x=-effective*.72;far.x=effective*.45;}
    if(s.rule==='burn'){pick.tags=['灼伤'];far.tags=['灼伤'];}
    if(s.rule==='rescue'){pick.id=25;near.id=35;near.tags=['安全'];near.hp=14;pick.tags=['受击'];far.tags=['受击'];}
    if(s.spriteSwap&&!s.copy){
      const [oldId,newId]=s.spriteSwap;
      for(const a of [near,pick,far])a.id=a.id===oldId?newId:a.id===newId?oldId:a.id;
    }
    return base;
  }
  function inspect(s,scene,progression){
    const {me,near,pick,far,effective}=scene,policy=s.rule;
    let all=[near,pick,far].filter(a=>a.active);
    if(policy==='burn'&&progression<.36){near.tags=['队伍目标'];pick.tags=[];}
    const stricter=['sleep','partner','rescue','escape','copy'].includes(policy);
    if(s.selfFallback&&progression<.35){for(const a of all)a.active=false;all=[];}
    if(policy==='escape'){near.x=12;near.y=0;near.tags=progression<.48?['无安全落点']:['后场空位'];pick.active=far.active=false;all=[near];}
    if(stricter&&progression<.40){
      for(const a of all){
        if(policy==='copy'){a.id=132;a.tags=['未变身'];}
        if(policy==='sleep')a.tags=['清醒'];
        if(policy==='partner')a.tags=[];
        if(policy==='rescue')a.tags=['安全'];
      }
    }
    // 普通普攻的队伍目标在射程外时先接敌；接敌期间没有任何命中或耗用。
    if(policy==='team'&&!s.global&&!s.selfArea&&!s.self){
      const dest=s.contact?effective-2:Math.max(10,effective-3);
      pick.x=effective+32;pick.y=0;
      me.x=(pick.x-dest)*progress(progression,.22,.58);
      me.walk=me.x*scene.scale;
    }
    const distanceTo=a=>distance(me,a);
    const reach=s.selfArea?s.area:s.cast;
    const contactGap=a=>{
      const clearance=(moveAnchors[s.mon.id][1][0][2]+moveAnchors[a.id][1][0][2])/scene.scale;
      return Math.max(0,Math.abs(a.x-me.x)-clearance);
    };
    const legalDistance=a=>s.global||reach===null||(s.contact?contactGap(a)<.01&&Math.abs(a.y-me.y)<20:distanceTo(a)<=reach+.0001);
    function reason(a){
      if(!legalDistance(a))return '越界';
      if(s.behind&&a.x>=me.x)return '身前';
      if(policy==='copy'&&a.id===132)return '未变身';
      if(policy==='rescue'&&!a.tags.includes('受击'))return '未受击';
      if(policy==='sleep'&&!a.tags.includes('睡眠'))return '清醒';
      if(policy==='partner'&&!a.tags.includes('搭档'))return '非搭档';
      if(policy==='escape'&&!a.tags.includes('后场空位'))return '无落点';
      if(policy==='unseeded'&&a.tags.includes('已寄生'))return '已寄生';
      if(policy==='team'&&!a.tags.includes('队伍目标'))return '非队伍目标';
      return '';
    }
    for(const a of all)a.reason=reason(a);
    const possible=all.filter(a=>!a.reason);
    const byDistance=(a,b)=>distanceTo(a)-distanceTo(b);
    const neighbors=a=>all.filter(b=>a!==b&&distance(a,b)<=(s.area||30)).length;
    const rank=a=>{
      if(policy==='lowest'||policy==='rescue')return /比例|最虚弱/.test(s.target)?a.hp/a.maxHp:a.hp;
      if(policy==='highest'||policy==='unseeded')return -a.hp;
      if(policy==='maxHp')return -a.maxHp;
      if(policy==='attack')return -a.attack;
      if(policy==='far')return -distanceTo(a);
      if(policy==='farRanged')return (a.tags.includes('射手')?-1000:0)-distanceTo(a);
      if(policy==='cluster')return -neighbors(a);
      if(policy==='alone')return neighbors(a);
      if(policy==='second')return -a.x;
      if(policy==='threat')return distance(a,scene.opposite);
      if(policy==='apart')return -distance(a,scene.opposite);
      if(states[policy])return a.tags.includes(states[policy])?-1:0;
      return 0;
    };
    possible.sort((a,b)=>rank(a)-rank(b)||byDistance(a,b));
    const chosen=s.self?me:possible[0]||(s.selfFallback?me:null);
    return {chosen,all,possible,gap:chosen?contactGap(chosen):null};
  }
  function frame(s,t){
    const scene=actorsFor(s),p=Math.max(0,Math.min(1,t/s.phaseMs)),decision=inspect(s,scene,p);
    return {...scene,...decision,p};
  }
  function paint(s,t,ink){
    if(s.inherited&&t>s.phaseMs*.67){
      const model=reviewRoster.find(m=>m.id===(s.i?150:26));
      const sourceBranch=s.i?0:1;
      const borrowed=spec(model,sourceBranch,s.slot);
      return '复制完成 · 从百变怪当前位置判定。'+paint(borrowed,(t-s.phaseMs*.67)/(.33*s.phaseMs)*borrowed.phaseMs,ink);
    }
    const f=frame(s,t),{me,chosen,scale,p}=f;
    const {ring,line,label,dot,actor}=ink;
    const origin=s.behind?162:57,ground=92;
    const xy=a=>[origin+a.x*scale,ground+a.y*scale*.4];
    const project=a=>{
      const [x,y]=xy(a);
      return {...a,x,y,inspection:true,showHp:['lowest','highest','unseeded','rescue','maxHp'].includes(s.rule)&&a.key!=='S',hp:100*a.hp/a.maxHp,mark:'',frame:null,face:'SAFG'.includes(a.key)?1:-1};
    };
    const [sx,sy]=xy(me);
    const reach=s.selfArea?s.area:s.cast;
    if(Number.isFinite(reach)&&reach>0){
      const r=reach*scale;
      ring(sx,sy+2,r,r*.4,'#80d8ea');
      line(sx,sy+3,sx+r,sy+3,'#88cdd8');
    }
    const drawn=[me,...f.all];
    if((s.rule==='rescue'||s.rule==='copy'||s.rule==='threat'||s.rule==='apart')&&f.opposite.active)drawn.push(f.opposite);
    if(s.rule==='rescue'&&p>.37&&p<.65){
      const [ux,uy]=xy(f.opposite),[vx,vy]=xy(f.pick),q=progress(p,.37,.65);
      const u=ux+(vx-ux)*q,v=uy+(vy-uy)*q-14;
      line(u-5,v-1,u,v,'#f4a18e',2);dot(u,v,'#fff0b0',2);
    }
    for(const a of drawn.sort((l,r)=>l.y-r.y))actor(project(a),t);
    if(chosen&&p>.46&&s.aoe){
      const [x,y]=xy(chosen);
      if(s.width){
        const len=(s.length||s.cast)*scale,half=s.width*scale*.2;
        for(const sign of [-1,1])line(sx,sy+2+sign*half,sx+len,sy+2+sign*half,'#ffce82');
      }else if(s.degrees||/扇形|扇面/.test(s.d+s.target)){
        const r=(s.cast||s.area||f.effective)*scale,angle=(s.degrees||75)*Math.PI/360;
        for(const sign of [-1,1])line(sx,sy+2,sx+r*Math.cos(angle),sy+2+sign*r*.4*Math.sin(angle),'#ffce82');
        ring(sx,sy+2,r,r*.4,'#ffce82',-angle,angle);
      }else if(s.area){
        const r=s.area*scale;
        ring(s.selfArea?sx:x,(s.selfArea?sy:y)+2,r,r*.4,'#ffce82');
      }
    }
    if(chosen&&p>.5&&s.aoe){
      const center=s.selfArea?me:chosen,dir=Math.sign(chosen.x-me.x)||1;
      for(const a of f.all){
        const dx=(a.x-me.x)*dir,dy=a.y-me.y;
        const inside=s.width?dx>=0&&dx<=(s.length||s.cast)&&Math.abs(dy)<=s.width/2:
          s.degrees?dx>=0&&distance(me,a)<=s.cast&&Math.abs(Math.atan2(dy,dx))<=s.degrees*Math.PI/360:
          s.area!==null&&distance(center,a)<=s.area;
        if(inside){const [x,y]=xy(a);line(x-5,y+7,x+5,y+7,'#ffcf84',2);}
      }
    }
    const tags=[];
    for(const a of f.all){
      const [x,y]=xy(a),selected=a===chosen;
      const color=a.reason?'#b5b8bc':selected?'#ffe58a':'#adf1dd';
      if(selected)ring(x,y+3,14,4,color);
      else if(a.reason){line(x-3,y+3,x+3,y+8,color);line(x+3,y+3,x-3,y+8,color);}
      let tag=a.tags.join('·');
      if(s.rule==='attack')tag='攻击'+a.attack;
      if(s.rule==='maxHp')tag='上限'+a.maxHp;
      if(a.reason==='越界')tag=tag?tag+'·越界':'越界';
      if(!tag)tag=selected?'选中':a.reason||'可达';
      if(selected)tag='◆ '+tag;
      tags.push([tag,x,y,selected,color,a]);
    }
    // 横向靠近的标签错开一行，带小尖角指向对应角色。
    let lastRight=-100,lastY=0;
    for(const [tag,x,y,selected,color] of tags.sort((a,b)=>a[1]-b[1])){
      const half=Math.max(13,tag.length*4.7);
      let yy=Math.max(20,y-(s.rule==='rescue'||s.rule==='lowest'?51:38));
      if(x-half<lastRight&&Math.abs(yy-lastY)<13)yy=lastY-14;
      yy=Math.max(12,yy);
      label(tag,x,yy,color);dot(x-1,yy+3,color,3,1);dot(x,yy+4,color);
      lastRight=x+half+2;lastY=yy;
    }
    const radiusText=s.selfArea?'自身范围 '+(s.area??''):s.global?'全场':s.contact?'身体接触':s.cast===null?'触发位置':s.cast===0?'自身起手':'起手 '+s.cast;
    label(radiusText,45,135,'#b8ecf6');
    if(chosen&&!s.self&&!s.copy&&!s.event){
      const n=Math.round(distance(me,chosen));
      label(s.contact?'碰撞间隙 '+Math.round(f.gap):'目标距离 '+n,145,135,'#ffedb4');
    }
    if(s.aoe&&(s.area||s.length||s.degrees))label(s.area?'作用半径 '+s.area:s.length?'作用长度 '+s.length:'扇面 '+s.degrees+'°',249,135,'#ffdaa0');
    if(chosen===me&&s.selfFallback)return '独自作战 · '+names[me.id]+'以自身为目标';
    if(s.self)return '以自身为起点 · '+s.aim.target;
    if(s.rule==='source')return '特性等待对应事件 · '+s.aim.target;
    if(!chosen){
      if(s.copy)return '无合法复制对象 · 百变怪保持原形';
      if(s.reserve||s.rule==='rescue')return '没有符合条件的对象或落点 · 保留'+(s.slot==='trait'?'特性触发':'技能');
      return s.rule==='team'?'队伍目标尚在起手范围外 · 接敌中':'没有可达候选 · 等待进入范围';
    }
    return (s.global?'全场检查':s.selfArea?'检查作用范围':'检查起手距离')+' · '+(s.copy?'可复制':s.rule==='source'?'触发对象':'选中')+names[chosen.id]+'。'+s.aim.target;
  }
  return {spec,frame,paint};
})();
