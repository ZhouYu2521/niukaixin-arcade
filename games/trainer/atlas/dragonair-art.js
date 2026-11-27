const dragonairArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const allies=as=>[as.A,as.F].filter(alive),foes=as=>[as.E,as.B,as.C].filter(alive);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,k,p,x,y,dir=1){const im=api.image('move-art/dragonair-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/96,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
    c.sprite(im,f%cols*96,Math.floor(f/cols)*64,96,64,-45,-38,96,64);c.restore();}
  function layout(as,plan){for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:112,y:105,homeX:112,homeY:105,face:1,guard:!!plan.branch});
    if(as.A)Object.assign(as.A,{x:141,y:109,hp:54});
    if(as.F)Object.assign(as.F,{x:72,y:117,hp:39});
    if(as.E)Object.assign(as.E,{x:plan.branch?163:211,y:107});
    if(as.B)Object.assign(as.B,{x:144,y:85});
    if(as.C)Object.assign(as.C,{x:245,y:111});
    if(plan.branch)as.S.partner=allies(as).sort((l,r)=>dist(as.S,l)-dist(as.S,r))[0]?.key;
  }
  function prepare(as,beat,start,p,dt){as.S.now=start+p*dt;}
  function guarding(s){return s.guard&&alive(s)&&Math.hypot(s.x-s.homeX,s.y-s.homeY)<=35;}
  function status(as,t,api){const s=as.S,u=t%670/670;
    if(guarding(s))for(const a of [s,as[s.partner]].filter(alive))sheet(api,'scale',u,a.body[0],a.body[1]+3);
  }
  function wound(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);}
  // Local pearl coordinates in the original seven Walk frames.
  const pearls=[[-8,-19],[-19,-15],[-18,-15],[-17,-15],[-5,-19],[-5,-15],[-7,-15]];
  function tailPoint(s){
    const port=pearls[s.frame-62];if(!port)return s.tail;
    return [s.spriteX+port[0]*s.face,s.y-moveAnchors[s.id][1][s.frame][3]+port[1]+2];
  }
  function ribbon(api,k,t,from,to){
    const im=api.image('move-art/dragonair-'+k+'.png');if(!im.naturalWidth)return;
    const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.hypot(dx,dy);if(length<1)return;
    const c=api.layers,f=Math.round(25*t),cols=im.naturalWidth/96;
    c.save();c.translate(Math.round(from[0]),Math.round(from[1]));c.transform(dx/32,dy/32,-dy/length,dx/length,0,0);
    c.sprite(im,f%cols*96,Math.floor(f/cols)*64,96,64,-45,-38,96,64);c.restore();
  }
  function orbit(as,p,live,fx,api){
    const s=as.S,ally=as[s.partner];if(alive(ally)&&dist(s,ally)>140)return;
    const start={x:s.x,y:s.y},cx=alive(ally)?ally.x:s.x,cy=alive(ally)?ally.y:s.y;
    const rx=start.x-cx,ry=start.y-cy,r=Math.hypot(rx,ry),q=phase(p,.08,.88),turn=q*2*Math.PI;
    const position=v=>({x:cx+rx*Math.cos(v)-ry*Math.sin(v),y:cy+(rx*Math.sin(v))*.43+ry*Math.cos(v)});
    const at=position(turn);s.x=at.x;s.y=at.y;
    s.face=Math.sign(-rx*Math.sin(turn)-ry*Math.cos(turn))||s.face;
    if(live&&q>0&&q<1){if(r){
        let stride=0,last=start;
        for(let i=1;i<=24;i++){const next=position(turn*i/24);stride+=dist(last,next);last=next;}
        s.walk=stride;
        fx.push(()=>{const tail=tailPoint(s),past=position(Math.max(0,turn-.90));
          ribbon(api,'silk',q,tail,[tail[0]+past.x-at.x,tail[1]+past.y-at.y]);});
      }else{s.frame=api.cel(s,q,.5,true);s.face=q<.50?-1:1;}}
    // The tail sweeps past each foe once. A target is pushed only after the
    // moving body comes alongside it, even when seeking directly to the end.
    for(const b of foes(as)){
      if(Math.hypot(b.x-cx,b.y-cy)>65)continue;
      let hitQ;
      for(let i=0;i<=72;i++){const k=i/72;if(r?dist(position(k*2*Math.PI),b)<=26:k>=.45){hitQ=k;break;}}
      if(hitQ===undefined||q<hitQ||p<.08)continue;
      const h=.08+.80*hitQ,displace=phase(p,h,h+.12),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
      wound(b,16);if(!b.immovable&&b.canDisplace!==false){b.x+=((d?dx/d:1)*19)*displace;b.y+=(d?dy/d:0)*13*displace;}
      if(live&&p<h+.18)fx.push(()=>{
        const tail=tailPoint(s),edge=b.body[0]>=tail[0]?b.bounds[0]+2:b.bounds[2]-2;
        ribbon(api,'lash',.45+.55*phase(p,h,h+.18),tail,[edge,b.body[1]]);
      });
    }
    if(q===1){s.x=start.x;s.y=start.y;s.face=1;}
  }
  function apply(as,e,p,live,fx,plan,dt,api){const s=as.S,a=as[e.from],b=as[e.to],w=e.word;if(!alive(a))return true;
    if(w==='云起'){if(p>=.45)s.rain=true;if(live)s.frame=api.cel(s,p,.45,true);return true;}
    if(w==='绕护'){orbit(as,p,live,fx,api);return true;}
    if(w==='离守点'){const dx=42*p;a.x+=dx;if(live&&p>0&&p<1){a.walk=dx;a.face=1;}return true;}
    if(!alive(b))return true;
    if(w==='近敌打击'||w==='远敌射击'){
      const near=w==='近敌打击';if(dist(a,b)>(near?60:145))return true;
      const protect=near&&guarding(s)&&(b===s||b.key===s.partner);if(p>=.51)wound(b,protect?8:16);
      if(live){a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,.51,false);if(p>=.51&&p<.74)fx.push(()=>sheet(api,protect?'scale':'pearl',phase(p,.51,.74),...b.body));}return true;
    }
    if(w==='尾珠'){const dx=b.x-s.x;if(dx*s.face<0||dist(s,b)>70)return true;
      if(p>=.53)wound(b,15);if(live){s.frame=api.cel(s,p,.53,false);if(p>.38&&p<.71)fx.push(()=>sheet(api,'sweep',phase(p,.38,.71),...b.body,s.face));}return true;
    }
    if(w==='额珠波'&&dist(s,b)<=140){
      s.face=Math.sign(b.x-s.x)||s.face;
      const pal=s.rain?allies(as).filter(v=>dist(s,v)<=60).sort((l,r)=>l.hp-r.hp)[0]:null;
      if(p>=.56){wound(b,14);if(pal)pal.hp=Math.min(100,pal.hp+8);}
      if(live){s.frame=api.cel(s,p,.29,false);
        if(p>=.26&&p<.56)fx.push(()=>{const q=phase(p,.26,.56);sheet(api,'wave',q,s.head[0]+(b.body[0]-s.head[0])*q,s.head[1]+(b.body[1]-s.head[1])*q,s.face);});
        if(pal&&p>=.56&&p<.83)fx.push(()=>sheet(api,'heal',phase(p,.56,.83),...pal.body));}
    }return true;
  }
  return {layout,prepare,apply,status};
})();
