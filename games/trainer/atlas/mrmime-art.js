const mrmimeArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const pals=as=>[as.A,as.F].filter(alive),foes=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,k,p,pt,dir=1){
    const im=api.image('move-art/mrmime-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/80,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(dir,1);
    c.sprite(im,f%cols*80,Math.floor(f/cols)*64,80,64,-40,-40,80,64);c.restore();
  }
  const makeWall=a=>({x:a.x+17*a.face,y:a.y,dir:a.face});
  function layout(as,plan){
    const {S,E,B,A,F}=as;for(const a of Object.values(as)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:118,y:106,walls:[],boxRoute:!!plan.branch});
    if(!plan.branch)S.walls.push(makeWall(S));
    if(E)Object.assign(E,{x:plan.branch?162:211,y:104});
    if(B)Object.assign(B,{x:plan.branch?125:210,y:plan.branch?87:81});
    if(A)Object.assign(A,{x:plan.branch?83:153,y:plan.branch?88:120,rear:!!plan.branch});
    if(plan.branch&&plan.slot==='basic'&&B){B.x=151;B.y=86;E.x=181;}
    if(F)Object.assign(F,{x:plan.branch?124:143,y:84,rear:false});
  }
  function ground(as,t,api){
    const s=as.S;
    for(const wall of s.walls)sheet(api,'wall',t%880/880,[wall.x,wall.y],wall.dir);
    for(const e of foes(as))if(e.boxEnd>s.ms)sheet(api,'box',t%820/820,[e.x,e.y]);
  }
  function status(as,t,api){const s=as.S;if(s.broken&&s.ms-s.broken.at<240)sheet(api,'break',phase(s.ms-s.broken.at,0,240),s.broken.pt);}
  function choose(as,b){
    const pool=foes(as).filter(e=>dist(e,as.S)<=140),rear=pals(as).filter(a=>a.rear);
    const near=e=>Math.min(...rear.map(a=>dist(e,a)));
    return rear.length?pool.sort((l,r)=>near(l)-near(r)||dist(as.S,l)-dist(as.S,r))[0]:(pool.includes(b)?b:pool[0]);
  }
  function harm(a,n){const block=Math.min(a.shield||0,n);a.shield=(a.shield||0)-block;a.hp=Math.max(0,a.hp-n+block);}
  function prepare(as,beat,start,p,dt){
    const s=as.S;s.start=start;s.ms=start+p*dt;s.incoming=[];
    const contacts=[];
    for(const ev of beat){
      if(ev.word!=='射弹')continue;
      const a=as[ev.from],b=as[ev.to];if(!alive(a)||!alive(b))continue;
      const launch=.21,land=.76,x1=a.x+6*Math.sign(b.x-a.x),y1=a.y-10,x2=b.x,y2=b.y-10;
      const shot={a,b,launch,land,x1,x2,y1,y2};s.incoming.push(shot);
      for(const wall of s.walls){
        let u;
        if(x1===x2){
          if(x1!==wall.x)continue;
          const nearest=Math.max(wall.y-23,Math.min(wall.y+5,y1));
          u=nearest===y1?0:(nearest-y1)/(y2-y1);
        }else u=(wall.x-x1)/(x2-x1);
        const y=y1+(y2-y1)*u;
        if(u<0||u>1||y<wall.y-23||y>wall.y+5)continue;
        contacts.push({wall,shot,hit:launch+(land-launch)*u,pt:[wall.x,y]});
      }
    }
    for(const c of contacts.sort((l,r)=>l.hit-r.hit)){
      const i=s.walls.indexOf(c.wall);if(i<0||c.hit>p||c.shot.blocked)continue;
      s.walls.splice(i,1);c.shot.blocked=true;s.broken={at:start+dt*c.hit,pt:c.pt};
    }
    for(const shot of s.incoming)if(!shot.blocked&&p>=shot.land&&alive(shot.b))harm(shot.b,15);
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const {word,from,to}=ev,s=as.S,a=as[from];let b=as[to];
    if(word==='=')return false;
    if(word==='守位'||!alive(a))return true;
    if(word==='射弹'){
      const shot=s.incoming.find(v=>v.a===a&&v.b===b);if(!shot)return true;
      if(live){
        a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,shot.launch,false);
        if(p>=shot.launch&&p<shot.land&&!shot.blocked){const u=phase(p,shot.launch,shot.land);fx.push(()=>sheet(api,'arrow',u,[shot.x1+(shot.x2-shot.x1)*u,shot.y1+(shot.y2-shot.y1)*u],a.face));}
        if(!shot.blocked&&p>=shot.land&&p<.94)fx.push(()=>sheet(api,'hit',phase(p,shot.land,.94),b.body));
      }return true;
    }
    if(word==='屏障'){
      b=pals(as).filter(t=>dist(a,t)<=150).sort((l,r)=>l.hp-r.hp||dist(a,l)-dist(a,r))[0];
      if(!b)return true;if(live)a.frame=api.cel(a,p,.45,true);if(p>=.45)s.walls.push(makeWall(b));return true;
    }
    if(word==='移步'){
      const elapsed=p*dt,frozen=Math.max(0,Math.min(elapsed,(a.boxEnd||0)-s.start)),walk=(elapsed-frozen)*.040;
      a.x+=walk;if(live&&walk){a.walk=walk;a.face=1;}return true;
    }
    if(s.boxRoute)b=choose(as,b);
    if(!alive(b)||dist(s,b)>140)return true;
    if(word==='空气绊索'){
      const begin=.18,end=.95,hit=begin+.62*(end-begin);
      s.face=Math.sign(b.x-s.x)||s.face;
      if(live){
        s.frame=api.cel(s,p,hit,false);
        if(p>.08&&p<hit+.05)fx.push(()=>sheet(api,'pinch',phase(p,.08,hit+.05),s.hand,s.face));
        if(p>=begin&&p<end)fx.push(()=>sheet(api,'snare',phase(p,begin,end),[b.x,b.y-1]));
        if(p>=hit&&p<hit+.14)b.hit=phase(p,hit,hit+.14);
      }
      if(p>=hit)harm(b,14);
      return true;
    }
    const box=word==='空气箱',shot=word==='推掌气弹',hit=.58;
    s.face=Math.sign(b.x-s.x)||s.face;
    if(live){s.frame=api.cel(s,p,.32,box);
      if(shot&&p>=.30&&p<hit)fx.push(()=>{const u=phase(p,.30,hit);sheet(api,'shot',u,[s.hand[0]+(b.body[0]-s.hand[0])*u,s.hand[1]+(b.body[1]-s.hand[1])*u],s.face);});}
    if(p>=hit){
      if(box)b.boxEnd=s.start+dt*hit+1560;
      else{harm(b,14);if(live&&p<.81)fx.push(()=>sheet(api,'hit',phase(p,hit,.81),shot?b.body:[b.x,b.y]));}
    }return true;
  }
  return {layout,ground,status,prepare,apply};
})();
