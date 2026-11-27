const vileplumeArt=(()=>{
  const clamp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function sheet(api,name,p,pt,angle=0){
    const im=api.image('move-art/vileplume-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.rotate(angle);
    layers.sprite(im,f%5*142,Math.floor(f/5)*118,142,118,-20,-60,142,118);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A,F}=actors;
    for(const a of Object.values(actors)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:126,y:104});
    if(E)Object.assign(E,{x:plan.slot==='trait'?151:164,y:104,face:-1});
    if(B)Object.assign(B,{x:182,y:126,face:-1});
    if(C)Object.assign(C,{x:148,y:131,face:-1});
    if(A)Object.assign(A,{x:148,y:101,maxHp:200});
    if(F)Object.assign(F,{x:plan.slot==='skill'?225:92,y:90,maxHp:90});
  }
  function bloom(a){return [a.body[0],a.bounds[1]+4];}
  function status(actors,time,api){
  }
  function heal(actors,word,p,live,fx,api){
    const s=actors.S,nectar=word==='蜜滴';
    const allies=[actors.A,actors.F].filter(a=>alive(a)&&a.hp<100&&(!nectar||dist(s,a)<=60));
    const amount=a=>nectar?a.hp*(a.maxHp??100)/100:a.hp;
    const target=allies.sort((a,b)=>amount(a)-amount(b))[0];if(!target)return;
    if(p>=.69)target.hp=Math.min(100,target.hp+(nectar?8:24));
    if(live){
      if(!nectar)s.frame=api.cel(s,p,.25,true);
      fx.push(()=>{
        const src=bloom(s),dst=target.body;
        if(p>=.12&&p<.69){
          const u=clamp(p,.24,.69);sheet(api,nectar?'honey':'pollen',u,[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u-5*Math.sin(Math.PI*u)]);
        }else if(p>=.69)sheet(api,'heal',clamp(p,.69,1),dst);
      });
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word}=event,s=actors.S,a=actors[from],b=actors[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(word==='横移'){
      const step=clamp(p,.30,.7);a.y-=20*step;if(live)a.walk=20*step;return true;
    }
    if(word==='蜜滴'||word==='花粉团'){heal(actors,word,p,live,fx,api);return true;}
    if(word==='毒发'){
      if(a.sporePoison&&p>=.53){a.hp=Math.max(0,a.hp-5);a.poisonTickAt=a.beatStart+.53*dt;}
      return true;
    }
    if(word==='抓'||word==='翼风'){
      const melee=word==='抓',hit=melee?.52:.61;
      if(!alive(a)||!alive(s)||(melee&&dist(a,s)>50))return true;
      let proc=false;
      if(p>=hit){
        s.hp=Math.max(0,s.hp-10);
        if(melee){s.sporeSeed=((s.sporeSeed??33)*16807)%2147483647;proc=s.sporeSeed%100<30;if(proc)a.sporePoison=true;}
      }
      if(live){
        a.face=Math.sign(s.x-a.x)||1;a.frame=api.cel(a,p,hit,false);
        if(melee)a.x+=a.face*Math.max(0,dist(a,s)-18)*Math.sin(Math.PI*clamp(p,.2,.84));
        else fx.push(()=>babyFieldArt.drawSheet(api,'gust',p,a.head,s.body));
        if(p>=hit&&p<hit+.22){s.hit=clamp(p,hit,hit+.22);if(proc)fx.push(()=>sheet(api,'spore',s.hit,bloom(s)));}
      }
      return true;
    }
    if(word==='吸取'){
      const candidates=[actors.E,actors.B,actors.C].filter(e=>alive(e)&&dist(s,e)<=55);
      const target=candidates.includes(b)?b:candidates.sort((l,r)=>dist(s,l)-dist(s,r))[0];if(!target)return true;
      const absorbed=Math.min(24,Math.max(0,target.shield||0)),loss=Math.min(target.hp,24-absorbed);
      if(p>=.12){target.shield=(target.shield||0)-absorbed;target.hp-=loss;}
      if(p>=.71)s.hp=Math.min(100,s.hp+loss/2);
      if(live){
        s.face=Math.sign(target.x-s.x)||1;s.frame=api.cel(s,p,.12,true);
        fx.push(()=>{
          if(loss<=0)return;
          const im=api.image('move-art/ivy-drain.png');if(!im.naturalWidth)return;
          const i=Math.round(25*p),src=target.body,dst=bloom(s),layers=api.layers;
          layers.save();layers.translate(...src);layers.transform((dst[0]-src[0])/72,(dst[1]-src[1])/72,0,1,0,0);
          layers.sprite(im,i%4*108,Math.floor(i/4)*64,108,64,-16,-41,108,64);layers.restore();
          if(p>=.71)sheet(api,'heal',clamp(p,.71,1),s.body);
        });
      }
      return true;
    }
    if(!alive(b))return true;
    const dx=b.x-s.x,dy=b.y-s.y,d=dist(s,b),angle=Math.atan2(dy,dx),dir=Math.sign(dx)||s.face;
    if(word==='喷酸'){
      if(d>100)return true;
      s.face=dir;
      for(const e of [actors.E,actors.B,actors.C].filter(alive)){
        const r=dist(s,e),dot=(e.x-s.x)*Math.cos(angle)+(e.y-s.y)*Math.sin(angle);
        if(r>100||dot+1e-8<r*Math.cos(Math.PI/6))continue;
        const hit=.23+.51*r/100;
        if(p>=hit){e.hp=Math.max(0,e.hp-14);if(live&&p<hit+.18)e.hit=clamp(p,hit,hit+.18);}
      }
      if(live){s.frame=api.cel(s,p,.23,false);fx.push(()=>sheet(api,'acid',p,s.head,angle));}
      return true;
    }
    if(word==='追踪飞叶'){
      if(d>150)return true;

      s.face=dir;
      if(p>=.71)b.hp=Math.max(0,b.hp-14);
      if(live){
        s.frame=api.cel(s,p,.25,false);
        if(p>=.25&&p<.71)fx.push(()=>{
          const u=clamp(p,.25,.71),src=bloom(s),dst=b.body;
          sheet(api,'leaf',u,[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u-7*Math.sin(Math.PI*u)],angle);
        });
        if(p>=.71&&p<.9)b.hit=clamp(p,.71,.9);
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
