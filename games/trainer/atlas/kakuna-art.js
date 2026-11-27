// One clock drives original PMD poses, pixelfx sheets and damage resolution.
const kakunaArt=(()=>{
  const phase=(p,start,end)=>Math.max(0,Math.min(1,(p-start)/(end-start)));
  const lerp=(a,b,q)=>a+(b-a)*q;
  const period=1600,layerHp=7;
  function sheet(api,name,t,x,y,face=1){
    const im=api.image('move-art/kakuna-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*Math.max(0,Math.min(1,t))),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(face,1);
    layers.sprite(im,(f%5)*80,Math.floor(f/5)*64,80,64,-40,-38,80,64);layers.restore();
  }
  function layout(actors,plan){
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(actors.S,{x:124,y:108,face:1});
    Object.assign(actors.E,{x:plan.branch&&plan.slot==='skill'?164:157,y:108,face:-1});
  }
  function status(actors,time,api){
    const {S,E}=actors,cycle=time%900/900;
    if(S.ironSkin){
      const g=moveAnchors[14][1][S.frame];
      sheet(api,'armor',cycle,S.spriteX,S.y-g[3],S.face);
    }
    if(S.shellShield>0)sheet(api,'plates',cycle,S.body[0],S.body[1]);
    if(E.venomSilk)sheet(api,'winding',cycle,E.body[0],E.body[1],E.face);
  }
  function advanceStill(s,ms){
    if(s.stillX!==s.x||s.stillY!==s.y||s.walk!==undefined){
      s.stillX=s.x;s.stillY=s.y;s.stillTime=0;
    }
    if(s.walk!==undefined)return;
    const total=(s.stillTime||0)+ms;
    s.shellShield=(s.shellShield||0)+Math.floor(total/period)*layerHp;
    s.stillTime=total%period;
  }
  function strike(a,b,word,p,live,fx,api){
    const dir=Math.sign(b.x-a.x)||1,hit=.52,needle=word!=='角顶',proc=word==='残针命中';
    const old=a.x,rest=b.x-dir*(needle?36:31);
    a.x=lerp(old,rest,phase(p,0,.23));a.face=dir;
    if(p>=hit){b.hp=Math.max(0,b.hp-14);if(proc)b.residualPoison=true;}
    if(!live)return;
    // Use the clean shell-point PMD frames. The later Attack frames bake in a blue slash.
    a.frame=p<.12?46:p<.31?(needle?47:49):p<.44?53:p<.63?(needle?57:54):p<.79?48:0;
    a.x+=dir*(needle?1:10)*phase(p,.39,hit)*(1-phase(p,.61,.84));
    if(p>=hit&&p<hit+.34)fx.push(()=>{
      const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,needle?'pierce':'bash',.10+.90*phase(p,hit,hit+.34),x,b.body[1],dir);
    });
  }
  function receive(a,b,p,live,fx,api,amount,withGuard,dt){
    const hit=.53,dir=Math.sign(b.x-a.x)||1;
    if(withGuard)advanceStill(b,Math.min(hit,p)*dt);
    let consumed=0;
    if(p>=hit){
      consumed=Math.min(b.shellShield||0,amount);
      b.shellShield=(b.shellShield||0)-consumed;
      b.hp=Math.max(0,b.hp-(amount-consumed));
      if(withGuard)advanceStill(b,(p-hit)*dt);
    }
    if(!live)return;
    const old=a.x,reach=b.x-dir*21;
    a.x=lerp(old,reach,phase(p,.23,hit)*(1-phase(p,.56,.85)));
    a.face=dir;a.walk=Math.abs(old-a.x);
    if(p>=hit&&p<hit+.36)fx.push(()=>{
      const q=phase(p,hit,hit+.36);
      if(consumed>0)sheet(api,'fracture',q,b.body[0],b.body[1]);
      const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,'bash',.1+.9*q,x,b.body[1],dir);
    });
  }
  function cast(a,b,p,live,fx,api){
    if(Math.hypot(b.x-a.x,b.y-a.y)>110)return;
    const dir=Math.sign(b.x-a.x)||1,start=.28,hit=.63;
    if(p>=hit)b.venomSilk=true;
    if(!live)return;
    a.face=dir;a.frame=p<.14?0:p<.31?36:p<.53?38:0;
    if(p>=start&&p<hit)fx.push(()=>{
      const u=phase(p,start,hit);
      const x=lerp(a.head[0],b.body[0],u),y=lerp(a.head[1],b.body[1],u)-2*Math.sin(Math.PI*u);
      sheet(api,'cast',u,x,y,dir);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==14)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '站定':
        advanceStill(a,p*dt);
        if(live&&a.stillTime<230&&(a.shellShield||0)>0)
          fx.push(()=>sheet(api,'rise',a.stillTime/230,a.body[0],a.y));
        return true;
      case '@铁壁':s.ironSkin=p>=.22;if(s.ironSkin)s.frame=36;return true;
      case '清':a.ironSkin=false;a.venomSilk=false;if(a.residualPoison)poisonVisual.clear(a,a.beatStart);a.frame=null;return true;
      case '冲撞':receive(a,b,p,live,fx,api,n??7,true,dt);return true;
      case '敌壳撞':receive(a,b,p,live,fx,api,b.ironSkin?5:15,false,dt);return true;
      case '连续普攻':{
        const interval=a.venomSilk?1450:930;
        const elapsed=p*dt,completed=Math.floor(elapsed/interval);
        b.hp=Math.max(0,b.hp-completed*9);
        receive(a,b,(elapsed%interval)/interval,live,fx,api,9,false,interval);
        return true;
      }
      case '角顶':case '针刺':case '残针命中':strike(a,b,word,p,live,fx,api);return true;
      case '毒丝缚':cast(a,b,p,live,fx,api);return true;
      case '毒伤':
        if(a.residualPoison&&p>=.44){
          a.hp=Math.max(0,a.hp-(n??5));
          a.poisonTickAt=a.beatStart+.44*dt;
        }
        return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
