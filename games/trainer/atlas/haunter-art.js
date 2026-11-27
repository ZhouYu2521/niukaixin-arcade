// The distant palms use unmodified PMD hand cels. Ghost light, tongue,
// sleep and returning life all come from pre-rendered pixelfx sheets.
const haunterArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const sleepEnd=a=>Math.max(a.sleepUntil||0,a.sleepEnd||0);
  const sleeping=(a,t)=>(a.sleepSince??-Infinity)<=t&&sleepEnd(a)>t;
  function sheet(api,name,t,x,y,angle=0,scale=1){
    const im=api.image('move-art/haunter-'+name+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(25*clamp(t));l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);l.scale(scale,1);
    l.sprite(im,f%4*120,Math.floor(f/4)*72,120,72,-24,-42,120,72);l.restore();
  }
  function hand(api,q,x,y,dir,variant){
    const im=api.image('move-art/93.png');if(!im.naturalWidth)return;
    const native=variant?42:q>.72?44:41;
    const [sx,sy,w,h]=native===42?[35,48,11,9]:native===44?[67,42,10,8]:[65,40,11,9];
    sheet(api,'wake',q,x,y,dir>0?0:Math.PI);const l=api.layers;
    l.save();l.translate(Math.round(x),Math.round(y));l.scale(dir,1);
    l.sprite(im,native%4*96+sx,Math.floor(native/4)*96+sy,w,h,-5,-4,w,h);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,A,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:87,y:106,face:1,longFingers:!plan.branch,gaze:!!plan.branch,focus:'E',scratched:{},lickSeed:33});
    Object.assign(E,{x:163,y:109});if(A)Object.assign(A,{x:120,y:109});if(B)Object.assign(B,{x:150,y:122});if(C)Object.assign(C,{x:200,y:94});
    if(!plan.branch&&plan.slot==='trait')E.x=205;
    if(plan.branch){Object.assign(S,{x:111,y:106});Object.assign(E,{x:134,y:106});if(B)Object.assign(B,{x:148,y:123});}
    if(plan.branch&&plan.slot==='skill'){
      Object.assign(S,{hp:44});Object.assign(E,{x:153,y:96});Object.assign(B,{x:134,y:112});
    }
    if(plan.branch&&plan.slot==='basic'){Object.assign(E,{x:134,y:107});Object.assign(B,{x:151,y:123});}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%720/720;
    if(s.longFingers)sheet(api,'fingers',q,s.hand[0]-3*s.face,s.hand[1]-1);
    if(s.gaze)sheet(api,'gaze',q,s.head[0]-2*s.face,s.head[1]-2);
    for(const e of enemies(actors)){
      if(sleeping(e,s.now))sheet(api,'dream',q,e.body[0],e.bounds[1]-3);
      if(e.shockUntil>s.now)sheet(api,'shock',q,...e.body);
    }
  }
  function damage(b,n){const blocked=Math.min(n,Math.max(0,b.shield||0)),loss=Math.min(n-blocked,b.hp);
    b.shield=(b.shield||0)-blocked;b.hp-=loss;return loss;}
  function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
  function putToSleep(b,at,source){
    if(!alive(b)||b.sleepImmune||b.canSleep===false)return;
    b.sleepSince=at;b.sleepUntil=at+(source==='external'?3200:1850);b.sleepOwner=source;
  }
  function lick(actors,p,dt,live,fx,api){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||dist(s,b)>100)return;
    const d=Math.sign(b.x-s.x)||1,hit=.52;s.face=d;
    if(p>=hit){damage(b,12);s.lickSeed=((s.lickSeed??33)*16807)%2147483647;
      if(s.lickSeed%100<30&&alive(b)&&!b.paralysisImmune&&b.canParalyze!==false)b.shockUntil=s.start+dt*hit+1300;}
    if(!live)return;pose(s,p<.17?49:p<.29?52:p<.66?54:p<.81?53:0);
    if(p>=.20&&p<.83)fx.push(()=>{
      const q=phase(p,.20,.83),dx=b.body[0]-s.head[0],dy=b.body[1]-s.head[1];
      sheet(api,'tongue',q,...s.head,Math.atan2(dy,dx),Math.hypot(dx,dy)/78);
      const out=Math.sin(Math.PI*q);
      for(let j=0;j<2;j++){const x=s.body[0]+dx*out*(.54+j*.10),y=s.body[1]+dy*out*.45+(j?3:-4)*out;
        hand(api,q,x,y,d,j);}
    });
    if(p>=hit&&p<.76)fx.push(()=>sheet(api,'press',phase(p,hit,.76),...b.body));
  }
  function pincer(s,b,p,live,fx,api){
    if(!alive(b)||dist(s,b)>125)return;const hit=.63,dir=Math.sign(b.x-s.x)||1;s.face=dir;
    if(p>=hit)damage(b,25);if(!live)return;
    pose(s,p<.16?0:p<.28?37:p<.72?22:p<.85?37:0);
    if(p>=.16&&p<.90)fx.push(()=>{
      const q=phase(p,.16,.90),out=p<=hit?phase(p,.16,hit):1-phase(p,hit,.90);
      for(const [j,side] of [[0,-1],[1,1]]){
        const arc=Math.sin(Math.PI*out),x=lerp(s.body[0],b.body[0]+side*5,out)+side*14*arc;
        const y=lerp(s.body[1]+side*3,b.body[1],out)-9*arc+side*8*arc;
        hand(api,q,x,y,-side,j);
      }
    });
    if(p>=hit&&p<.87)fx.push(()=>sheet(api,'press',phase(p,hit,.87),...b.body));
  }
  function scratch(actors,p,dt,live,fx,api){
    const s=actors.S,b=enemies(actors).sort((a,b)=>{
      const owns=e=>sleeping(e,s.start)&&e.sleepOwner===s.key;
      return Number(owns(b))-Number(owns(a))||dist(s,a)-dist(s,b);
    })[0];if(!b)return;
    const dir=Math.sign(b.x-s.x)||s.face,dx=b.x-s.x-dir*21,dy=b.y-s.y,travel=Math.hypot(dx,dy),walk=Math.min(travel,p*dt*.060);
    if(travel){s.x+=dx/travel*walk;s.y+=dy/travel*walk;}s.face=dir;
    const age=p*dt-travel/.060;if(age<0){if(live)s.walk=walk;return;}
    const q=clamp(age/665),hit=.44;
    if(q>=hit){
      damage(b,13);s.scratched??={};
      if(!s.scratched[b.key]){s.scratched[b.key]=true;putToSleep(b,s.start+travel/.060+665*hit,s.key);}
    }
    if(live){pose(s,q<.16?49:q<.34?42:q<.66?44:q<.81?45:0);
      if(q>=hit&&q<.77)fx.push(()=>sheet(api,'claw',phase(q,hit,.77),...b.body));
      if(q>=hit&&q<.74&&b.sleepSince>=s.start&&b.sleepOwner===s.key)fx.push(()=>sheet(api,'gaze',q,...s.head));}
  }
  function drain(actors,p,dt,live,fx,api){
    const s=actors.S,hit=.44,at=s.start+hit*dt;
    const b=enemies(actors).filter(e=>dist(s,e)<=150&&sleeping(e,s.start)&&sleeping(e,at)).sort((a,b)=>Number(!!s.scratched?.[b.key])-Number(!!s.scratched?.[a.key])||dist(s,a)-dist(s,b))[0];
    if(!b)return;
    const arrived=.72;s.face=Math.sign(b.x-s.x)||1;
    let stolen=0;if(p>=hit){stolen=damage(b,24);s.dreamCasts=(s.dreamCasts||0)+1;if(p>=arrived)s.hp=Math.min(100,s.hp+stolen*.5*(b.maxHp||100)/(s.maxHp||100));}
    if(!live)return;pose(s,p<.15?0:p<.32?37:p<.67?42:0);
    if(stolen>0&&p>=hit&&p<arrived)fx.push(()=>{
      const q=phase(p,hit,arrived),dx=s.body[0]-b.body[0],dy=s.body[1]-b.body[1];
      sheet(api,'wisp',q,b.body[0]+dx*q,b.body[1]+dy*q-4*Math.sin(Math.PI*q),Math.atan2(dy,dx));
    });
    if(p>=hit&&p<hit+.18)fx.push(()=>sheet(api,'press',phase(p,hit,hit+.18),...b.body));
    if(stolen>0&&p>=arrived&&p<.98)fx.push(()=>sheet(api,'return',phase(p,arrived,.98),...s.body));
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==93)return false;const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;}
    switch(event.word){
      case '隔阵舌舔':lick(actors,p,dt,live,fx,api);return true;
      case '双掌夹击':pincer(s,actors[s.focus],p,live,fx,api);return true;
      case '梦爪':scratch(actors,p,dt,live,fx,api);return true;
      case '吞噬梦境':drain(actors,p,dt,live,fx,api);return true;
      case '外来催眠':if(p>=.32)putToSleep(a,s.start+.32*dt,'external');return true;
      case '走近':case '远离':{
        const end=Math.max(sleepEnd(a),a.shockUntil||0),held=clamp(end-s.start,0,p*dt);
        const distance=(event.word==='走近'?-21:37)*(p*dt-held)/930;a.x+=distance;
        if(live&&distance){a.walk=Math.abs(distance);a.face=Math.sign(distance);}return true;}
      case '上前排':a.x+=17*p;if(live){a.walk=17*p;a.face=1;}return true;
      case '前排站位':case '观察':return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
