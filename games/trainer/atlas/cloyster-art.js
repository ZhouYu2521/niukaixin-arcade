const cloysterArt=(()=>{
  const withdrawn=[[-11,-19,14,7,2,-5,9,0,9,-6],[-11,-18,14,8,2,-4,9,1,9,-5],[-11,-19,14,7,2,-5,9,0,9,-6],[-11,-18,14,8,2,-4,9,1,9,-5],[-11,-19,14,7,2,-5,9,0,9,-6],[-11,-18,14,8,2,-4,9,1,9,-5]];
  if(moveAnchors[91][1].length===67)moveAnchors[91][1].push(...withdrawn);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function sheet(api,kind,p,point,face=1,angle=0){
    const im=api.image('move-art/cloyster-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/56,c=api.layers;c.save();c.translate(Math.round(point[0]),Math.round(point[1]));c.rotate(angle);c.scale(face,1);
    c.sprite(im,f%cols*56,Math.floor(f/cols)*48,56,48,-28,-26,56,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    const {S,E,B}=as;Object.assign(S,{x:105,y:104,reflectRoute:!plan.branch,bolts:[],nextBarb:0,round:0,nextRound:0});
    Object.assign(E,{x:plan.branch?204:plan.slot==='basic'?146:179,y:105});
    if(B)Object.assign(B,{x:plan.branch?195:60,y:88});
  }
  function damage(a,n){const block=Math.min(n,a.shield||0);a.shield=(a.shield||0)-block;a.hp=Math.max(0,a.hp-n+block);}
  function launch(s,from,to,kind,at,flight,n,index=0){
    s.bolts.push({from:from.key,to:to.key,kind,at,arrive:at+flight,n,index,done:false});
  }
  function resolve(as,now){
    const s=as.S;
    // Resolve impacts in time order. A return barb exists only after the
    // incoming basic has reached its owner and the shared cooldown is ready.
    for(const shot of s.bolts.filter(v=>!v.done&&v.arrive<=now).sort((a,b)=>a.arrive-b.arrive)){
      shot.done=true;const a=as[shot.from],b=as[shot.to];if(!alive(b))continue;
      const incoming=b===s,basic=shot.kind==='arrow';
      let harm=shot.n;
      if(incoming&&basic&&s.closedUntil>shot.arrive)harm=Math.ceil(harm*.5);
      if(incoming&&s.openUntil>shot.arrive)harm=Math.ceil(harm*1.5);
      damage(b,harm);b.shellImpact=shot.arrive;
      if(incoming&&s.reflectRoute&&basic&&alive(s)&&alive(a)&&s.nextBarb<=shot.arrive){
        launch(s,s,a,'barb',shot.arrive,270,9);s.nextBarb=shot.arrive+1050;
      }
    }
  }
  function volley(s,b,at){
    if(!alive(s)||!alive(b)||dist(s,b)>150)return false;
    if(s.lastAim!==b.key){s.round=0;s.lastAim=b.key;}
    s.round++;const count=s.round>=3?5:3;
    for(let j=0;j<count;j++)launch(s,s,b,'ice',at+j*64,240,4,j);
    s.nextRound=at+(s.openUntil>at?520:890);return true;
  }
  function prepare(as,beat,start,p,dt){
    const s=as.S,end=start+p*dt,events=[];
    for(const ev of beat){
      const a=as[ev.from],b=as[ev.to],w=ev.word;
      if(!alive(a))continue;
      if(w==='缩壳'||w==='破壳'){
        const at=start+200;
        events.push({at,run:()=>{if(w==='缩壳'){s.closedAt=at;s.closedUntil=at+2050;}else{s.openAt=at;s.openUntil=at+2320;}}});
      }else if(w==='来箭'||w==='敌方技能'){
        const at=start+125;
        events.push({at,run:()=>{if(alive(b))launch(s,a,b,w==='来箭'?'arrow':'hostileSkill',at,225,14);}});
      }else if(w==='冰锥轮'){
        const at=Math.max(start+120,s.nextRound);if(at<start+dt)events.push({at,run:()=>volley(s,b,at)});
      }else if(w==='持续连射'){
        let at=Math.max(start+50,s.nextRound);
        while(at<start+dt){
          const when=at;events.push({at:when,run:()=>volley(s,b,when)});
          at+=s.openUntil>at?520:890;
        }
      }
    }
    for(const ev of events.filter(e=>e.at<=end).sort((a,b)=>a.at-b.at)){resolve(as,ev.at);ev.run();}
    resolve(as,end);resolve(as,end);s.shellMs=end;
    s.bolts=s.bolts.filter(v=>v.arrive>end-250);
  }
  function status(as,t,api){
    const s=as.S,now=s.shellMs;
    if(s.closedUntil>now)sheet(api,'closed',t%750/750,s.body);
    if(s.openUntil>now)sheet(api,'exposed',t%620/620,s.body);
    for(const v of s.bolts){
      if(v.at>now||v.arrive<=now)continue;
      const a=as[v.from],b=as[v.to],u=phase(now,v.at,v.arrive),src=a===s?a.head:a.hand,dst=b.body;
      const offset=v.kind==='ice'?[0,-3,2,-2,4][v.index]:0;
      const dx=dst[0]-src[0],dy=dst[1]-src[1];
      sheet(api,v.kind==='hostileSkill'?'barb':v.kind,u,[src[0]+dx*u,src[1]+dy*u+offset*(1-u)],1,Math.atan2(dy,dx));
    }
    for(const a of Object.values(as))if(now-a.shellImpact<165)sheet(api,'hit',phase(now-a.shellImpact,0,165),a.body);
  }
  function apply(as,e,p,live,fx,plan,dt,api){
    const s=as.S,b=as[e.to],now=s.shellMs;
    if(live&&s.closedUntil>now){const age=now-s.closedAt;s.frame=67+Math.min(5,Math.floor(age/32));}
    if(e.word==='贝缘咬合'&&alive(s)&&alive(b)){
      const d=dist(s,b),reach=phase(p,.03,.41),step=Math.min(50,Math.max(0,d-15))*reach;
      if(d){s.face=Math.sign(b.x-s.x)||s.face;s.x+=(b.x-s.x)*step/d;s.y+=(b.y-s.y)*step/d;}
      if(live){if(reach<1&&step)s.walk=step;else s.frame=67+Math.round(5*Math.sin(Math.PI*phase(p,.42,.85)));}
      if(p>=.63&&dist(s,b)<=15.01){damage(b,17);if(live&&p<.87)fx.push(()=>sheet(api,'bite',phase(p,.63,.87),b.body,s.face));}
    }else if(live){
      const recent=s.bolts.filter(v=>v.from===e.from&&v.at<=now&&now-v.at<150).at(-1);
      if(recent&&!(s===as[e.from]&&s.closedUntil>now)){
        const a=as[e.from];a.face=Math.sign(as[recent.to].x-a.x)||a.face;a.frame=api.cel(a,.44+.32*phase(now-recent.at,0,150),.46,false);
      }
    }return true;
  }
  return {layout,status,apply,prepare};
})();
