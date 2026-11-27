// Contact and movement use battle coordinates. The exported pixel sheets
// attach to the same glove, body and ground anchors as the original PMD poses.
const poliwrathArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/poliwrath-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(t)),c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
    c.sprite(im,f%5*96,Math.floor(f/5)*72,96,72,-48,-42,96,72);c.restore();
  }
  function layout(actors,plan){
    const {S,E,A,B}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:112,y:107,face:1,firm:!plan.branch,boxer:!!plan.branch});
    Object.assign(E,{x:132,y:107,face:-1});
    if(A)Object.assign(A,{x:123,y:91});
    if(B)Object.assign(B,{x:139,y:124});
    if(!plan.branch&&plan.slot==='trait'){
      Object.assign(S,{x:127,y:115});Object.assign(E,{x:154,y:104});
    }
    if(plan.branch&&plan.slot==='skill'){S.x=115;E.x=159;}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%760/760;
    if(s.firm)sheet(api,'boots',q,s.body[0],s.y-1,s.face);
    if(s.boxer)sheet(api,'glove'+(s.combo?.tier||0),q,s.hand[0],s.hand[1],s.face);
    for(const e of Object.values(actors))if(alive(e)&&e.frostSlow)sheet(api,'chilled',q,e.body[0],e.y-2,e.face);
  }
  function contact(a,b,elapsed,live,gap=20){
    const dir=Math.sign(b.x-a.x)||a.face||1,dx=b.x-a.x-dir*gap,dy=b.y-a.y;
    const dist=Math.hypot(dx,dy),speed=.060,walk=Math.min(dist,elapsed*speed);
    if(dist){a.x+=dx/dist*walk;a.y+=dy/dist*walk;}
    a.face=dir;if(live&&walk<dist)a.walk=walk;
    return elapsed-dist/speed;
  }
  function pose(a,f){
    a.frame=f;
    a.spriteOffsetX=-moveAnchors[a.id][1][f][4]*a.face;
  }
  function damage(b,n){b.hp=Math.max(0,b.hp-n);}
  function swing(a,b,p,live,fx,dt,api,kind,start){
    if(!alive(a)||!alive(b))return;
    const age=contact(a,b,dt*p,live),q=clamp(age/730),hit=.46;if(age<0)return;
    if(q>=hit){damage(b,kind==='freeze'?19:13);if(kind==='freeze')b.frostUntil=start+dt*p-age+730*hit+1550;}
    if(live){
      pose(a,q<.20?4:q<.42?5:q<.63?kind==='freeze'?6:42:q<.81?7:0);
      if(q>=hit&&q<.82)fx.push(()=>sheet(api,kind,phase(q,hit,.82),b.body[0]-4*a.face,b.body[1],a.face));
    }
  }
  function knuckles(a,b,p,live,fx,dt,api,continuous){
    if(!alive(a)||!alive(b))return;
    if(!a.combo||a.combo.target!==b.key)a.combo={target:b.key,tier:0,elapsed:0,span:900,delivered:false,count:0};
    const c=a.combo,age=contact(a,b,dt*p,live);if(age<0)return;
    let remaining=age;
    while(remaining>0&&alive(b)){
      const advance=Math.min(c.span-c.elapsed,remaining);
      c.elapsed+=advance;remaining-=advance;
      if(!c.delivered&&c.elapsed>=c.span*.47){
        c.delivered=true;c.count++;c.tier=Math.min(3,c.tier+1);damage(b,11);
      }
      if(c.elapsed<c.span)break;
      c.elapsed=0;c.delivered=false;c.span=[900,770,650,510][c.tier];
      if(!continuous)break;
    }
    if(live){
      const q=c.elapsed/c.span;
      pose(a,q<.16?0:q<.35?4:q<.47?5:q<.67?6:q<.86?7:0);
      if(c.delivered&&q<.83)fx.push(()=>sheet(api,'punch',phase(q,.47,.83),b.body[0]-4*a.face,b.body[1],a.face));
    }
  }
  function roll(a,b,p,live,fx,dt,api){
    if(!alive(a)||!alive(b)||a.face*(b.x-a.x)<0)return;
    const age=contact(a,b,p*dt,live,16);if(age<0)return;
    const q=clamp(age/780),dir=a.face,u=phase(q,.20,.74),theta=u*Math.PI*2;
    const mid=b.x-8*dir+18*dir*u;
    a.x=mid-dir*8*Math.cos(theta);b.x=mid+dir*8*Math.cos(theta);
    if(q>=.74)damage(b,28);
    if(!live)return;
    pose(a,q<.20?42:u<.22?21:u<.74?22:q<.86?42:0);
    if(u>0&&u<1){
      a.twirl=b.twirl=dir*u*4;
      a.flying=8*Math.sin(Math.PI*u)+4*Math.sin(theta);b.flying=8*Math.sin(Math.PI*u)-4*Math.sin(theta);
      fx.push(()=>sheet(api,'roll',u,mid,a.y-11,a.face));
    }
    if(q>=.74&&q<.99)fx.push(()=>sheet(api,'slam',phase(q,.74,.99),b.x,b.y-2,dir));
  }
  function shove(a,b,p,live,fx,dt,api){
    if(!alive(a)||!alive(b))return;
    const ox=a.x,oy=a.y,age=contact(a,b,p*dt,live,21);if(age<0)return;
    const q=clamp(age/550),hit=.32,dir=a.face;
    if(q>=hit){
      const v=phase(q,hit,.73),length=(b.firm?10:29)*(1-(1-v)**2);
      b.x+=dir*length;damage(b,12);
    }
    const back=phase(q,.50,1);a.x+=(ox-a.x)*back;a.y+=(oy-a.y)*back;
    if(live){
      a.frame=q<.18?4:q<.56?6:0;
      if(q>=hit&&q<.84){
        const v=phase(q,hit,.84);
        fx.push(()=>sheet(api,'skid',v,b.body[0],b.y-1,dir));
        if(b.firm)fx.push(()=>sheet(api,'brace',v,b.body[0],b.y-1,dir));
        if(v<.55)fx.push(()=>sheet(api,'punch',v/.55,b.body[0]-5*dir,b.body[1],dir));
      }
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==62)return false;
    const a=actors[event.from],b=actors[event.to],s=actors.S;
    const beat=plan.beats?.find(group=>group.includes(event));
    if(!beat||event===beat[0])s.beatStart=s.combatClock||0;
    const start=s.beatStart||0,end=start+dt*p;s.combatClock=end;
    for(const unit of Object.values(actors))unit.frostSlow=(unit.frostUntil||0)>end;
    switch(event.word){
      case '击退撞':shove(a,b,p,live,fx,dt,api);return true;
      case '掌击':case '冰拳':swing(a,b,p,live,fx,dt,api,event.word==='掌击'?'punch':'freeze',start);b.frostSlow=(b.frostUntil||0)>end;return true;
      case '翻滚抱摔':roll(a,b,p,live,fx,dt,api);return true;
      case '连拳时段':case '爆裂拳':knuckles(a,b,p,live,fx,dt,api,event.word==='连拳时段');return true;
      case '靠近':case '退行':{
        const toward=Math.sign(s.x-a.x)||-1,slowMs=clamp((a.frostUntil||0)-start,0,end-start);
        const length=(13*slowMs+24*(end-start-slowMs))/930;
        a.x+=(event.word==='靠近'?toward:-toward)*length;a.face=toward;if(live)a.walk=length;return true;
      }
    }
    return false;
  }
  return {layout,status,apply};
})();
