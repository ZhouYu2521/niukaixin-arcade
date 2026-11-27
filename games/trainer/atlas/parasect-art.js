// Native PMD postures cue the bite, cross and cap launch. All visible threads,
// spores and venom are independent exported pixelfx animations.
const parasectArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const lerp=(x,y,q)=>x+(y-x)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const poisoned=b=>!!(b.capVenom||b.poisoned||b.mark==='中毒');
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/parasect-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*phase(t,0,1)),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*96,Math.floor(f/5)*72,96,72,-48,-42,96,72);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:118,y:106,face:1,parasitic:!!plan.branch});Object.assign(E,{x:152,y:106,face:-1});
    if(B){
      Object.assign(S,{x:72,y:104});Object.assign(E,{x:110,y:117,sporeSleep:true,frame:28});
      Object.assign(B,{x:137,y:92});Object.assign(C,{x:154,y:119});
      actors.D={id:37,key:'D',x:195,y:94,hp:100,face:-1,mark:'',cleanHud:true};
    }
    if(plan.branch)S.hp=plan.slot==='trait'?48:80;
  }
  function status(actors,time,api){
    const s=actors.S,q=time%820/820;
    sheet(api,s.parasitic?'pores':'gills',q,s.body[0]-3*s.face,s.bounds[1]+6,s.face);
    for(const b of Object.values(actors)){
      if(b.hidden||b.hp<=0)continue;
      if(b.myceliumDelay)sheet(api,'mycelium',q,b.body[0],b.body[1]+4,b.face);
      if(b.sporeSleep)sheet(api,'sleep',q,b.head[0],b.bounds[1]-1);
    }
  }
  function strike(a,b,p,live,fx,api,name){
    const cross=name==='交叉毒刃',bite=name==='颚咬';
    if(!b||b.hidden||b.hp<=0||dist(a,b)>(cross?45:50))return;
    const dir=Math.sign(b.x-a.x)||1,hit=cross?.57:.52,old=a.x,phaseIn=phase(p,0,.29);
    a.x=lerp(old,b.x-dir*23,phaseIn);a.y=lerp(a.y,b.y,phaseIn);a.face=dir;
    const raw=cross?20:14,shield=Math.min(raw,Math.max(0,b.shield||0)),amount=Math.min(raw-shield,b.hp);
    const heal=!bite&&!cross&&poisoned(b)?Math.min(100-a.hp,Math.round(amount/2)):0;
    if(p>=hit){
      if(shield)b.shield-=shield;b.hp=Math.max(0,b.hp-amount);a.hp+=heal;
      if(b.hp>0){if(cross)b.capVenom=true;if(bite)b.myceliumDelay=true;}
    }
    if(!live)return;
    if(phaseIn<1&&Math.abs(old-a.x)>2){a.walk=Math.abs(old-a.x);return;}
    a.frame=p<.22?4:p<.39?5:p<hit+.09?(cross?20:bite?6:11):p<.8?8:0;
    if(p>=hit-.17&&p<hit+.24)fx.push(()=>{
      const t=phase(p,hit-.17,hit+.24),x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,cross?'cross':bite?'bite':'claw',t,x,b.body[1],dir);
    });
    if(heal>0&&p>=hit&&p<hit+.35)fx.push(()=>{
      const t=phase(p,hit,hit+.35);
      sheet(api,'drain',t,lerp(b.body[0],a.body[0],t),lerp(b.body[1],a.body[1],t)-3*Math.sin(Math.PI*t),-dir);
    });
  }
  function repeated(a,b,p,live,fx,api,dt){
    const period=a.myceliumDelay?1460:930,hit=.52,elapsed=p*dt;
    const cycles=Math.floor(elapsed/period),q=(elapsed%period)/period,dir=Math.sign(b.x-a.x)||1;
    b.hp=Math.max(0,b.hp-(cycles+(q>=hit?1:0))*6);
    if(!live)return;
    const old=a.x;
    a.x=lerp(old,b.x-dir*22,phase(q,.12,hit)*(1-phase(q,hit+.04,.83)));
    a.walk=Math.abs(old-a.x);a.face=dir;
    if(q>=hit&&q<.81)fx.push(()=>sheet(api,'bite',.2+.8*phase(q,hit,.81),b.body[0]-dir*4,b.body[1],dir));
  }
  function puff(actors,p,live,fx,api){
    const s=actors.S;
    const b=['E','B','C','D'].map(k=>actors[k])
      .filter(a=>a&&!a.hidden&&a.hp>0&&!a.sporeSleep&&!a.sleeping&&!a.sleepImmune&&a.canSleep!==false&&dist(s,a)<=90)
      .sort((u,v)=>dist(s,u)-dist(s,v))[0];
    if(!b)return;
    const start=.28,hit=.62,dir=Math.sign(b.x-s.x)||1;
    if(p>=hit){b.sporeSleep=true;b.sporeBy=s.key;b.frame=28;}
    if(!live)return;
    s.face=dir;s.frame=p<.12?8:p<start?9:p<.49?11:0;
    if(p>=start&&p<hit)fx.push(()=>{
      const u=phase(p,start,hit),x=lerp(s.body[0],b.body[0],u),y=lerp(s.bounds[1]+2,b.body[1],u)-7*Math.sin(Math.PI*u);
      sheet(api,'spore',u,x,y,dir);
    });
  }
  function wake(a){if(a){a.sporeSleep=false;a.sporeBy=null;a.frame=null;}}
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==47)return false;
    const {word,from,to}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '守位':return true;
      case '颚咬':case '交叉毒刃':case '硬爪':strike(a,b,p,live,fx,api,word);return true;
      case '连续普攻':repeated(a,b,p,live,fx,api,dt);return true;
      case '脱丝':if(p>=.48)a.myceliumDelay=false;return true;
      case '孢子':puff(actors,p,live,fx,api);return true;
      case '先睡者醒':if(p>=.4)wake(a);return true;
      case '孢雾散去':if(p>=.48){for(const key of ['E','B','C','D'])if(actors[key]?.sporeBy===s.key)wake(actors[key]);}return true;
      case '毒发':
        if(poisoned(a)&&p>=.45){a.hp=Math.max(0,a.hp-5);a.poisonTickAt=a.beatStart+.45*dt;}
        return true;
      case '毒退':if(p>=.5){poisonVisual.clear(a,a.beatStart+.5*dt);}return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
