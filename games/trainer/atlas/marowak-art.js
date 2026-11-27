// A returning bone and a shot must occupy the same place at the same time.
// The swept-circle test works continuously, including between display frames.
const marowakArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const home=s=>s.den&&dist(s,s.den)<=35;
  function sheet(api,k,q,x,y,angle=0){
    const im=api.image('move-art/marowak-'+k+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(clamp(q)*25);l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);
    l.sprite(im,f%5*84,Math.floor(f/5)*64,84,64,-42,-36,84,64);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:99,y:108,face:1,focus:'E',returnGuard:!plan.branch});Object.assign(E,{x:189,y:108});
    if(B)Object.assign(B,{x:180,y:116});if(C)Object.assign(C,{x:191,y:128});if(A)Object.assign(A,{x:72,y:109});
    if(!plan.branch&&plan.slot==='trait'){
      S.shots=[{source:'E',target:'A',kind:'basic',launch:.61,arrival:.92},{source:'B',target:'A',kind:'basic',launch:.68,arrival:.90}];
    }
    if(!plan.branch&&plan.slot==='skill'){Object.assign(E,{x:172,y:108});Object.assign(B,{x:204,y:116});Object.assign(C,{x:192,y:130});}
    if(plan.branch){Object.assign(E,{x:139,y:108});S.den={x:S.x,y:S.y};}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%780/780;
    if(s.returnGuard)sheet(api,'grip',q,...s.hand);
    if(s.den){sheet(api,'burrow',q,s.den.x,s.den.y-1);if(home(s))sheet(api,'armor',q,s.body[0],s.body[1]+2);}
    for(const b of foes(actors))if(b.stopUntil>s.now)sheet(api,'stop',q,b.body[0],b.y-1);
  }
  function damage(b,n){const blocked=Math.min(n,Math.max(0,b.shield||0));b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-(n-blocked));}
  function aim(s,b,length){
    const d=dist(s,b)||1,ux=(b.x-s.x)/d,uy=(b.y-s.y)/d;
    return {ux,uy,length,start:{x:s.x,y:s.y},tip:{x:s.x+ux*length,y:s.y+uy*length}};
  }
  function point(a,b,q){return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};}
  const shotAt=(m,t)=>point(m.from,m.to,phase(t,m.launch,m.arrival));
  const boneBack=(p,t)=>point(p.tip,p.start,phase(t,.53,.87));
  function meeting(path,m){
    const lo=Math.max(.53,m.launch),hi=Math.min(.87,m.arrival);if(hi<lo)return Infinity;
    const a=boneBack(path,lo),b=shotAt(m,lo),aa=boneBack(path,hi),bb=shotAt(m,hi);
    const dx=b.x-a.x,dy=b.y-a.y,vx=bb.x-aa.x-dx,vy=bb.y-aa.y-dy,offset=dx*dx+dy*dy-36;
    if(offset<=0)return lo;const v=vx*vx+vy*vy;if(!v)return Infinity;
    const dot=dx*vx+dy*vy,disc=dot*dot-v*offset;if(disc<0)return Infinity;
    const u=(-dot-Math.sqrt(disc))/v;return u>=0&&u<=1?lo+(hi-lo)*u:Infinity;
  }
  function throwClub(actors,p,live,fx,api,long,showShots){
    const s=actors.S,b=actors[s.focus],length=long?150:100;if(!alive(b)||(!long&&dist(s,b)>100))return;
    s.blockedShot=null;
    const path=aim(s,b,length),near=long?foes(actors):[b];s.face=Math.sign(path.ux)||s.face;
    const list=(showShots?s.shots||[]:s.incomingShots||[]).filter(m=>m.arrival>m.launch&&alive(actors[m.source])&&alive(actors[m.target]))
      .map(m=>({...m,from:{x:actors[m.source].x,y:actors[m.source].y},to:{x:actors[m.target].x,y:actors[m.target].y}}));
    const guard=list.filter(m=>s.returnGuard&&m.kind==='basic'&&m.team!=='ally'&&['E','B','C'].includes(m.source)&&['S','A','F'].includes(m.target))
      .map(m=>({m,at:meeting(path,m)})).sort((a,b)=>a.at-b.at)[0];
    if(live){s.frame=p<.08?45:p<.16?47:p<.34?50:p<.80?52:0;
      if(p>=.16&&p<=.87)fx.push(()=>{
        const position=p<.53?point(path.start,path.tip,phase(p,.16,.48)):boneBack(path,p);
        sheet(api,p<.53?'bone':'return',(p*3.6)%1,position.x,position.y-8);
      });}
    for(const e of near){
      const dx=e.x-s.x,dy=e.y-s.y,along=dx*path.ux+dy*path.uy,cross=Math.abs(dx*path.uy-dy*path.ux);
      if(along<0||along>length+1e-8||cross>12)continue;
      for(const hit of [.16+.32*along/length,.53+.34*(1-along/length)]){
        if(p>=hit)damage(e,long?14:10);
        if(live&&p>=hit&&p<hit+.12)fx.push(()=>sheet(api,'thud',phase(p,hit,hit+.12),e.body[0],e.body[1]));
      }
    }
    for(const m of list){
      const intercepted=guard?.m===m&&Number.isFinite(guard.at),end=intercepted?guard.at:m.arrival,to=actors[m.target];
      if(intercepted&&p>=end)s.blockedShot=m.source;
      else if(!intercepted&&p>=end)damage(to,12);
      if(!live)continue;
      if(p>=m.launch&&p<end)fx.push(()=>{const z=shotAt(m,p);sheet(api,'missile',phase(p,m.launch,m.arrival),z.x,z.y-8,Math.atan2(m.to.y-m.from.y,m.to.x-m.from.x));});
      if(p>=end&&p<end+.12)fx.push(()=>{
        const z=intercepted?shotAt(m,end):m.to;
        sheet(api,intercepted?'parry':'thud',phase(p,end,end+.12),z.x,z.y-8);
      });
    }
  }
  function walkTo(a,b,elapsed,live){
    const dir=Math.sign(b.x-a.x)||a.face,dx=b.x-a.x-dir*22,dy=b.y-a.y,d=Math.hypot(dx,dy),walk=Math.min(d,elapsed*.061);
    a.face=dir;if(d){a.x+=dx/d*walk;a.y+=dy/d*walk;}if(live&&walk<d)a.walk=walk;
    return elapsed-d/.061;
  }
  function bat(s,b,p,dt,live,fx,api,combo){
    if(!alive(b)||dist(s,b)>60||(b.x-s.x)*s.face<0)return;
    const age=walkTo(s,b,p*dt,live);if(age<0)return;
    const q=clamp(age/670),hits=combo?[.22,.47,.77]:[.47];
    for(let i=0;i<hits.length;i++){
      const h=hits[i];if(q>=h){
        damage(b,combo?8:15);
        if(combo&&i===hits.length-1&&alive(b)&&!b.stopImmune&&b.canStop!==false)b.stopUntil=s.start+p*dt-age+h*670+900;
      }
      if(live&&q>=h-.09&&q<h+.14)fx.push(()=>sheet(api,'swing',phase(q,h-.09,h+.14),s.body[0]+8*s.face,s.body[1]));
      if(live&&q>=h&&q<h+.15)fx.push(()=>sheet(api,'thud',phase(q,h,h+.15),b.body[0]-4*s.face,b.body[1]));
    }
    if(live){
      let h=hits.find(k=>q<=k+.13);s.frame=h===undefined?0:q<h-.12?46:q<h-.035?47:q<=h+.055?49:50;
    }
  }
  function incoming(s,a,p,dt,live,fx,api){
    if(!alive(a))return;const age=walkTo(a,s,p*dt,live);if(age<0)return;
    const q=clamp(age/570);if(q>=.46)damage(s,home(s)?8:16);
    if(live){a.frame=q<.14?0:q<.34?4:q<.66?6:0;
      if(q>=.46&&q<.77)fx.push(()=>sheet(api,home(s)?'parry':'thud',phase(q,.46,.77),...s.body));}
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==105)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;}
    switch(event.word){
      case '归骨交火':case '短掷归骨':case '长线掷骨':throwClub(actors,p,live,fx,api,event.word==='长线掷骨',event.word==='归骨交火');return true;
      case '正面敲击':case '三连骨棒':bat(s,actors[s.focus],p,dt,live,fx,api,event.word==='三连骨棒');return true;
      case '敌方敲击':incoming(s,a,p,dt,live,fx,api);return true;
      case '离开穴位':case '返回穴位':{
        const toward=event.word==='离开穴位'?s.den.x+44:s.den.x,delta=(toward-s.x)*p;s.x+=delta;
        if(live&&delta){s.face=Math.sign(delta);s.walk=Math.abs(delta);}return true;}
      case '恢复走位':{const held=clamp((a.stopUntil||0)-s.start,0,dt*p),step=22*(dt*p-held)/930;
        a.x+=step;if(live&&step){a.walk=step;a.face=1;}return true;}
      case '观阵':return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
