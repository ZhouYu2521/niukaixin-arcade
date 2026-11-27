// Actor geometry comes from the original PMD sheets. All silk and shell light
// is composited from the exported pixelfx animation cells.
const metapodArt=(()=>{
  const clamp=x=>Math.min(1,Math.max(0,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/metapod-'+name+'.png');
    if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(t)),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*96,Math.floor(f/5)*72,96,72,-48,-46,96,72);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,A,F}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:115,y:108,face:1});
    Object.assign(E,{x:plan.branch&&plan.slot!=='basic'?214:154,y:108,face:-1});
    if(plan.branch&&plan.slot==='skill')Object.assign(S,{x:87,y:96});
    if(A){
      Object.assign(S,{x:125,y:112});
      Object.assign(A,{x:151,y:106,face:1});Object.assign(E,{x:182,y:106});
    }
    if(F)Object.assign(F,{x:81,y:97,face:1});
  }
  function ground(actors,time,api){
    const web=actors.S.silkField;
    if(web)sheet(api,web.grow<1?'web':'woven',web.grow<1?web.grow:(time%1000)/1000,web.x,web.y);
  }
  function status(actors,time,api){
    const s=actors.S,cycle=(time%900)/900,ally=actors[s.guarded];
    if(ally)sheet(api,'brooch',cycle,ally.body[0]-6,ally.body[1]-4);
    if(s.cocoonHardened){
      const g=moveAnchors[11][1][s.frame];
      sheet(api,'shell',cycle,s.spriteX,s.y-g[3],s.face);
    }
    for(const a of Object.values(actors))if(a.silkSlow)
      sheet(api,'snare',cycle,a.body[0],a.y-1,a.face);
  }
  function nearest(s,actors){
    const candidates=['A','F'].map(key=>actors[key]).filter(Boolean)
      .map(ally=>[Math.hypot(ally.x-s.x,ally.y-s.y),ally]);
    candidates.sort((a,b)=>a[0]-b[0]);
    return candidates[0]?.[0]<=60?candidates[0][1]:null;
  }
  function hitFx(api,target,dir,t){
    const x=dir>0?target.bounds[0]+2:target.bounds[2]-2;
    sheet(api,'shock',t,x,target.body[1],dir);
  }
  function incoming(actors,a,b,p,live,fx,api){
    const s=actors.S,dir=Math.sign(b.x-a.x)||1,hit=.52;
    if(s.guardActive)s.guarded=nearest(s,actors)?.key;
    const guard=b.key===s.guarded;
    const raw=16,transfer=guard?7:0;
    // Split the incoming attack first. The transferred amount goes through
    // the cocoon's own defense instead of using the protected ally's defense.
    const allyDamage=b.cocoonHardened?7:raw-transfer;
    const cocoonDamage=Math.round(transfer*(4/7));
    if(p>=hit){
      b.hp=Math.max(0,b.hp-allyDamage);
      if(guard)s.hp=Math.max(0,s.hp-cocoonDamage);
    }
    if(!live)return;
    const old=a.x,contact=b.x-dir*22;
    a.x=mix(old,contact,phase(p,.14,hit)*(1-phase(p,.59,.91)));
    a.face=dir;a.walk=Math.abs(a.x-old);
    fx.push(()=>{
      if(p>=hit&&p<=.88){
        const q=phase(p,hit,.88);hitFx(api,b,dir,.09+.91*q);
        if(guard){
          sheet(api,'relay',Math.min(1,q*1.65),b.body[0]-3,b.body[1],Math.sign(s.x-b.x));
          sheet(api,'shock',.15+.85*q,s.body[0]+5,s.body[1],dir);
        }
      }
    });
  }
  function strike(a,b,swing,p,live,fx,plan,api){
    const hit=.57,dir=Math.sign(b.x-a.x)||1;
    const start=a.x,reach=b.x-dir*24,from=reach-dir*22;
    if(p>=hit){b.hp=Math.max(0,b.hp-14);if(plan.branch)b.silkSlow=true;}
    a.x=mix(start,from,phase(p,0,.20))+dir*22*phase(p,.26,hit);a.face=dir;
    if(!live)return;
    if(p<.20&&Math.abs(start-from)>2){a.walk=Math.abs(start-a.x);return;}
    const q=phase(p,.26,hit);
    a.frame=p<.28?47:p<.43?46:p<.66?49:p<.81?48:0;
    if(swing){
      a.flying=Math.round(3*Math.cos(Math.PI*q)**2*Math.sin(Math.PI*phase(p,.10,.79)));
      if(p>=.16&&p<.72)fx.push(()=>{
        sheet(api,'filament',q,a.body[0],a.bounds[1]+2,dir);
      });
    }
    if(p>=hit&&p<.86)fx.push(()=>hitFx(api,b,dir,.1+.9*phase(p,hit,.86)));
  }
  function walk(a,actors,word,p,live){
    const web=actors.S.silkField;
    const start=a.x,dir=-1;
    if(!web){
      const amount=word==='缓行'?8:Math.max(0,start-actors.S.x-43);
      a.x=start+dir*amount*p;
    }else{
      const dy=a.y-web.y;
      const halfChord=Math.sqrt(Math.max(0,web.radius**2-dy**2));
      const edge=web.x+halfChord,exit=web.x-halfChord;
      // Spend time at normal speed until the leading edge, slow inside the
      // field, then accelerate again on the far side without a new event.
      let distance=p*(word==='穿网'?120:word==='离网'?48:48);
      const before=Math.min(distance,Math.max(0,start-edge));
      let pos=before>0&&before<distance?edge:start-before;distance-=before;
      if(pos>exit&&pos<=edge&&distance>0){
        const inside=Math.min(pos-exit,distance*.45);
        pos-=inside;distance-=inside/.45;
      }
      a.x=pos-Math.max(0,distance);
      a.silkSlow=halfChord>0&&Math.hypot(a.x-web.x,dy)<web.radius;
    }
    a.face=dir;if(live)a.walk=Math.abs(a.x-start);
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==11)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '守后':return true;
      case '@贴壳':s.guardActive=true;s.guarded=nearest(s,actors)?.key;return true;
      case '@硬化':s.cocoonHardened=p>.29;if(s.cocoonHardened)s.frame=36;return true;
      case '清':a.cocoonHardened=false;a.frame=null;a.silkSlow=false;return true;
      case '撞击':incoming(actors,a,b,p,live,fx,api);return true;
      case '壳撞':case '摇摆撞':case '茧丝荡击':
        strike(a,b,word!=='壳撞',p,live,fx,plan,api);return true;
      case '@拖丝':return true;
      case '前进':case '缓行':case '穿网':case '离网':
        walk(a,actors,word,p,live);return true;
      case '地网':
        if(p>=.20)a.silkField={x:158,y:108,radius:40,grow:phase(p,.20,.89)};
        if(live)a.frame=p<.15?0:p<.60?9:0;
        return true;
    }
    return false;
  }
  return {layout,ground,status,apply};
})();
