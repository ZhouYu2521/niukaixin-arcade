const hypnoArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,k,p,pt,dir=1){
    const im=api.image('move-art/hypno-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(dir,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-32,-26,64,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    const {S,A,F,E,B}=as;Object.assign(S,{x:108,y:104,medic:!!plan.branch});
    if(E)Object.assign(E,{x:plan.slot==='trait'&&!plan.branch?157:184,y:104});
    if(B)Object.assign(B,{x:plan.slot==='trait'?141:208,y:87});
    if(A)Object.assign(A,{x:144,y:108});
    if(F)Object.assign(F,{x:193,y:90});
  }
  function status(as,t,api){
    const s=as.S,q=t%720/720;
    if(s.dreamStored)sheet(api,'charge',q,[s.hand[0],s.hand[1]+3]);
    for(const a of Object.values(as))if(alive(a)){
      if(a.sleepEnd>s.dreamClock)sheet(api,'dream',q,[a.x,a.bounds[1]-2]);
      const charm=[a.bounds[2]+3,a.bounds[1]+1];
      if(a.dreamSeal)sheet(api,'lullaby',q,charm);
      const spent=s.dreamClock-a.sealSpentAt;
      if(spent>=0&&spent<300)sheet(api,'release',spent/300,charm);
      const restored=s.dreamClock-a.sealHealAt;
      if(restored>=0&&restored<460)sheet(api,'restore',restored/460,a.body);
    }
  }
  function sleep(as,a,source,at){
    const s=as.S;if(!alive(a)||a.sleepImmune||a.canSleep===false)return;
    const newSleep=!(a.sleepEnd>at);a.sleepEnd=at+2200;a.sleepSource=source;
    if(newSleep&&!s.medic&&alive(s)&&enemies(as).includes(a)&&dist(s,a)<=60)s.dreamStored=true;
  }
  function heal(as,b,n,secondary){
    if(!alive(b))return 0;
    const old=b.hp;b.hp=Math.min(100,b.hp+n);
    if(b.hp>old&&!secondary&&as.S.medic&&b!==as.S&&[as.A,as.F].includes(b)&&alive(as.S)&&dist(as.S,b)<=60)b.dreamSeal=true;
    return b.hp-old;
  }
  function damage(as,b,n,at){
    const shield=Math.min(b.shield||0,n);b.shield=(b.shield||0)-shield;
    const lost=Math.min(b.hp,n-shield);b.hp-=lost;
    if(lost>0&&b.dreamSeal){b.dreamSeal=false;b.sealSpentAt=at;b.sealDue=at+125;}
    return 0;
  }
  function wave(api,fx,kind,q,a,b){
    fx.push(()=>{const src=a.hand,dst=b.body;
      sheet(api,kind,q,[src[0]+(dst[0]-src[0])*q,src[1]+(dst[1]-src[1])*q-3*Math.sin(Math.PI*q)],Math.sign(dst[0]-src[0])||1);});
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const {word,from,to}=ev,s=as.S,a=as[from];let b=as[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(!alive(a))return true;
    if(word==='入睡'||word==='敌方催眠'){
      const candidate=word==='入睡'?a:b;
      if(alive(candidate)&&p>=.40)sleep(as,candidate,word==='入睡'?'self':'enemy',s.beatStart+.40*dt);
      return true;
    }
    if(word==='摇摆催眠'){
      b=enemies(as).filter(e=>dist(a,e)<=135).sort((l,r)=>dist(a,l)-dist(a,r))[0];
    }else if(word==='精神疗愈'){
      b=[as.A,as.F].filter(e=>alive(e)&&dist(a,e)<=150).sort((l,r)=>l.hp-r.hp||dist(a,l)-dist(a,r))[0];
    }
    if(!alive(b))return true;
    if(word==='摆锤念力'||word==='精神波'){
      if(dist(a,b)>145)return true;
      const extra=!s.medic&&s.dreamStored,hit=.59;
      if(live){
        a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,.24,false);
        if(p>=.24&&p<hit)wave(api,fx,'pulse',phase(p,.24,hit),a,b);
        if(extra&&p>=.42&&p<.79)wave(api,fx,'echo',phase(p,.42,.79),a,b);
      }
      if(p>=.24&&extra)s.dreamStored=false;
      if(p>=hit){damage(as,b,14,s.beatStart+hit*dt);if(live&&p<.77)fx.push(()=>sheet(api,'hit',phase(p,hit,.77),b.body));}
      if(extra&&p>=.79&&alive(b)){damage(as,b,8,s.beatStart+.79*dt);if(live)fx.push(()=>sheet(api,'hit',phase(p,.79,1),b.body));}
      return true;
    }
    const hit=word==='受击'?.52:.57;
    if(live){
      a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,.28,true);
      if(p>=.24&&p<hit)wave(api,fx,word==='摇摆催眠'?'hypnosis':word==='受击'?'pulse':'heal',phase(p,.24,hit),a,b);
    }
    if(p<hit)return true;
    if(word==='摇摆催眠')sleep(as,b,'enemy',s.beatStart+hit*dt);
    else if(word==='受击'){
      damage(as,b,18,s.beatStart+hit*dt);
      settle(as,b,s.dreamClock);
      if(live&&p<.76)fx.push(()=>sheet(api,'hit',phase(p,hit,.76),b.body));
    }else if(word==='精神疗愈'||word==='援护治疗'){
      const gain=heal(as,b,22,false);
      if(word==='精神疗愈'&&b.sleepSource==='enemy'){b.sleepEnd=0;b.sleepSource=undefined;}
      if(live&&gain>0&&p<.9)fx.push(()=>sheet(api,'heal',phase(p,hit,.9),b.body));
    }
    return true;
  }
  function settle(as,a,now){
    if(a.sealDue<=now){const at=a.sealDue;delete a.sealDue;if(heal(as,a,9,true)>0)a.sealHealAt=at;}
  }
  function prepare(as,start,p,dt){
    as.S.beatStart=start;as.S.dreamClock=start+p*dt;
    for(const a of Object.values(as))settle(as,a,as.S.dreamClock);
  }
  return {layout,status,apply,prepare};
})();
