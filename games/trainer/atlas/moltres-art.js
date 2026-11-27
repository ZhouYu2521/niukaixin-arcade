const moltresArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,k,p,x,y,dir=1){
    const im=api.image('move-art/moltres-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/80,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
    c.sprite(im,f%cols*80,Math.floor(f/cols)*64,80,64,-40,-37,80,64);c.restore();
  }
  function layout(as,plan){for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:77,y:105,face:1,trail:[]});
    if(as.A)Object.assign(as.A,{id:25,x:110,y:122});
    if(as.F)Object.assign(as.F,{id:4,x:41,y:82});
    if(as.E)Object.assign(as.E,{x:plan.slot==='basic'&&!plan.branch?122:plan.slot==='trait'&&!plan.branch?117:164,y:plan.slot==='trait'&&!plan.branch?134:105});
    if(as.B)Object.assign(as.B,{x:219,y:99});
    if(as.C)Object.assign(as.C,{x:174,y:76});
  }
  function damage(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);}
  function prepare(as,beat,start,p,dt){
    const s=as.S,end=start+p*dt;s.now=end;s.start=start;
    const movement=beat.find(e=>e.word==='巡焰'||e.word==='掠阵'),cross=beat.find(e=>e.word==='穿过火迹');
    const ox=s.x,oy=s.y,dive=movement?.word==='掠阵';
    const target=dive?foes(as).filter(v=>dist(s,v)<=175).sort((l,r)=>dist(s,r)-dist(s,l))[0]:null;
    const d=target?dist(s,target):0,advance=d?Math.max(0,d-12)/d:0;
    const dx=target?(target.x-ox)*advance:dive?0:74,dy=target?(target.y-oy)*advance:0;
    const fly=movement&&alive(s)&&(!dive||target),person=cross&&as[cross.from],vx=person?.x,vy=person?.y;
    for(let t=start;t<end;){
      const next=Math.min(t+8,end),u=phase((next-start)/dt,.14,.77);
      if(fly){s.x=ox+dx*u;s.y=oy+dy*u;s.face=Math.sign(target?target.x-ox:dx)||s.face;
        if(u>0&&(dx||dy)&&(!s.lastFlame||dist(s,s.lastFlame)>=8)){s.lastFlame={x:s.x,y:s.y,at:next,dive,dir:s.face};s.trail.push(s.lastFlame);}
        if(dive&&u>0)for(const b of foes(as)){
          if(b.diveHit===start||dist(s,b)>(b===target?13:12))continue;b.diveHit=start;b.wingAt=next;b.wingSide=s.face;damage(b,18);
        }
      }
      if(alive(person)){person.x=vx;person.y=vy-40*(next-start)/dt;}
      s.trail=s.trail.filter(v=>next-v.at<1400);
      for(const b of foes(as))if(next>=(b.burnReady||0)&&s.trail.some(v=>dist(v,b)<=15)){
        damage(b,6);b.hotAt=next;b.burnReady=next+580;
      }
      t=next;
    }
    if(fly){const q=phase(p,.14,.77);s.flight={q,dive};s.flying=(dx||dy)?(dive?19:9)*4*q*(1-q):0;}
    else{s.flight=null;s.flying=0;}
    if(alive(person)&&p>0){person.walk=(person.stride||0)+40*p;person.stride=person.walk;}
  }
  function ground(as,t,api){const s=as.S;for(const v of s.trail){const age=s.now-v.at;if(v.dive)sheet(api,'wake',phase(age,0,1400),v.x,v.y,v.dir);else sheet(api,'trail',(age%450)/450,v.x,v.y);}}
  function status(as,t,api){const s=as.S,u=t%620/620;
    for(const b of [as.E,as.B,as.C].filter(v=>v?.body)){
      const age=s.now-b.wingAt;if(age>=0&&age<240){
        const edge=b.bounds[b.wingSide>0?0:2];
        sheet(api,'flarefan',age/240,edge,b.body[1],b.wingSide);
      }
    }
    const pal=as[s.partner];if(alive(pal))sheet(api,'ember',u,pal.body[0]-6,pal.body[1]-5);
    for(const b of foes(as))if(b.hotAt!==undefined&&s.now-b.hotAt<170)sheet(api,'impact',phase(s.now-b.hotAt,0,170),...b.body);
  }
  function apply(as,e,p,live,fx,plan,dt,api){const s=as.S,a=as[e.from],b=as[e.to],w=e.word;if(!alive(a))return true;
    if(w==='巡焰'||w==='掠阵'){
      if(live&&s.flight){const q=s.flight.q;s.frame=api.cel(s,p,.5,true);
        if(s.flight.dive){
          // Native open-wing anticipation, swept attack poses and recovery.
          const poses=[[.06,36,-6,-34],[.14,41,-4,-36],[.28,42,5,-40],[.55,45,9,-39],[.77,48,9,-40],[.88,50,9,-40],[1.01,51,-2,-34]];
          const [,frame,wingX,wingY]=poses.find(([end])=>p<end);
          s.frame=frame;
          if(p>.035&&p<.94)fx.push(()=>{
            const foot=moveAnchors[s.id][1][frame][3];
            sheet(api,'pinion',phase(p,.035,.94),s.spriteX+s.face*wingX,s.y-foot-s.flying+wingY,s.face);
          });
        }else if(q>0&&q<1){s.frame=Math.floor(q*10)%4;fx.push(()=>sheet(api,'wing',(q*3)%1,...s.body,s.face));}}
      return true;
    }
    if(w==='传递火种'){
      const pal=[as.A,as.F].filter(alive).sort((l,r)=>dist(s,l)-dist(s,r))[0];if(!pal)return true;
      if(p>=.50)s.partner=pal.key;
      if(live&&p>=.15&&p<.5)fx.push(()=>{const u=phase(p,.15,.50);sheet(api,'ember',u,s.body[0]+(pal.body[0]-s.body[0])*u,s.body[1]+(pal.body[1]-s.body[1])*u-8*Math.sin(u*Math.PI));});return true;
    }
    if(w==='唤晴'){if(p>=.42)s.sun=true;if(live)s.frame=api.cel(s,p,.42,true);return true;}
    if(!alive(b))return true;
    const wing=w==='翅击',spark=w==='圣火星',fire=w==='友方火攻',normal=w==='友方普攻';
    if(!wing&&!spark&&!normal&&!fire)return true;
    if(dist(a,b)>(wing?65:spark?135:165))return true;
    const dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
    if(wing){const d=dist(a,b)||1,q=phase(p,.04,.30),len=Math.max(0,d-21);a.x+=(b.x-a.x)/d*len*q;a.y+=(b.y-a.y)/d*len*q;
      if(live&&q>0&&q<1){a.frame=Math.floor(q*8)%4;a.flying=8*Math.sin(q*Math.PI);}}
    if(live){if(!wing||p>=.30)a.frame=api.cel(a,p,.55,false);
      if(p>.30&&p<.63)fx.push(()=>{const q=phase(p,.30,.60);if(wing)sheet(api,'wing',q,...b.body,dir);
        else if(spark||fire||normal&&a.key===s.partner)sheet(api,'ember',q,a.hand[0]+(b.body[0]-a.hand[0])*q,a.hand[1]+(b.body[1]-a.hand[1])*q);});}
    if(p>=.58){const base=normal?9:(wing?15:12)*(s.sun?1.5:1);damage(b,base);}
    if(p>=.68&&(normal||fire)&&a.key===s.partner&&alive(b)){damage(b,s.sun?10:7);if(live&&p<.90)fx.push(()=>sheet(api,'impact',phase(p,.68,.90),...b.body));}
    return true;
  }
  return {layout,prepare,ground,status,apply};
})();
