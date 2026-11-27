const jigglypuffArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function paint(api,kind,p,pt,to){
    const im=api.image('move-art/jigglypuff-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(p*25),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));
    if(to)layers.transform((to[0]-pt[0])/96,(to[1]-pt[1])/96,0,1,0,0);
    layers.sprite(im,f%4*124,Math.floor(f/4)*48,124,48,-12,-25,124,48);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,A}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:112,y:106,face:1,clock:0,airReady:!!plan.branch});
    Object.assign(E,{x:plan.branch?145:161,y:104,face:-1});
    if(B)Object.assign(B,{x:203,y:78,face:-1});
    if(A)Object.assign(A,{x:89,y:81,face:1});
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%750/750;
    if(s.airReady)paint(api,'air',cycle,s.body);
    if(s.defenseUntil>s.clock)paint(api,'shell',cycle,s.body);
    for(const e of [actors.E,actors.B,actors.C])if(alive(e)&&e.sleepUntil>s.clock)paint(api,'sleep',cycle,[e.body[0],e.bounds[1]-2]);
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to,n}=event,s=actors.S,a=actors[from],b=actors[to],start=s.clock;
    s.clock=start+p*dt;
    for(const enemy of [actors.E,actors.B,actors.C]){
      if(live&&alive(enemy)&&enemy.sleepUntil>s.clock)enemy.frame=28+Math.floor(s.clock/260)%4;
    }
    if(word==='守位'||word==='等候')return true;
    if(word==='盯住'){a.focus=to;return true;}
    if(word==='逼近'){
      const ally=actors.A;if(!alive(ally))return true;
      const dx=ally.x-a.x,dy=ally.y-a.y,step=.4*phase(p,.07,.83);
      a.x+=step*dx;a.y+=step*dy;a.chasing=step>0?ally.key:null;
      if(live){a.face=Math.sign(dx)||1;a.walk=step*Math.hypot(dx,dy);}
      return true;
    }
    if(word==='哼唱'||word==='唱歌'){
      const song=word==='唱歌',focusCounts=new Map();
      for(const ally of [actors.A,actors.F]){
        const enemy=actors[ally?.focus];
        if(alive(ally)&&alive(enemy)&&['E','B','C'].includes(enemy.key))
          focusCounts.set(enemy,(focusCounts.get(enemy)||0)+1);
      }
      const focus=[...focusCounts].sort((l,r)=>r[1]-l[1])[0]?.[0];
      const choices=[actors.E,actors.B,actors.C].filter(e=>alive(e)&&dist(s,e)<=(song?135:120)&&(!song||(!e.sleepImmune&&!(e.sleepUntil>s.clock))));
      let target;
      if(song)target=alive(focus)?choices.sort((l,r)=>dist(r,focus)-dist(l,focus))[0]:choices[0];
      else target=choices.find(e=>e.chasing&&alive(actors[e.chasing]))||(choices.includes(b)?b:choices[0]);
      if(!target)return true;
      if(p>=.58){
        if(song)target.sleepUntil=start+.58*dt+1550;
        else target.hp=Math.max(0,target.hp-14);
      }
      if(live){
        s.face=Math.sign(target.x-s.x)||1;s.frame=api.cel(s,p,.23,song);
        fx.push(()=>paint(api,song?'sing':'hum',p,[s.head[0]+2*s.face,s.head[1]+1],target.body));
        if(song&&p>=.58)target.frame=28+Math.floor(s.clock/260)%4;
        if(!song&&p>=.58&&p<.76)target.hit=phase(p,.58,.76);
      }
      return true;
    }
    if(word==='鼓圆'){
      if(p>=.46)s.defenseUntil=start+.46*dt+1650;
      if(live)s.round=p>=.25&&p<.84;
      return true;
    }
    if(word==='撞击'||word==='重拳'){
      if(!alive(a)||!alive(s)||dist(a,s)>55)return true;
      const power=n??16,when=.54,defense=s.defenseUntil>start+dt*when;
      const cushion=word==='重拳'&&s.airReady;
      if(p>=when){
        const reduced=(cushion?1/3:1)*(defense?7/16:1);
        s.hp=Math.max(0,s.hp-Math.round(power*reduced));
        if(cushion)s.airReady=false;
      }
      if(live){
        const dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy),step=Math.max(0,d-19)*Math.sin(Math.PI*phase(p,.21,.87));
        a.face=Math.sign(dx)||1;if(d){a.x+=dx/d*step;a.y+=dy/d*step;}
        a.frame=api.cel(a,p,when,false);
        if(p>=when&&p<.82){
          s.hit=phase(p,when,.82);
          fx.push(()=>paint(api,cushion?'absorb':'touch',phase(p,when,.82),s.body));
        }
      }
      return true;
    }
    if(word==='弹跳拍击'){
      if(!alive(b)||dist(s,b)>75)return true;
      const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy),u=phase(p,.15,.57),travel=Math.max(0,d-17);
      s.face=Math.sign(dx)||1;
      if(d){s.x+=dx/d*travel*u;s.y+=dy/d*travel*u;}
      if(p>=.57)b.hp=Math.max(0,b.hp-14);
      if(live){
        s.flying=13*Math.sin(Math.PI*u);s.frame=api.cel(s,p,.57,false);
        if(p>=.57&&p<.83)fx.push(()=>paint(api,'touch',phase(p,.57,.83),b.body));
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
