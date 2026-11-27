const wigglytuffArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,name,p,pt,dir=1,to=null){
    const im=api.image('move-art/wigglytuff-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));
    if(to)layers.transform((to[0]-pt[0])/96,(to[1]-pt[1])/96,0,1,0,0);else layers.scale(dir,1);
    layers.sprite(im,i%6*180,Math.floor(i/6)*204,180,204,-14,-102,180,204);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:110,y:104,face:1,softBody:!!plan.branch});
    Object.assign(E,{x:plan.branch?148:191,y:102,face:-1});
    if(B)Object.assign(B,{x:211,y:110,face:-1});
    if(C)Object.assign(C,{x:236,y:105,face:-1});
    if(plan.branch===0&&plan.slot==='skill'){
      Object.assign(E,{x:204,y:101});Object.assign(B,{x:168,y:126});Object.assign(C,{x:120,y:131});
    }
    if(plan.branch&&A){
      Object.assign(A,{x:81,y:103,face:1});
      Object.assign(B,{x:40,y:103,face:1});
      E.x=183;E.y=99;
    }
  }
  const behind=(s,a)=>alive(s)&&alive(a)&&(a.x-s.x)*s.face<0&&dist(s,a)<=60;
  function status(actors,time,api){
    const s=actors.S;
    if(s.softBody)for(const a of [actors.A,actors.F])if(behind(s,a))sheet(api,'buffer',time%800/800,[a.body[0]+5*s.face,a.body[1]],-s.face);
  }
  function impact(b,amount,when,p,live,fx,api){
    if(p<when)return;
    b.hp=Math.max(0,b.hp-amount);
    if(live&&p<when+.20){b.hit=phase(p,when,when+.20);fx.push(()=>sheet(api,'touch',b.hit,b.body));}
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to}=event,a=actors[from],b=actors[to],s=actors.S;
    if(word==='=')return false;
    if(word==='守位')return true;
    if(word==='移出'){
      a.x+=49*phase(p,.08,.83);if(live){a.walk=49*p;a.face=1;}return true;
    }
    if(word==='强音'){
      // Fix the aim before checking the cone: one fleeing enemy must not cancel sound striking its neighbours.
      const axis=s.face,limit=Math.cos(37.5*Math.PI/180);
      if(live){s.frame=api.cel(s,p,.22,true);fx.push(()=>sheet(api,'cone',p,s.head,axis));}
      for(const e of enemies(actors)){
        const dx=e.x-s.x,d=dist(s,e);if(d>150||(d>0&&dx*axis/d<limit))continue;
        impact(e,18,.19+.55*d/150,p,live,fx,api);
      }
      return true;
    }
    if(!alive(a)||!alive(b))return true;
    const d=dist(a,b),dir=Math.sign(b.x-a.x)||a.face;
    if(word==='轮唱'){
      if(d>145)return true;
      s.face=dir;const hit=.58;
      const echo=enemies(actors).filter(e=>e!==b&&dist(e,b)<=35).sort((l,r)=>dist(l,b)-dist(r,b))[0];
      impact(b,14,hit,p,live,fx,api);
      if(echo)impact(echo,8,.81,p,live,fx,api);
      if(live){
        s.frame=api.cel(s,p,.24,false);
        fx.push(()=>{
          sheet(api,'voice',p,s.head,dir,b.body);
          if(echo&&p>=hit)sheet(api,'voice',phase(p,hit,.98),b.body,dir,echo.body);
        });
      }
      return true;
    }
    if(word==='箭'||word==='拍打'){
      const ranged=word==='箭',when=ranged?.58:.54;
      if(!ranged&&d>55)return true;
      const guard=ranged&&behind(s,b)&&(a.x-s.x)*s.face>0;
      if(guard&&p>=when)s.hp=Math.max(0,s.hp-8);
      impact(b,guard?12:20,when,p,live,fx,api);
      if(live){
        a.face=dir;a.frame=api.cel(a,p,.25,false);
        if(ranged)fx.push(()=>sheet(api,'arrow',p,a.head,dir,b.body));
        else if(d){
          const step=Math.max(0,d-17)*Math.sin(Math.PI*phase(p,.16,.9));
          a.x+=(b.x-a.x)/d*step;a.y+=(b.y-a.y)/d*step;
        }
        if(guard&&p>=when&&p<.9)fx.push(()=>{
          const u=phase(p,when,.9);sheet(api,'share',u,s.body,-s.face);sheet(api,'share',u,b.body,-s.face);
        });
      }
      return true;
    }
    if(word==='汲血吻'){
      if(d>100)return true;
      const loss=Math.min(20,b.hp);
      if(p>=.64)b.hp-=loss;
      if(p>=.86)s.hp=Math.min(100,s.hp+loss*.5);
      if(live){
        s.face=dir;s.frame=api.cel(s,p,.25,true);
        fx.push(()=>{
          sheet(api,'kiss',p,s.head,dir,b.body);
          if(p>=.64&&p<.88)sheet(api,'kiss',.20+.45*phase(p,.64,.87),b.body,-dir,s.body);
          if(p>=.86)sheet(api,'touch',phase(p,.86,1),s.body);
        });
      }
      return true;
    }
    if(word==='三掌'){
      if(d>55)return true;
      const travel=Math.max(0,d-17)*phase(p,.06,.25);
      if(d){s.x+=(b.x-s.x)/d*travel;s.y+=(b.y-s.y)/d*travel;}
      s.face=dir;
      for(const hit of [.34,.55,.76])impact(b,6,hit,p,live,fx,api);
      if(live){const u=phase(p,.12,.85)*3;s.frame=api.cel(s,u%1,.60,false);}
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
