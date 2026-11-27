const clefairyArt=(()=>{
  const phase=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const liveActor=a=>a&&!a.hidden&&a.hp>0;
  function nearest(actors,max=Infinity){
    return [actors.A,actors.F].filter(e=>liveActor(e)&&dist(actors.S,e)<=max)
      .sort((a,b)=>dist(actors.S,a)-dist(actors.S,b))[0];
  }
  function sheet(api,name,p,pt,dir=1){
    const im=api.image('move-art/clefairy-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,f%5*72,Math.floor(f/5)*64,72,64,-36,-40,72,64);layers.restore();
  }
  function layout(actors,plan){
    const {S,A,F,E,B}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:111,y:105,face:1,friendly:!plan.branch});
    if(A)Object.assign(A,{x:140,y:93,face:1});
    if(F)Object.assign(F,{x:56,y:116,face:1});
    if(E)Object.assign(E,{x:plan.branch?196:148,y:104,face:-1});
    if(B)Object.assign(B,{x:196,y:83,face:-1});
  }
  function status(actors,t,api){
    const s=actors.S,cycle=t%760/760;
    if(s.friendly){
      for(const a of [actors.A,actors.F])if(liveActor(a)&&dist(s,a)<=60)sheet(api,'guard',cycle,[a.body[0]-4,a.bounds[1]+1]);
    }else{
      const partner=nearest(actors);
      if(liveActor(partner)&&partner.focus&&partner.focus===s.focus){
        for(const a of [s,partner])sheet(api,'partner',cycle,[a.body[0]-4,a.bounds[1]]);
      }
    }
  }
  function attack(a,b,age,period,live,fx,api,ally){
    const p=age/period,hit=ally?.42:.58;
    if(p>=hit)b.hp=Math.max(0,b.hp-10);
    if(!live||p>=1)return;
    a.face=Math.sign(b.x-a.x)||1;a.frame=api.cel(a,p,.25,false);
    fx.push(()=>{
      if(ally){
        const im=api.image('move-art/field-arc.png');if(!im.naturalWidth)return;
        const f=Math.round(p*25),layers=api.layers,pt=[a.head[0]-2*a.face,a.head[1]+1];
        layers.save();layers.translate(...pt);layers.transform((b.body[0]-pt[0])/96,(b.body[1]-pt[1])/96,0,1,0,0);
        layers.sprite(im,f%4*124,Math.floor(f/4)*48,124,48,-12,-25,124,48);layers.restore();
      }else if(p>=.25&&p<hit){
        const u=phase(p,.25,hit);
        sheet(api,'star',u,[a.hand[0]+(b.body[0]-a.hand[0])*u,a.hand[1]+(b.body[1]-a.hand[1])*u-3*Math.sin(Math.PI*u)],a.face);
      }
      if(p>=hit&&p<hit+.2)sheet(api,'touch',phase(p,hit,hit+.2),b.body);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word}=event,s=actors.S,a=actors[from],b=actors[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(word==='集火'){a.focus=to;return true;}
    if(word==='走近'){
      a.x+=(s.x+38-a.x)*phase(p,.08,.85);if(live){a.walk=24*p;a.face=-1;}return true;
    }
    if(word==='远射'){
      if(!liveActor(b))return true;
      const covered=b!==s&&s.friendly&&[actors.A,actors.F].includes(b)&&dist(s,b)<=60;
      if(p>=.61)b.hp=Math.max(0,b.hp-(covered?9:16));
      if(live){
        a.face=Math.sign(b.x-a.x)||1;a.frame=api.cel(a,p,.23,false);
        fx.push(()=>{
          const im=api.image('move-art/field-gust.png');if(!im.naturalWidth)return;
          const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(...a.head);
          layers.transform((b.body[0]-a.head[0])/96,(b.body[1]-a.head[1])/96,0,1,0,0);
          layers.sprite(im,f%4*124,Math.floor(f/4)*48,124,48,-12,-25,124,48);layers.restore();
          if(covered&&p>=.61&&p<.88)sheet(api,'cue',phase(p,.61,.88),b.body);
        });
      }
      return true;
    }
    if(word==='远离守护'){a.x+=42*phase(p,.08,.85);if(live)a.walk=42*p;return true;}
    if(word==='日照'){s.sunny=true;return true;}
    if(word==='月光'){
      if(p>=.68)s.hp=Math.min(100,s.hp+(s.sunny?32:20));
      if(live){s.frame=api.cel(s,p,.53,true);fx.push(()=>sheet(api,s.sunny?'sunmoon':'moon',p,s.body));}
      return true;
    }
    if(word==='拍击'){
      if(!liveActor(b)||dist(s,b)>50)return true;
      const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy);
      const step=phase(p,.07,.42)*Math.max(0,d-18);
      s.face=Math.sign(dx)||s.face;
      if(d){s.x+=dx/d*step;s.y+=dy/d*step;}
      if(p>=.55)b.hp=Math.max(0,b.hp-14);
      if(live){s.frame=api.cel(s,p,.55,false);if(p>=.55&&p<.79)fx.push(()=>sheet(api,'touch',phase(p,.55,.79),b.body));}
      return true;
    }
    if(word==='催动'){
      const ally=nearest(actors,65);if(!ally)return true;
      if(p>=.4)ally.advance=true;
      if(live){s.face=Math.sign(ally.x-s.x)||1;s.frame=api.cel(s,p,.4,true);fx.push(()=>sheet(api,'cue',p,ally.body));}
      return true;
    }
    if(word==='星屑连射'||word==='星屑'||word==='队友普攻'){
      const ally=word==='队友普攻';
      if(!liveActor(b)||dist(a,b)>(ally?120:130))return true;
      a.focus=to;
      const together=!ally&&nearest(actors)?.focus===to;
      const period=together?640:930;
      if(word==='星屑连射'){
        for(let t=0;t<dt&&t<=p*dt;t+=period){
          if(!liveActor(b))break;
          attack(a,b,p*dt-t,period,live,fx,api,false);
        }
      }else{
        const early=ally&&a.advance;
        const delay=ally&&!early?220:0,age=p*dt-delay;
        if(age>=0)attack(a,b,age,ally?680:period,live,fx,api,ally);
        if(early&&age>=680*.42)a.advance=false;
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
