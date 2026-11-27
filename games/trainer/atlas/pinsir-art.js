const pinsirArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=as=>[as.E,as.B,as.C].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function nearest(list,a){return list.filter(b=>b!==a).sort((b,c)=>dist(a,b)-dist(a,c))[0];}
  function crowded(as,s,frontOnly){
    const foes=enemies(as),eligible=foes.filter(b=>dist(s,b)<=60&&(!frontOnly||(b.x-s.x)*s.face>=0));
    const gap=b=>{const ally=nearest(foes,b);return ally?dist(b,ally):Infinity;};
    return eligible.sort((a,b)=>gap(a)-gap(b)||dist(s,a)-dist(s,b))[0];
  }
  function sheet(api,k,p,x,y,d=1){
    const im=api.image('move-art/pinsir-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(d,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*56,64,56,-32,-32,64,56);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:117,y:105,face:1,now:0});
    if(as.E)Object.assign(as.E,{x:plan.branch?129:157,y:plan.branch?73:105});
    if(as.B)Object.assign(as.B,{x:159,y:110,immovable:!plan.branch});
    if(as.C)Object.assign(as.C,{x:184,y:116});
  }
  function prepare(as,start,p,dt){as.S.start=start;as.S.now=start+p*dt;}
  function status(as,t,api){
    for(const b of enemies(as))if(b.rootEnd>as.S.now)sheet(api,'lock',t%520/520,b.x,b.y);
  }
  function wound(b,n){const blocked=Math.min(n,b.shield||0);b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-n+blocked);}
  function apply(as,ev,p,live,fx,plan,dt,api){
    const s=as.S,a=as[ev.from],w=ev.word;
    if(w==='候位'||!alive(a))return true;
    if(w==='试走'){
      const elapsed=p*dt,blocked=Math.max(0,Math.min(elapsed,(a.rootEnd||0)-s.start)),len=(elapsed-blocked)*.018;
      a.x+=len;if(live&&len>0){a.face=1;a.walk=(a.stride||0)+len;}a.stride=(a.stride||0)+len;return true;
    }
    const slam=w==='巨角抱摔',toss=w==='横抛';
    const b=plan.branch?crowded(as,s,!toss):as[ev.to];
    if(!alive(b)||dist(s,b)>(plan.branch?60:55)||(!plan.branch&&!slam&&(b.x-s.x)*s.face<0))return true;
    const other=toss?nearest(enemies(as),b):null,collide=other&&dist(b,other)<=70;
    const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy)||1,advance=Math.max(0,d-16),run=phase(p,0,.29);
    s.face=Math.sign(dx)||s.face;s.x+=dx/d*advance*run;s.y+=dy/d*advance*run;
    if(live){if(run>0&&run<1&&advance)s.walk=advance*run;
      else s.frame=api.cel(s,phase(p,.30,.99),slam||toss?.47:.34,slam||toss);}
    const close=.54,land=.77,canLift=!b.immovable&&b.canDisplace!==false;
    if(slam||toss){
      const lift=phase(p,.44,land);
      if(canLift){b.flying=19*Math.sin(Math.PI*lift);if(toss&&collide){b.x+=(other.x-b.x)*lift;b.y+=(other.y-b.y)*lift;}}
      if(p>=land){wound(b,19);if(toss&&canLift&&collide)wound(other,13);}
      if(live&&p>=land&&p<.97)fx.push(()=>sheet(api,toss?'collision':'slam',phase(p,land,.97),b.x,b.y));
    }else if(p>=close){
      wound(b,12);const hit=s.start+dt*close;
      if(!plan.branch&&hit>=(b.lockReady||0)&&!b.rootImmune){b.rootEnd=hit+680;b.lockReady=hit+3200;}
    }
    if(live&&p>.39&&p<.65)fx.push(()=>sheet(api,plan.branch?'sweep':'clamp',phase(p,.39,.65),...b.body,s.face));
    return true;
  }
  return {layout,prepare,apply,status};
})();
