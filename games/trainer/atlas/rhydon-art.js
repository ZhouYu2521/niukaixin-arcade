// Shield amplification applies only to the shielded portion of a basic hit.
// The charge tests the travelled segment; the finisher uses the same horn hit.
const rhydonArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  function sheet(api,k,q,x,y,dir=1){
    const im=api.image('move-art/rhydon-'+k+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(25*clamp(q)),cols=im.naturalWidth/162;l.save();l.translate(Math.round(x),Math.round(y));l.scale(dir,1);
    l.sprite(im,f%cols*162,Math.floor(f/cols)*164,162,164,-81,-82,162,164);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:111,y:108,face:1,rockHorn:!plan.branch,rockArmor:!!plan.branch,focus:'E'});
    Object.assign(E,{x:143,y:108});if(B)Object.assign(B,{x:105,y:126});if(C)Object.assign(C,{x:67,y:95});
    if(A)Object.assign(A,{x:72,y:119});
    if(!plan.branch&&plan.slot==='trait')E.shield=48;
    if(!plan.branch&&plan.slot==='skill'){
      S.x=73;Object.assign(E,{x:119,y:111});Object.assign(B,{x:191,y:105,shield:42,frontRank:true});
      Object.assign(C,{x:154,y:128,shield:18,frontRank:false});
    }
    if(plan.branch&&plan.slot==='trait')Object.assign(C,{id:16,x:85,y:100});
    if(plan.branch&&plan.slot==='skill'){Object.assign(E,{x:158,y:108});Object.assign(B,{x:87,y:126});Object.assign(C,{x:192,y:110});}
    if(plan.branch&&plan.slot==='basic'){Object.assign(E,{x:115,y:126});}
  }
  function ground(actors,time,api){
    const s=actors.S;if(s.quakePhase!==undefined)sheet(api,'quake',s.quakePhase,s.x,s.y-1);
  }
  function status(actors,time,api){
    const s=actors.S,q=time%780/780;
    if(s.rockHorn)sheet(api,'horn',q,s.head[0]+1*s.face,s.head[1]-2,s.face);
    if(s.rockArmor)sheet(api,'armor',q,s.body[0]-4*s.face,s.body[1],s.face);
    for(const e of foes(actors)){
      if(e.shield>0){const im=api.image('move-art/machoke-shield.png'),f=Math.round(q*25);
        if(im.naturalWidth)api.layers.sprite(im,f%5*64,Math.floor(f/5)*48,64,48,e.body[0]-32,e.body[1]-27,64,48);}
      if(e.quakeUntil>s.now)sheet(api,'gravel',q,e.body[0],e.y-1);
    }
  }
  function wound(e,power,mult=1){
    const absorbed=Math.min(Math.max(0,e.shield||0),power*mult);
    e.shield=(e.shield||0)-absorbed;e.hp=Math.max(0,e.hp-(power-absorbed/mult));
  }
  function front(s,e){return (e.x-s.x)*s.face>=0;}
  function horn(s,b,amount){wound(b,amount,s.rockHorn?2:1);}
  function moveTo(a,b,elapsed,live,gap=24){
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    const needed=Math.max(0,length-gap),walk=Math.min(needed,elapsed*.067);
    if(length){a.x+=dx/length*walk;a.y+=dy/length*walk;}
    if(live&&walk<needed)a.walk=walk;return elapsed-needed/.067;
  }
  function melee(actors,p,dt,live,fx,api,tail){
    const s=actors.S;
    const b=tail?foes(actors).filter(e=>dist(s,e)<=65&&Math.abs(e.x-s.x)<=Math.abs(e.y-s.y)*1.55)
      .sort((a,b)=>dist(s,a)-dist(s,b))[0]:actors[s.focus];
    if(!alive(b)||dist(s,b)>65||(!tail&&!front(s,b)))return;
    const age=moveTo(s,b,dt*p,live,24);if(age<0)return;
    const q=clamp(age/610),hit=.46,hadShield=(b.shield||0)>0,dir=Math.sign(b.x-s.x)||s.face;
    if(q>=hit){if(tail)wound(b,16);else horn(s,b,18);}
    if(!live)return;
    s.frame=tail?(q<.22?20:q<.44?22:q<.66?21:0):(q<.22?49:q<.42?50:q<.67?53:0);
    if(tail&&q>.30&&q<.74)fx.push(()=>sheet(api,'tail',phase(q,.30,.74),b.body[0]-4*dir,b.body[1]+1,dir));
    if(!tail&&q>.29&&q<.72)fx.push(()=>sheet(api,'drill',q,s.head[0]+dir,s.head[1],dir));
    if(q>=hit&&q<.79)fx.push(()=>sheet(api,!tail&&hadShield?'shard':'hit',phase(q,hit,.79),b.body[0]-4*dir,b.body[1]));
  }
  function charge(actors,p,live,fx,api){
    const s=actors.S,available=foes(actors).filter(e=>dist(s,e)<=150&&front(s,e));
    const rank=e=>(e.shield||0)>0?(e.frontRank===false?1:0):2;
    const b=available.sort((a,b)=>rank(a)-rank(b)||dist(s,a)-dist(s,b))[0];if(!b)return;
    const x=s.x,y=s.y,dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy),ux=dx/(d||1),uy=dy/(d||1);
    const travel=Math.max(0,d-23),u=phase(p,.22,.71);s.x+=ux*travel*u;s.y+=uy*travel*u;s.face=Math.sign(dx)||s.face;
    for(const foe of available){
      if(foe===b)continue;
      const ex=foe.x-x,ey=foe.y-y,projection=ex*ux+ey*uy,side=Math.abs(ex*uy-ey*ux);
      if(projection<0||projection>travel+8||side>11)continue;
      const at=.22+.49*clamp((projection-8)/(travel||1));if(p>=at)wound(foe,10);
      if(live&&p>=at&&p<at+.16)fx.push(()=>sheet(api,'hit',phase(p,at,at+.16),...foe.body));
    }
    const hit=.74,shielded=(b.shield||0)>0;if(p>=hit)horn(s,b,24);
    if(live){
      s.frame=p<.17?49:p<.28?39:p<.70?43:p<.86?53:0;
      if(u>0&&u<.95)s.walk=travel*u;
      if(p>.19&&p<.83)fx.push(()=>sheet(api,'drill',p,s.head[0],s.head[1]-1,s.face));
      if(u>0&&u<1)fx.push(()=>sheet(api,'trail',u,s.body[0]-5*s.face,s.y-2,s.face));
      if(p>=hit&&p<.95)fx.push(()=>sheet(api,shielded?'shard':'hit',phase(p,hit,.95),b.body[0]-5*s.face,b.body[1]));
    }
  }
  function incoming(s,a,p,live,fx,api,ranged){
    if(!alive(a)||!alive(s))return;
    const d=dist(a,s);if(!ranged&&d>45)return;
    const dir=Math.sign(s.x-a.x)||1,melee=!ranged,side=d>0&&((a.x-s.x)*s.face/d)<=.5;
    const reduced=s.rockArmor&&melee&&side,hit=.53;
    if(p>=hit)wound(s,reduced?8:16);
    if(!live)return;a.face=dir;a.frame=p<.16?0:p<.32?4:p<.65?6:0;
    if(ranged&&p>=.24&&p<hit)fx.push(()=>{
      const u=phase(p,.24,hit),im=api.image('move-art/pidgeotto-gust.png');if(!im.naturalWidth)return;
      const l=api.layers,f=Math.round(25*u);l.save();l.translate(Math.round(a.head[0]+(s.body[0]-a.head[0])*u),Math.round(a.head[1]+(s.body[1]-a.head[1])*u));l.scale(dir,1);
      l.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);l.restore();
    });
    if(p>=hit&&p<.80)fx.push(()=>sheet(api,reduced?'brace':'hit',phase(p,hit,.80),...s.body,s.face));
  }
  function quake(actors,p,dt,live,fx,api){
    const s=actors.S,start=.27,span=.60;
    if(live){s.frame=p<.17?37:p<start?39:p<.51?36:0;
      if(p>=start&&p<start+span)s.quakePhase=phase(p,start,start+span);}
    for(const b of foes(actors)){
      const d=dist(s,b);if(d>75)continue;
      // The baked radius follows smoothstep. Invert it for exact crest contact.
      const u=.5-Math.sin(Math.asin(1-2*clamp(d/75))/3),at=start+span*.69*u;
      if(p>=at&&b.canSlow!==false&&!b.slowImmune)b.quakeUntil=s.start+dt*at+1700;
      if(live&&p>=at&&p<at+.18)fx.push(()=>sheet(api,'hit',phase(p,at,at+.18),b.body[0],b.y-1));
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==112)return false;
    const s=actors.S,a=actors[event.from],b=actors[event.to],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;}
    switch(event.word){
      case '硬角顶击':case '侧抡重尾':melee(actors,p,dt,live,fx,api,event.word==='侧抡重尾');return true;
      case '钻入盾阵':charge(actors,p,live,fx,api);return true;
      case '普通试击':{
        const hit=.49;if(p>=hit)wound(b,12);
        if(live){a.face=Math.sign(b.x-a.x)||1;a.frame=p<.15?0:p<.48?5:0;
          if(p>=.20&&p<hit)fx.push(()=>{const u=phase(p,.20,hit);sheet(api,'trail',u,a.head[0]+(b.body[0]-a.head[0])*u,a.head[1]+(b.body[1]-a.head[1])*u,a.face);});
          if(p>=hit&&p<.75)fx.push(()=>sheet(api,'hit',phase(p,hit,.75),...b.body));}
        return true;}
      case '近身试击':case '后方远射':incoming(s,a,p,live,fx,api,event.word==='后方远射');return true;
      case '踏裂地面':quake(actors,p,dt,live,fx,api);return true;
      case '地裂行走':{const slow=clamp((a.quakeUntil||0)-s.start,0,p*dt),travel=21*(p*dt-slow*.50)/930;
        a.x+=travel;a.face=1;if(live)a.walk=travel;return true;}
      case '列阵':return true;
    }return false;
  }
  return {layout,ground,status,apply};
})();
