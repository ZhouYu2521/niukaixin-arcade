const persianArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const alive=a=>a&&a.hp>0&&!a.hidden;
  const enemies=actors=>[actors.E,actors.B,actors.C].filter(alive);
  function sheet(api,name,p,pt,dir=1,vertical=1){
    const im=api.image('move-art/persian-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,vertical);
    layers.sprite(im,f%5*88,Math.floor(f/5)*68,88,68,-44,-41,88,68);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;
    for(const a of Object.values(actors)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:94,y:105,face:1,stalking:!plan.branch});
    Object.assign(E,{x:plan.branch?178:129,y:102,face:-1});
    if(B)Object.assign(B,{x:plan.branch?202:158,y:111,face:-1,maxHp:120});
    if(C)Object.assign(C,{x:plan.branch?251:220,y:99,face:-1});
    if(C&&plan.branch&&plan.slot==='trait')C.x=221;
    if(A)Object.assign(A,{x:130,y:82,face:1});
  }
  function status(actors,time,api){
    const s=actors.S;
    if(s.stalking)sheet(api,'jewel',time%750/750,[s.head[0]-s.face,s.head[1]-3]);
  }
  function reward(s,b,when,p,live,fx,api){
    if(s.paid||s.stalking||b.hp>0||p<when)return;
    s.paid=true;s.coins=(s.coins||0)+1;
    if(live)fx.push(()=>{
      const u=phase(p,when,1),src=b.body,dst=s.body;
      sheet(api,'reward',u,[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u-13*Math.sin(Math.PI*u)]);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word}=event,s=actors.S,a=actors[from],b=actors[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(word==='新一波'){s.paid=false;return true;}
    if(word==='爪击'||word==='佯攻'){
      const remaining=e=>e.hp*(e.maxHp??100)/100;
      const target=enemies(actors).filter(e=>dist(s,e)<=85).sort((l,r)=>remaining(l)-remaining(r)||dist(l,s)-dist(r,s))[0];
      if(!target)return true;
      const heavy=word==='佯攻',hit=heavy?.49:.60,dir=Math.sign(target.x-s.x)||s.face;
      const dx=target.x-s.x,dy=target.y-s.y,d=dist(target,s),travel=Math.max(0,d-22)*phase(p,heavy?.21:.04,hit-.07);
      s.face=dir;
      if(d){s.x+=dx/d*travel;s.y+=dy/d*travel;}
      const right=!!s.leftClaw;
      if(p>=hit){target.hp=Math.max(0,target.hp-(heavy?22:12));if(!heavy)s.leftClaw=!right;}
      if(live){
        if(travel>0&&p<hit-.07)s.walk=travel;
        else s.frame=api.cel(s,p,hit,heavy);
        if(p>=hit-.06&&p<hit+.24)fx.push(()=>sheet(api,heavy?'impact':'claw',phase(p,hit-.06,hit+.24),[dir>0?target.bounds[0]+1:target.bounds[2]-1,target.body[1]],dir,right?-1:1));
        if(p>=hit&&p<hit+.15)target.hit=phase(p,hit,hit+.15);
      }
      return true;
    }
    if(!alive(a)||!alive(b)||dist(a,b)>140)return true;
    const dir=Math.sign(b.x-a.x)||a.face,hit=.60;
    if(word==='星屑'||word==='撒钱'||word==='队友电击'){
      const coins=word==='撒钱',friend=from!=='S',near=coins?enemies(actors).filter(e=>dist(e,b)<=40):[b];
      a.face=dir;
      if(p>=hit)for(const e of near){
        e.hp=Math.max(0,e.hp-(coins?16:14));
        if(!friend)reward(s,e,hit,p,live,fx,api);
      }
      if(live){
        a.frame=api.cel(a,p,.26,coins);
        fx.push(()=>{
          const src=a.head,dst=b.body,u=phase(p,.25,hit);
          if(friend){
            babyFieldArt.drawSheet(api,'arc',Math.min(1,p*.42/hit),src,dst);return;
          }
          if(p>=.25&&p<hit){
            const point=[src[0]+(dst[0]-src[0])*u,src[1]+(dst[1]-src[1])*u-(coins?8:2)*Math.sin(Math.PI*u)];
            if(coins){
              for(const offset of [-1,0,1])sheet(api,'coin',u,[point[0]-Math.abs(offset)*3,point[1]+offset*5*Math.sin(Math.PI*u)],dir);
            }else{
              const im=api.image('move-art/clefairy-star.png'),f=Math.round(25*u),layers=api.layers;
              if(im.naturalWidth){layers.save();layers.translate(...point);layers.scale(dir,1);layers.sprite(im,f%5*72,Math.floor(f/5)*64,72,64,-36,-40,72,64);layers.restore();}
            }
          }
          if(p>=hit&&p<hit+.3)sheet(api,coins?'scatter':'impact',phase(p,hit,hit+.30),dst,dir);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
