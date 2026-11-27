// PMD mouth contact and the opposing pixelfx incisor plates use the same clock.
const raticateArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const lerp=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/raticate-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*Math.max(0,Math.min(1,t))),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:119,y:106,face:1});
    Object.assign(E,{x:151,y:106,face:-1});
    if(!plan.branch){
      S.polishedFang=plan.slot!=='skill';
      if(plan.slot==='trait')E.hp=74;
      if(plan.slot==='skill'){
        Object.assign(S,{x:126,y:108});
        Object.assign(E,{x:154,y:118,hp:80});
        Object.assign(B,{id:150,x:143,y:88,hp:100,bossCap:15,face:-1});
      }
    }else{
      S.scentSense=true;
      Object.assign(E,{x:143,y:119,hp:80});
      Object.assign(B,{x:plan.slot==='skill'?192:161,y:95,hp:plan.slot==='skill'?30:24});
      Object.assign(C,{x:plan.slot==='skill'?220:199,y:115,hp:8});
    }
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%720/720;
    if(s.polishedFang)sheet(api,'gnaw',cycle,s.head[0]+s.face,s.head[1]+1,s.face);
    if(s.scentSense)sheet(api,'nose',cycle,s.head[0]+s.face,s.head[1],s.face);
    const prey=actors[s.scentTarget];
    if(prey){
      const u=1-cycle;
      const x=lerp(s.head[0],prey.body[0],u),y=lerp(s.head[1],prey.body[1],u)-2*Math.sin(Math.PI*u);
      sheet(api,'scent',cycle,x,y,Math.sign(s.x-prey.x)||1);
    }
  }
  function weakest(actors,radius,injured){
    const s=actors.S;
    const enemies=['E','B','C'].map(k=>actors[k]).filter(a=>a&&!a.hidden&&a.hp>0&&(!injured||a.hp<100)&&dist(s,a)<=radius);
    const remaining=a=>a.hp*(a.maxHp??100)/100;
    return enemies.sort((a,b)=>remaining(a)-remaining(b)||dist(s,a)-dist(s,b))[0];
  }
  function bite(a,b,kind,p,live,fx,api){
    const rush=kind==='扑袭',superFang=kind==='愤怒门牙',heavy=kind==='门牙',aboveHalf=b.hp>50;
    const radius=rush?90:superFang?36:50;
    if(dist(a,b)>radius)return;
    const hit=rush?.63:heavy||superFang?.57:.49;
    const dir=Math.sign(b.x-a.x)||1,oldX=a.x,oldY=a.y;
    const movement=phase(p,rush?.23:.04,rush?hit:.31);
    a.x=lerp(oldX,b.x-dir*23,movement);a.y=lerp(oldY,b.y,movement);a.face=dir;
    let loss=14;
    if(superFang)loss=Math.min(b.bossCap??Infinity,Math.floor(b.hp*.5));
    else if(heavy)loss=aboveHalf?24:12;
    if(p>=hit){b.hp=Math.max(0,b.hp-loss);a.scentTarget=null;}
    if(!live)return;
    if(!rush&&p<.30&&dist({x:oldX,y:oldY},a)>3){
      a.walk=Math.hypot(a.x-oldX,a.y-oldY);return;
    }
    const opening=rush?.28:hit-.19;
    a.frame=p<opening?51:p<hit-.08?53:p<hit+.09?55:p<hit+.22?60:0;
    // Attack frame 55 has built-in horizontal displacement. Keep only the
    // natural neck extension; otherwise the body would teleport through prey.
    if(a.frame===55)a.x-=dir*9;
    if(a.frame===60)a.x-=dir*5;
    if(rush){
      a.flying=3*Math.sin(Math.PI*movement);
      if(p>.23&&p<hit)fx.push(()=>sheet(api,'dash',movement,a.body[0]-4*dir,a.body[1],dir));
    }
    if(p>=hit-.12&&p<hit+.17)fx.push(()=>{
      const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      const mode=superFang?'super':heavy&&aboveHalf?'heavy':'fang';
      sheet(api,mode,phase(p,hit-.12,hit+.17),x,b.body[1],dir);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==20)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to];
    switch(word){
      case '守位':return true;
      case '门牙':case '愤怒门牙':bite(a,b,word,p,live,fx,api);return true;
      case '寻弱':{
        const target=weakest(actors,50,false);
        a.scentTarget=target?.key;
        if(target)a.face=Math.sign(target.x-a.x)||1;
        if(live)a.frame=p<.17?8:p<.62?9:8;return true;
      }
      case '咬住':case '扑袭':{
        const rush=word==='扑袭',target=weakest(actors,rush?90:50,rush);
        if(target){a.scentTarget=target.key;bite(a,target,word,p,live,fx,api);}
        return true;
      }
    }
    return false;
  }
  return {layout,status,apply};
})();
