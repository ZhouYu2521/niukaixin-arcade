// PMD Jab and Attack supply two different forelimb poses and a low abdomen-first sting.
const beedrillArt=(()=>{
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ramp=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,p)=>a+(b-a)*p;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(b=>b&&b.hp>0);
  function sheet(api,name,t,x,y,sx=1,sy=1){
    if(t<0||t>1)return;
    const im=api.image('move-art/beedrill-'+name+'.png');if(!im.naturalWidth)return;
    const w=96,h=72,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
    layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-52,-43,w,h);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B}=actors;
    if(plan.branch===0&&plan.slot==='trait'){
      Object.assign(S,{x:148,y:107});Object.assign(E,{x:177,y:101});
      Object.assign(B,{id:E.id,x:122,y:121});
    }else if(plan.branch===1&&plan.slot==='trait'){
      Object.assign(S,{x:77,y:103});Object.assign(E,{x:109,y:103});Object.assign(B,{x:210,y:110});
      actors.C={...B,id:27,key:'C',x:270,y:94};
    }else if(plan.branch===1&&plan.slot==='basic'){
      Object.assign(S,{x:84,y:104});Object.assign(E,{x:119,y:104});
      actors.B={...E,id:16,key:'B',x:210,y:110};
    }else if(plan.branch===1&&plan.slot==='skill'){
      Object.assign(S,{x:143,y:109});Object.assign(E,{x:169,y:109});
      actors.B={...E,id:16,key:'B',x:102,y:98};
      actors.C={...E,id:27,key:'C',hp:8,x:249,y:111};
    }else if(plan.slot==='skill'){
      Object.assign(S,{x:113,y:105});Object.assign(E,{x:145,y:106});
    }
    for(const a of Object.values(actors))a.cleanHud=true;
  }
  function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
  function close(a,b,p,gap){
    const dir=Math.sign(b.x-a.x)||a.face;
    const travel=Math.max(0,Math.abs(b.x-a.x)-gap);
    a.beeGait=Math.hypot(travel,b.y-a.y)*p;
    a.x+=dir*travel*p;a.y=mix(a.y,b.y,p);a.face=dir;
  }
  function edge(dir,b,dy=0){
    if(!b.bounds)return [b.x-dir*6,b.y-8+dy];
    return [dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]+dy];
  }
  function hit(a,b,p,live,fx,api,at,amount,mode,dy=0){
    if(p>=at){
      b.hp=Math.max(0,b.hp-amount);
      if(live&&p<at+.13)b.hit=ramp(p,at,at+.13);
    }
    if(live&&p>=at-.04&&p<at+.18){
      const dir=a.face;
      fx.push(()=>sheet(api,mode,ramp(p,at-.04,at+.18),...edge(dir,b,dy),dir));
    }
  }
  function twin(a,b,p,live,fx,api,base){
    close(a,b,ramp(p,.01,.28),20);
    if(live){
      const keys=[0,.18,.29,.36,.43,.51,.57,.65,.74,.84],frames=[36,38,40,41,42,48,50,53,54,59];
      pose(a,frames[keys.filter(t=>p>=t).length-1]);
      if(p<.28&&a.beeGait>0){a.walk=a.beeGait;a.spriteOffsetX=0;}
    }
    const unit=b.beePoison?10:base;
    hit(a,b,p,live,fx,api,.36,unit,'upper',-3);
    hit(a,b,p,live,fx,api,.65,unit,'lower',2);
  }
  function sting(actors,b,p,live,fx,api,kind){
    if(!b||b.hp<=0)return;
    const a=actors.S;
    const tail=kind==='tail',fatal=kind==='fatal',at=fatal?.5:.46;
    close(a,b,ramp(p,0,.31),tail?13:20);
    if(live){
      const keys=[0,.12,.26,.36,.45,.65,.82],frames=tail?[24,39,40,42,43,44,45]:[47,48,49,51,53,54,59];
      pose(a,frames[keys.filter(t=>p>=t).length-1]);
      if(p<.31&&a.beeGait>0){a.walk=a.beeGait;a.spriteOffsetX=0;}
      if(tail)a.flying=7*Math.sin(Math.PI*ramp(p,.22,.77));
    }
    hit(a,b,p,live,fx,api,at,fatal?22:tail?14:a.beeBoost?16:12,tail?'venom':fatal?'lower':'upper',tail?2:0);
    if(tail&&p>=at)b.beePoison=true;
    if(b.hp===0&&p>=at){
      a.beeKnockout=true;
      if(fatal)a.beeBoost=true;
      if(p>=at+.12)b.hidden=true;
      if(!tail)chase(actors,p,at,live,fx,api);
    }
    if(fatal&&live&&p>=at&&p<at+.45&&a.beeBoost)fx.push(()=>sheet(api,'flare',ramp(p,at,at+.45),...a.body));
  }
  function chase(actors,p,at,live,fx,api){
    const a=actors.S;
    if(p<at)return;
    const target=foes(actors).sort((b,c)=>dist(a,b)-dist(a,c))[0];
    if(!target)return;
    const u=ramp(p,at,.90);
    close(a,target,u*u*(3-2*u),23);
    if(live&&u<1){a.walk=a.beeGait;a.spriteOffsetX=0;fx.push(()=>sheet(api,'wake',u,...a.body,a.face));}
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==15)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to];
    if(word==='='){a.hp=n;return true;}
    if(word==='@预置中毒'||word==='@中毒'){a.beePoison=true;return true;}
    if(word==='双针'||word==='左右连针'){twin(a,b,p,live,fx,api,word==='双针'?6:7);return true;}
    if(word==='尾针刺'){sting(actors,b,p,live,fx,api,'tail');return true;}
    if(word==='致命针刺'){
      const target=foes(actors).filter(t=>dist(a,t)<=45).sort((x,y)=>x.hp-y.hp||dist(a,x)-dist(a,y))[0];
      if(target)sting(actors,target,p,live,fx,api,'fatal');
      return true;
    }
    if(word==='突刺'||word==='极速突刺'||word==='普通突刺'){sting(actors,b,p,live,fx,api,'jab');return true;}
    if(word==='扑袭')return true;
    if(word==='@攻击升一级')return true;
    return false;
  }
  function status(actors,time,api){
    for(const a of Object.values(actors)){
      if(!a.body||a.hidden)continue;
      const p=(time%850)/850;
      if(a.beeBoost)sheet(api,'tempered',p,a.hand[0],a.hand[1],a.face);
    }
  }
  return {layout,apply,status};
})();
