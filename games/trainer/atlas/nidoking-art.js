const nidokingArt=(()=>{
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(e=>e&&!e.hidden&&e.hp>0);
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  function sheet(api,name,p,x,y,face=1){
    const im=api.image('move-art/nidoking-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(face,1);
    layers.sprite(im,i%5*176,Math.floor(i/5)*112,176,112,-88,-68,176,112);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:plan.branch?118:plan.slot==='skill'?107:94,y:104,face:1});Object.assign(E,{x:149,y:101,face:-1});
    if(B)Object.assign(B,{x:plan.branch?155:151,y:115,face:-1});
    if(!plan.branch&&plan.slot==='trait'){E.maxHp=100;B.maxHp=200;}
    if(!plan.branch&&plan.slot==='skill'){B.id=150;B.boss=true;}
    if(plan.branch){
      if(plan.slot==='skill'){
        S.x=153;Object.assign(E,{x:111,y:98});Object.assign(B,{x:202,y:111});C.x=242;
      }else{
        E.x=192;E.y=98;if(B){B.x=212;B.y=106;}
        if(C){C.x=251;C.y=103;}
      }
    }
  }
  function ground(actors,t,api){
    const g=actors.S.kingGround;if(g)sheet(api,g.name,g.p,g.x,g.y);
  }
  function hit(b,p,when,amount,live,fx,api,kind){
    if(p<when)return;
    b.hp=Math.max(0,b.hp-amount);
    if(live&&p<when+.22){
      const u=phase(p,when,when+.22);b.hit=u;fx.push(()=>sheet(api,kind,u,...b.body));
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,to}=event,s=actors.S,b=actors[to];
    if(word==='守位')return true;
    if(word==='=')return false;
    if(word==='震地'){
      if(live){
        s.frame=p<.15?0:p<.33?39:p<.51?45:p<.68?51:0;
        if(p>=.32)s.kingGround={name:'quake',p:phase(p,.32,.96),x:s.x,y:s.y};
      }
      for(const e of enemies(actors)){
        const d=range(s,e);if(d>75)continue;
        const u=.5-Math.sin(Math.asin(1-2*d/75)/3);
        const when=.32+.64*(.12+.57*u);
        hit(e,p,when,18,live,fx,api,'hit');
      }
      return true;
    }
    if(!b||b.hp<=0||b.hidden)return true;
    const d=range(s,b),dir=Math.sign(b.x-s.x)||s.face;
    if(word==='重拳'||word==='巨角'){
      const punch=word==='重拳',max=punch?60:45;if(d>max)return true;
      const remaining=e=>e.hp*(e.maxHp??100)/100;
      const heavy=punch&&enemies(actors).filter(e=>range(s,e)<=60).every(e=>remaining(e)<=remaining(b));
      s.face=dir;
      const reach=25,step=phase(p,.04,.38),travel=Math.max(0,d-reach);
      if(d){s.x+=(b.x-s.x)/d*travel*step;s.y+=(b.y-s.y)/d*travel*step;}
      const when=.54;
      hit(b,p,when,punch?(heavy?22:14):(b.boss?24:16),live,fx,api,punch?'hit':'horn');
      if(!punch&&!b.boss&&p>=when&&p<=.91)b.flying=24*Math.sin(Math.PI*phase(p,when,.91));
      if(live){
        if(step>0&&step<1&&travel>0)s.walk=travel*step;
        else if(p<.44){s.frame=0;s.spriteOffsetX=0;}
        else{s.frame=p<.48?50:p<.52?54:p<.67?(punch?57:55):62;s.spriteOffsetX=-s.face*moveAnchors[s.id][1][s.frame][4];}
        if(heavy&&p>.30&&p<.68)fx.push(()=>sheet(api,'fist',phase(p,.30,.68),...s.hand,dir));
      }
      return true;
    }
    if(word==='投石'){
      if(d>145)return true;
      s.face=dir;
      const release=.31,when=.63;
      const beside=enemies(actors).filter(e=>e!==b&&range(e,b)<=35).sort((l,r)=>range(l,b)-range(r,b))[0];
      hit(b,p,when,16,live,fx,api,'hit');
      if(beside)hit(beside,p,when+.08,8,live,fx,api,'hit');
      if(live){
        s.frame=p<.14?50:p<release?39:p<.6?45:0;
        if(p>=when)s.kingGround={name:'crack',p:phase(p,when,.97),x:b.x,y:b.y};
        if(p>=.14&&p<when)fx.push(()=>{
          const u=phase(p,release,when),hand=s.hand;
          const x=hand[0]+(b.body[0]-hand[0])*u,y=hand[1]+(b.body[1]-hand[1])*u-14*Math.sin(Math.PI*u);
          sheet(api,'rock',u,x,y,dir);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,ground,apply};
})();
