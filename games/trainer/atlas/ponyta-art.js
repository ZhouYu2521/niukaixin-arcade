const ponytaArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=as=>[as.E,as.B,as.C].filter(alive);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  function sheet(api,kind,p,pt,face=1){
    const im=api.image('move-art/ponyta-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(face,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-32,-26,64,48);c.restore();
  }
  function layout(as,plan){
    const {S,E,B}=as;for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:101,y:106,opening:!plan.branch,trail:!!plan.branch,prints:[],kickPreview:plan.slot==='skill'});
    Object.assign(E,{x:plan.slot==='trait'?(plan.branch?55:175):157,y:105});
    if(B)Object.assign(B,{x:plan.branch?56:235,y:plan.branch?81:106});
  }
  function damage(a,n){const block=Math.min(a.shield||0,n);a.shield=(a.shield||0)-block;a.hp=Math.max(0,a.hp-n+block);}
  function advance(a,b,step,stop=0){
    const d=distance(a,b),n=Math.min(step,Math.max(0,d-stop));if(!d)return 0;
    a.face=Math.sign(b.x-a.x)||a.face;a.x+=(b.x-a.x)*n/d;a.y+=(b.y-a.y)*n/d;return n;
  }
  function ground(as,t,api){for(const m of as.S.prints)sheet(api,'print',t%580/580,[m.x,m.y]);}
  function status(as,t,api){
    const s=as.S,q=t%460/460;
    if(s.gallop||s.hasteUntil>s.ms)sheet(api,'swift',q,[s.x-9*s.face,s.y-5],s.face);
    if(s.wrapped)sheet(api,'flame',q,[s.body[0]-4*s.face,s.body[1]],s.face);
    for(const e of enemies(as))if(e.burnUntil>s.ms)sheet(api,'flame',q,[e.body[0],e.body[1]+4]);
  }
  function prepare(as,beat,start,p,dt){
    const s=as.S,ev=beat[0],b=as[ev.to],a=as[ev.from],w=ev.word,end=p*dt;
    const dx=s.x,dy=s.y;
    let walked=0,hit=false,marked=false;
    const dash=w==='火焰飞踢'||w==='蓄能焰袭',jump=w==='火焰飞踢';
    const valid=alive(s)&&alive(b)&&distance(s,b)<=(jump?90:80);
    s.gallop=false;s.wrapped=false;
    for(let ms=0;ms<end;){
      const next=Math.min(end,ms+10),now=start+next,delta=next-ms,q=next/dt;
      let advanceBy=0;
      if(w==='接敌'&&alive(b)){
        const open=s.opening;
        advanceBy=advance(s,b,(open?.105:.057)*delta,18);
        if(advanceBy>0)s.gallop=open;else s.gallop=false;
        if(distance(s,b)<=18.01)s.opening=false;
      }else if(w==='挪步'){
        advanceBy=advance(s,{x:dx+48,y:dy},.072*delta);
      }else if(dash&&valid&&alive(b)){
        if(q>.12&&q<.66){
          advanceBy=advance(s,b,.175*delta,15);
          s.wrapped=true;if(jump)s.flying=21*Math.sin(Math.PI*phase(q,.12,.66));
        }else if(q>=.66){s.wrapped=false;s.flying=0;}
        if(q>=.66&&!hit&&distance(s,b)<=15.01){
          damage(b,22);hit=true;s.opening=false;s.strike={at:now,key:b.key};
          if(!jump)s.hasteUntil=now+2100;
        }
      }else if(w==='追印'){
        for(const e of beat){
          const foe=as[e.from],dest=e.from==='E'||s.kickPreview?{x:136,y:106}:{x:137,y:81};
          if(alive(foe)){const n=advance(foe,dest,.075*delta);if(n)foe.walk=(foe.walk||0)+n;}
        }
      }else if((w==='踏蹄时段'||w==='踩踏')&&alive(b)){
        advanceBy=advance(s,b,(s.opening?.105:.057)*delta,15);
        s.gallop=s.opening&&advanceBy>0;
        if(distance(s,b)<=15.01){
          s.opening=false;
          if((w==='踏蹄时段'||!hit)&&now>=(s.nextHoof||0)){
            s.nextHoof=now+(s.hasteUntil>now?380:700);damage(b,12);s.strike={at:now,key:b.key};hit=true;
          }
        }
      }
      if(advanceBy>0){
        walked+=advanceBy;s.walk=walked;
        if(s.trail&&!marked){s.prints.push({x:dx,y:dy});marked=true;}
      }else delete s.walk;
      for(const foe of enemies(as)){
        const index=s.prints.findIndex(m=>distance(m,foe)<=20);
        if(index>=0){s.prints.splice(index,1);
          if(!foe.burnImmune&&foe.canBurn!==false){foe.burnUntil=now+1600;foe.nextBurn=now;}}
        if(foe.burnUntil>now&&foe.nextBurn<=now){damage(foe,4);foe.nextBurn=now+500;}
      }
      ms=next;
    }
    s.ms=start+end;
    if(p>=1)for(const e of Object.values(as))delete e.walk;
  }
  function apply(as,e,p,live,fx,plan,dt,api){
    const s=as.S,b=as[e.to],age=s.ms-(s.strike?.at??-Infinity);
    if(e.word==='鬃火点射'&&alive(b)&&distance(s,b)<=120){
      s.face=Math.sign(b.x-s.x)||s.face;
      if(live)s.frame=api.cel(s,p,.28,false);
      if(live&&p>=.28&&p<.69)fx.push(()=>{const u=phase(p,.28,.69),x=s.head[0]-5*s.face,y=s.head[1]-1;
        sheet(api,'ember',u,[x+(b.body[0]-x)*u,y+(b.body[1]-y)*u],s.face);});
      if(p>=.69){damage(b,14);if(live&&p<.92)fx.push(()=>sheet(api,'impact',phase(p,.69,.92),b.body));}
    }else if(live&&age<230){
      const target=as[s.strike.key],u=age/230;s.frame=api.cel(s,.43+.38*u,.45,true);
      target.hit=u;fx.push(()=>sheet(api,'impact',u,[s.face>0?target.bounds[0]:target.bounds[2],target.body[1]+4],s.face));
    }else if(live&&s.flying>0)s.frame=api.cel(s,p,.61,true);
    return true;
  }
  return {layout,status,ground,apply,prepare};
})();
