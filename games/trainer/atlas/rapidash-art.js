const rapidashArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,mode,p,pt,dir=1){
    const im=api.image('move-art/rapidash-'+mode+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64,c=api.layers;
    c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(dir,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-32,-26,64,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    const {S,E,B,C}=as;
    Object.assign(S,{x:87,y:106,fireMane:!!plan.branch,readyAt:0});
    Object.assign(E,{x:plan.branch?(plan.slot==='trait'?178:146):138,y:105});
    if(B)Object.assign(B,{x:plan.branch?192:plan.slot==='trait'?165:182,y:plan.branch?88:102});
    if(C)Object.assign(C,{x:205,y:114});
  }
  function status(as,t,api){
    const s=as.S,q=t%530/530;
    if(s.fireMane&&alive(s))sheet(api,'mane',q,[s.head[0]-8*s.face,s.head[1]+2],s.face);
    if(s.hasteEnd>s.ms)sheet(api,'speed',t%440/440,[s.body[0]-10*s.face,s.body[1]+3],s.face);
    for(const e of foes(as))if(e.burnTime!==undefined&&s.ms-e.burnTime<240)sheet(api,'burn',phase(s.ms-e.burnTime,0,240),[e.x,e.body[1]+3]);
  }
  function damage(a,n){const blocked=Math.min(n,a.shield||0);a.shield=(a.shield||0)-blocked;a.hp=Math.max(0,a.hp-(n-blocked));}
  function move(a,b,limit,stop){
    const d=dist(a,b),step=Math.min(limit,Math.max(0,d-stop));
    if(d){a.face=Math.sign(b.x-a.x)||a.face;a.x+=(b.x-a.x)*step/d;a.y+=(b.y-a.y)*step/d;}
    return step;
  }
  function weak(as,team){
    const visible=foes(as),hurt=visible.filter(e=>e.hp<100);
    return hurt.sort((a,b)=>a.hp-b.hp||dist(as.S,a)-dist(as.S,b))[0]||(alive(team)?team:visible[0]);
  }
  function over(as,front){
    if(!alive(front))return;
    const s=as.S,dx=front.x-s.x,dy=front.y-s.y,d=Math.hypot(dx,dy);
    return foes(as).filter(e=>e!==front&&dist(s,e)<=140&&(e.x-front.x)*dx+(e.y-front.y)*dy>0&&Math.abs((e.x-front.x)*dy-(e.y-front.y)*dx)<=d*28)
      .sort((a,b)=>dist(a,front)-dist(b,front))[0];
  }
  function prepare(as,beat,start,p,dt){
    const s=as.S;
    // Rebuild in small fixed steps so movement, aura ticks and attack cooldowns
    // share elapsed time even while the preview is being scrubbed backward.
    const ev=beat[0],b=as[ev.to],word=ev.word;
    const target=word==='跃障突刺'?over(as,b):!s.fireMane?weak(as,b):b;
    const leapStart={x:s.x,y:s.y},reach=target&&dist(s,target);
    let walked=0;
    const end=dt*p;
    for(let ms=0;ms<end;){
      const next=Math.min(end,ms+10),dms=next-ms,now=start+next,q=next/dt;
      if(word==='高速移动'&&ms<dt*.30&&next>=dt*.30)s.hasteEnd=start+dt*.30+2150;
      const fast=s.hasteEnd>now;
      if(word==='靠近'||word==='远离'){
        for(const e of beat){const a=as[e.from];if(!alive(a))continue;
          const dest=word==='靠近'?s:{x:s.x+110,y:a.y};
          const n=move(a,dest,.064*dms,word==='靠近'?24:0);if(n)a.walk=(a.walk||0)+n;}
      }else if(word==='跃障突刺'&&alive(target)){
        const u=phase(q,.10,.64),dir=Math.sign(target.x-leapStart.x)||1;
        s.x=leapStart.x+(target.x-dir*17-leapStart.x)*u;s.y=leapStart.y+(target.y-leapStart.y)*u;
        s.face=dir;s.flying=Math.sin(Math.PI*u)*37;
        if(ms<dt*.67&&next>=dt*.67){damage(target,26);s.strike={at:now,key:target.key,flame:false};}
      }else if(['角刺','扑踏','追击时段'].includes(word)&&alive(target)){
        const dash=word==='扑踏',chase=word==='追击时段';
        const allowed=!dash||reach<=80;
        if(allowed){
          const gap=17,step=move(s,target,(fast?.125:.078)*dms,gap);
          walked+=step;if(step)s.walk=walked;else delete s.walk;
          if(dist(s,target)<=gap+.01&&now>=s.readyAt&&(!s.didHit||chase)){
            const fire=s.fireMane;
            s.didHit=true;s.readyAt=now+(fast?370:650);
            damage(target,fire?12:12+Math.round((100-target.hp)*.20));
            s.strike={at:now,key:target.key,flame:fire};
          }
        }
      }
      if(s.fireMane)for(const e of foes(as)){
        if(dist(s,e)>60){e.burnAge=0;continue;}
        e.burnAge=(e.burnAge||0)+dms;
        if(e.burnAge>=560){damage(e,4);e.burnAge-=560;e.burnTime=now;}
      }
      ms=next;
    }
    s.ms=start+end;
    // Walk offsets belong only to the beat that animated them.
    if(p===1)for(const a of Object.values(as))delete a.walk;
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    if(ev.word==='=')return false;
    const s=as.S,hit=s.strike,age=hit?s.ms-hit.at:Infinity;
    if(live&&s.flying>0)s.frame=api.cel(s,p,.63,true);
    if(live&&age>=0&&age<240){
      const b=as[hit.key],u=age/240;s.frame=api.cel(s,.49+u*.39,.50,hit.flame);
      b.hit=u;fx.push(()=>{
        sheet(api,hit.flame?'hoof':'horn',u,hit.flame?[s.hand[0],s.y-2]:[s.head[0]+4*s.face,s.head[1]-2],s.face);
        sheet(api,hit.flame?'burn':'pierce',u,[s.face>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]],s.face);
      });
    }return true;
  }
  return {layout,status,apply,prepare:(as,beat,start,p,dt)=>{as.S.didHit=false;prepare(as,beat,start,p,dt);}};
})();
