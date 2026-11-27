// Walking advances native PMD step cels by travelled distance. Ice attacks
// sample each enemy's actual trajectory at contact or at each field pulse.
const jynxArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,k,q,x,y,angle=0){
    const im=api.image('move-art/jynx-'+k+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(25*clamp(q)),cols=im.naturalWidth/116;l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);
    l.sprite(im,f%cols*116,Math.floor(f/cols)*116,116,116,-58,-58,116,116);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:104,y:107,face:1,steps:!plan.branch,iceSole:!!plan.branch,focus:'E'});
    Object.assign(E,{x:135,y:107});if(B)Object.assign(B,{x:149,y:121});if(C)Object.assign(C,{x:178,y:121});
    if(!plan.branch&&plan.slot==='trait'){S.x=78;Object.assign(E,{x:157,y:107});Object.assign(B,{x:170,y:121});}
    if(!plan.branch&&plan.slot==='skill'){
      Object.assign(S,{x:151,y:106});Object.assign(A,{x:57,y:117,rear:true});
      Object.assign(E,{x:169,y:102});Object.assign(B,{x:93,y:116});Object.assign(C,{x:24,y:120});
    }
    if(plan.branch){S.x=86;Object.assign(E,{x:154,y:106});}
    if(plan.branch&&plan.slot==='skill'){Object.assign(B,{x:186,y:116});Object.assign(C,{x:258,y:109});}
  }
  function ground(actors,time,api){
    const s=actors.S,f=s.iceField;if(!f||s.now<f.start||s.now>=f.end+270)return;
    const age=s.now-f.start;
    if(s.now>=f.end){sheet(api,'thaw',phase(s.now,f.end,f.end+270),f.x,f.y);return;}
    if(age<240)sheet(api,'form',age/240,f.x,f.y);
    else sheet(api,'field',((age-240)%800)/800,f.x,f.y);
    if(s.now>=f.last&&s.now<f.last+310)sheet(api,'pulse',(s.now-f.last)/310,f.x,f.y);
  }
  function status(actors,time,api){
    const s=actors.S,q=time%800/800;
    sheet(api,s.steps?(s.stored?'ready':'hem'):'sole',q,s.body[0],s.y-2);
    for(const e of foes(actors)){
      if(e.sleepUntil>s.now)sheet(api,'dream',q,e.body[0],e.bounds[1]-3);
      if(s.now>=e.icyHit&&s.now<e.icyHit+205)sheet(api,e.icyBoost?'movinghit':'icehit',(s.now-e.icyHit)/205,...e.body);
    }
  }
  function wound(b,n){const blk=Math.min(n,Math.max(0,b.shield||0));b.shield=(b.shield||0)-blk;b.hp=Math.max(0,b.hp-n+blk);}
  const routes={'主动舞步':[29,0,0,1],'被动推移':[17,0,0,1],'横过冰面':[22,0,0,1],'走出冰阵':[57,0,0,1],'走入冰阵':[-54,0,0,1],'晚起步':[19,0,.72,1]};
  function paths(actors,group,p,dt){
    const s=actors.S;s.start=s.now||0;s.now=s.start+p*dt;s.interval=dt;s.paths={};
    for(const ev of group){const r=routes[ev.word],a=actors[ev.from];if(!r||!alive(a))continue;
      let begins=Math.max(r[2],clamp(((a.sleepUntil||0)-s.start)/dt));
      s.paths[a.key]={x:a.x,y:a.y,dx:r[0],dy:r[1],a:begins,b:r[3],span:r[3]-r[2]};
    }
  }
  function location(s,b,at){
    const path=s.paths?.[b.key];if(!path)return {x:b.x,y:b.y,moving:false};
    const q=(at-s.start)/s.interval;
    const u=path.b>path.a?clamp(q-path.a,0,path.b-path.a)/path.span:0;
    return {x:path.x+path.dx*u,y:path.y+path.dy*u,moving:q>=path.a&&q<path.b&&path.b>path.a&&!!(path.dx||path.dy)};
  }
  function accumulate(s,n){
    if(!s.steps||s.stored||n<=0)return;
    s.danceDist=(s.danceDist||0)+n;if(s.danceDist>=30){s.stored=true;s.danceDist=0;}
  }
  function walk(s,a,word,live){
    const at=location(s,a,s.now),d=Math.hypot(at.x-a.x,at.y-a.y);a.x=at.x;a.y=at.y;
    if(a===s&&word==='主动舞步')accumulate(s,d);
    if(d&&live){a.face=Math.sign(s.paths[a.key].dx)||a.face;a.walk=d;}
  }
  function skirt(actors,p,live,fx,api,neighborRange){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||dist(s,b)>50)return;
    const armed=!!s.stored,second=armed?foes(actors).filter(e=>e!==b&&dist(e,b)<=neighborRange).sort((a,c)=>dist(a,b)-dist(c,b))[0]:null;
    const hit=.51;s.face=Math.sign(b.x-s.x)||s.face;
    if(p>=hit){wound(b,15);if(second)wound(second,15);if(armed){s.stored=false;s.danceDist=0;}}
    if(live){s.frame=p<.16?48:p<.29?20:p<.42?22:p<.58?21:p<.72?54:0;
      if(p>.25&&p<.82)fx.push(()=>sheet(api,'skirt',phase(p,.25,.82),s.body[0]+6*s.face,s.y-3));
      for(const e of [b,second].filter(Boolean))if(p>=hit&&p<.76)fx.push(()=>sheet(api,'slice',phase(p,hit,.76),...e.body));}
  }
  function kiss(actors,p,dt,live,fx,api){
    const s=actors.S,rear=['A','F'].map(k=>actors[k]).filter(a=>alive(a)&&a.rear);if(!rear.length)return;
    const danger=b=>Math.min(...rear.map(a=>dist(a,b)));
    const b=foes(actors).filter(e=>dist(s,e)<=120).sort((a,c)=>danger(a)-danger(c))[0];if(!b)return;
    const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy),need=Math.max(0,d-20),speed=.145,prepare=85;
    const travel=Math.min(need,Math.max(0,dt*p-prepare)*speed);
    if(d){s.x+=dx/d*travel;s.y+=dy/d*travel;}accumulate(s,travel);s.face=Math.sign(dx)||s.face;
    const after=dt*p-prepare-need/speed;
    if(live&&travel>0&&after<0){s.walk=travel;return;}
    if(after<0)return;
    const hit=150;
    if(after>=hit&&dist(s,b)<=42&&b.canSleep!==false&&!b.sleepImmune){b.sleepUntil=s.start+prepare+need/speed+hit+1700;}
    if(live){s.frame=after<65?0:after<hit?36:after<hit+160?39:0;
      if(after>=hit&&after<hit+255)fx.push(()=>sheet(api,'kiss',(after-hit)/255,b.body[0]-4*s.face,b.head[1]));}
  }
  function iceDamage(s,b,n,at){
    const moving=location(s,b,at).moving,boost=s.iceSole&&moving;
    wound(b,boost?Math.round(n*1.5):n);b.icyHit=at;b.icyBoost=boost;
  }
  function iceShot(actors,p,dt,live,fx,api){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||dist(s,location(s,b,s.start))>100)return;
    const hit=.55,at=s.start+dt*hit,snap=location(s,b,at);
    if(p>=hit)iceDamage(s,b,14,at);
    if(live){s.face=Math.sign(snap.x-s.x)||1;s.frame=p<.16?48:p<.31?49:p<.58?51:0;
      if(p>=.22&&p<hit)fx.push(()=>{
        const q=phase(p,.22,hit),dx=snap.x-s.head[0],dy=snap.y-8-s.head[1];
        sheet(api,'shard',q,s.head[0]+dx*q,s.head[1]+dy*q,Math.atan2(dy,dx));
      });}
  }
  function edges(a,ra,b,rb){
    const d=dist(a,b);if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,g=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-g*g));
    return [-1,1].map(i=>({x:a.x+ux*g-i*uy*h,y:a.y+uy*g+i*ux*h}));
  }
  function fieldSite(s,targets){
    const points=[...targets];
    for(let i=0;i<targets.length;i++){
      const a=targets[i],d=dist(s,a);if(d>150&&d<=198)points.push({x:s.x+150*(a.x-s.x)/d,y:s.y+150*(a.y-s.y)/d});
      points.push(...edges(s,150,a,48));
      for(const b of targets.slice(i+1)){points.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2},...edges(a,48,b,48));}
    }
    if(targets.length)points.push({x:targets.reduce((n,e)=>n+e.x,0)/targets.length,y:targets.reduce((n,e)=>n+e.y,0)/targets.length});
    let chosen,count=0,spread=Infinity;
    for(const pos of points){if(dist(s,pos)>150.000001)continue;
      const inArea=targets.filter(e=>dist(e,pos)<=48.000001);if(!inArea.length)continue;
      const sum=inArea.reduce((n,e)=>n+dist(e,pos)**2,0);
      if(inArea.length>count||(inArea.length===count&&sum<spread)){chosen=pos;spread=sum;count=inArea.length;}
    }
    return chosen;
  }
  function field(actors,p,dt,live){
    const s=actors.S,spawn=s.start+dt*.42,spot=fieldSite(s,foes(actors).map(b=>location(s,b,s.start)));if(!spot)return;
    if(p>=.42)s.iceField={x:spot.x,y:spot.y,start:spawn,end:spawn+2850,next:spawn+250,last:-Infinity};
    if(live){s.face=Math.sign(spot.x-s.x)||1;s.frame=p<.12?0:p<.27?36:p<.54?39:0;}
  }
  function ticks(actors){
    const s=actors.S,f=s.iceField;if(!f)return;
    while(f.next<=s.now&&f.next<f.end){
      for(const b of foes(actors))if(dist(f,location(s,b,f.next))<=48.000001)iceDamage(s,b,8,f.next);
      f.last=f.next;f.next+=650;
    }
    if(s.now>=f.end+270)delete s.iceField;
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==124)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event)paths(actors,group,p,dt);
    if(routes[event.word])walk(s,a,event.word,live);
    else switch(event.word){
      case '裙摆回旋':skirt(actors,p,live,fx,api,plan.slot==='trait'?35:30);break;
      case '舞步亲吻':kiss(actors,p,dt,live,fx,api);break;
      case '唇上冰晶':iceShot(actors,p,dt,live,fx,api);break;
      case '驻留冰阵':field(actors,p,dt,live);break;
      case '守位':break;
      default:return false;
    }
    if(group.at(-1)===event)ticks(actors);return true;
  }
  return {layout,ground,status,apply};
})();
