const vaporeonArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,k,p,x,y){
    const im=api.image('move-art/vaporeon-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64;
    api.layers.sprite(im,f%cols*64,Math.floor(f/cols)*64,64,64,Math.round(x)-32,Math.round(y)-36,64,64);
  }
  function layout(as,plan){for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:82,y:106,face:1,reserve:!!plan.branch});
    if(as.E)Object.assign(as.E,{x:151,y:105});
    if(as.B)Object.assign(as.B,{x:195,y:84});
    if(as.C)Object.assign(as.C,{x:244,y:113});
    if(as.A)Object.assign(as.A,{x:119,y:114,hp:plan.slot==='skill'?32:58});
    if(as.F)Object.assign(as.F,{x:57,y:92,hp:86});
  }
  function deliver(as,time){
    const due=as.S.delivery;if(!due||time<due.at)return;
    const pal=as[due.key];if(alive(pal))pal.hp=Math.min(100,pal.hp+23);
    delete as.S.delivery;
  }
  function prepare(as,beat,start,p,dt){
    deliver(as,start);
    const s=as.S;s.start=start;s.now=start+dt*p;s.hidden=s.now<(s.poolEnd||0);
    if(beat.some(e=>e.word==='祈愿光')){
      s.wishTarget=[as.A,as.F].filter(v=>alive(v)&&dist(s,v)<=150).sort((l,r)=>l.hp-r.hp)[0]?.key;
    }
  }
  function ground(as,t,api){const s=as.S;if(s.hidden&&s.hp>0)sheet(api,'pool',t%620/620,s.x,s.y);}
  function status(as,t,api){const s=as.S;
    if(alive(s)&&s.reserve)sheet(api,'reserve',t%630/630,s.body[0]-s.face*8,s.body[1]+2);
    for(const a of foes(as))if(a.aimAt==='S'&&alive(s)){
      const u=t%630/630;sheet(api,'drop',u,a.body[0]+(s.body[0]-a.body[0])*(.15+.62*u),a.body[1]+(s.body[1]-a.body[1])*(.15+.62*u));
    }
  }
  function impact(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);}
  function apply(as,e,p,live,fx,plan,dt,api){
    const s=as.S,a=as[e.from],b=as[e.to],w=e.word;
    if(w==='候位'||a.hp<=0)return true;
    if(w==='瞄准'){
      if(alive(s)&&p>=.33)a.aimAt='S';
      if(!s.used&&foes(as).filter(f=>f.aimAt==='S').length>=2){
        s.used=true;s.poolEnd=s.start+dt*.33+820;s.hidden=s.now<s.poolEnd;
        for(const f of foes(as))if(f.aimAt==='S')f.aimAt=null;
      }return true;
    }
    if(w==='祈愿光'){
      const pal=as[s.wishTarget];if(!alive(pal))return true;
      if(live){s.frame=api.cel(s,p,.20,true);if(p>=.18&&p<.76)fx.push(()=>sheet(api,'wish',phase(p,.18,.76),pal.head[0],pal.head[1]-4));}
      if(p>=.76){const before=pal.hp;pal.hp=Math.min(100,pal.hp+48);if(before<100&&pal.hp===100)s.reserve=true;
        if(live&&p<.99)fx.push(()=>sheet(api,'heal',phase(p,.76,.99),...pal.body));}return true;
    }
    if(w==='敌方来箭'){
      if(!alive(b))return true;
      if(live){a.frame=api.cel(a,p,.26,false);if(p>=.26&&p<.51)fx.push(()=>{const u=phase(p,.26,.51);sheet(api,'drop',u,a.hand[0]+(b.body[0]-a.hand[0])*u,a.hand[1]+(b.body[1]-a.hand[1])*u);});}
      if(p>=.51){const before=b.hp;impact(b,e.n??18);
        if((b===as.A||b===as.F)&&plan.branch&&alive(s)&&alive(b)&&s.reserve&&before>=50&&b.hp<50&&dist(s,b)<=60){
          s.reserve=false;s.delivery={key:b.key,at:s.start+dt*.51+130};
          if(live&&s.now<s.delivery.at)fx.push(()=>{const q=phase(s.now,s.start+dt*.51,s.start+dt*.51+130);sheet(api,'drop',q,s.body[0]+(b.body[0]-s.body[0])*q,s.body[1]+(b.body[1]-s.body[1])*q);});
          if(live&&s.now>=s.delivery.at&&s.now<s.delivery.at+170)fx.push(()=>sheet(api,'heal',phase(s.now,s.start+dt*.51+130,s.start+dt*.51+300),...b.body));
        }deliver(as,s.now);}return true;
    }
    if(!alive(s))return true;
    if(w==='跃水扑袭'){
      const target=foes(as).filter(v=>dist(s,v)<=150).sort((l,r)=>dist(s,r)-dist(s,l))[0];if(!target)return true;
      const dx=target.x-s.x,dy=target.y-s.y,d=Math.hypot(dx,dy)||1,len=Math.max(0,d-17),q=phase(p,.24,.68),ox=s.x,oy=s.y;
      s.face=Math.sign(dx)||s.face;s.hidden=p>=.12&&p<.24;s.x+=dx/d*len*q;s.y+=dy/d*len*q;s.flying=27*4*q*(1-q);
      if(live){s.frame=api.cel(s,p,.67,true);if(p>=.17&&p<.47)fx.push(()=>sheet(api,'breach',phase(p,.17,.47),ox,oy));}
      if(p>=.68){impact(target,21);if(live&&p<.92)fx.push(()=>sheet(api,'impact',phase(p,.68,.92),...target.body));}return true;
    }
    const tail=w==='尾浪',fan=w==='散雨';if(!tail&&!fan)return true;
    const targets=tail?[b].filter(v=>alive(v)&&dist(s,v)<=140):foes(as).filter(v=>dist(s,v)<=120&&(v.x-s.x)*s.face>=dist(s,v)*Math.cos(Math.PI/5));
    if(tail&&!targets.length)return true;
    if(tail)s.face=Math.sign(b.x-s.x)||s.face;
    if(live)s.frame=api.cel(s,p,.30,false);
    if(live&&fan&&p>=.3&&p<.76)fx.push(()=>{
      const q=phase(p,.3,.76);for(const angle of [-.60,-.3,0,.3,.60])sheet(api,'drop',q,s.body[0]+s.face*120*q*Math.cos(angle),s.body[1]+120*q*Math.sin(angle));
    });
    for(const v of targets){
      const hit=tail?.67:.30+.46*dist(s,v)/120;
      if(live&&tail&&p>=.30&&p<hit)fx.push(()=>{const q=phase(p,.30,hit);sheet(api,'drop',q,s.tail[0]+(v.body[0]-s.tail[0])*q,s.tail[1]+(v.body[1]-s.tail[1])*q-5*Math.sin(q*Math.PI));});
      if(p>=hit){impact(v,tail?15:9);if(live&&p<hit+.18)fx.push(()=>sheet(api,'impact',phase(p,hit,hit+.18),...v.body));}
    }return true;
  }
  return {layout,prepare,ground,status,apply};
})();
