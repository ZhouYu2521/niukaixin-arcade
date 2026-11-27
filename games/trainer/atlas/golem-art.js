const golemArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,kind,p,pt,face=1){
    const im=api.image('move-art/golem-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/112,c=api.layers;
    c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(face,1);
    c.sprite(im,f%cols*112,Math.floor(f/cols)*56,112,56,-56,-36,112,56);c.restore();
  }
  function layout(actors,plan){
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    const {S,E,B,C}=actors;
    Object.assign(S,{x:100,y:104,rockGuard:!plan.branch});
    Object.assign(E,{x:plan.branch?197:plan.slot==='trait'?125:145,y:105});
    if(B)Object.assign(B,{x:plan.branch?219:plan.slot==='trait'?200:141,y:88});
    if(C)Object.assign(C,{x:plan.branch?226:plan.slot==='trait'?207:203,y:116});
  }
  function status(actors,t,api){
    const s=actors.S,near=enemies(actors).filter(e=>distance(e,s)<=60).length;
    if(s.rockGuard&&near&&alive(s)){
      for(let i=0;i<near;i++)sheet(api,'armor',t%930/930,[s.body[0]+[-5,4,1][i],s.body[1]+[1,-4,5][i]]);
    }
    if(s.rockRest>s.rockClock)sheet(api,'rest',t%620/620,s.hand);
    for(const e of enemies(actors))if(e.rockSlow>s.rockClock)sheet(api,'slow',t%650/650,[e.x,e.y]);
  }
  function damage(b,n){
    const shield=Math.min(n,b.shield||0);b.shield=(b.shield||0)-shield;b.hp=Math.max(0,b.hp-(n-shield));
  }
  function missile(api,fx,kind,p,a,b,arc,fromBody=false){
    fx.push(()=>{
      const src=fromBody?a.body:a.hand,dest=b.body,face=Math.sign(dest[0]-src[0])||1;
      sheet(api,kind,p,[src[0]+(dest[0]-src[0])*p,src[1]+(dest[1]-src[1])*p-arc*Math.sin(Math.PI*p)],face);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to}=event,s=actors.S,a=actors[from],b=actors[to],start=s.rockStart;
    if(!alive(a)||word==='守位')return true;
    if(word==='围拢'||word==='退行'){
      const approach=word==='围拢',dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy);
      const elapsed=p*dt,slowed=Math.min(elapsed,Math.max(0,(a.rockSlow||0)-start));
      const walk=Math.min((elapsed-.56*slowed)*(approach?.078:.032),approach?Math.max(0,d-28):45);
      if(d){a.x+=(approach?1:-1)*walk*dx/d;a.y+=(approach?1:-1)*walk*dy/d;}
      if(live&&walk){a.walk=walk;a.face=Math.sign((approach?1:-1)*dx)||a.face;}return true;
    }
    if(word==='重踏'){
      if(live){a.frame=api.cel(a,p,.50,true);a.flying=6*Math.sin(Math.PI*phase(p,.15,.50));}
      if(p>=.50){
        for(const e of enemies(actors)){
          if(distance(a,e)>65)continue;
          damage(e,22);e.rockSlow=start+dt*.50+1680;
          if(live&&p<.75){e.hit=phase(p,.50,.75);fx.push(()=>sheet(api,'impact',e.hit,[e.x,e.y]));}
        }
        if(live)fx.push(()=>sheet(api,'quake',phase(p,.50,1),[a.x,a.y]));
      }return true;
    }
    if(!alive(b))return true;
    const d=distance(a,b);a.face=Math.sign(b.x-a.x)||a.face;
    if(word==='砸拳'||word==='敌技能'||word==='重磅冲撞'){
      const impact=.58,self=a===s;
      const g=moveAnchors[a.id][1][0],h=moveAnchors[b.id][1][0],relative=b.face*a.face;
      const touch=g[2]-Math.min(relative*h[0],relative*h[2]),gap=Math.max(0,d-touch);
      const run=Math.min(48,gap)*phase(p,.06,.47);
      if(d){a.x+=(b.x-a.x)*run/d;a.y+=(b.y-a.y)*run/d;}
      if(live){if(run>0&&p<.47)a.walk=run;else a.frame=api.cel(a,p,impact,self);}
      if(distance(a,b)>touch+.01||p<impact)return true;
      const guards=b===s&&s.rockGuard&&word==='砸拳'?enemies(actors).filter(e=>distance(e,s)<=60).length:0;
      damage(b,self?23:20-4*guards);
      if(live&&p<.85){b.hit=phase(p,impact,.85);fx.push(()=>sheet(api,'impact',b.hit,[a.face>0?b.bounds[0]:b.bounds[2],b.body[1]],a.face));}
      return true;
    }
    const cannon=word==='岩石炮',launch=cannon?.33:.27,land=cannon?.77:.67;
    if(d>(cannon?165:130)||s.rockRest>start+launch*dt)return true;
    if(live)a.frame=api.cel(a,p,launch,cannon);
    if(p>=launch&&cannon)s.rockRest=start+launch*dt+1380;
    if(live&&p>=launch&&p<land)missile(api,fx,cannon?'cannon':'stone',phase(p,launch,land),a,b,cannon?6:20);
    if(p<land)return true;
    damage(b,cannon?34:15);
    if(live&&p<land+.21){b.hit=phase(p,land,land+.21);fx.push(()=>sheet(api,'impact',b.hit,b.body));}
    if(cannon)return true;
    const side=enemies(actors).filter(e=>e!==b&&distance(b,e)<=35).sort((l,r)=>distance(b,l)-distance(b,r))[0];
    if(side){
      const hit=.86;
      if(live&&p<hit)missile(api,fx,'shard',phase(p,land,hit),b,side,4,true);
      damage(side,7);
      if(live&&p<land+.21){side.hit=phase(p,land,land+.21);fx.push(()=>sheet(api,'impact',side.hit,side.body));}
    }return true;
  }
  function prepare(actors,start,p,dt){actors.S.rockStart=start;actors.S.rockClock=start+p*dt;}
  return {layout,status,apply,prepare};
})();
