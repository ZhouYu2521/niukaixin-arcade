// The protector and chosen ally wear matching pixelfx scale motifs. Damage
// settlement leaves the protector's PMD action intact.
const nidoqueenArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const lerp=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/nidoqueen-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(phase(t,0,1)*25),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*112,Math.floor(f/5)*72,112,72,-56,-42,112,72);layers.restore();
  }
  function chosen(actors){
    const s=actors.S;
    return ['A','F'].map(k=>actors[k]).filter(a=>a&&a.hp>0&&!a.hidden&&dist(s,a)<=60)
      .sort((a,b)=>a.hp-b.hp||dist(s,a)-dist(s,b))[0];
  }
  function layout(actors,plan){
    const {S,E,A,F,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:plan.branch?86:121,y:108,face:1});
    Object.assign(E,{x:plan.branch?188:157,y:108,face:-1});
    if(A){
      Object.assign(S,{x:124,y:103,broodGuard:true});
      Object.assign(A,{x:92,y:111,hp:70});Object.assign(F,{x:151,y:113,hp:40});
      Object.assign(E,{x:179,y:113});
    }
    if(plan.branch&&plan.slot==='skill'){
      Object.assign(E,{x:158,y:106});Object.assign(B,{x:190,y:97});Object.assign(C,{x:275,y:117});
    }else if(plan.branch){
      S.heavyStep=true;
      if(B){Object.assign(E,{x:207,y:117});Object.assign(B,{x:209,y:90});}
    }
  }
  function ground(actors,time,api){
    const q=actors.S.field;
    if(q)sheet(api,'quake',q.p,q.x,q.y);
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%860/860;
    if(s.broodGuard){
      sheet(api,'mantle',cycle,s.body[0]-4*s.face,s.body[1]-4,s.face);
      const a=chosen(actors);
      if(a)sheet(api,'ward',cycle,a.body[0]-5*a.face,a.body[1]-3,a.face);
    }
    if(s.heavyStep)sheet(api,'boots',cycle,s.body[0],s.y);
    for(const a of Object.values(actors))if(a.gravelSlow)sheet(api,'drag',cycle,a.body[0],a.y-1,a.face);
  }
  function exchange(actors,a,b,p,live,fx,api){
    const s=actors.S,guarded=chosen(actors)===b,hit=.54,dir=Math.sign(b.x-a.x)||1;
    if(p>=hit){b.hp=Math.max(0,b.hp-(guarded?12:20));if(guarded)s.hp=Math.max(0,s.hp-8);}
    if(!live)return;
    const start=a.x,step=phase(p,.08,hit)*(1-phase(p,.57,.92));
    a.x=lerp(start,b.x-dir*22,step);a.y=lerp(a.y,b.y,step);a.face=dir;a.walk=Math.abs(start-a.x);
    if(p>=hit&&p<.91)fx.push(()=>{
      const q=phase(p,hit,.91);
      sheet(api,'hit',.12+.88*q,b.body[0]+2,b.body[1],dir);
      if(guarded){
        sheet(api,'heavy',.13+.87*q,s.body[0]+5,s.body[1],dir);
        sheet(api,'relay',q,lerp(b.body[0],s.body[0],q),lerp(b.body[1],s.body[1],q));
      }
    });
  }
  function slam(a,b,p,live,fx,api,shoulder){
    const dir=Math.sign(b.x-a.x)||1,hit=shoulder?.56:.59;
    if(dist(a,b)>(shoulder?60:45)||(!shoulder&&(b.x-a.x)*a.face<0))return;
    const start=a.x,startY=a.y,step=phase(p,.02,.31);
    a.x=lerp(start,b.x-dir*24,step);a.y=lerp(a.y,b.y,step);a.face=dir;
    if(p>=hit)b.hp=Math.max(0,b.hp-(shoulder?15:22));
    if(!live)return;
    if(step>0&&step<1){a.walk=Math.hypot(a.x-start,a.y-startY);return;}
    if(shoulder){
      a.frame=p<.32?20:p<.47?21:p<.66?22:p<.79?20:0;
      if(a.frame===21||a.frame===22)a.x-=dir*11;
    }else{
      a.frame=p<.31?36:p<.44?37:p<.54?38:p<.72?39:44;
      if(a.frame===39)a.x-=dir*4;
    }
    if(p>=hit&&p<hit+.31)fx.push(()=>{
      const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
      sheet(api,shoulder?'hit':'heavy',.12+.88*phase(p,hit,hit+.31),x,b.body[1],dir);
    });
  }
  function rock(a,b,p,live,fx,api){
    if(dist(a,b)>130)return;
    const launch=.30,hit=.61,dir=Math.sign(b.x-a.x)||1;
    if(p>=hit){b.hp=Math.max(0,b.hp-13);b.gravelSlow=true;}
    if(!live)return;
    a.face=dir;a.frame=p<.13?8:p<launch?9:p<.46?11:0;
    if(p>=launch&&p<hit)fx.push(()=>{
      const q=phase(p,launch,hit),x=lerp(a.hand[0],b.body[0],q),y=lerp(a.hand[1],b.body[1],q)-5*Math.sin(Math.PI*q);
      sheet(api,'rock',q,x,y,dir);
    });
    if(p>=hit&&p<.9)fx.push(()=>sheet(api,'hit',.1+.9*phase(p,hit,.90),b.body[0],b.body[1],dir));
  }
  function circleEdges(a,ra,b,rb){
    const d=dist(a,b);
    if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,along=(ra*ra-rb*rb+d*d)/(2*d);
    const h=Math.sqrt(Math.max(0,ra*ra-along*along)),x=a.x+along*dx,y=a.y+along*dy;
    return [{x:x-h*dy,y:y+h*dx},{x:x+h*dy,y:y-h*dx}];
  }
  function fieldPoint(s,enemies){
    const spots=[...enemies];
    for(const a of enemies){
      const d=dist(a,s);
      if(d>150&&d<=200)spots.push({x:s.x+150*(a.x-s.x)/d,y:s.y+150*(a.y-s.y)/d});
      spots.push(...circleEdges(s,150,a,50));
    }
    for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
      const a=enemies[i],b=enemies[j];
      if(dist(a,b)<=100){
        spots.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
        spots.push(...circleEdges(a,50,b,50));
      }
    }
    if(enemies.length>2)spots.push({x:enemies.reduce((n,a)=>n+a.x,0)/enemies.length,y:enemies.reduce((n,a)=>n+a.y,0)/enemies.length});
    let best,count=0,spread=Infinity;
    for(const pos of spots){
      if(dist(s,pos)>150.000001)continue;
      const members=enemies.filter(a=>dist(pos,a)<=50.000001);
      const sum=members.reduce((n,a)=>n+dist(a,pos)**2,0);
      if(members.length>count||(members.length===count&&sum<spread)){
        best=pos;count=members.length;spread=sum;
      }
    }
    return best;
  }
  function field(actors,p,live,fx,api){
    const s=actors.S,targets=['E','B','C'].map(k=>actors[k]).filter(a=>a&&a.hp>0&&!a.hidden);
    const center=fieldPoint(s,targets);if(!center)return;
    const hit=.48;
    for(const b of targets){
      if(dist(center,b)>50.000001)continue;
      if(p>=hit)b.hp=Math.max(0,b.hp-22);
      if(live&&p>=hit&&p<hit+.33)fx.push(()=>sheet(api,'hit',.1+.9*phase(p,hit,hit+.33),b.body[0],b.y-2));
    }
    if(live){
      s.face=Math.sign(center.x-s.x)||1;s.frame=p<.19?12:p<.37?9:p<.55?10:0;
      if(p>=.24&&p<.93)s.field={x:center.x,y:center.y,p:phase(p,.24,.93)};
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==31)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to];
    switch(word){
      case '守位':return true;
      case '撤远':{
        const start=a.x;a.x=lerp(start,209,p);a.y=lerp(a.y,119,p);a.face=1;
        if(live)a.walk=Math.abs(a.x-start);return true;
      }
      case '近攻':exchange(actors,a,b,p,live,fx,api);return true;
      case '重拳':case '肩撞':slam(a,b,p,live,fx,api,word==='肩撞');return true;
      case '前进':{
        const travel=(a.gravelSlow?18:24)*p;a.x-=travel;a.face=-1;if(live)a.walk=travel;return true;
      }
      case '岩钉射':rock(a,b,p,live,fx,api);return true;
      case '地裂':field(actors,p,live,fx,api);return true;
      case '清':a.gravelSlow=false;return true;
    }
    return false;
  }
  return {layout,ground,status,apply};
})();
