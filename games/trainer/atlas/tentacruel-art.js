// Battle-space tests select the two independently anchored lashes. Regeneration
// integrates the union of poisoned enemies' time inside the owner's radius.
const tentacruelArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const poisons=(a,t)=>a.poisonSince<=t&&t<a.poisonUntil;
  function sheet(api,name,t,x,y,angle=0,sx=1){
    const im=api.image('move-art/tentacruel-'+name+'.png');if(!im.naturalWidth)return;
    const c=api.layers,f=Math.round(25*clamp(t));c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.scale(sx,1);
    c.sprite(im,f%6*144,Math.floor(f/6)*142,144,142,-72,-71,144,142);c.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;for(const unit of Object.values(actors)){unit.cleanHud=true;unit.mark='';}
    Object.assign(S,{x:105,y:108,face:1,split:!plan.branch,reflux:!!plan.branch,focus:'E'});
    Object.assign(E,{x:163,y:106});if(B)Object.assign(B,{x:170,y:122});if(C)Object.assign(C,{x:210,y:102});
    if(!plan.branch&&plan.slot==='skill'){
      Object.assign(S,{x:162,y:105});Object.assign(A,{x:54,y:118,rear:true});
      Object.assign(E,{x:186,y:100});Object.assign(B,{x:96,y:119});Object.assign(C,{x:47,y:111});
    }
    if(plan.branch&&plan.slot==='trait'){
      Object.assign(S,{x:125,y:106,hp:48});Object.assign(E,{x:206,y:116,poisonSince:-1,poisonUntil:Infinity});
      if(B)Object.assign(B,{x:147,y:97});
    }
    if(plan.branch&&plan.slot==='skill'){
      Object.assign(S,{x:134,y:108});Object.assign(E,{x:172,y:102});Object.assign(B,{x:115,y:122});Object.assign(C,{x:206,y:111});
    }
  }
  function status(actors,time,api){
    const s=actors.S,q=time%840/840;
    if(s.split)sheet(api,'tips',q,s.body[0]+3*s.face,s.y-2,0,s.face);
    if(s.reflux){sheet(api,s.refluxOn?'charge':'sac',q,s.body[0]-2*s.face,s.bounds[1]+4,0,s.face);
      if(s.refluxOn)sheet(api,'heal',q,...s.body);}
    for(const e of enemies(actors)){
      if(e.cageUntil>s.now)sheet(api,'bound',q,e.body[0],e.y-1);
    }
  }
  function pose(s,p,active=false){
    s.frame=p<.12?0:p<.28?active?38:51:p<.54?active?42:52:p<.70?53:0;
    s.spriteOffsetX=-s.face*moveAnchors[s.id][1][s.frame][4];
  }
  function lash(api,q,s,b,index,foot=false){
    const x=s.body[0]+s.face*(index?0:4),y=s.y-3-index*3;
    const dx=b.body[0]-x,dy=(foot?b.y-2:b.body[1])-y;
    sheet(api,'lash',q,x,y,Math.atan2(dy,dx),Math.hypot(dx,dy)/62);
  }
  function damage(e,n){e.hp=Math.max(0,e.hp-n);}
  function swat(actors,p,live,fx,api){
    const s=actors.S,first=actors[s.focus];if(!alive(first)||distance(s,first)>95)return;
    const other=enemies(actors).filter(b=>b!==first&&distance(b,first)<=35&&distance(b,s)<=95).sort((a,b)=>distance(a,first)-distance(b,first))[0];
    const chosen=other?[first,other]:[first],hit=.51;s.face=Math.sign(first.x-s.x)||1;
    if(live)pose(s,p);
    chosen.forEach((b,i)=>{
      if(p>=hit)damage(b,15);
      if(live&&p>.23&&p<.82)fx.push(()=>lash(api,phase(p,.23,.82),s,b,i));
      if(live&&p>=hit&&p<.78)fx.push(()=>sheet(api,'tiplight',phase(p,hit,.78),...b.body));
    });
  }
  function cage(actors,p,dt,live,fx,api){
    const s=actors.S,rear=Object.values(actors).filter(b=>b.rear&&alive(b));
    if(!rear.length)return;
    const nearest=e=>Math.min(...rear.map(a=>distance(e,a)));
    const b=enemies(actors).filter(e=>distance(e,s)<=100).sort((a,b)=>nearest(a)-nearest(b))[0];
    if(!b)return;
    const hit=.48;s.face=Math.sign(b.x-s.x)||1;
    if(p>=hit)b.cageUntil=s.start+dt*hit+1700;
    if(live){pose(s,p,true);
      if(p>.19&&p<.79)fx.push(()=>lash(api,phase(p,.19,.79),s,b,0,true));
      if(p>.25&&p<.66)fx.push(()=>sheet(api,'cage',phase(p,.25,.66),b.body[0],b.y-1));
      if(p>=hit&&p<.72)fx.push(()=>sheet(api,'tiplight',phase(p,hit,.72),b.body[0],b.y-3));}
  }
  function wave(actors,p,dt,live,fx,api){
    const s=actors.S,launch=.20,span=.71;
    if(live){pose(s,p,true);if(p>=launch&&p<launch+span)fx.push(()=>sheet(api,'wave',phase(p,launch,launch+span),s.x,s.y-2));}
    for(const e of enemies(actors)){
      const r=distance(s,e);if(r>60)continue;
      const hit=launch+span*.8*clamp((r-3)/58);
      if(p>=hit){damage(e,12);const at=s.start+dt*hit;
        if(!e.poisonImmune&&e.canPoison!==false){
          if(!poisons(e,at))e.poisonSince=at;e.poisonUntil=Math.max(e.poisonUntil||0,at+3200);
        }}
      if(live&&p>=hit&&p<hit+.23)fx.push(()=>sheet(api,'venomhit',phase(p,hit,hit+.23),e.body[0],e.y-2));
    }
  }
  function needle(actors,p,live,fx,api){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||distance(s,b)>130)return;
    const launch=.28,hit=launch+.52*distance(s,b)/130;s.face=Math.sign(b.x-s.x)||1;
    if(p>=hit)damage(b,16);
    if(live){pose(s,p);if(p>.13&&p<launch)fx.push(()=>sheet(api,'charge',phase(p,.13,launch),...s.hand));
      if(p>=launch&&p<hit)fx.push(()=>{
        const u=phase(p,launch,hit),dx=b.body[0]-s.hand[0],dy=b.body[1]-s.hand[1];
        sheet(api,'needle',u,s.hand[0]+dx*u,s.hand[1]+dy*u,Math.atan2(dy,dx));});
      if(p>=hit&&p<hit+.22)fx.push(()=>sheet(api,'venomhit',phase(p,hit,hit+.22),...b.body));}
  }
  function walk(s,a,delta,p,dt,live){
    if(!alive(a))return;
    const hold=clamp((a.cageUntil||0)-s.start,0,dt*p);
    const travel=delta*(p-hold/dt);a.x+=travel;if(travel){a.face=Math.sign(travel);if(live)a.walk=Math.abs(travel);}
  }
  function regenerate(actors){
    const s=actors.S;if(!s.reflux||!alive(s))return;
    const span=s.now-s.start,windows=[];
    for(const b of enemies(actors)){
      const old=s.origins[b.key]||b,dx=b.x-old.x,dy=b.y-old.y,ux=old.x-s.x,uy=old.y-s.y;
      const k=dx*dx+dy*dy,offset=ux*ux+uy*uy-3600;
      let lo=0,hi=1;
      if(k){const projection=ux*dx+uy*dy,disc=projection**2-k*offset;if(disc<=0)continue;
        lo=clamp((-projection-Math.sqrt(disc))/k);hi=clamp((-projection+Math.sqrt(disc))/k);
      }else if(offset>0)continue;
      const start=Math.max(s.start+lo*span,b.poisonSince??Infinity),end=Math.min(s.start+hi*span,b.poisonUntil??-Infinity);
      if(end>start)windows.push([start,end]);
    }
    let taken=s.start,total=0;
    for(const [lo,hi] of windows.sort((a,b)=>a[0]-b[0])){total+=Math.max(0,hi-Math.max(taken,lo));taken=Math.max(taken,hi);}
    s.hp=Math.min(100,s.hp+total*.006);s.refluxOn=enemies(actors).some(b=>poisons(b,s.now)&&distance(s,b)<=60);
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==73)return false;
    const group=plan.beats?.find(g=>g.includes(event))||[event],s=actors.S,a=actors[event.from];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;
      s.origins=Object.fromEntries(enemies(actors).map(b=>[b.key,{x:b.x,y:b.y}]));}
    switch(event.word){
      case '触手抽打':swat(actors,p,live,fx,api);break;
      case '封锁来敌':cage(actors,p,dt,live,fx,api);break;
      case '释放毒潮':wave(actors,p,dt,live,fx,api);break;
      case '射出飞针':needle(actors,p,live,fx,api);break;
      case '退远':case '近身':case '向后排移动':
        walk(s,a,{'退远':52,'近身':-36,'向后排移动':-15}[event.word],p,dt,live);break;
      case '守位':break;
      default:return false;
    }
    if(group.at(-1)===event)regenerate(actors);
    return true;
  }
  return {layout,status,apply};
})();
