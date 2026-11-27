// A lash is drawn between two live anchors. Input geometry, damage and root
// duration remain in battle coordinates even when the scene is scrubbed.
const weepinbellArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const enemies=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,name,t,x,y,angle=0,sx=1,sy=1){
    const im=api.image('move-art/weepinbell-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(t)),layers=api.layers;layers.save();layers.translate(Math.round(x),Math.round(y));
    layers.rotate(angle);layers.scale(sx,sy);layers.sprite(im,f%5*140,Math.floor(f/5)*112,140,112,-28,-56,140,112);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;
    for(const unit of Object.values(actors)){unit.cleanHud=true;unit.mark='';}
    Object.assign(S,{x:94,y:107,face:1,tendril:!plan.branch,acid:!!plan.branch,focusKey:'E'});Object.assign(E,{x:160,y:106});
    if(B)Object.assign(B,{x:168,y:121});if(C)Object.assign(C,{x:209,y:97});if(A)Object.assign(A,{x:119,y:107});
    if(!plan.branch&&plan.slot==='trait'){
      S.x=127;Object.assign(E,{x:171,y:120});if(B)Object.assign(B,{x:180,y:100});
    }
    if(!plan.branch&&plan.slot==='skill'){
      Object.assign(E,{x:168,y:99});Object.assign(B,{x:150,y:121});Object.assign(C,{x:215,y:105});
    }
    if(plan.branch&&plan.slot==='skill'){Object.assign(E,{x:136,y:103});Object.assign(B,{x:164,y:122});Object.assign(C,{x:196,y:105});}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%840/840;
    if(s.tendril)sheet(api,'tendril',q,s.body[0]-3*s.face,s.bounds[1]+2,0,s.face);
    if(s.acid)sheet(api,'lip',q,s.head[0],s.head[1]+1,0,s.face);
    for(const e of enemies(actors)){
      if(e.rootUntil>s.now)sheet(api,'bound',q,e.body[0],e.y-1);
      if(e.corrosion)sheet(api,'etch'+Math.min(3,e.corrosion),q,e.body[0]+2,e.body[1]);
    }
  }
  function vine(api,type,q,a,b,foot=false){
    const [x,y]=a.head,[tx,ty]=foot?[b.body[0],b.y-1]:b.body,dx=tx-x,dy=ty-y;
    sheet(api,type,q,x,y,Math.atan2(dy,dx),Math.hypot(dx,dy)/72);
  }
  function pose(a,p,active=false){
    a.frame=p<.12?0:p<.26?active?37:49:p<.54?active?38:50:p<.75?6:0;
    a.spriteOffsetX=-a.face*moveAnchors[a.id][1][a.frame][4];
  }
  function deal(target,n){target.hp=Math.max(0,target.hp-n);}
  function strike(s,b,p,live,fx,api){
    if(!alive(b)||dist(s,b)>85)return;
    s.face=Math.sign(b.x-s.x)||s.face;
    const hit=.45;if(p>=hit)deal(b,15);
    if(live){pose(s,p);if(p>.18&&p<.75)fx.push(()=>vine(api,'thrust',phase(p,.18,.75),s,b));
      if(p>=hit&&p<.73)fx.push(()=>sheet(api,'crack',phase(p,hit,.73),...b.body));}
  }
  function walk(actors,a,p,dt,speed,live,fx,api){
    if(!alive(a))return;
    const s=actors.S,start=s.start,ox=a.x,dir=a.face||Math.sign(s.x-a.x)||-1;
    const held=clamp((a.rootUntil||0)-start,0,p*dt);
    const length=speed*(p*dt-held)/930;a.x+=dir*length;a.face=dir;
    a.incoming=(s.x-a.x)*dir>0;
    if(live&&length)a.walk=length;
    if(!s.tendril||!speed||ox===s.x||(ox-s.x)*(a.x-s.x)>0||Math.abs(a.y-s.y)>60)return;
    const contact=start+held+Math.abs(ox-s.x)*930/speed,age=s.now-contact;
    if(age>=0){deal(a,9);if(live&&age<265){
      const q=age/265;fx.push(()=>vine(api,'whip',.50+.50*q,s,a));
      fx.push(()=>sheet(api,'crack',q,...a.body));
    }}
  }
  function root(actors,p,live,fx,dt,api){
    const s=actors.S,near=enemies(actors).filter(e=>e.incoming&&dist(s,e)<=90).sort((a,b)=>dist(s,a)-dist(s,b))[0];
    if(!near)return;
    const hit=.48;s.face=Math.sign(near.x-s.x)||1;
    if(p>=hit)near.rootUntil=s.start+dt*hit+1640;
    if(live){pose(s,p,true);if(p>.21&&p<.85)fx.push(()=>vine(api,'thrust',phase(p,.21,.79),s,near,true));
      if(p>.30&&p<.66)fx.push(()=>sheet(api,'knot',phase(p,.30,.66),near.body[0],near.y-1));
      if(p>=hit&&p<.72)fx.push(()=>sheet(api,'crack',phase(p,hit,.72),near.body[0],near.y-2));}
  }
  function corrode(s,target){
    const prior=target.corrosion||0;
    deal(target,Math.round(12*(1+.16*prior)));
    if(s.lastHit===target.key)target.corrosion=prior+1;
    s.lastHit=target.key;
  }
  function spit(s,b,p,live,fx,api){
    if(!alive(b)||dist(s,b)>100)return;
    const launch=.26,hit=launch+.56*dist(s,b)/100;s.face=Math.sign(b.x-s.x)||1;
    if(p>=hit)corrode(s,b);
    if(live){pose(s,p);if(p>=launch&&p<hit)fx.push(()=>{
      const u=phase(p,launch,hit),x=lerp(s.head[0],b.body[0],u),y=lerp(s.head[1],b.body[1],u)-3*Math.sin(u*Math.PI);
      sheet(api,'drop',u,x,y,0,s.face);
    });
    if(p>=hit&&p<hit+.26)fx.push(()=>sheet(api,'splash',phase(p,hit,hit+.26),...b.body));}
  }
  function spray(actors,p,live,fx,api){
    const s=actors.S,members=enemies(actors).filter(b=>{
      const dx=(b.x-s.x)*s.face,dy=b.y-s.y;return dx>0&&Math.hypot(dx,dy)<=90&&Math.abs(dy)<=dx*Math.tan(Math.PI/6);
    });
    if(!members.length)return;
    const launch=.25;
    if(live){pose(s,p,true);if(p>=launch&&p<.93)fx.push(()=>sheet(api,'fan',phase(p,launch,.93),...s.head,0,s.face));}
    for(const b of members){
      const hit=launch+.48*dist(s,b)/90;
      if(p>=hit)deal(b,15+Math.round((b.corrosion||0)*2));
      if(live&&p>=hit&&p<hit+.23)fx.push(()=>sheet(api,'splash',phase(p,hit,hit+.23),...b.body));
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==70)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event));
    if(!group||group[0]===event)s.start=s.now||0;s.now=s.start+p*dt;
    switch(event.word){
      case '穿过身侧':case '侧边靠近':case '接近':case '继续前行':
        walk(actors,a,p,dt,{'穿过身侧':79,'侧边靠近':17,'接近':14,'继续前行':12}[event.word],live,fx,api);return true;
      case '候场':return true;
      case '前排上步':a.x+=14*p;if(live)a.walk=14*p;return true;
      case '成为目标':s.focusKey=a.key;return true;
      case '藤刺':strike(s,actors[s.focusKey],p,live,fx,api);return true;
      case '藤索结':root(actors,p,live,fx,dt,api);return true;
      case '喷一滴酸':spit(s,actors[s.focusKey],p,live,fx,api);return true;
      case '张口喷酸':spray(actors,p,live,fx,api);return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
