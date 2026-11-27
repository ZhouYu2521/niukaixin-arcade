const mewArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,l,r)=>Math.max(0,Math.min(1,(p-l)/(r-l)));
  const enemies=as=>[as.E,as.B,as.C].filter(alive);
  function nearest(a,list,reach){return list.filter(b=>dist(a,b)<=reach).sort((l,r)=>dist(a,l)-dist(a,r))[0];}
  function sheet(api,name,t,pt,end){
    let w=64,h=56,ox=32,oy=32;
    if(name.startsWith('mew-sync-')){w=128;h=60;ox=16;oy=34;}
    if(name.startsWith('charmeleon-')){w=104;h=80;ox=52;oy=46;}
    if(name.startsWith('zapdos-')){w=144;h=64;ox=20;oy=34;}
    const im=api.image('move-art/'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*t),cols=im.naturalWidth/w,c=api.layers;
    c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));
    if(end){const dx=end[0]-pt[0],dy=end[1]-pt[1],d=Math.hypot(dx,dy)||1;const length=name.startsWith('mew-sync-')?96:104;c.transform(dx/length,dy/length,-dy/d,dx/d,0,0);}
    c.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-ox,-oy,w,h);c.restore();
  }
  function flight(api,name,q,from,to,arc=0){
    sheet(api,name,q,[from[0]+(to[0]-from[0])*q,from[1]+(to[1]-from[1])*q-arc*Math.sin(q*Math.PI)]);
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:100,y:102,power:12,stages:{},hasBaton:true});
    if(as.A)Object.assign(as.A,{id:25,x:129,y:118,stages:{},target:'B'});
    if(as.F)Object.assign(as.F,{id:35,x:47,y:91,stages:{}});
    if(as.E)Object.assign(as.E,{id:5,x:181,y:100,power:8});
    if(as.B)Object.assign(as.B,{id:145,x:206,y:84,power:17});
    if(!plan.branch&&plan.slot==='skill'){
      // The demonstration starts with an existing boost on Mew.
      as.S.stages.attack=1;as.S.relayPreview=true;as.S.x=102;as.A.x=164;as.A.target='E';as.E.x=228;
    }
    if(!plan.branch&&plan.slot==='trait'){
      Object.assign(as.S,{x:147,y:105});Object.assign(as.A,{x:193,y:114});
      Object.assign(as.F,{x:69,y:111});as.S.face=1;as.A.face=-1;
    }
    if(!plan.branch)as.S.partner=nearest(as.S,[as.A,as.F].filter(alive),Infinity)?.key;
  }
  function prepare(as,beat,start,p,dt){as.S.start=start;as.S.now=start+p*dt;}
  function ground(as,time,api){
    const s=as.S,pal=as[s.partner];if(!alive(s)||!alive(pal))return;
    const q=time%960/960,from=[pal.x,pal.y+1],to=[s.x,s.y+1];
    sheet(api,'mew-sync-track',q,s.relayPreview?to:from,s.relayPreview?from:to);
    if(s.delivery){
      const {start,duration,boost}=s.delivery,q=(s.now-start)/duration;
      if(q>=0&&q<1){
        const progress=q*q*(3-2*q);
        const pt=[to[0]+(from[0]-to[0])*progress,to[1]+(from[1]-to[1])*progress-3];
        api.layers.save();api.layers.translate(...pt);api.layers.scale(Math.sign(from[0]-to[0])||1,1);
        sheet(api,boost?'mew-relay-baton':'mew-relay-cue',q,[0,0]);api.layers.restore();
      }
    }
    const age=s.now-s.syncAt;
    if(age>=0&&age<=360)sheet(api,'mew-sync-surge',age/360,from,to);
    for(const foot of [from,to])sheet(api,'mew-sync-disc',q,foot);
  }
  function status(as,time,api){
    const s=as.S,q=time%700/700;
    for(const a of Object.values(as))if(alive(a)){
      const riseAge=s.now-a.riseAt;
      if(riseAge>=0&&riseAge<570)sheet(api,'mew-sync-rise',riseAge/570,[a.body[0],a.y-4]);
      const received=s.now-a.relayReceived;
      if(received>=0&&received<520)sheet(api,'mew-relay-receive',received/520,[a.body[0],a.y-2]);
      const inFlight=a===s&&s.delivery?.boost&&s.now>=s.delivery.start&&s.now<s.delivery.start+s.delivery.duration;
      if(!inFlight&&Object.values(a.stages||{}).some(n=>n>0))sheet(api,'mew-boost',q,[a.body[0]+6,a.body[1]-3]);
      if(a.burnEnd>s.now)sheet(api,'charmeleon-burn',q,[a.x,a.y-3]);
    }
    if(alive(s)&&s.record)sheet(api,'mew-'+(s.record==='fire'?'fireprint':'voltprint'),q,[s.body[0]-8,s.head[1]-4]);
  }
  function wound(b,n){
    const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);
  }
  function raise(a,key,n){
    const st=a.stages??={},before=st[key]||0;st[key]=Math.min(6,before+n);return st[key]-before;
  }
  function shot(as,a,b,k,p,live,fx,api,dt){
    const fire=k==='fire',volt=k==='volt',hit=.61;
    a.face=Math.sign(b.x-a.x)||a.face;
    if(live){
      a.frame=api.cel(a,p,.31,fire||volt);
      if(p>=.27&&p<hit+.09)fx.push(()=>{
        const q=phase(p,.27,hit);
        if(volt)sheet(api,'zapdos-thunder',phase(p,.32,.72),[b.x-6,14],b.body);
        else if(p<hit)flight(api,fire?'charmeleon-ball':k==='tail'?'mew-tail':'mew-pearl',q,k==='tail'?a.tail:a.hand,b.body,fire?4:2);
      });
    }
    if(p<hit)return;
    const power=(a.power||10)*(1+.25*(a.stages?.attack||0));
    wound(b,Math.round(power*(fire||volt?1.55:1)));
    if(fire){const side=a===as.S?enemies(as):[as.S,as.A,as.F].filter(alive);
      for(const v of side)if(dist(b,v)<=45)v.burnEnd=as.S.start+dt*hit+1350;}
    if(live&&p<.92)fx.push(()=>sheet(api,fire?'charmeleon-burst':volt?'zapdos-core':'mew-hit',phase(p,hit,.92),b.body));
  }
  function apply(as,e,p,live,fx,plan,dt,api){
    const s=as.S,a=as[e.from],pal=as[s.partner],w=e.word;if(!alive(a))return true;
    if(w==='离场'){if(p>=.48)a.hidden=true;return true;}
    if(w==='走近梦幻'){
      const dx=Math.max(0,s.x-a.x-19),q=phase(p,.07,.92),step=dx*q;
      a.x+=step;a.face=1;if(live&&q>0&&q<1)a.walk=step;return true;
    }
    if(w==='搭档振奋'){
      const onset=s.start+dt*.30;
      if(live)a.frame=api.cel(a,p,.30,true);
      if(s.now>=onset){
        const gained=raise(a,'attack',1);
        if(gained){a.riseAt=onset;
          if(a===pal&&alive(s)){
            s.syncAt=onset;
            if(s.now>=onset+360&&raise(s,'attack',gained))s.riseAt=onset+360;
          }
        }
      }
      return true;
    }
    if(w==='接棒交付'){
      if(!alive(pal)||dist(s,pal)>150)return true;
      const buffs=Object.entries(s.stages).filter(([,n])=>n>0);
      s.face=Math.sign(pal.x-s.x)||s.face;
      const boost=buffs.length>0,release=boost?.31:.19,arrive=boost?.65:.40;
      s.delivery={start:s.start+dt*release,duration:dt*(arrive-release),boost};
      if(live){
        s.frame=api.cel(s,p,release,true);
        if(boost&&p>=.04&&p<release)fx.push(()=>{
          const q=phase(p,.04,release);
          flight(api,'mew-relay-gather',q,s.hand,[s.x,s.y-3],3);
        });
      }
      if(boost&&p>=arrive){
        for(const [key,n] of buffs){raise(pal,key,n);delete s.stages[key];}
        pal.relayReceived=s.start+dt*arrive;
      }else if(!boost&&p>=arrive){
        const b=alive(as[pal.target])&&dist(pal,as[pal.target])<=120?as[pal.target]:nearest(pal,enemies(as),120);
        if(b){
          const q=phase(p,arrive,.94);pal.face=Math.sign(b.x-pal.x)||pal.face;
          if(live){pal.frame=api.cel(pal,q,.30,false);fx.push(()=>pikachuArt.arc(api,pal,b,q));}
          if(q>=.42)wound(b,Math.round(14*(1+.25*(pal.stages.attack||0))));
        }
      }
      return true;
    }
    if(w==='施放火团'||w==='施放天雷'){
      const k=w==='施放火团'?'fire':'volt',reach=k==='fire'?140:180,b=as[e.to];
      if(!alive(b)||dist(a,b)>reach)return true;
      if(p>=.27){a.lastCast=s.start+.27*dt;if(alive(s)&&dist(s,a)<=150)s.record=k;}
      shot(as,a,b,k,p,live,fx,api,dt);return true;
    }
    if(w==='指挥复演'||w==='尾尖念珠'||w==='轻指集火'){
      const k=w==='指挥复演'?(s.record||'pearl'):w==='尾尖念珠'?'tail':'pearl';
      const reach=k==='fire'?140:k==='volt'?180:145,valid=enemies(as).filter(v=>dist(s,v)<=reach);
      let b;
      if(w==='尾尖念珠')b=valid.filter(v=>v.lastCast!==undefined).sort((l,r)=>r.lastCast-l.lastCast)[0];
      if(w==='轻指集火'&&alive(pal)&&valid.includes(as[pal.target]))b=as[pal.target];
      b??=nearest(s,valid,reach);if(b)shot(as,s,b,k,p,live,fx,api,dt);
    }
    return true;
  }
  return {layout,prepare,ground,status,apply};
})();
