// Weather and movement share a beat clock. Incoming damage checks the
// identity and type of the strike at the moment it touches the recipient.
const dewgongArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/dewgong-'+name+'.png');if(!im.naturalWidth)return;
    const c=api.layers,f=Math.round(clamp(t)*25);c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
    c.sprite(im,f%4*156,Math.floor(f/4)*72,156,72,-24,-40,156,72);c.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:111,y:107,face:1,frostBody:!plan.branch,thick:!!plan.branch,focus:'E'});
    if(E)Object.assign(E,{x:146,y:107});if(B)Object.assign(B,{x:138,y:119});if(C)Object.assign(C,{x:180,y:123});
    if(!plan.branch&&plan.slot==='trait')S.hp=42;
    if(plan.branch&&plan.slot==='trait'){Object.assign(E,{x:135,y:106});Object.assign(B,{x:193,y:119});Object.assign(C,{id:16,x:204,y:95});}
    if(plan.branch&&plan.slot==='skill'){S.x=88;Object.assign(E,{x:136,y:108});Object.assign(B,{x:182,y:119});Object.assign(C,{x:214,y:101});}
    if(plan.branch&&plan.slot==='basic'){Object.assign(E,{x:134,y:105});Object.assign(B,{x:136,y:118});Object.assign(C,{x:87,y:106});}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%880/880;
    if(s.frostBody){sheet(api,'frost',q,s.head[0]-2*s.face,s.head[1]-2,s.face);
      if(s.snowFrom<=s.now&&s.now<s.snowUntil)sheet(api,'healing',q,...s.body);}
    if(s.thick)sheet(api,'hide',q,...s.body,s.face);
    for(const e of enemies(actors))if(e.chilledUntil>s.now)sheet(api,'chilled',q,e.body[0],e.y-1,e.face);
  }
  function walkTo(a,b,elapsed,live,gap=23){
    const dir=Math.sign(b.x-a.x)||a.face||1,dx=b.x-a.x-dir*gap,dy=b.y-a.y,d=Math.hypot(dx,dy);
    const walked=Math.min(d,elapsed*.060);a.face=dir;
    if(d){a.x+=dx/d*walked;a.y+=dy/d*walked;}
    if(live&&walked<d)a.walk=walked;
    return elapsed-d/.060;
  }
  function close(actors,tail,p,dt,live,fx,api){
    const s=actors.S,b=actors[s.focus];if(!alive(b))return;
    const age=walkTo(s,b,p*dt,live,23);if(age<0)return;
    const q=clamp(age/680),hit=.46,dir=s.face;
    const chosen=tail?enemies(actors).filter(e=>{const x=dir*(e.x-s.x);return x>=0&&x<=28&&Math.abs(e.y-s.y)<=14;}):[b];
    if(q>=hit)for(const e of chosen)e.hp=Math.max(0,e.hp-(tail?14:17));
    if(!live)return;
    s.frame=tail?(q<.24?20:q<.42?22:q<.65?13:q<.80?20:0):(q<.15?49:q<.30?51:q<.66?53:q<.79?55:0);
    if(tail&&q>=.31&&q<.76)fx.push(()=>sheet(api,'tail',phase(q,.31,.76),s.body[0]+dir*13,s.body[1]+2,dir));
    if(!tail&&q>.24&&q<.71)fx.push(()=>sheet(api,'horn',q,s.head[0],s.bounds[1]+3,dir));
    if(q>=hit&&q<.76)for(const e of chosen)fx.push(()=>sheet(api,tail?'hit':'icehit',phase(q,hit,.76),dir>0?e.bounds[0]+1:e.bounds[2]-1,e.body[1],dir));
  }
  function incoming(actors,a,p,dt,live,fx,api,ranged,basic){
    const s=actors.S;if(!alive(a)||!alive(s))return;
    const age=ranged?p*dt:walkTo(a,s,p*dt,live,22);if(age<0)return;
    const q=clamp(age/750),hit=.50,dir=Math.sign(s.x-a.x)||-1,near=enemies(actors).filter(e=>dist(e,s)<=60);
    const reduced=s.thick&&basic&&near.length===1&&near[0]===a;
    if(q>=hit)s.hp=Math.max(0,s.hp-(reduced?8:16));if(!live)return;
    a.face=dir;a.frame=q<.12?0:q<.27?4:q<.64?6:0;
    if(ranged&&q>=.20&&q<hit)fx.push(()=>{
      const im=api.image('move-art/pidgeotto-gust.png');if(!im.naturalWidth)return;
      const u=phase(q,.20,hit),f=Math.round(25*u),c=api.layers;
      c.save();c.translate(Math.round(a.head[0]+(s.body[0]-a.head[0])*u),Math.round(a.head[1]+(s.body[1]-a.head[1])*u));c.scale(dir,1);
      c.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);c.restore();
    });
    if(q>=hit&&q<.82)fx.push(()=>sheet(api,reduced?'resist':'hit',phase(q,hit,.82),...s.body,dir));
  }
  function wind(actors,p,dt,live,fx,api){
    const s=actors.S,launch=.24;const dir=s.face,span=.68;
    if(live){s.frame=p<.09?0:p<.20?37:p<.48?40:p<.67?43:0;
      if(p>=launch&&p<launch+span)fx.push(()=>sheet(api,'wind',phase(p,launch,launch+span),...s.head,dir));}
    for(const b of enemies(actors)){
      const x=dir*(b.x-s.x),y=Math.abs(b.y-s.y);if(x<=0||x>120||y>7+11*x/120)continue;
      const hit=launch+span*.77*clamp((x-8)/116);
      if(p>=hit&&b.canSlow!==false&&!b.slowImmune)b.chilledUntil=s.start+dt*hit+1700;
      if(live&&p>=hit&&p<hit+.20)fx.push(()=>sheet(api,'icehit',phase(p,hit,hit+.20),...b.body,dir));
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==87)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;}
    switch(event.word){
      case '覆霜顶击':case '近身扫尾':close(actors,event.word==='近身扫尾',p,dt,live,fx,api);break;
      case '敌方普攻':case '远射普攻':case '敌方招式':
        incoming(actors,a,p,dt,live,fx,api,event.word==='远射普攻',event.word!=='敌方招式');break;
      case '吹出冷风':wind(actors,p,dt,live,fx,api);break;
      case '冷风中行走':case '靠拢':{
        const slow=clamp((a.chilledUntil||0)-s.start,0,p*dt),speed=event.word==='靠拢'?35:21;
        const traveled=speed*(p*dt-slow*.48)/930;a.x-=traveled;a.face=-1;if(live)a.walk=traveled;break;
      }
      case '唤起降雪':case '天气降雪':
        if(p>=.38){const onset=s.start+dt*.38;if(!(s.snowFrom<=onset&&onset<s.snowUntil))s.snowFrom=onset;s.snowUntil=Infinity;}
        if(live&&event.word==='唤起降雪'){s.frame=p<.11?0:p<.33?37:p<.59?40:0;
          if(p>=.30&&p<.62)fx.push(()=>sheet(api,'icehit',phase(p,.30,.62),...s.head));}break;
      case '天气放晴':if(p>=.32)s.snowUntil=s.start+dt*.32;break;
      case '观察':break;
      default:return false;
    }
    if(group.at(-1)===event&&s.frostBody&&alive(s)){
      const snow=Math.max(0,Math.min(s.now,s.snowUntil??-Infinity)-Math.max(s.start,s.snowFrom??Infinity));
      s.hp=Math.min(100,s.hp+snow*.007);
    }
    return true;
  }
  return {layout,status,apply};
})();
