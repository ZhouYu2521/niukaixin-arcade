const kadabraArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,name,p,pt,dir=1){
    const im=api.image('move-art/kadabra-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,f%5*64,Math.floor(f/5)*48,64,48,-32,-26,64,48);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,A}=actors;
    for(const a of Object.values(actors)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:113,y:103,face:1,spoonRoute:!!plan.branch,clock:0,nextKnock:0});
    Object.assign(E,{x:plan.branch?182:151,y:103,face:-1});
    if(A)Object.assign(A,{x:82,y:91});
    if(B)Object.assign(B,{x:plan.branch?(plan.slot==='trait'?178:218):182,y:plan.branch?104:85,face:-1});
  }
  function status(actors,t,api){
    const s=actors.S;
    if(s.spoonRoute&&!s.knockLive)sheet(api,'spoon',t%850/850,[s.body[0]+13*s.face,s.bounds[1]-2],s.face);
  }
  function choose(actors,b){
    const reachable=enemies(actors).filter(e=>dist(actors.S,e)<=140);
    const backline=[actors.A,actors.F].filter(alive);
    const nearRear=e=>Math.min(...backline.map(ally=>dist(e,ally)));
    return reachable.filter(e=>nearRear(e)<=55).sort((l,r)=>nearRear(l)-nearRear(r))[0]||(reachable.includes(b)?b:reachable[0]);
  }
  function prepare(actors,beat,start,dt){
    const s=actors.S,entries=[];
    for(const e of beat){
      if(!['入圈','速入圈'].includes(e.word))continue;
      const a=actors[e.from];if(!alive(a))continue;
      const d=dist(s,a);if(d<=60)continue;
      entries.push([e.from,start+dt*(.06+.8*(d-60)/(d-46))]);
    }
    s.spoonHits=new Set();
    let ready=s.nextKnock;
    for(const [key,at] of entries.sort((l,r)=>l[1]-r[1])){
      if(at<ready)continue;
      s.spoonHits.add(key);ready=at+1200;
    }
    s.beatStart=start;
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to}=event,s=actors.S,a=actors[from],b=actors[to],start=s.beatStart??s.clock;s.clock=start+p*dt;
    if(word==='守位'||word==='等候')return true;
    if(word==='趋友'){
      if(!alive(actors.A))return true;
      const rear=actors.A,dx=rear.x-a.x,dy=rear.y-a.y,u=.5*phase(p,.08,.85);
      a.x+=dx*u;a.y+=dy*u;if(u>0)a.approaching=rear.key;
      if(live){a.face=Math.sign(dx)||1;a.walk=Math.hypot(dx,dy)*u;}
      return true;
    }
    if(word==='入圈'||word==='速入圈'||word==='出圈'){
      const inward=word!=='出圈',d=dist(s,a);
      if(!d)return true;
      const travel=(inward?Math.max(0,d-46):-Math.max(0,73-d)),u=phase(p,.06,.86);
      const dx=(s.x-a.x)/d,dy=(s.y-a.y)/d;
      a.x+=dx*travel*u;a.y+=dy*travel*u;
      if(live){a.walk=Math.abs(travel*u);a.face=Math.sign(dx*travel)||a.face;}
      if(inward&&d>60&&travel>0){
        const enter=.06+.8*(d-60)/travel,at=start+enter*dt;
        if((s.spoonHits?s.spoonHits.has(from):at>=s.nextKnock)&&alive(a)){
          if(p>=enter){s.nextKnock=Math.max(s.nextKnock,at+1200);a.hp=Math.max(0,a.hp-8);}
          if(live&&p>=enter-.17&&p<enter+.24){
            s.knockLive=true;
            fx.push(()=>{
              const u=p<enter?phase(p,enter-.17,enter):1-phase(p,enter,enter+.24);
              const src=[s.body[0]+s.face*13,s.bounds[1]-2];
              sheet(api,'spoon',u,[src[0]+(a.body[0]-src[0])*u,src[1]+(a.body[1]-src[1])*u-4*Math.sin(Math.PI*u)],s.face);
              if(p>=enter&&p<enter+.19)sheet(api,'hit',phase(p,enter,enter+.19),a.body);
            });
          }
        }
      }
      return true;
    }
    if(word==='反击'){
      if(!alive(b)||!alive(a))return true;
      const hit=.55;
      if(p>=hit){
        a.shotSeed=(a.shotSeed??3)*16807%2147483647;
        const miss=a.blurUntil>start+dt*hit&&a.shotSeed%100<60;
        if(!miss)b.hp=Math.max(0,b.hp-12);
        if(live)a.missed=miss;
      }
      if(live){
        a.face=Math.sign(b.x-a.x)||1;a.frame=api.cel(a,p,.25,false);
        fx.push(()=>babyFieldArt.drawSheet(api,'gust',p*.61/hit>1?1:p*.61/hit,a.head,[b.body[0],b.body[1]+(a.missed?-14:0)]));
      }
      return true;
    }
    if(word==='弯折光束'){
      if(!alive(b)||dist(s,b)>155)return true;
      const dx=b.x-s.x,dy=b.y-s.y,d=dist(s,b);if(!d)return true;
      const target=enemies(actors).filter(e=>{
        if(e===b||dist(s,e)>155)return false;
        const ex=e.x-s.x,ey=e.y-s.y;
        return (ex*dx+ey*dy)/d>d&&Math.abs(ex*dy-ey*dx)/d<=24;
      }).sort((l,r)=>dist(l,b)-dist(r,b))[0];
      if(!target)return true;
      s.face=Math.sign(dx)||1;
      if(p>=.61)target.hp=Math.max(0,target.hp-20);
      if(live){s.frame=api.cel(s,p,.25,true);fx.push(()=>{
        const im=api.image('move-art/kadabra-bent-beam.png');if(!im.naturalWidth)return;
        const src=s.hand,dst=target.body,f=Math.round(p*25),layers=api.layers;
        layers.save();layers.translate(...src);layers.transform((dst[0]-src[0])/96,(dst[1]-src[1])/96,0,1,0,0);
        layers.sprite(im,f%4*124,Math.floor(f/4)*62,124,62,-12,-43,124,62);layers.restore();
        if(p>=.61&&p<.85)sheet(api,'hit',phase(p,.61,.85),dst);
      });}
      return true;
    }
    if(word==='折勺'||word==='念珠'||word==='柄弹'){
      const target=s.spoonRoute?(alive(b)&&dist(s,b)<=130?b:null):choose(actors,b);
      if(!target)return true;
      const bend=word==='折勺',hit=.57;s.face=Math.sign(target.x-s.x)||s.face;
      if(p>=hit){if(bend)target.blurUntil=start+dt*hit+1900;else target.hp=Math.max(0,target.hp-14);}
      if(live){
        s.frame=api.cel(s,p,.24,bend);
        fx.push(()=>{
          const tip=[s.hand[0]+(word==='柄弹'?-2:2)*s.face,s.hand[1]-2];
          if(bend&&p<.7)sheet(api,'bend',p,tip,s.face);
          if(!bend&&p>=.23&&p<hit){
            const u=phase(p,.23,hit),dst=target.body;
            sheet(api,'bead',u,[tip[0]+(dst[0]-tip[0])*u,tip[1]+(dst[1]-tip[1])*u],s.face);
          }
          if(p>=hit&&p<hit+.2)sheet(api,bend?'distort':'hit',phase(p,hit,hit+.2),target.body);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply,prepare};
})();
