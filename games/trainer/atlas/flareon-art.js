// One partner is chosen at battle start. Healing, ground fire and tail heat
// read actual positions and travelled distance throughout the replay.
const flareonArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=t=>['E','B','C'].map(k=>t[k]).filter(alive);
  const clamp=(p,a=0,b=1)=>Math.max(a,Math.min(b,p));
  function sheet(api,k,q,x,y,dir=1){
    const im=api.image('move-art/flareon-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(q)),cols=im.naturalWidth/112,l=api.layers;
    l.save();l.translate(Math.round(x),Math.round(y));l.scale(dir,1);
    l.sprite(im,f%cols*112,Math.floor(f/cols)*108,112,108,-56,-55,112,108);l.restore();
  }
  function layout(t,plan){
    const {S,E,B,C,A,F}=t;for(const a of Object.values(t)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:79,y:114,face:1,hotFur:!plan.branch,heatTravel:0,focus:'E'});
    if(E)Object.assign(E,{x:plan.slot==='basic'?114:163,y:112});
    if(B)Object.assign(B,{x:132,y:124});if(C)Object.assign(C,{x:140,y:88});
    if(!plan.branch&&plan.slot==='skill'){S.x=65;E.front=true;B.front=false;C.front=false;}
    if(plan.branch){
      Object.assign(S,{x:93,y:115});Object.assign(A,{x:132,y:116,hp:46});if(F)Object.assign(F,{x:155,y:94,hp:29});
      if(E)Object.assign(E,{x:212,y:122});if(B)Object.assign(B,{x:155,y:103});
      if(plan.slot==='basic'){Object.assign(E,{x:102,y:91});Object.assign(B,{x:190,y:120});}
      S.partner=['A','F'].map(k=>t[k]).filter(alive).sort((a,b)=>dist(S,a)-dist(S,b))[0]?.key;
    }
  }
  function ground(t,time,api){const s=t.S;if(s.ring&&s.now<s.ring.end)sheet(api,'ring',(s.now%850)/850,s.ring.x,s.ring.y);}
  function status(t,time,api){
    const s=t.S,q=time%720/720,b=t[s.partner];
    if(s.hotFur)sheet(api,s.heatTravel>=14?'heat':'fur',q,...s.tail,s.face);
    if(alive(b)&&alive(s)){sheet(api,'fur',q,...s.tail,s.face);sheet(api,'bond',q,b.head[0],b.head[1]-4);
      if(s.now>=b.healAt&&s.now<b.healAt+360)sheet(api,'heal',(s.now-b.healAt)/360,...b.body);}
    for(const e of foes(t))if(e.burnUntil>s.now)sheet(api,'burn',q,...e.body);
  }
  function hit(b,n){if(!alive(b))return;const absorb=Math.min(n,b.shield||0);b.shield=(b.shield||0)-absorb;b.hp=Math.max(0,b.hp-n+absorb);}
  function walk(a,x,y,speed,ms,live){
    const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(!d)return 0;const traveled=Math.min(d,speed*ms);
    a.x+=dx/d*traveled;a.y+=dy/d*traveled;a.face=Math.sign(dx)||a.face;if(live&&traveled>0&&traveled<d)a.walk=traveled;
    return traveled;
  }
  function move(t,a,dest,speed,p,dt,live){const from={x:a.x,y:a.y},distance=dist(from,dest),walked=walk(a,dest.x,dest.y,speed,p*dt,live);
    if(a===t.S&&a.hotFur)a.heatTravel=Math.min(14,a.heatTravel+walked);
    return {unit:a,at:ms=>{const f=distance?clamp(ms*speed/distance):1;return {x:from.x+(dest.x-from.x)*f,y:from.y+(dest.y-from.y)*f};}};
  }
  function advance(t,motion){
    const s=t.S,b=t[s.partner],pos=(u,at)=>motion?.unit===u?motion.at(at-s.start):u;
    for(let at=(Math.floor(s.start/550)+1)*550;at<=s.now;at+=550){
      if(alive(s)&&alive(b)&&dist(pos(s,at),pos(b,at))<=60&&b.hp<100){b.hp=Math.min(100,b.hp+5);b.healAt=at;}
      if(s.ring&&s.ring.at<=at&&at<s.ring.end){for(const e of foes(t))if(dist(pos(e,at),s.ring)<=48){hit(e,8);if(alive(e)&&!e.burnImmune&&e.canBurn!==false)e.burnUntil=at+1100;}}
    }
  }
  function impact(fx,live,api,e,age,duration,k){
    if(live&&age>=0&&age<duration)fx.push(()=>sheet(api,k,age/duration,...(e.body||[e.x,e.y-9])));
  }
  function apply(t,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==136)return false;
    const s=t.S,a=t[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;}
    const ms=p*dt,partner=t[s.partner];let motion;
    switch(event.word){
      case '观阵':break;
      case '贴地疾跑':{const e=t[s.focus];if(alive(s)&&alive(e))motion=move(t,s,{x:e.x-30,y:e.y+3},.090,p,dt,live);break;}
      case '冲锋破阵':{
        if(!alive(s))break;
        const candidates=foes(t).filter(e=>dist(s,e)<=150);
        const e=candidates.filter(e=>e.front!==false).sort((a,b)=>dist(s,a)-dist(s,b))[0];if(!e)break;
        const from={x:s.x,y:s.y},dir=Math.sign(e.x-s.x)||1,end={x:e.x-dir*24,y:e.y+4};
        const length=dist(from,end),speed=.175,run=Math.min(length,Math.max(0,ms-105)*speed),u=length?run/length:1;
        s.x=from.x+(end.x-from.x)*u;s.y=from.y+(end.y-from.y)*u;s.face=dir;s.heatTravel=Math.min(14,s.heatTravel+run);
        if(live){if(ms<105)s.frame=4;else if(run<length)s.walk=run;else s.frame=ms<105+length/speed+105?5:0;
          if(run>1&&run<length)fx.push(()=>sheet(api,'trail',u,...s.tail,dir));}
        if(length>0)for(const b of candidates){
          const dx=end.x-from.x,dy=end.y-from.y,v=clamp(((b.x-from.x)*dx+(b.y-from.y)*dy)/(length*length));
          const pt={x:from.x+v*dx,y:from.y+v*dy},gap=dist(pt,b);
          if(gap>21)continue;const h=105+v*length/speed+65;
          if(live&&ms>=h-115&&ms<h)fx.push(()=>{const z=clamp((ms-h+115)/115);sheet(api,'orb',z,pt.x+(b.x-pt.x)*z,pt.y-7+(b.y-pt.y)*z,dir);});
          if(ms>=h)hit(b,10);impact(fx,live,api,b,ms-h,210,'impact');
        }break;}
      case '热鬃扑咬':{
        const b=t[s.focus];if(!alive(b)||!alive(s)||dist(s,b)>50)break;
        const dir=Math.sign(b.x-s.x)||s.face,from={x:s.x,y:s.y},end={x:b.x-dir*17,y:b.y+2},d=dist(from,end);
        const run=Math.min(d,Math.max(0,ms-88)*.16),h=88+d/.16+60,u=d?run/d:1,heated=s.heatTravel>=14;
        s.x=from.x+(end.x-from.x)*u;s.y=from.y+(end.y-from.y)*u;s.face=dir;
        if(live){s.frame=ms<88?4:run<d?36:ms<h?4:ms<h+105?6:0;if(run>0&&run<d)s.flying=3.5*Math.sin(Math.PI*u);}
        if(ms>=h){hit(b,heated?23:15);s.heatTravel=0;}
        impact(fx,live,api,b,ms-h,260,heated?'impact':'bite');break;}
      case '守护驻足':break;
      case '远离搭档':case '返回搭档':case '靠近火圈':case '移近搭档':{
        if(!alive(a)||!partner)break;const back=event.word==='返回搭档',ally=event.word==='远离搭档'||back;
        const x=ally?s.x+(back?38:92):partner.x+(event.word==='靠近火圈'?19:13);
        motion=move(t,a,{x,y:ally?s.y+3:partner.y+6},.080,p,dt,live);break;}
      case '围巾铺火':{
        if(!alive(s)||!alive(partner)||dist(s,partner)>140)break;const at=s.start+dt*.42;
        if(live)s.frame=p<.20?4:p<.42?16:p<.62?17:0;
        if(s.now>=at)s.ring={x:partner.x,y:partner.y,at,end:at+3200};
        break;}
      case '尾尖弹火':{
        if(!alive(s))break;const list=foes(t).filter(e=>dist(s,e)<=120);
        const b=(alive(partner)?list.filter(e=>e.approaching===s.partner).sort((a,c)=>dist(a,partner)-dist(c,partner))[0]:null)||
          list.find(e=>e.key===s.focus)||list.sort((a,c)=>dist(a,s)-dist(c,s))[0];if(!b)break;
        s.face=Math.sign(b.x-s.x)||1;const launch=dt*.27,flight=dist(s,b)/.24,h=launch+flight;
        if(live){s.frame=p<.13?0:p<.24?20:p<.38?22:p<.47?20:0;
          if(ms>=launch&&ms<h)fx.push(()=>{const u=(ms-launch)/flight;sheet(api,'orb',u,s.tail[0]+(b.body[0]-s.tail[0])*u,s.tail[1]+(b.body[1]-s.tail[1])*u-6*Math.sin(Math.PI*u),s.face);});}
        if(ms>=h)hit(b,17);impact(fx,live,api,b,ms-h,230,'impact');break;}
      default:return false;
    }
    if(event.word==='移近搭档'&&alive(a)&&partner)a.approaching=s.partner;
    if(group.at(-1)===event)advance(t,motion);
    return true;
  }
  return {layout,ground,status,apply};
})();
