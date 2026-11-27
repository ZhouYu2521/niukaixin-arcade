// Rendered pixelfx sunlight, nine-tailed foxfire and fire fields are independently
// attached to the caster, the current owner of a burn, or a static ground point.
const ninetalesArt=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const living=actors=>['E','B','C','D'].map(k=>actors[k]).filter(a=>a&&!a.hidden&&a.hp>0);
  function sheet(api,name,t,x,y,dir=1,angle=0,stretch=1,scale=1){
    const im=api.image('move-art/ninetales-'+name+'.png');if(!im.naturalWidth)return;
    const frame=Math.round(25*clamp(t)),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));if(angle)layers.rotate(angle);layers.scale(dir*stretch*scale,scale);
    layers.sprite(im,frame%5*112,Math.floor(frame/5)*72,112,72,-56,-42,112,72);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:65,y:106,face:1});Object.assign(E,{x:155,y:106,face:-1});
    if(!plan.branch){
      S.sunHolder=plan.slot!=='skill';S.sunlit=S.sunHolder;
      if(B){Object.assign(B,{x:204,y:107});Object.assign(C,{x:174,y:132});}
    }else{
      S.foxHolder=true;
      if(plan.slot==='trait'){
        Object.assign(E,{x:152,y:107,hp:20});Object.assign(B,{x:192,y:114});
        Object.assign(C,{x:174,y:86,hp:8,burnOwner:'other'});
        if(actors.A)Object.assign(actors.A,{x:111,y:124,face:1});
        actors.D={key:'D',id:27,hp:100,x:239,y:94,face:-1,mark:'',cleanHud:true};
      }
      if(plan.slot==='skill'){
        Object.assign(E,{x:155,y:112});Object.assign(B,{x:184,y:97});Object.assign(C,{x:266,y:112});
      }
    }
  }
  function ground(actors,time,api){
    const s=actors.S;
    const r=s.fireField;
    if(r)sheet(api,'ring',(time%840)/840,r.x,r.y,1,0,1,r.growth);
  }
  function status(actors,time,api){
    const s=actors.S,cycle=(time%770)/770;
    if(s.sunHolder)sheet(api,'sunseal',cycle,s.body[0]-6*s.face,s.bounds[1]+5);
    if(s.foxHolder)sheet(api,'foxseal',cycle,s.body[0]-8*s.face,s.body[1]-1);
    for(const b of living(actors)){
      if(b.burnOwner)sheet(api,b.burnOwner===s.key?'burn':'otherburn',cycle,b.body[0]-4*b.face,b.body[1]+1);
    }
  }
  function contact(api,b,p){sheet(api,'hit',p,b.body[0],b.body[1]);}
  function fireShot(actors,a,b,ghost,p,live,fx,api){
    if(dist(a,b)>(ghost?135:120))return;
    const start=.27,hit=.61,dir=Math.sign(b.x-a.x)||1;
    if(p>=hit){
      hurt(actors,b,12,p,hit,live,fx,api);
      if(ghost&&b.hp>0)b.burnOwner=actors.S.key;
    }
    if(!live)return;
    a.face=dir;a.frame=p<.12?0:p<start?8:p<.55?10:0;
    if(p>=start&&p<hit)fx.push(()=>{
      const q=phase(p,start,hit);
      sheet(api,ghost?'wisp':'ember',q,mix(a.head[0],b.body[0],q),mix(a.head[1],b.body[1],q)-2*Math.sin(Math.PI*q),dir);
    });
    if(!b.hidden&&p>=hit&&p<hit+.24)fx.push(()=>contact(api,b,.10+.9*phase(p,hit,hit+.24)));
  }
  function solar(actors,a,b,p,live,fx,api){
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
    if(!length||length>210||(b.x-a.x)*a.face<=0)return;
    const ux=dx/length,uy=dy/length,start=a.sunlit?.28:.58;
    const q=phase(p,start,start+.12),reach=210*q*q*(3-2*q);
    const targets=living(actors);
    for(const e of targets){
      const sx=e.x-a.x,sy=e.y-a.y,along=sx*ux+sy*uy,across=Math.abs(sx*uy-sy*ux);
      if(along<0||along>210||across>18||p<start||along>reach)continue;
      hurt(actors,e,21,p,start+.12*along/210,live,fx,api);
      if(live&&!e.hidden&&p<start+.26)fx.push(()=>contact(api,e,phase(p,start,start+.26)));
    }
    if(!live)return;
    a.frame=p<start?9:p<start+.2?10:0;
    if(p<start)fx.push(()=>sheet(api,'gather',phase(p,0,start),a.head[0]+3*a.face,a.head[1]));
    if(p>=start&&p<start+.40)fx.push(()=>{
      const angle=Math.atan2(b.body[1]-a.head[1],b.body[0]-a.head[0]),x=a.head[0]+105*Math.cos(angle),y=a.head[1]+105*Math.sin(angle);
      sheet(api,'lance',phase(p,start,start+.40),x,y,1,angle,210/50);
    });
  }
  function hurt(actors,a,amount,p,hit,live,fx,api,alsoFalling){
    if(a.hp<=0||p<hit)return;
    const owner=a.burnOwner,arrival=hit+.29;
    a.hp=Math.max(0,a.hp-amount);
    if(a.hp>0)return;
    a.burnOwner=null;a.hidden=p>=hit+.12;
    if(live&&!a.hidden)a.frame=16;
    if(!actors.S.foxHolder||owner!==actors.S.key)return;
    const next=living(actors).filter(e=>e!==a&&!alsoFalling?.has(e)&&dist(a,e)<=60)
      .sort((u,v)=>dist(a,u)-dist(a,v))[0];
    if(!next)return;
    if(p>=arrival)next.burnOwner=owner;
    if(live&&p<arrival)fx.push(()=>{
      const t=phase(p,hit,arrival),x=mix(a.x,next.body[0],t),y=mix(a.y-8,next.body[1],t)-5*Math.sin(Math.PI*t);
      sheet(api,'wisp',t,x,y,Math.sign(next.x-a.x)||1,0,1,.82);
    });
  }
  function burnTick(actors,a,p,live,fx,api){
    if(!a.burnOwner)return;
    hurt(actors,a,8,p,.43,live,fx,api);
    if(live&&a.hp>0&&p>=.43&&p<.74)fx.push(()=>contact(api,a,phase(p,.43,.74)));
  }
  function allyHit(actors,a,b,p,live,fx,api){
    const hit=.50,dir=Math.sign(b.x-a.x)||1;
    hurt(actors,b,8,p,hit,live,fx,api);
    if(!live)return;
    const start=a.x,q=phase(p,.08,hit)*(1-phase(p,hit+.07,.89));
    a.x=mix(start,b.x-dir*19,q);a.y=mix(a.y,b.y,q);a.face=dir;a.walk=Math.abs(a.x-start);
    if(!b.hidden&&p>=hit&&p<hit+.17)fx.push(()=>contact(api,b,.15+.85*phase(p,hit,hit+.17)));
  }
  function circleEdges(a,ra,b,rb){
    const d=dist(a,b);if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,off=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-off*off));
    const x=a.x+ux*off,y=a.y+uy*off;
    return [{x:x-h*uy,y:y+h*ux},{x:x+h*uy,y:y-h*ux}];
  }
  function fieldCenter(actors){
    const s=actors.S,enemies=living(actors),spots=[...enemies];
    for(const [i,a] of enemies.entries()){
      const d=dist(s,a);
      if(d>145&&d<=190)spots.push({x:s.x+145*(a.x-s.x)/d,y:s.y+145*(a.y-s.y)/d});
      spots.push(...circleEdges(s,145,a,45));
      for(const b of enemies.slice(i+1)){
        spots.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2},...circleEdges(a,45,b,45));
      }
    }
    let best,count=0,spread=Infinity;
    for(const spot of spots){
      if(dist(s,spot)>145.000001)continue;
      const inside=enemies.filter(e=>dist(spot,e)<=45.000001),sq=inside.reduce((n,e)=>n+dist(spot,e)**2,0);
      if(inside.length>count||(inside.length===count&&inside.length&&sq<spread)){best=spot;count=inside.length;spread=sq;}
    }
    return best;
  }
  function fieldTick(actors,p,live,fx,api,mover,start,end){
    const r=actors.S.fireField,hit=.55;if(!r||p<hit)return;
    const members=living(actors).filter(b=>{
      const at=b===mover?{x:mix(start,end,hit),y:b.y}:b;
      return dist(r,at)<=45.000001;
    });
    const alsoFalling=new Set(members.filter(b=>b.hp<=7));
    for(const b of members){
      hurt(actors,b,7,p,hit,live,fx,api,alsoFalling);
      if(live&&!b.hidden&&p<.80)fx.push(()=>sheet(api,'ember',phase(p,hit,.8),b.body[0],b.y-3));
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==38)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to],s=actors.S;
    switch(word){
      case '守位':return true;
      case '开晴':case '晴天场':s.sunlit=true;s.sunHolder=true;return true;
      case '火星':case '狐火':fireShot(actors,a,b,word==='狐火',p,live,fx,api);return true;
      case '日光束':solar(actors,a,b,p,live,fx,api);return true;
      case '队友撞击':allyHit(actors,a,b,p,live,fx,api);return true;
      case '灼烧结算':burnTick(actors,a,p,live,fx,api);return true;
      case '退火':a.burnOwner=null;return true;
      case '火旋':{
        const center=fieldCenter(actors);if(!center)return true;
        if(p>=.31)s.fireField={x:center.x,y:center.y,growth:phase(p,.31,.53)};
        if(live)a.frame=p<.15?0:p<.32?8:p<.54?10:0;
        fieldTick(actors,p,live,fx,api);return true;
      }
      case '火圈灼烧':fieldTick(actors,p,live,fx,api);return true;
      case '离圈':{
        const start=a.x,end=239;a.x=mix(start,end,p);a.face=1;
        if(live)a.walk=Math.abs(start-a.x);
        fieldTick(actors,p,live,fx,api,a,start,end);return true;
      }
      case '旋涡散去':if(s.fireField){s.fireField.growth=1-phase(p,0,.55);if(p>=.55)s.fireField=null;}return true;
    }
    return false;
  }
  return {layout,ground,status,apply};
})();
