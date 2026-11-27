// 喷火龙两条图鉴分支。舞台逐拍重建状态，光效图集由 pixelfx 离线渲染。
const charizardArt=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ramp=(p,first,last)=>clamp((p-first)/(last-first));
  const lerp=(a,b,p)=>a+(b-a)*p;
  function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
    if(t<0||t>1)return;
    const im=api.image('move-art/charizard-'+name+'.png');
    if(!im.naturalWidth)return;
    const frame=Math.round(t*25),layers=api.layers;
    layers.save();
    layers.translate(Math.round(x),Math.round(y));
    layers.transform(sx,slope,0,sy,0,0);
    const [w,h,ox,oy]=name==='wave'?[192,216,24,112]:[172,100,36,57];
    const cols=Math.round(im.naturalWidth/w);
    layers.sprite(im,frame%cols*w,Math.floor(frame/cols)*h,w,h,-ox,-oy,w,h);
    layers.restore();
  }
  function layout(actors,plan){
    if(plan.mon.id!==6)return;
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors))a.cleanHud=true;
    S.charizardBlazeRoute=plan.branch===1;
    if(plan.branch===0&&plan.slot==='trait'){
      Object.assign(S,{x:88,y:109});Object.assign(E,{x:156,y:109});
      Object.assign(B,{x:175,y:102});
    }else if(plan.branch===0&&plan.slot==='skill'){
      Object.assign(S,{x:103,y:106});Object.assign(E,{x:147,y:106});
      Object.assign(B,{id:150,x:213,y:108});
    }else if(plan.branch===1&&plan.slot==='skill'){
      Object.assign(S,{x:81,y:106});Object.assign(E,{x:156,y:108});
      Object.assign(B,{x:179,y:86});Object.assign(C,{x:194,y:122});
    }
  }
  function paintActor(a,time,api){
    if(a.id!==6||!a.body)return;
    const t=(time%780)/780;
    if(a.charizardWingReady)sheet(api,'wing-ready',t,a.body[0]-6*a.face,a.body[1]-4,a.face);
    if(a.charizardBlazeRoute&&a.hp<100/3){
      const f=a.frame,stretched=f>=38&&f<=45||f>=49&&f<=56;
      const x=a.face>0?a.bounds[0]+2:a.bounds[2]-2;
      sheet(api,'blaze',t,x,a.bounds[3]-(stretched?8:16),a.face);
    }
  }
  function damage(target,amount){target.hp=Math.max(0,target.hp-amount);}
  function hitPose(target,p,hit){
    if(p>=hit&&p<hit+.14)target.hit=ramp(p,hit,hit+.14);
  }
  function approach(a,b,p,gap){
    const dir=Math.sign(b.x-a.x)||a.face;
    const travel=Math.max(0,Math.abs(b.x-a.x)-gap);
    a.x+=dir*travel*p;
    a.y=lerp(a.y,b.y,p);
    a.face=dir;
    return travel;
  }
  function wing(a,b,p,live,fx,api){
    const hit=.52;
    const close=ramp(p,0,.27),distance=approach(a,b,close,26);
    // Record readiness before spending it: the neighbouring target resolves in the same beat.
    a.charizardSweep=a.charizardWingReady===true;
    if(p>=hit){
      damage(b,14);
      a.charizardWingReady=false;
    }
    if(!live)return;
    if(close<1&&distance>4){a.walk=distance*close;return;}
    const poses=[24,25,26,27,20,24],keys=[.28,.34,.40,.46,.54,.77];
    a.frame=poses[Math.max(0,keys.filter(t=>p>=t).length-1)];
    hitPose(b,p,hit);
    fx.push(()=>{
      const edge=a.face>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,'slash',p,edge-a.face*22,b.body[1],a.face);
    });
  }
  function grab(a,b,p,live,fx,api,boss){
    const hit=.72,close=ramp(p,0,.23),distance=approach(a,b,close,boss?18:12);
    const ascend=ramp(p,.23,.51),drop=ramp(p,.53,hit);
    const lift=(boss?23:38)*ascend*(1-drop*drop);
    a.flying=lift;
    if(!boss)b.flying=lift+9*Math.sin(Math.PI*ramp(p,.23,hit));
    if(p>=hit)damage(b,boss?20:18);
    if(!live)return;
    if(close<1&&distance>5)a.walk=distance*close;
    else if(p<.24)a.frame=24;
    else if(p<.48)a.frame=26;
    else if(p<.62)a.frame=27;
    else if(p<.80)a.frame=20;
    else a.frame=24;
    if(!boss&&p>.25&&p<hit)b.frame=16;
    hitPose(b,p,hit);
    if(p>=hit)fx.push(()=>sheet(api,'slam',.025+.975*ramp(p,hit,1),b.x,b.y,boss?1.18:.94,boss?1.15:.94));
  }
  function flame(a,b,p,live,fx,api,amount){
    const boosted=a.hp<100/3;
    const hits=[.39,.56,.73];
    const count=hits.filter(t=>p>=t).length;
    damage(b,Math.round(amount*count/3));
    if(!live)return;
    a.face=Math.sign(b.x-a.x)||1;
    if(p>.15&&p<.78)a.frame=49;
    else a.frame=api.cel(a,p,.16,false);
    hits.forEach(t=>hitPose(b,p,t));
    fx.push(()=>{
      const mouthX=a.head[0]+4*a.face,mouthY=a.head[1]+2;
      const endX=a.face>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,boosted?'blaze-jet':'jet',p,mouthX,mouthY,(endX-mouthX)/96,1,(b.body[1]-mouthY)/96);
    });
  }
  function heatWave(actors,b,p,live,fx,api){
    const a=actors.S,dx=(b.x-a.x)*a.face,dy=b.y-a.y;
    if(b===actors.E&&live){
      const keys=[0,.12,.20,.27,.34,.51,.77],poses=[24,25,26,27,20,10,24];
      a.frame=poses[keys.filter(t=>p>=t).length-1];
      fx.push(()=>sheet(api,'wave',p,a.x,a.y-13,a.face));
    }
    const radial=Math.hypot(dx,dy);
    if(dx<=0||Math.abs(Math.atan2(dy,dx))>35*Math.PI/180||radial>150)return;
    // Invert the exported flame front's easing so each target is hit as the crest arrives.
    const fraction=clamp(radial/150);
    const hit=.22+.65*(.5-Math.sin(Math.asin(1-2*fraction)/3));
    if(p>=hit)damage(b,14);
    if(live)hitPose(b,p,hit);
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==6)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to];
    if(word==='='){a.hp=n;return true;}
    if(word==='前进'){
      const step=ramp(p,.03,.95),d=42*step;a.x+=a.face*d;
      if(live)a.walk=d;
      a.charizardMoved=step===1;
      return true;
    }
    if(word==='@掠翼'){a.charizardWingReady=a.charizardMoved;return true;}
    if(word==='清'){a.charizardWingReady=false;a.charizardSweep=false;return true;}
    if(word==='翼斩'||word==='掠翼斩'){wing(a,b,p,live,fx,api);return true;}
    if(word==='邻翼斩'){
      const main=actors.E;
      if(!a.charizardSweep||b===main||Math.hypot(b.x-main.x,b.y-main.y)>35)return true;
      if(p>=.57)damage(b,14);
      if(live){hitPose(b,p,.57);fx.push(()=>sheet(api,'slash',p-.05,b.body[0]-a.face*15,b.body[1],.69*a.face,.68));}
      return true;
    }
    if(word==='变'){a.id=n;return true;}
    if(word==='@首领'){a.charizardBoss=true;return true;}
    if(word==='抓投'||word==='落地重击'){grab(a,b,p,live,fx,api,Boolean(b.charizardBoss));return true;}
    if(word==='@猛火')return true;
    if(word==='火流'||word==='持续火流'){
      const base=word==='持续火流'?18:16;
      // The score's two preview hits are 16 and 32. The health threshold decides which is active.
      flame(a,b,p,live,fx,api,a.hp<100/3?base*2:base);return true;
    }
    if(word==='热浪'){heatWave(actors,b,p,live,fx,api);return true;}
    if(word==='冲撞'){
      const start=a.x,dir=Math.sign(b.x-start)||-1;
      const rush=ramp(p,.10,.48)*(1-ramp(p,.55,.97));
      a.x=lerp(start,b.x-dir*20,rush);a.face=dir;
      if(p>=.48)damage(b,n);
      if(live){
        a.frame=api.cel(a,p,.48,false);hitPose(b,p,.48);
        if(p>=.48&&p<.72)fx.push(()=>sheet(api,'slam',.06+ramp(p,.48,.72)*.84,b.x-dir*8,b.body[1],.45,.50));
      }
      return true;
    }
    return false;
  }
  return {layout,paintActor,apply};
})();
