const machokeArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,kind,u,point,face=1){
    const image=api.image('move-art/machoke-'+kind+'.png');
    if(!image.naturalWidth)return;
    const f=Math.round(25*u),c=api.layers;c.save();c.translate(Math.round(point[0]),Math.round(point[1]));c.scale(face,1);
    c.sprite(image,f%5*64,Math.floor(f/5)*48,64,48,-32,-27,64,48);c.restore();
  }
  function layout(actors,plan){
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(actors.S,{x:127,y:104,groundedRoute:!plan.branch});
    Object.assign(actors.E,{x:plan.slot==='trait'&&!plan.branch?164:158,y:106});
    if(actors.B)Object.assign(actors.B,{id:66,x:166,y:88});
    if(actors.C)Object.assign(actors.C,{id:68,x:239,y:105});
  }
  function status(actors,t,api){
    const s=actors.S;
    if(alive(s)&&s.groundedRoute&&!s.stepping)sheet(api,'stance',t%710/710,[s.x,s.y]);
    for(const a of Object.values(actors))if(alive(a)&&a.shield>0)sheet(api,'shield',t%810/810,a.body);
  }
  function damage(b,n){
    const blocked=Math.min(b.shield||0,n);b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-(n-blocked));
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {word,from,to,n}=event,a=actors[from],s=actors.S;
    if(word==='守位')return true;
    if(word==='盾值'){if(p>=.22&&alive(a))a.shield=n;return true;}
    if(word==='迈步'){
      const travel=18*phase(p,.06,.93);a.x+=travel;
      if(live&&p>=.06&&p<.93){a.walk=travel;a.stepping=true;}
      return true;
    }
    let b=actors[to];
    const throwing=word==='借力摔',incoming=word==='敌掌'||word==='敌方重击';
    if(throwing){
      const attack=t=>t.attack??baseProfiles[t.id][0][1];
      b=[actors.E,actors.B,actors.C].filter(t=>alive(t)&&distance(a,t)<=55)
        .sort((l,r)=>attack(r)-attack(l)||distance(a,l)-distance(a,r))[0];
    }
    if(!alive(a)||!alive(b))return true;
    const d=distance(a,b),dir=Math.sign(b.x-a.x)||a.face;
    if(d>55)return true;
    a.face=dir;
    if(throwing){
      const bx=b.x,by=b.y,reach=phase(p,.04,.28);
      a.x+=(bx-dir*18-a.x)*reach;a.y+=(by-a.y)*reach;
      if(live&&p>.04&&p<.28){a.stepping=true;a.walk=d*reach;}
      if(p>=.28){
        // Swing turns the shoulder and extends the arm. Keep the captive's belly
        // against that cel's wrist until the palm opens at the end of the sweep.
        const grip=phase(p,.28,.39),release=phase(p,.73,.87);
        const poses=[0,1,2,3,4,5,6],swing=moveAnchors[a.id][2][0];
        const f=swing+poses[Math.min(6,Math.floor(phase(p,.39,.73)*7))];
        const g=moveAnchors[a.id][1][f],held=moveAnchors[b.id][1][0];
        const handX=a.x+dir*(g[8]+2),handY=a.y-g[3]+g[9];
        const nearX=handX-b.face*held[4],nearFoot=handY-held[5]+held[3];
        b.x=bx+(nearX-bx)*grip+dir*12*release;
        b.flying=(by-nearFoot)*grip*(1-release)+4*Math.sin(Math.PI*release);
        if(live){
          b.frame=0;
          if(p<.82)a.frame=f;
        }
      }
      if(p>=.87){damage(b,28);if(live)fx.push(()=>sheet(api,'weight',phase(p,.87,1),[b.x,b.y]));}
      return true;
    }
    const hits=word==='双掌'?[.41,.73]:[.54],basic=word!=='劈瓦'&&word!=='敌方重击';
    const gap=Math.max(0,d-22),reach=phase(p,.02,.29);
    if(d){a.x+=(b.x-a.x)*gap*reach/d;a.y+=(b.y-a.y)*gap*reach/d;}
    if(live){
      const second=hits.length===2&&p>.57;
      a.frame=api.cel(a,hits.length===2?(second?phase(p,.57,.99):phase(p,.08,.59)):p,hits.length===2?(second?.38:.65):.54,word==='劈瓦'||second);
      if(reach>0&&reach<1&&gap>0){a.walk=gap*reach;a.stepping=true;}
    }
    for(const [i,hit] of hits.entries()){
      if(p<hit||!alive(b))continue;
      const shielded=b.shield>0,enhanced=!s.groundedRoute&&a===s&&basic&&shielded;
      const brace=b===s&&s.groundedRoute&&basic&&!s.movingAtContact;
      let value=n??(word==='双掌'?10:word==='劈瓦'?17:14);
      if(enhanced)value*=2;if(brace)value=Math.ceil(value/2);
      if(word==='劈瓦'&&shielded)b.shield=Math.max(0,b.shield-18);
      damage(b,value);
      if(live&&p<hit+.20){
        const u=phase(p,hit,hit+.20);b.hit=u;
        fx.push(()=>{
          const edge=[dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]+(i?2:-2)];
          sheet(api,shielded&&(enhanced||word==='劈瓦')?'break':'chop',u,edge,i?-dir:dir);
          if(enhanced)sheet(api,'weight',u,a.hand,dir);
          if(brace)sheet(api,'weight',u,[b.x,b.y]);
        });
      }
    }
    return true;
  }
  function prepare(actors,beat){
    actors.S.movingAtContact=beat.some(e=>e.from==='S'&&e.word==='迈步');
  }
  return {layout,status,apply,prepare};
})();
