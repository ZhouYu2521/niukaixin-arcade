const venomothArt=(()=>{
  const phase=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,mode,p,pt,dir=1){
    const im=api.image('move-art/venomoth-'+mode+'.png');if(!im.naturalWidth)return;
    const f=Math.round(p*25),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,f%5*120,Math.floor(f/5)*78,120,78,-57,-47,120,78);layers.restore();
  }
  function layout(actors,plan){
    for(const a of Object.values(actors)){a.mark='';a.cleanHud=true;}
    const {S,E,B,C}=actors;
    Object.assign(S,{x:plan.branch?132:90,y:102,face:1,mothClock:0,trail:[],scaleWings:!plan.branch});
    Object.assign(E,{x:plan.branch?153:130,y:102,shooter:false});
    if(B)Object.assign(B,{id:16,x:199,y:93,shooter:true});
    if(C)Object.assign(C,{x:278,y:129,shooter:false});
    if(!plan.branch&&plan.slot==='trait'&&B)B.x=246;
    if(plan.branch&&plan.slot==='trait')E.x=105;
  }
  const dusty=(s,a,t)=>s.trail.some(pt=>t>=pt.born&&t<pt.born+2700&&Math.hypot(a.x-pt.x,a.y-pt.y)<=8);
  function ground(actors,t,api){
    const s=actors.S;for(const pt of s.trail){
      const age=s.mothClock-pt.born;
      if(age>=0&&age<2700)sheet(api,'trail',(age%780)/780,[pt.x,pt.y]);
    }
  }
  function status(actors,t,api){
    const s=actors.S;
    if(s.scaleWings)sheet(api,'wing',t%820/820,[s.body[0]-4*s.face,s.bounds[1]+5],s.face);
    for(const e of enemies(actors)){
      if(e.mothParalyzed)babyFieldArt.status({...e,shotShock:true},t,api);
      if(dusty(s,e,s.mothClock))sheet(api,'slow',t%670/670,[e.body[0],e.y-2]);
    }
  }
  function moveAndDust(s,dx,u,start,ms){
    const origin=s.x,travel=dx*u;
    for(let d=0;d<=Math.abs(travel);d+=5){
      if(!travel)break;
      s.trail.push({x:origin+d*Math.sign(dx),y:s.y,born:start+ms*d/Math.abs(dx)});
    }
    s.x+=travel;
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word}=event,a=actors[from],s=actors.S,b=actors[to],start=s.mothClock;
    s.mothClock+=dt*p;
    if(word==='守位'||word==='待粉散')return true;
    if(word==='远敌靠近'){a.x-=24*phase(p,.05,.85);if(live)a.walk=24*p;return true;}
    if(word==='前进留粉'){
      moveAndDust(s,40,phase(p,.10,.82),start+.1*dt,.72*dt);
      if(live)s.frame=api.cel(s,p,.46,false);return true;
    }
    if(word==='跟进'||word==='穿过粉径'){
      const dir=word==='跟进'?1:-1,origin=a.x;
      for(let ms=0;ms<p*dt;ms+=10){
        const slice=Math.min(10,p*dt-ms);
        a.x+=dir*slice*.050*(dusty(s,a,start+ms)?.48:1);
      }
      if(live){a.walk=Math.abs(a.x-origin);a.face=dir;}return true;
    }
    if(word==='麻痹粉'){
      const eligible=e=>!e.paralysisImmune&&e.canParalyze!==false;
      const center=butterfreeArt.powderCenter(actors,45,eligible,150);if(!center)return true;
      if(live){
        s.face=Math.sign(center.x-s.x)||1;s.frame=api.cel(s,p,.25,true);
        fx.push(()=>{
          if(p>=.2&&p<.52){
            const u=phase(p,.20,.52);sheet(api,'cloud',.10,[s.body[0]+(center.x-s.body[0])*u,s.body[1]+(center.y-9-s.body[1])*u-7*Math.sin(Math.PI*u)]);
          }
          if(p>=.48)sheet(api,'cloud',phase(p,.48,1),[center.x,center.y-7]);
        });
      }
      if(p>=.66)for(const e of enemies(actors))if(eligible(e)&&dist(center,e)<=45.00001)e.mothParalyzed=true;
      return true;
    }
    if(word==='鳞粉风'){
      if(!alive(b)||dist(s,b)>145)return true;
      const dir=Math.sign(b.x-s.x)||1;s.face=dir;
      for(const e of enemies(actors)){
        const dx=(e.x-s.x)*dir,dy=Math.abs(e.y-s.y);
        if(dx<0||dist(s,e)>145||dy>12+.18*dx)continue;
        const hit=.22+.35*dx/145;
        if(p>=hit){e.hp=Math.max(0,e.hp-16);if(live&&p<hit+.17)e.hit=phase(p,hit,hit+.17);}
      }
      if(live){
        s.frame=api.cel(s,p,.22,false);
        const source=[s.x,s.y-9];
        if(p>=.20&&p<.65)fx.push(()=>{
          const u=phase(p,.20,.65);
          for(const side of [-1,0,1])sheet(api,'wind',u,[source[0]+dir*145*u,source[1]+side*15*u],dir);
        });
      }
      moveAndDust(s,-dir*40,phase(p,.65,.96),start+.65*dt,.31*dt);return true;
    }
    if(word==='虫鸣'||word==='念波'){
      const sound=word==='虫鸣',targets=enemies(actors).filter(e=>dist(e,s)<=(sound?145:140));
      const target=(sound&&targets.find(e=>e.shooter))||(targets.includes(b)?b:targets[0]);
      if(!target)return true;
      const hit=sound?.61:.58;s.face=Math.sign(target.x-s.x)||1;
      if(p>=hit)target.hp=Math.max(0,target.hp-14);
      if(live){
        s.frame=api.cel(s,p,.24,false);
        if(p>=hit&&p<hit+.18)target.hit=phase(p,hit,hit+.18);
        fx.push(()=>{
          if(!sound){babyFieldArt.drawSheet(api,'gaze',p,s.head,target.body);return;}
          if(p<.23||p>.72)return;
          const u=phase(p,.23,.61),wing=[s.body[0]-3*s.face,s.bounds[1]+5];
          sheet(api,'buzz',phase(p,.23,.72),[wing[0]+(target.body[0]-wing[0])*u,wing[1]+(target.body[1]-wing[1])*u],s.face);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,ground,status,apply};
})();
