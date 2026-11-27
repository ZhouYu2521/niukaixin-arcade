const arbokArt=(()=>{
  const between=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,name,t,point,face=1){
    const im=api.image('move-art/arbok-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*t),layers=api.layers;
    layers.save();layers.translate(Math.round(point[0]),Math.round(point[1]));layers.scale(face,1);
    layers.sprite(im,i%5*64,Math.floor(i/5)*48,64,48,-32,-27,64,48);layers.restore();
  }
  const facing=(s,e)=>!!e&&(e.x-s.x)*s.face>0&&Math.hypot(e.x-s.x,e.y-s.y)<=60;
  function layout(actors,plan){
    const {S,E,B}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:143,y:102,face:1,intimidate:plan.branch===0,clock:0});
    Object.assign(E,{x:plan.slot==='skill'?200:183,y:102,face:-1});
    if(B)Object.assign(B,{id:E.id,x:107,y:102,face:1});
    if(plan.branch===0&&plan.slot==='skill'&&B){E.x=201;E.y=91;B.x=235;B.y=84;B.face=-1;}
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%720/720;
    if(s.intimidate)sheet(api,'hood',cycle,[s.body[0]+s.face*2,s.body[1]-1],s.face);
    for(const [key,e] of Object.entries(actors)){
      if(key==='S')continue;
      if(s.intimidate&&facing(s,e))sheet(api,'fear',cycle,[e.body[0],e.bounds[1]-2]);
      if(e.trapped)sheet(api,'coil',cycle,[e.body[0],e.body[1]+3]);
      if(e.paralyzedUntil>s.clock){api.layers.save();babyFieldArt.status({...e,shotShock:true},time,api);api.layers.restore();}
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word,n}=event,s=actors.S,a=actors[from],b=actors[to];
    const start=s.clock,hit=.55,impact=start+dt*hit;
    s.clock=start+dt*p;
    if(word==='毒息'||word==='缓行观察'||word==='收势')return true;
    if(word==='头锤'){
      const power=(n??16)*(s.intimidate&&facing(s,a)?.5:1);
      if(p>=hit)b.hp=Math.max(0,b.hp-power);
      if(live){
        const dx=b.x-a.x,dir=Math.sign(dx)||1;
        const step=between(p,.19,hit-.07)*(1-between(p,hit+.13,.90));
        const travel=dir*Math.max(0,Math.abs(dx)-18)*step;a.x+=travel;a.face=dir;
        if(step>0&&step<1)a.walk=Math.abs(travel);else a.frame=api.cel(a,p,hit,false);
        if(p>=hit&&p<.76){b.hit=between(p,hit,.76);fx.push(()=>sheet(api,'gaze',between(p,hit,.76),b.body));}
      }
      return true;
    }
    if(word==='瞪眼'){
      const foes=['E','B','C'].map(k=>actors[k]).filter(e=>e&&!e.hidden&&e.hp>0&&!e.glareImmune&&
        (s.x-e.x)*e.face>=0&&Math.hypot(e.x-s.x,e.y-s.y)<=120);
      if(!foes.length)return true;
      const angle=e=>Math.atan2(e.y-s.y,e.x-s.x);
      const inCone=(e,heading)=>Math.cos(angle(e)-heading)>=Math.cos(42.5*Math.PI/180);
      const heading=foes.map(angle).sort((u,v)=>foes.filter(e=>inCone(e,v)).length-foes.filter(e=>inCone(e,u)).length)[0];
      const dx=Math.cos(heading),dy=Math.sin(heading);
      const along=e=>(e.x-s.x)*dx+(e.y-s.y)*dy;
      const targets=foes.filter(e=>inCone(e,heading)).sort((a,b)=>along(a)-along(b)).slice(0,2);
      const travel=between(p,.35,.89),front=-16+136*travel*travel;
      s.face=Math.sign(dx)||1;
      if(live){
        s.frame=0;
        if(p>=.04&&p<.86)s.glarePose=p<.12||p>=.78?0:p<.32||p>=.69?1:p<.45?2:3;
      }
      if(live&&p>=.04&&p<.99)fx.push(()=>{
        const rise=between(p,.04,.35),lift=12*(1-(1-rise)**2);
        const x=s.x+dx*front,y=s.y-4-lift+dy*front;
        const im=api.image('move-art/arbok-apparition.png');if(!im.naturalWidth)return;
        const f=Math.round(between(p,.04,.99)*25),cols=im.naturalWidth/64,l=api.layers;
        l.save();l.translate(Math.round(x),Math.round(y));l.scale(s.face*2,2);
        l.sprite(im,f%cols*64,Math.floor(f/cols)*56,64,56,-32,-28,64,56);l.restore();
      });
      for(const enemy of targets){
        const impact=.35+.54*Math.sqrt((Math.max(0,along(enemy)-8)+16)/136);
        if(p<impact)continue;
        enemy.paralyzedUntil=start+dt*impact+1150;
        if(live&&p<impact+.12)fx.push(()=>sheet(api,'gaze',between(p,impact,impact+.12),enemy.body));
      }
      return true;
    }
    if(word==='苏醒')return true;
    if(word==='拘束'||word==='绞紧'||word==='放开'){
      if(word==='放开'){a.trapped=false;return true;}
      if(word==='拘束'&&Math.hypot(b.x-a.x,b.y-a.y)<=75){
        a.face=Math.sign(b.x-a.x)||a.face;
        const step=between(p,.12,.49),travel=(b.x-22*a.face-a.x)*step;a.x+=travel;
        if(live){if(step>0&&step<1&&travel!==0)a.walk=Math.abs(travel);else a.frame=p<.63?39:0;}
        if(p>=.54)b.trapped=true;
      }else if(word==='绞紧'&&b.trapped&&p>=hit){
        b.hp=Math.max(0,b.hp-(n??6));
        if(live&&p<.78){b.hit=between(p,hit,.78);fx.push(()=>sheet(api,'coil',between(p,hit,.78),b.body));}
      }
      return true;
    }
    if(word==='毒牙'||word==='尾扫'){
      const fang=word==='毒牙',dir=Math.sign(b.x-a.x)||1;
      a.face=dir;const step=between(p,.08,.36),travel=(b.x-dir*(fang?36:23)-a.x)*step;a.x+=travel;
      const oldUntil=b.poisons?.[a.key]??(b.venomOwner===a.key?b.venomUntil:0);
      const extend=oldUntil>impact;
      if(p>=hit){
        b.hp=Math.max(0,b.hp-14);
        if(fang){
          b.poisons??={};
          if(b.venomOwner&&b.venomUntil)b.poisons[b.venomOwner]??=b.venomUntil;
          b.poisons[a.key]=extend?oldUntil+1500:impact+2200;
        }
      }
      if(live){
        if(step>0&&step<1&&travel!==0)a.walk=Math.abs(travel);
        else if(fang)a.frame=p<.28?49:p<.45?52:p<.72?54:59;
        else a.arbokSwing=Math.round(p<hit?4*between(p,.24,hit):4+4*between(p,.62,.93));
        if(p>=hit&&p<.85){
          b.hit=between(p,hit,.85);
          fx.push(()=>{
            const pt=[dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];
            if(fang)sheet(api,'bite',between(p,hit,.85),pt,dir);
            else{
              const im=api.image('move-art/dragon-tail.png');if(!im.naturalWidth)return;
              const f=Math.round(25*between(p,hit-.06,.85)),cols=im.naturalWidth/64,layers=api.layers;
              layers.save();layers.translate(...pt);layers.scale(dir*.68,.68);
              layers.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-38,-27,64,48);layers.restore();
            }
            if(extend)sheet(api,'venom-rise',between(p,hit,.85),[b.body[0],b.bounds[1]]);
          });
        }
      }
      return true;
    }
    if(word==='解毒'){if(p>=.35)poisonVisual.clear(a,start+.35*dt);return true;}
    if(word==='毒发'){
      if(a.poisons?.[s.key]>impact&&p>=hit){
        a.hp=Math.max(0,a.hp-(n??5));
        a.poisonTickAt=impact;
      }
      return true;
    }
    return false;
  }
  return {layout,apply,status};
})();
