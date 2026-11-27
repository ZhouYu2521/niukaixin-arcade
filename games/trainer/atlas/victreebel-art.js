const victreebelArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,name,p,pt,face=1){
    const im=api.image('move-art/victreebel-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(face,1);
    c.sprite(im,f%5*64,Math.floor(f/5)*48,64,48,-32,-26,64,48);c.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:91,y:106,nectarRoute:!plan.branch});
    Object.assign(E,{x:plan.branch||plan.slot==='trait'?184:136,y:106});
    if(B)Object.assign(B,{x:plan.branch?216:178,y:plan.branch?98:90});
    if(C)Object.assign(C,{x:264,y:117});
  }
  function status(actors,t,api){
    const s=actors.S;
    if(s.sunPod)sheet(api,'pod',t%860/860,[s.head[0],s.bounds[1]-2]);
    for(const a of enemies(actors)){
      if(a.nectarUntil>s.beatClock)sheet(api,'nectar',t%900/900,[a.x,a.y]);
      if(a.sapWeakened)sheet(api,'drained',t%640/640,[a.x,a.bounds[1]-3]);
    }
  }
  function take(a,n){
    const shield=Math.min(n,a.shield||0);a.shield=(a.shield||0)-shield;a.hp=Math.max(0,a.hp-n+shield);
  }
  function travel(a,s,p,dt,start,retreat){
    const dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy);if(!d)return;
    const speed=54/dt,sign=retreat?-1:1,elapsed=dt*p;
    // A first approach crosses the radius at its own time, even if this draw
    // skips directly to the end of the beat. Each enemy owns its spent trigger.
    const delay=Math.max(0,(a.nectarUntil||0)-start);
    let walkTime=Math.max(0,elapsed-delay);
    if(!retreat&&s.nectarRoute&&!a.tasted){
      const entry=Math.max(0,(d-60)/speed);
      if(walkTime>=entry){
        a.tasted=true;a.nectarUntil=start+delay+entry+580;
        walkTime=entry+Math.max(0,walkTime-entry-580);
      }
    }
    const step=Math.min(walkTime*speed,retreat?54:Math.max(0,d-18));
    a.x+=sign*dx/d*step;a.y+=sign*dy/d*step;a.face=Math.sign(sign*dx)||a.face;
    if(step>0&&!(a.nectarUntil>s.beatClock))a.walk=step;
  }
  function airborne(api,fx,kind,u,a,b,height){
    fx.push(()=>{const origin=a.head,target=b.body,dir=Math.sign(target[0]-origin[0])||1;
      sheet(api,kind,u,[origin[0]+(target[0]-origin[0])*u,origin[1]+(target[1]-origin[1])*u-height*Math.sin(Math.PI*u)],dir);});
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to,n}=event,a=actors[from],s=actors.S;
    if(word==='=')return false;
    if(word==='守位')return true;
    if(word==='天晴'||word==='云遮日'){if(p>=.35)s.sunPod=word==='天晴';return true;}
    if(word==='趋近'||word==='离开'){
      if(alive(a)&&alive(s))travel(a,s,p,dt,s.startTime,word==='离开');
      if(!live)delete a.walk;return true;
    }
    if(!alive(a))return true;
    let b=actors[to];
    if(word==='爆裂种子'){
      const list=enemies(actors),cluster=e=>list.filter(other=>distance(e,other)<=40).length;
      b=list.filter(e=>distance(a,e)<=150).sort((l,r)=>cluster(r)-cluster(l)||distance(a,l)-distance(a,r))[0];
    }
    if(!alive(b))return true;
    const d=distance(a,b);a.face=Math.sign(b.x-a.x)||a.face;
    if(word==='瓶口咬合'||word==='试拳'){
      const g=moveAnchors[a.id][1][0],h=moveAnchors[b.id][1][0];
      const front=g[2],under=b.face*a.face;
      const contact=front-Math.min(h[0]*under,h[2]*under);
      const gap=Math.max(0,d-contact),run=Math.min(52,gap)*phase(p,.02,.40);
      if(d){a.x+=run*(b.x-a.x)/d;a.y+=run*(b.y-a.y)/d;}
      if(live){if(run<gap&&run>0)a.walk=run;else a.frame=api.cel(a,p,.57,false);}
      if(distance(a,b)<=contact+.01&&p>=.57){
        take(b,word==='试拳'?(a.sapWeakened?8:16):16);
        if(live&&p<.84){b.hit=phase(p,.57,.84);fx.push(()=>sheet(api,'bite',b.hit,[a.face>0?b.bounds[0]:b.bounds[2],b.body[1]],a.face));}
      }return true;
    }
    if(word==='吸取力量'){
      if(d>110)return true;
      if(live)a.frame=api.cel(a,p,.32,true);
      if(p>=.32)b.sapWeakened=true;
      if(live&&p>=.32&&p<.78)airborne(api,fx,'sap',phase(p,.32,.78),b,a,8);
      if(p>=.78){s.hp=Math.min(100,s.hp+22);if(live)fx.push(()=>sheet(api,'sap',phase(p,.78,1),s.body));}
      return true;
    }
    const bomb=word==='爆裂种子';if(d>(bomb?150:140))return true;
    const shots=bomb?[.26]:s.sunPod?[.20,.43]:[.25],flight=bomb?.45:.33;
    if(live)a.frame=api.cel(a,p,shots[0],bomb);
    for(const launch of shots){
      const impact=launch+flight;
      if(live&&p>=launch&&p<impact)airborne(api,fx,bomb?'bomb':'seed',phase(p,launch,impact),a,b,bomb?18:2);
      if(p>=impact&&alive(b)){
        for(const target of bomb?enemies(actors).filter(e=>distance(e,b)<=40):[b]){
          take(target,bomb?22:11);if(live&&p<impact+.19)target.hit=phase(p,impact,impact+.19);
        }
        if(live&&p<impact+.25)fx.push(()=>sheet(api,bomb?'burst':'sap',phase(p,impact,impact+.25),b.body));
      }
    }return true;
  }
  function prepare(actors,start,p,dt){actors.S.startTime=start;actors.S.beatClock=start+p*dt;}
  return {layout,status,apply,prepare};
})();
