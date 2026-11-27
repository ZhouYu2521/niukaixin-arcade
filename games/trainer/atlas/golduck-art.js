// Rain changes movement and attack clocks. Psychic targeting uses the species'
// base Attack stat; temporary damage modifiers are applied only at impact.
const golduckArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const lerp=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>['E','B','C'].map(k=>actors[k]).filter(b=>b&&!b.hidden&&b.hp>0);
  function sheet(api,name,t,x,y,dir=1,sy=1){
    const im=api.image('move-art/golduck-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*phase(t,0,1)),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,sy);
    layers.sprite(im,f%5*112,Math.floor(f/5)*72,112,72,-56,-42,112,72);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:119,y:107,face:1,swiftHolder:!plan.branch,gemHolder:!!plan.branch});Object.assign(E,{x:150,y:107,face:-1});
    if(!plan.branch&&plan.slot==='trait'){S.x=86;E.x=130;}
    if(!plan.branch&&plan.slot==='skill'){
      S.x=74;Object.assign(E,{x:115,y:116,hp:78});
      Object.assign(B,{x:162,y:97,hp:32});Object.assign(C,{x:190,y:115,hp:8});
    }
    if(plan.branch){
      Object.assign(S,{x:66,y:106});Object.assign(E,{id:16,x:128,y:114});
      Object.assign(B,{id:58,x:152,y:94});Object.assign(C,{id:59,x:226,y:115});
    }
  }
  function status(actors,time,api){
    const s=actors.S,q=time%740/740;
    if(s.swiftHolder)sheet(api,s.weatherRain?'swift':'feet',q,s.body[0],s.y-1,s.face);
    if(s.gemHolder)sheet(api,'gem',q,s.head[0]-4*s.face,s.bounds[1]+5,s.face);
    for(const e of enemies(actors))if(e.coldWet)sheet(api,'wet',q,e.body[0],e.body[1],e.face);
  }
  function best(actors,range,byLife){
    const inRange=enemies(actors).filter(e=>dist(actors.S,e)<=range);
    const stat=e=>e.baseAttack??baseProfiles[e.id][0][1];
    return inRange.sort((a,b)=>(byLife?a.hp-b.hp:stat(b)-stat(a))||dist(actors.S,a)-dist(actors.S,b))[0];
  }
  function walkTo(a,x,y,maximum){
    const dx=x-a.x,dy=y-a.y,distance=Math.hypot(dx,dy);
    if(!distance)return 0;
    const walked=Math.min(distance,maximum);a.x+=dx/distance*walked;a.y+=dy/distance*walked;return walked;
  }
  function scratches(a,b,p,live,fx,api,dt,continuous){
    if(!b||b.hp<=0||b.hidden)return;
    const dir=Math.sign(b.x-a.x)||1,rate=(a.weatherRain?32:20)/930;
    const elapsed=p*dt,endX=b.x-dir*24;
    const walkDistance=Math.hypot(endX-a.x,b.y-a.y);
    const walked=walkTo(a,endX,b.y,elapsed*rate);a.face=dir;
    const age=elapsed-walkDistance/rate;
    if(age<-.00001){
      if(live){a.walk=walked;if(a.weatherRain&&walked>0)fx.push(()=>sheet(api,'trail',p,a.body[0]-4*dir,a.y-2,dir));}
      return;
    }
    const interval=a.weatherRain?600:900,active=Math.max(0,age);
    const clock=continuous?active:Math.min(active,interval);
    const cycles=Math.floor(clock/interval),q=(clock%interval)/interval;
    const first=.43,second=.62,hits=cycles*2+(q>=first?1:0)+(q>=second?1:0);
    b.hp=Math.max(0,b.hp-5*hits);
    if(!live||(!continuous&&active>=interval))return;
    a.frame=q<.26?4:q<.49?6:q<.58?20:q<.78?22:0;
    if(a.frame===6)a.spriteOffsetX=-8*dir;
    if(a.frame===22)a.spriteOffsetX=-12*dir;
    for(const [hit,sign] of [[first,1],[second,-1]]){
      if(q>=hit-.05&&q<hit+.15)fx.push(()=>{
        const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
        sheet(api,'claw',phase(q,hit-.05,hit+.15),x,b.body[1],dir,sign);
      });
    }
  }
  function dash(actors,p,live,fx,api){
    const a=actors.S,b=best(actors,100,true);if(!b)return;
    const hit=.60,dir=Math.sign(b.x-a.x)||1;
    const u=phase(p,.19,hit-.06),ease=u*u*(3-2*u),travel=Math.hypot(b.x-dir*23-a.x,b.y-a.y);
    a.x=lerp(a.x,b.x-dir*23,ease);a.y=lerp(a.y,b.y,ease);a.face=dir;
    if(p>=hit)b.hp=Math.max(0,b.hp-21);
    if(!live)return;
    if(u>0&&u<1)a.walk=travel*ease;
    else a.frame=p<.17?4:p<hit-.025?5:p<.68?6:0;
    if(a.frame===5)a.spriteOffsetX=-7*dir;
    if(a.frame===6)a.spriteOffsetX=-9*dir;
    if(p>.21&&p<hit+.07)fx.push(()=>sheet(api,'jet',phase(p,.21,hit+.07),a.body[0]-2*dir,a.body[1],dir));
    if(p>=hit&&p<.90)fx.push(()=>sheet(api,'splash',.12+.88*phase(p,hit,.9),b.body[0],b.body[1],dir));
  }
  function cast(actors,p,live,fx,api,water){
    const s=actors.S,b=best(actors,water?100:140,false);if(!b)return;
    const launch=.27,hit=.63,dir=Math.sign(b.x-s.x)||1;
    if(p>=hit){if(water){b.coldWet=true;s.wetKey=b.key;}else b.hp=Math.max(0,b.hp-16);}
    if(!live)return;
    s.face=dir;s.frame=p<.12?0:p<launch?9:p<.49?11:0;
    if(p>=launch&&p<hit)fx.push(()=>{
      const q=phase(p,launch,hit),x=lerp(s.head[0]-(water?0:4)*dir,b.body[0],q);
      const y=lerp(water?s.head[1]:s.bounds[1]+5,b.body[1],q)-(water?3:0)*Math.sin(Math.PI*q);
      sheet(api,water?'cold':'mind',q,x,y,dir);
    });
    if(p>=hit&&p<.88)fx.push(()=>sheet(api,water?'splash':'mind',phase(p,hit,.88),b.body[0],b.body[1],dir));
  }
  function sample(a,b,p,live,fx,api){
    const hit=.61,launch=.27,dir=Math.sign(b.x-a.x)||1;
    const stat=a.baseAttack??baseProfiles[a.id][0][1];
    const raw=Math.max(1,Math.round(stat*.20)),damage=a.coldWet?Math.round(raw*.6):raw;
    if(p>=hit)b.hp=Math.max(0,b.hp-damage);
    if(!live)return;
    a.face=dir;a.frame=p<.12?0:p<launch?8:p<.48?10:0;
    if(p>=launch&&p<hit)fx.push(()=>{
      const q=phase(p,launch,hit),im=api.image(a.id===16?'move-art/pidgeotto-gust.png':'move-art/ninetales-ember.png');
      if(!im.naturalWidth)return;
      const f=Math.round(25*q),w=a.id===16?80:112,h=a.id===16?64:72,layers=api.layers;
      layers.save();layers.translate(Math.round(lerp(a.head[0],b.body[0],q)),Math.round(lerp(a.head[1],b.body[1],q)));
      layers.scale(dir,1);layers.sprite(im,f%5*w,Math.floor(f/5)*h,w,h,-w/2,a.id===16?-36:-42,w,h);layers.restore();
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==55)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '守位':return true;
      case '追击':{
        const prey=actors.E;if(!prey||prey.hidden||prey.hp<=0)return true;
        const dir=Math.sign(prey.x-a.x)||1;
        const travel=walkTo(a,prey.x-dir*24,prey.y,(a.weatherRain?32:20)*p*dt/930);a.face=dir;
        if(live){a.walk=travel;if(a.weatherRain&&travel>0)fx.push(()=>sheet(api,'trail',p,a.body[0]-4*dir,a.y-2,dir));}
        return true;
      }
      case '退步':{
        a.x+=32*p;a.face=1;if(live)a.walk=32*p;return true;
      }
      case '落雨':s.weatherRain=true;return true;
      case '雨歇':s.weatherRain=false;return true;
      case '连抓时段':case '乱抓':scratches(a,b,p,live,fx,api,dt,word==='连抓时段');return true;
      case '水冲':dash(actors,p,live,fx,api);return true;
      case '念击':case '冷水':cast(actors,p,live,fx,api,word==='冷水');return true;
      case '示例普攻':sample(a,b,p,live,fx,api);return true;
      case '干燥':{const actual=actors[s.wetKey];if(actual&&p>=.42){actual.coldWet=false;s.wetKey=null;}return true;}
      case '退出射程':{
        const old=a.x;a.x=lerp(old,219,p);a.face=1;if(live)a.walk=Math.abs(a.x-old);return true;
      }
    }
    return false;
  }
  return {layout,status,apply};
})();
