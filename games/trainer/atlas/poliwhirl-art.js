const poliwhirlArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=actors=>[actors.E,actors.B,actors.C].filter(alive);
  const facing=(e,s)=>(s.x-e.x)*e.face>0;
  const belly=a=>[a.body[0]+2*a.face,a.body[1]+2];
  function sheet(api,name,t,pt,dir=1){
    const im=api.image('move-art/poliwhirl-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(t*25),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,f%5*72,Math.floor(f/5)*64,72,64,-32,-41,72,64);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:113,y:103,face:1,clock:0,spiral:!plan.branch});
    Object.assign(E,{x:plan.branch?178:154,y:103,face:-1});
    if(B)Object.assign(B,{x:198,y:112,face:-1});if(C)Object.assign(C,{x:245,y:100,face:-1});
    if(!plan.branch&&plan.slot==='trait')E.x=191;
    if(!plan.branch&&plan.slot==='skill'){E.face=1;B.face=-1;}
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%860/860;
    if(s.spiral)sheet(api,'spiral',cycle,belly(s),s.face);
    if(s.weatherRain||s.wetUntil>s.clock)sheet(api,'wet',cycle,belly(s),s.face);
    for(const e of foes(actors)){
      if(e.spiralSlow)sheet(api,'daze',cycle,[e.body[0],e.bounds[1]-2]);
      if(e.sleepUntil>s.clock)sheet(api,'daze',cycle,[e.body[0]+1,e.bounds[1]-3]);
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to}=event,a=actors[from],s=actors.S,b=actors[to],start=s.clock;s.clock+=dt*p;
    for(const e of foes(actors))if(live&&e.sleepUntil>s.clock)e.frame=28+Math.floor(s.clock/230)%4;
    if(word==='守位'||word==='等候')return true;
    if(word==='降雨'||word==='雨歇'){s.weatherRain=word==='降雨';return true;}
    if(word==='转身'){a.face*=-1;return true;}
    if(word==='接近腹纹'){
      const dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy);if(!d)return true;
      const oldX=a.x,oldY=a.y;
      for(let t=0;t<p*dt;t+=10){
        const remain=dist(a,s),ms=Math.min(10,p*dt-t);
        const slow=facing(a,s)&&remain<=60.00001;
        const step=Math.min(Math.max(0,remain-15),ms*.030*(slow?.50:1));
        a.x+=dx/d*step;a.y+=dy/d*step;
        if(live)a.spiralSlow=slow&&step>0;
      }
      if(live)a.walk=Math.hypot(a.x-oldX,a.y-oldY);
      return true;
    }
    if(word==='催眠'){
      const choices=foes(actors).filter(e=>dist(s,e)<=120&&facing(e,s)&&!e.sleepImmune&&e.canSleep!==false);
      const target=choices.includes(b)?b:choices[0];if(!target)return true;
      if(p>=.55)target.sleepUntil=start+dt*.55+1400;
      if(live){
        s.face=Math.sign(target.x-s.x)||s.face;
        s.frame=api.cel(s,p,.28,true);
        if(p>.22&&p<.55)fx.push(()=>{
          const u=phase(p,.22,.55),src=belly(s),dst=target.head;
          sheet(api,'daze',u,[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u]);
        });
        if(p>=.55)target.frame=28+Math.floor(s.clock/230)%4;
      }
      return true;
    }
    if(word==='水幕掌'){
      if(p>=.66)s.wetUntil=start+dt*.66+2050;
      if(live){s.frame=api.cel(s,p,.41,true);fx.push(()=>sheet(api,'palm',p,belly(s),s.face));}
      return true;
    }
    if(!alive(b))return true;
    const d=dist(s,b),dx=b.x-s.x,dy=b.y-s.y;s.face=Math.sign(dx)||s.face;
    if(word==='弹腹'){
      const step=Math.min(Math.max(0,d-17),45*phase(p,.06,.43));
      if(d){s.x+=dx/d*step;s.y+=dy/d*step;}
      if(dist(s,b)>17.001)return true;
      if(p>=.55)b.hp=Math.max(0,b.hp-14);
      if(live){
        s.frame=api.cel(s,p,.55,false);
        if(p>=.55&&p<.80)fx.push(()=>sheet(api,'hit',phase(p,.55,.80),b.body));
      }
      return true;
    }
    if(word==='腹纹水弹'){
      if(d>120)return true;
      const hit=.60,wet=s.weatherRain||s.wetUntil>start+dt*.25;
      const splash=wet&&foes(actors).filter(e=>e!==b&&dist(e,b)<=35).sort((l,r)=>dist(l,b)-dist(r,b))[0];
      if(p>=hit)b.hp=Math.max(0,b.hp-14);
      if(splash&&p>=.83)splash.hp=Math.max(0,splash.hp-8);
      if(live){
        s.frame=api.cel(s,p,.25,false);
        fx.push(()=>{
          const src=belly(s),dst=b.body;
          if(p>=.25&&p<hit){
            const u=phase(p,.25,hit);sheet(api,'orb',u,[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u]);
          }
          if(p>=hit&&p<.79)sheet(api,'hit',phase(p,hit,.79),dst);
          if(splash&&p>=hit&&p<.83){
            const u=phase(p,hit,.83);sheet(api,'bounce',u,[dst[0]+(splash.body[0]-dst[0])*u,dst[1]+(splash.body[1]-dst[1])*u-3*Math.sin(Math.PI*u)]);
          }
          if(splash&&p>=.83)sheet(api,'hit',phase(p,.83,1),splash.body);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
