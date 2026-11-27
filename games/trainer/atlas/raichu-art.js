// PMD provides strike, cast and rotating tail poses. The atlas plays pixelfx
// cells at body anchors, or between the two resolved endpoints of a lightning arc.
const raichuArt=(()=>{
  const phase=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const mix=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const capacity=2400;
  function sheet(api,name,t,x,y,dir=1,angle=0,stretch=1){
    const im=api.image('move-art/raichu-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*Math.max(0,Math.min(1,t))),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));if(angle)layers.rotate(angle);layers.scale(dir*stretch,1);
    layers.sprite(im,i%5*96,Math.floor(i/5)*72,96,72,-48,-42,96,72);layers.restore();
  }
  function arc(api,name,p,src,dst){
    const dx=dst[0]-src[0],dy=dst[1]-src[1];
    sheet(api,name,p,(src[0]+dst[0])/2,(src[1]+dst[1])/2,1,Math.atan2(dy,dx),Math.hypot(dx,dy)/48);
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:plan.branch?69:122,y:108,face:1});
    Object.assign(E,{x:plan.branch?162:158,y:108,face:-1});
    if(plan.branch&&plan.slot!=='skill')S.capCharge=0;
    if(!plan.branch&&plan.slot==='trait'){S.earthingTrait=true;S.x=109;}
    if(B)Object.assign(B,{x:197,y:87,face:-1});
    if(C)Object.assign(C,{x:253,y:118,face:-1});
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%740/740;
    if(s.earthingTrait){
      const x=s.bounds[0]+3,y=s.grounded?s.y-2:s.body[1]+4;
      sheet(api,'cheek',cycle,x,y,s.face);
      if(s.grounded)sheet(api,'ground',cycle,x,s.y,s.face);
    }
    if(s.capCharge!==undefined)
      sheet(api,s.capCharge>=capacity?'full':'cheek',cycle,s.head[0]-s.face*2,s.head[1]+2,s.face);
    for(const a of Object.values(actors))if(a.paralyzed)sheet(api,'para',cycle,a.body[0],a.body[1]);
  }
  function tap(b,n,p,hit){if(p>=hit)b.hp=Math.max(0,b.hp-n);}
  function contactFx(api,b,dir,p){
    sheet(api,'hit',p,dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1],dir);
  }
  function received(a,b,p,live,fx,api){
    const hit=.54,dir=Math.sign(b.x-a.x)||1;
    tap(b,b.grounded?8:15,p,hit);
    if(!live)return;
    const old=a.x;
    a.x=mix(old,b.x-dir*21,phase(p,.17,hit)*(1-phase(p,.59,.88)));
    a.face=dir;a.walk=Math.abs(old-a.x);
    if(p>=hit&&p<.84)fx.push(()=>{
      contactFx(api,b,dir,.10+.9*phase(p,hit,.84));
      if(b.grounded)sheet(api,'hit',.1+.9*phase(p,hit,.84),b.bounds[0]+3,b.y);
    });
  }
  function closeHit(a,b,kind,p,live,fx,api){
    const tail=kind==='铁尾',dir=Math.sign(b.x-a.x)||1,hit=tail?.54:.55;
    if(dist(a,b)>(tail?80:45)||(!tail&&(b.x-a.x)*a.face<0))return;
    const reach=tail?27:22,old=a.x,oldY=a.y;
    a.x=mix(old,b.x-dir*reach,phase(p,0,.30));a.y=mix(oldY,b.y,phase(p,0,.30));a.face=dir;
    tap(b,tail?16:18,p,hit);
    if(!tail&&p>=hit){
      a.punchSeed=((a.punchSeed??33)*16807)%2147483647;
      if(a.punchSeed%100<30)b.paralyzed=true;
    }
    if(!live)return;
    if(p<.28&&Math.abs(old-a.x)>1){a.walk=Math.abs(old-a.x);return;}
    if(tail){
      // Swing turns the body away and brings the lightning-shaped tail forward.
      a.frame=p<.31?20:p<.43?21:p<.52?22:p<.70?23:0;
      if(a.frame===21||a.frame===22)a.x-=dir*16;
      if(a.frame===23)a.x-=dir*5;
    }else{
      a.frame=p<.31?4:p<.45?5:p<.66?6:4;
      a.x+=dir*3*phase(p,.43,hit)*(1-phase(p,.59,.8));
    }
    if(p>=hit-.12&&p<hit+.22)fx.push(()=>{
      const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,tail?'steel':'fist',phase(p,hit-.12,hit+.22),x,b.body[1],dir);
      if(p>=hit)contactFx(api,b,dir,.1+.9*phase(p,hit,hit+.22));
    });
  }
  function advance(a,ms){a.capCharge=Math.min(capacity,(a.capCharge||0)+ms);}
  function orb(a,b,p,live,fx,dt,api){
    const launch=.28,hit=.63,valid=dist(a,b)<=150;
    advance(a,Math.min(launch,p)*dt);
    const empowered=a.capCharge>=capacity;
    if(p>=launch){
      if(valid&&empowered)a.capCharge=0;
      advance(a,(p-launch)*dt);
    }
    if(!valid)return;
    tap(b,empowered?24:12,p,hit);
    if(!live)return;
    a.face=Math.sign(b.x-a.x)||1;
    a.frame=p<.13?8:p<launch?9:p<.55?11:0;
    if(p>=launch&&p<hit)fx.push(()=>{
      const q=phase(p,launch,hit),x=mix(a.head[0],b.body[0],q),y=mix(a.head[1],b.body[1],q)-5*Math.sin(Math.PI*q);
      sheet(api,empowered?'charged':'ball',q,x,y,a.face);
    });
    if(p>=hit&&p<.9)fx.push(()=>contactFx(api,b,a.face,.1+.9*phase(p,hit,.9)));
  }
  function chain(actors,a,b,p,live,fx,api){
    if(dist(a,b)>150)return;
    const next=['E','B','C'].map(k=>actors[k]).filter(e=>e&&e!==b&&!e.hidden&&e.hp>0&&dist(e,b)<=75)
      .sort((x,y)=>dist(x,b)-dist(y,b))[0];
    tap(b,28,p,.46);if(next)tap(next,14,p,.66);
    if(!live)return;
    a.face=Math.sign(b.x-a.x)||1;a.frame=p<.12?8:p<.28?10:p<.43?11:0;
    fx.push(()=>{
      if(p>=.28&&p<.69)arc(api,'volt',phase(p,.28,.69),a.head,b.body);
      if(p>=.46&&p<.73)sheet(api,'hit',.1+.9*phase(p,.46,.73),b.body[0],b.body[1]);
      if(next&&p>=.49&&p<.88)arc(api,'jump',phase(p,.49,.88),b.body,next.body);
      if(next&&p>=.66&&p<.93)sheet(api,'hit',.1+.9*phase(p,.66,.93),next.body[0],next.body[1]);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==26)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to];
    switch(word){
      case '守位':return true;
      case '行进':case '移步':{
        const dx=(word==='行进'?12:-11)*p;a.x+=dx;a.grounded=false;
        if(live){a.walk=Math.abs(dx);a.face=1;}return true;
      }
      case '站定':a.grounded=true;a.frame=0;return true;
      case '撞击':received(a,b,p,live,fx,api);return true;
      case '雷拳':case '铁尾':closeHit(a,b,word,p,live,fx,api);return true;
      case '清':a.paralyzed=false;return true;
      case '观察':advance(a,p*dt);return true;
      case '电球':orb(a,b,p,live,fx,dt,api);return true;
      case '连锁':chain(actors,a,b,p,live,fx,api);return true;
      case '走远':{
        const start=a.x;a.x=mix(start,244,p);a.y=mix(a.y,87,p);a.face=1;
        if(live)a.walk=Math.abs(a.x-start);return true;
      }
    }
    return false;
  }
  return {layout,status,apply};
})();
