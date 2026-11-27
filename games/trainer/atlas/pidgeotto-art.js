// Feather travel and the sustained updraft follow the recipient independently.
const pidgeottoArt=(()=>{
  const phase=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const lerp=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,name,t,x,y,face=1){
    const im=api.image('move-art/pidgeotto-'+name+'.png');if(!im.naturalWidth)return;
    const n=Math.round(25*Math.max(0,Math.min(1,t))),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(face,1);
    layers.sprite(im,n%5*80,Math.floor(n/5)*64,80,64,-40,-36,80,64);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,A,F,B}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:122,y:106,face:1});Object.assign(E,{x:159,y:106,face:-1});
    if(plan.branch===0&&plan.slot==='trait'){
      Object.assign(S,{x:138,y:99,leadWind:true});
      Object.assign(A,{x:82,y:115,face:1});Object.assign(F,{x:166,y:93,face:1});
      Object.assign(E,{x:239,y:107});
    }
    if(plan.branch===0&&plan.slot==='skill'){
      Object.assign(S,{x:100,y:101});Object.assign(A,{x:153,y:112,face:1});Object.assign(E,{x:208,y:112});
    }
    if(B){
      Object.assign(S,{x:112,y:105,lowHunter:true});
      Object.assign(E,{x:135,y:123});Object.assign(B,{x:159,y:96,face:-1});
      Object.assign(A,{x:65,y:101,face:1});
    }
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%800/800;
    if(s.leadWind)sheet(api,'lead',cycle,s.body[0]-6*s.face,s.body[1],s.face);
    if(s.lowHunter)sheet(api,'scout',cycle,s.head[0]-6*s.face,s.bounds[1]+4,s.face);
    for(const a of Object.values(actors)){
      if(a.draftStep)sheet(api,'draft',cycle,a.body[0]-5*a.face,a.y-4,a.face);
      if(a.hp>0&&!a.hidden&&s.windClock<a.featherUntil)sheet(api,'updraft',((s.windClock-a.featherFrom)%850)/850,a.x,a.y,a.face);
    }
  }
  function drawTouch(api,name,b,dir,t){
    const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
    sheet(api,name,t,x,b.body[1],dir);
  }
  function projectile(fx,live,api,name,a,b,p,start,hit,port){
    if(!live||p<start||p>=hit)return;
    fx.push(()=>{
      const u=phase(p,start,hit),dir=Math.sign(b.x-a.x)||1;
      const src=port==='foot'?[a.x+8*dir,a.y-2]:port==='wing'?a.hand:a.head;
      const dest=name==='sand'?b.head:b.body;
      const x=lerp(src[0],dest[0],u),y=lerp(src[1],dest[1],u)-(name==='feather'?6:2)*Math.sin(Math.PI*u);
      sheet(api,name,u,x,y,dir);
    });
  }
  function pace(a,s,target,p,live,retreat){
    const start=a.x,dir=(Math.sign(target.x-a.x)||1)*(retreat?-1:1);
    a.face=dir;
    const ahead=(target.x-a.x)*dir>0;
    const dy=a.y-s.y,reach=Math.sqrt(Math.max(0,90*90-dy*dy));
    // Integrate separately across the trailing 90-unit circle, including when
    // a continuous step enters or leaves the area between two sampled frames.
    let budget=17*p,pos=dir*start;
    const boundary=s.x-s.face*reach,near=Math.min(dir*s.x,dir*boundary),far=Math.max(dir*s.x,dir*boundary);
    if(s.leadWind&&ahead&&reach>0){
      if(pos<near){
        const step=Math.min(budget,near-pos);
        pos=step<budget?near:pos+step;budget-=step;
      }
      if(pos>=near&&pos<far){
        const step=Math.min(far-pos,2*budget);
        pos+=step;budget-=step/2;
      }
    }
    a.x=dir*(pos+budget);
    if(ahead&&dir*(a.x-target.x)>0)a.x=target.x;
    a.draftStep=!!(live&&p>0&&ahead&&s.leadWind&&dist(s,a)<=90&&(s.x-a.x)*s.face>0);
    if(live)a.walk=Math.abs(a.x-start);
  }
  function rangedChoice(actors,at){
    const s=actors.S,candidates=['E','B','C'].map(k=>actors[k]).filter(Boolean).sort((a,b)=>dist(s,a)-dist(s,b));
    return candidates.find(a=>a.volley&&at>=a.volley[0]&&at<a.volley[1]&&dist(s,a)<=50)||candidates[0];
  }
  function approach(a,b,p,x0,y0,dir,from,to){
    const u=phase(p,from,to);
    a.x=lerp(x0,b.x-dir*24,u);a.y=lerp(y0,b.y,u);a.face=dir;
  }
  function airAction(a,b,p,live,fx,api,kind){
    const dir=Math.sign(b.x-a.x)||1,old=a.x,oldY=a.y,tracking=kind!=='翼击',attack=kind!=='低空接近';
    const hit=tracking?.68:.54;
    approach(a,b,p,old,oldY,dir,tracking?.24:.02,tracking?.58:.27);
    if(attack&&p>=hit)b.hp=Math.max(0,b.hp-14);
    if(!live)return;
    a.frame=p<.2?8:p<.38?10:p<.51?6:p<hit+.10?(tracking?6:5):p<.83?8:0;
    if(tracking)a.flying=3*Math.sin(Math.PI*phase(p,.24,.73));
    if(attack){
      a.x+=dir*3*phase(p,hit-.12,hit)*(1-phase(p,hit+.06,hit+.22));
      if(!tracking&&p>hit-.10&&p<hit+.22)fx.push(()=>{
        const x=dir>0?b.bounds[0]+1:b.bounds[2]-1;
        sheet(api,'wing',phase(p,hit-.10,hit+.22),x,b.body[1],dir);
      });
      if(p>=hit&&p<hit+.25)fx.push(()=>drawTouch(api,tracking?'beak':'touch',b,dir,.12+.88*phase(p,hit,hit+.25)));
    }
  }
  function windVolley(actors,event,p,live,fx,dt,api){
    const {S:s,A:a,E:b}=actors,start=s.windClock||0,now=start+dt*p;
    s.windClock=now;
    if(event.word==='送羽'&&s.hp>0&&a.hp>0&&!a.hidden&&dist(s,a)<=65){
      if(live){s.face=Math.sign(a.x-s.x)||s.face;s.frame=api.cel(s,p,.19,true);}
      projectile(fx,live,api,'feather',s,a,p,.19,.60,'wing');
      if(p>=.60){a.featherFrom=start+dt*.60;a.featherUntil=a.featherFrom+3500;}
    }
    if(a.hp<=0||a.hidden||b.hp<=0||b.hidden||dist(a,b)>120)return;
    // Carry fractional attack progress across beats and both buff boundaries.
    const gain=time=>{
      const boosted=Math.max(0,Math.min(time,a.featherUntil??0)-Math.max(start,a.featherFrom??Infinity));
      return (time-start+.35*boosted)/900;
    };
    const before=a.attackProgress??.45,progress=before+gain(now);
    const count=Math.floor(progress);a.attackProgress=progress-count;
    for(let n=1;n<=count;n++){
      let lo=start,hi=now;
      for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(before+gain(mid)>=n)hi=mid;else lo=mid;}
      a.firedAt=hi;b.hp=Math.max(0,b.hp-7);
    }
    const age=now-a.firedAt;
    if(live&&age>=0&&age<220){
      a.face=Math.sign(b.x-a.x)||1;a.frame=api.cel(a,.35+age/500,.42,false);
      fx.push(()=>pikachuArt.arc(api,a,b,Math.min(.99,.25+age/310)));
    }
  }
  function incoming(a,b,p,live,fx,api,miss){
    const hit=.55,dir=Math.sign(b.x-a.x)||1,evaded=miss&&a.sandEyes;
    if(!evaded&&p>=hit)b.hp=Math.max(0,b.hp-12);
    if(!live)return;
    const old=a.x,q=phase(p,.15,hit)*(1-phase(p,hit+.03,.89));
    a.x=lerp(old,b.x-dir*(evaded?9:21),q);a.y+=evaded?10*q:0;
    a.face=dir;a.walk=Math.abs(a.x-old);
    if(!evaded&&p>=hit&&p<.83)fx.push(()=>drawTouch(api,'touch',b,dir,.12+.88*phase(p,hit,.83)));
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==17)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '守位':return true;
      case '展翼':if(live)a.frame=p<.2?8:p<.53?10:p<.76?9:0;return true;
      case '追敌':case '退步':pace(a,s,actors.E,p,live,word==='退步');return true;
      case '送羽':case '常速交战':case '持续交战':
        windVolley(actors,event,p,live,fx,dt,api);return true;
      case '翼击':airAction(a,b,p,live,fx,api,word);return true;
      case '远程普攻':
        a.volley=[.16,.76];a.face=Math.sign(b.x-a.x)||1;
        if(live)a.frame=p<.18?0:p<.39?9:p<.58?11:0;
        projectile(fx,live,api,'gust',a,b,p,.35,.68,'wing');
        if(p>=.68)b.hp=Math.max(0,b.hp-10);
        if(live&&p>=.68&&p<.85)fx.push(()=>drawTouch(api,'touch',b,a.face,phase(p,.68,.85)));
        return true;
      case '低空接近':case '疾啄':{
        const target=rangedChoice(actors,.24);
        if(target)airAction(a,target,p,live,fx,api,word);
        return true;
      }
      case '泼沙':
        if((b.x-a.x)*a.face<=0||dist(a,b)>110)return true;
        if(live)a.frame=p<.16?8:p<.36?10:p<.49?6:0;
        projectile(fx,live,api,'sand',a,b,p,.27,.62,'foot');
        if(p>=.62)b.sandEyes=true;
        return true;
      case '偏击':case '普攻':incoming(a,b,p,live,fx,api,word==='偏击');return true;
      case '清':a.sandEyes=false;return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
