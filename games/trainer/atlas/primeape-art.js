const primeapeArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function sheet(api,name,p,pt,dir=1){
    const im=api.image('move-art/primeape-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,i%5*56,Math.floor(i/5)*48,56,48,-28,-28,56,48);layers.restore();
  }
  function layout(actors,plan){
    const {S,E}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:114,y:104,face:1,apeClock:0,pursuitTarget:'E',angerRoute:!plan.branch});
    Object.assign(E,{x:plan.branch&&plan.slot==='trait'?186:149,y:105,face:-1});
  }
  function status(actors,t,api){
    const s=actors.S;
    if(s.rageUntil>s.apeClock)sheet(api,'anger',t%620/620,[s.head[0],s.head[1]-3],s.face);
    if(s.openUntil>s.apeClock)sheet(api,'open',t%790/790,s.body,s.face);
    if(s.pursuing)sheet(api,'dust',t%430/430,[s.x,s.y-1],s.face);
  }
  function move(a,b,distance){
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),step=Math.min(d,distance);
    if(d){a.x+=dx/d*step;a.y+=dy/d*step;}
    a.face=Math.sign(dx)||a.face;return step;
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to,n}=event,a=actors[from],s=actors.S,b=actors[to],start=s.apeClock;
    s.apeClock+=dt*p;
    if(word==='=')return false;
    if(word==='等待')return true;
    if(word==='侧行'||word==='追赶'){
      if(!alive(b))return true;
      const toward=word==='追赶',tx=b.x-s.x,ty=b.y-s.y,dx=toward?tx:-ty,dy=toward?ty:tx;
      const length=Math.hypot(dx,dy),current=actors[s.pursuitTarget];
      const alignment=alive(current)?dx*(current.x-s.x)+dy*(current.y-s.y):0;
      const bonus=!s.angerRoute&&alignment>1e-8;
      const speed=bonus?40:20,step=Math.min(toward?Math.max(0,dist(s,b)-19):length,speed*p);
      if(length){s.x+=dx/length*step;s.y+=dy/length*step;}s.face=Math.sign(dx)||s.face;
      if(live){s.walk=step;s.pursuing=bonus&&step>0;}
      return true;
    }
    if(!alive(a)||!alive(b))return true;
    if(word==='重拳来袭'||word==='暴击来袭'){
      const when=.52,hitTime=start+when*dt,d=dist(a,b);if(d>60)return true;
      if(p>=when){
        const dmg=(n??12)*(s.openUntil>hitTime?1.5:1),blocked=Math.min(dmg,b.shield||0);
        b.shield=(b.shield||0)-blocked;const loss=Math.min(b.hp,dmg-blocked);b.hp-=loss;
        if(s.angerRoute&&loss>0&&(loss>=10||word==='暴击来袭'))s.rageUntil=hitTime+1700;
      }
      if(live){
        a.frame=api.cel(a,p,when,false);
        const step=phase(p,.12,when-.06)*(1-phase(p,when+.12,.87));
        const travel=move(a,b,Math.max(0,d-18)*step);
        if(step>0&&step<1&&travel>0)a.walk=travel;
        if(p>=when&&p<.76){b.hit=phase(p,when,.76);fx.push(()=>sheet(api,'knuckle',b.hit,b.body));}
      }
      return true;
    }
    const times=word==='近身战'?[.35,.62,.78]:word==='连续拳'?[.33,.49,.65]:[.56];
    const d=dist(a,b),run=phase(p,.04,word==='连续拳'?.26:.30);
    // The melee clip first closes the visible gap; it can only strike a living target at contact.
    const chasing=!s.angerRoute&&s.pursuitTarget===b.key;
    const reach=19,maxStep=(chasing?80:64)*run;
    const travelled=move(a,b,Math.min(maxStep,Math.max(0,d-reach)));
    if(live&&run<1&&travelled>0){a.walk=travelled;a.pursuing=chasing;}
    if(dist(a,b)>reach+.001)return true;
    let index=0;
    for(const [j,hit] of times.entries()){
      if(p<hit)continue;
      const rage=s.rageUntil>start+hit*dt;
      let damage=word==='抓狂'?Math.round(10+18*(1-a.hp/100)):word==='十字劈'?23:word==='近身战'?9:word==='连续拳'?6:12;
      if(rage)damage=Math.round(damage*1.5);
      b.hp=Math.max(0,b.hp-damage);index=j;
      if(live&&p<hit+.16){
        b.hit=phase(p,hit,hit+.16);const u=b.hit;
        fx.push(()=>{
          const pt=[a.face>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];
          sheet(api,word==='十字劈'?'cross':rage?'ragehit':'knuckle',u,pt,a.face);
          if(rage&&u<.7)sheet(api,'anger',u,a.hand,a.face);
        });
      }
    }
    if(word==='近身战'&&p>=.84)s.openUntil=start+.84*dt+1550;
    if(live&&a.walk===undefined){
      const last=index?times[index-1]:.15,next=times[Math.min(index+1,times.length-1)];
      a.frame=api.cel(a,times.length===1?p:phase(p,last,next+.12),.56,false);
    }
    return true;
  }
  return {layout,status,apply};
})();
