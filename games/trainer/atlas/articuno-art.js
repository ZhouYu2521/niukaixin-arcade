const articunoArt=(()=>{
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=t=>['E','B','C'].map(k=>t[k]).filter(alive);
  const allies=t=>['A','F'].map(k=>t[k]).filter(alive);
  function sheet(api,k,q,x,y,dir=1,angle=0,sx=1){
    const im=api.image('move-art/articuno-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(q)),cols=im.naturalWidth/196,l=api.layers;
    l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);l.scale(dir*sx,1);
    l.sprite(im,f%cols*196,Math.floor(f/cols)*100,196,100,-96,-58,196,100);l.restore();
  }
  function circleEdges(a,ra,b,rb){
    const d=dist(a,b);
    if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,along=(ra*ra-rb*rb+d*d)/(2*d);
    const h=Math.sqrt(Math.max(0,ra*ra-along*along)),x=a.x+along*dx,y=a.y+along*dy;
    return [{x:x-h*dy,y:y+h*dx},{x:x+h*dy,y:y-h*dx}];
  }
  function fieldPoint(s,enemies,reach,radius){
    const spots=[...enemies];
    for(const a of enemies){
      const d=dist(a,s);
      if(d>reach&&d<=reach+radius)spots.push({x:s.x+reach*(a.x-s.x)/d,y:s.y+reach*(a.y-s.y)/d});
      spots.push(...circleEdges(s,reach,a,radius));
    }
    for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
      const a=enemies[i],b=enemies[j];
      if(dist(a,b)<=2*radius){
        spots.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
        spots.push(...circleEdges(a,radius,b,radius));
      }
    }
    if(enemies.length>2)spots.push({x:enemies.reduce((n,a)=>n+a.x,0)/enemies.length,y:enemies.reduce((n,a)=>n+a.y,0)/enemies.length});
    let best,count=0,spread=Infinity;
    for(const pos of spots){
      if(dist(s,pos)>reach+.000001)continue;
      const members=enemies.filter(a=>dist(pos,a)<=radius+.000001);
      const sum=members.reduce((n,a)=>n+dist(a,pos)**2,0);
      if(members.length>count||(members.length===count&&sum<spread)){
        best=pos;count=members.length;spread=sum;
      }
    }
    return best;
  }
  function layout(t,plan){const {S,E,B,C,A,F}=t;for(const a of Object.values(t)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:83,y:116,face:1,focus:'E',snowVeil:!!plan.branch});
    Object.assign(E,{x:164,y:111});if(B)Object.assign(B,{x:180,y:87});if(C)Object.assign(C,{x:154,y:120});
    if(!plan.branch&&plan.slot==='skill'){Object.assign(S,{x:54,y:119});Object.assign(E,{x:234,y:84});Object.assign(B,{x:262,y:122});Object.assign(C,{x:68,y:121});}
    if(plan.branch){Object.assign(S,{x:143,y:113});Object.assign(A,{x:107,y:117});if(F)Object.assign(F,{x:165,y:95});
      if(plan.slot==='trait')Object.assign(E,{x:118,y:98});
      if(plan.slot==='basic'){Object.assign(E,{x:194,y:101});Object.assign(B,{x:223,y:123});}
    }
  }
  const behind=(s,a,r)=>alive(s)&&alive(a)&&(a.x-s.x)*s.face<0&&dist(s,a)<=r;
  function lineContains(e,line){if(!line)return false;const x=e.x-line.x,y=e.y-line.y,along=x*line.dx+y*line.dy,side=x*line.dy-y*line.dx;
    return along>=0&&along<=line.length&&Math.abs(side)<=12;}
  function ground(t,time,api){const s=t.S,r=s.road;
    if(r&&r.length>0)sheet(api,'road',time%900/900,r.x+r.dx*r.length/2,r.y+r.dy*r.length/2,1,Math.atan2(r.dy,r.dx),r.length/150);}
  function status(t,time,api){const s=t.S,q=time%900/900;
    sheet(api,'wing',q,s.body[0]-5*s.face,s.body[1]-5,s.face);
    if(s.storm&&s.now<s.storm.end)sheet(api,'storm',(s.now-s.storm.at)%800/800,s.storm.x,s.storm.y);
    for(const e of foes(t))if(lineContains(e,s.road))sheet(api,'slow',q,e.x,e.y);
    for(const a of allies(t)){if(s.snowVeil&&behind(s,a,60))sheet(api,'shelter',q,a.head[0]-4,snowShoulder(a));
      if(a.windEnd>s.now)sheet(api,'wind',q,a.body[0]-5,a.body[1]);}
  }
  function snowShoulder(a){return a.body[1]-4;}
  function hit(b,n){if(!alive(b))return;const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-(n-block));}
  function fxAt(fx,live,api,b,age,span,kind='impact'){if(live&&age>=0&&age<span)fx.push(()=>sheet(api,kind,age/span,...b.body));}
  function crossing(s,a,ms,live){
    const speed=.061,r=s.road,start={x:a.x,y:a.y};let left=ms,walked=0;
    // Horizontal movement is split exactly at the entry and exit faces of the
    // oriented beam rectangle. An enemy can enter and leave within one beat.
    const cuts=[0,ms*speed],x=a.x-(r?.x||0),y=a.y-(r?.y||0);
    if(r){for(const [base,coef,low,high] of [[x*r.dx+y*r.dy,r.dx,0,r.length],[x*r.dy-y*r.dx,r.dy,-12,12]])
      if(Math.abs(coef)>1e-9)for(const edge of [low,high]){const d=(edge-base)/coef;if(d>0&&d<ms*speed)cuts.push(d);}}
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length&&left>0;i++){const d=cuts[i]-cuts[i-1],mid={x:start.x+(cuts[i]+cuts[i-1])/2,y:start.y},v=speed*(lineContains(mid,r)?.52:1);
      const moved=Math.min(d,left*v);walked+=moved;left-=moved/v;}
    a.x+=walked;a.face=1;if(live&&walked)a.walk=walked;
  }
  function attackWindow(t,ms,dt,live,fx,api){
    const s=t.S,b=t.E;if(!alive(b))return;
    for(const a of allies(t)){const fast=Math.max(0,Math.min(ms,(a.windEnd||0)-s.start));
      let charge=a.attackProgress||0;const total=charge+fast/370+(ms-fast)/670;
      const count=Math.floor(total);a.attackProgress=total-count;
      for(let i=0;i<count;i++)hit(b,5);
      if(live){const age=a.attackProgress*(fast>=ms?370:670);
        a.face=Math.sign(b.x-a.x)||1;a.frame=age<90&&count?6:age<205&&count?4:0;
        if(count)fxAt(fx,live,api,b,age,135);}
    }
  }
  function projectile(s,b,ms,dt,live,fx,api,ward=false){
    const launch=140,flight=Math.max(75,dist(s,b)/.32),h=launch+flight;
    if(live){s.frame=ms<90?1:ms<launch+90?4:0;
      if(ms>=launch&&ms<h)fx.push(()=>{const u=(ms-launch)/flight,dx=b.body[0]-s.head[0],dy=b.body[1]-s.head[1];
        sheet(api,'feather',u,s.head[0]+dx*u,s.head[1]+dy*u,1,Math.atan2(dy,dx));});}
    if(ms>=h)hit(b,ward?9:18);fxAt(fx,live,api,b,ms-h,210,ward?'shelter':'impact');
  }
  function apply(t,event,p,live,fx,plan,dt,api){if(plan.mon.id!==144)return false;
    const s=t.S,a=t[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;}
    const ms=p*dt,b=t[event.to];
    switch(event.word){
      case '极光贯道':{
        if(!alive(s)||!alive(b))break;const d=dist(s,b);if(!d)break;
        const dx=(b.x-s.x)/d,dy=(b.y-s.y)/d,h=.28,u=clamp((p-h)/.25);s.face=Math.sign(dx)||1;
        if(live)s.frame=p<.15?37:p<.29?43:p<.56?52:0;
        if(p>=h){s.road={x:s.x,y:s.y,dx,dy,length:150*u};if(live&&p<.72&&u>0)fx.push(()=>sheet(api,'ray',u,s.x+dx*75*u,s.y-10+dy*75*u,1,Math.atan2(dy,dx),u));
          for(const e of foes(t))if(lineContains(e,s.road)){hit(e,16);const proj=(e.x-s.x)*dx+(e.y-s.y)*dy;fxAt(fx,live,api,e,p-h-.25*proj/150,.19);}}
        break;}
      case '踏冰前行':if(alive(a))crossing(s,a,ms,live);break;
      case '雪域纷降':{
        if(!alive(s))break;const c=fieldPoint(s,foes(t),180,90);if(!c)break;const at=s.start+dt*.34;
        if(live)s.frame=p<.15?37:p<.39?43:p<.57?51:0;
        if(s.now>=at)s.storm={x:c.x,y:c.y,at,end:at+2500};break;}
      case '顺风振翼':{if(!alive(s))break;const at=s.start+dt*.36;
        if(live)s.frame=p<.18?37:p<.36?43:p<.55?46:0;
        if(s.now>=at)for(const ally of allies(t))if(behind(s,ally,90))ally.windEnd=at+1950;break;}
      case '敌方远箭':if(alive(a)&&alive(b))projectile(a,b,ms,dt,live,fx,api,s.snowVeil&&behind(s,b,60));break;
      case '敌方近击':if(alive(a)&&alive(b)&&dist(a,b)<=45){if(live)a.frame=p<.20?4:p<.57?6:0;if(p>=.48)hit(b,18);fxAt(fx,live,api,b,p-.48,.22);}break;
      case '同窗普攻':attackWindow(t,ms,dt,live,fx,api);break;
      case '迫近后排':{const ally=allies(t).filter(e=>behind(s,e,90)).sort((x,y)=>dist(a,x)-dist(a,y))[0];if(!alive(a)||!ally)break;
        const dx=ally.x+14-a.x,dy=ally.y+6-a.y,d=Math.hypot(dx,dy),m=Math.min(d,ms*.095);if(d){a.x+=dx*m/d;a.y+=dy*m/d;a.face=Math.sign(dx)||1;if(live&&m&&m<d)a.walk=m;}a.threat=ally.key;break;}
      case '寒翎追击':{if(!alive(s))break;const list=foes(t).filter(e=>dist(s,e)<=145),b=list.filter(e=>behind(s,t[e.threat],90)).sort((x,y)=>dist(x,t[x.threat])-dist(y,t[y.threat]))[0]||list.find(e=>e.key===s.focus)||list[0];
        if(b)projectile(s,b,ms,dt,live,fx,api);break;}
      case '观阵':case '观察雪势':break;
      default:return false;
    }
    if(group.at(-1)===event&&s.storm){const z=s.storm;
      for(let at=z.at+250;at<=s.now&&at<z.end;at+=420)if(at>s.start)
        for(const e of foes(t))if(dist(e,z)<=90.000001){hit(e,7);fxAt(fx,live,api,e,s.now-at,180);}}
    return true;
  }
  return {layout,ground,status,apply};
})();
