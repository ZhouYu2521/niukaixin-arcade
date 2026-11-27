const aerodactylArt=(()=>{
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=t=>['E','B','C'].map(k=>t[k]).filter(alive);
  const isolated=(t,e)=>!foes(t).some(b=>b!==e&&dist(b,e)<=60);
  function sheet(api,k,q,x,y,dir=1){
    const im=api.image('move-art/aerodactyl-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(q)),cols=im.naturalWidth/112,l=api.layers;
    l.save();l.translate(Math.round(x),Math.round(y));l.scale(dir,1);
    l.sprite(im,f%cols*112,Math.floor(f/cols)*108,112,108,-56,-55,112,108);l.restore();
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
  function layout(t,plan){const {S,E,B,C}=t;for(const a of Object.values(t)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:96,y:117,face:1,focus:'E',hunter:!plan.branch});
    Object.assign(E,{x:135,y:111});if(B)Object.assign(B,{x:152,y:124});if(C)Object.assign(C,{x:153,y:95});
    if(!plan.branch&&plan.slot==='skill'){Object.assign(B,{x:224,y:101});}
    if(plan.branch&&plan.slot==='skill'){S.x=64;Object.assign(E,{x:108,y:87});Object.assign(B,{x:204,y:111});Object.assign(C,{x:226,y:125});}
    if(plan.branch&&plan.slot!=='skill'){Object.assign(B,{x:plan.slot==='trait'?168:159,y:110});Object.assign(C,{x:114,y:124});}
  }
  function status(t,time,api){const s=t.S,q=time%850/850;
    sheet(api,s.hunter?'hunter':'brow',q,s.head[0]+2*s.face,s.head[1]-4,s.face);
    if(s.hunter)for(const e of foes(t))if(isolated(t,e))sheet(api,'prey',q,e.body[0],e.head[1]-6);
  }
  function hit(t,b,raw){if(!alive(b))return;const n=raw*(t.S.hunter&&isolated(t,b)?1.5:1),shield=Math.min(n,b.shield||0);
    b.shield=(b.shield||0)-shield;b.hp=Math.max(0,b.hp-n+shield);}
  function cue(api,fx,live,k,b,age,span){if(live&&age>=0&&age<span)fx.push(()=>sheet(api,k,age/span,...b.body));}
  function contact(t,p,dt,live,fx,api,iron,slot){const s=t.S;
    const eligible=foes(t).filter(e=>dist(s,e)<=65&&(!iron||(e.x-s.x)*s.face>0));
    const b=iron?(eligible.find(e=>e.key===s.focus)||eligible.sort((a,c)=>dist(s,a)-dist(s,c))[0]):eligible.find(e=>e.key===s.focus);
    if(!b)return;const dir=Math.sign(b.x-s.x)||s.face,ox=s.x,oy=s.y,dx=b.x-dir*22-ox,dy=b.y+4-oy,d=Math.hypot(dx,dy),ms=p*dt;
    const range=slot==='trait'?35:30,axis={x:b.x-ox,y:b.y-oy},len=Math.hypot(axis.x,axis.y)||1;
    const behind=iron?eligibleBehind(foes(t),b,axis,len,range):null;
    const moved=Math.min(d,Math.max(0,ms-80)*.14),u=d?moved/d:1,h=80+d/.14+60;
    s.x+=dx*u;s.y+=dy*u;s.face=dir;
    if(live){s.frame=ms<80?5:moved<d?(u<.52?2:6):ms<h?5:ms<h+115?6:0;
      if(moved>0&&moved<d)s.flying=2*Math.sin(Math.PI*u);}
    if(ms>=h){hit(t,b,iron?18:16);if(behind)hit(t,behind,12);}
    cue(api,fx,live,iron?'strike':'fang',b,ms-h,290);if(behind)cue(api,fx,live,'crush',behind,ms-h,250);
  }
  function eligibleBehind(list,b,axis,len,r){
    return list.filter(e=>{const x=e.x-b.x,y=e.y-b.y;
      return e!==b&&dist(b,e)<=r&&(x*axis.x+y*axis.y)/len>0&&Math.abs(x*axis.y-y*axis.x)/len<=14;
    }).sort((a,c)=>dist(b,a)-dist(b,c))[0];
  }
  function dive(t,p,live,fx,api){const s=t.S,ready=foes(t).filter(e=>dist(s,e)<=180);
    const b=ready.filter(e=>isolated(t,e)).sort((a,c)=>dist(s,a)-dist(s,c))[0]||ready.find(e=>e.key===s.focus);if(!b)return;
    const dir=Math.sign(b.x-s.x)||s.face,u=clamp((p-.20)/.44),ease=u*u*(3-2*u);
    s.x+=(b.x-dir*22-s.x)*ease;s.y+=(b.y+6-s.y)*ease;s.face=dir;
    if(live){s.frame=p<.10?1:p<.23?37:p<.39?40:p<.53?44:p<.65?46:p<.74?5:0;
      s.flying=p<.28?48*Math.sin(clamp(p/.28)*Math.PI/2):48*(1-clamp((p-.28)/.36)**1.65);
      if(p>.36&&p<.62)fx.push(()=>sheet(api,'wing',u,...s.body,dir));}
    if(p>=.65)hit(t,b,24);cue(api,fx,live,'crush',b,p-.65,.28);
  }
  function rocks(t,p,live,fx,api){const s=t.S,enemies=foes(t),center=fieldPoint(s,enemies,150,54);if(!center)return;
    if(live){s.frame=p<.15?1:p<.34?37:p<.55?38:0;
      for(const [x,y,delay] of [[-12,1,0],[7,4,.04],[0,-6,.08]]){
        const u=clamp((p-.22-delay)/.33);if(u>0&&u<1)fx.push(()=>sheet(api,'rock',u,center.x+x-5*(1-u),center.y+y-55*(1-u*u)));}
    }
    for(const e of enemies)if(dist(e,center)<=54.000001){if(p>=.58)hit(t,e,23);cue(api,fx,live,'crush',e,p-.58,.33);}
  }
  function apply(t,event,p,live,fx,plan,dt,api){if(plan.mon.id!==142)return false;if(!alive(t.S)&&event.from==='S')return true;
    switch(event.word){
      case '雷牙撕咬':case '铁翼头槌':contact(t,p,dt,live,fx,api,event.word==='铁翼头槌',plan.slot);break;
      case '岩群坠击':rocks(t,p,live,fx,api);break;
      case '高飞猎落':dive(t,p,live,fx,api);break;
      case '撤离目标':{const a=t[event.from],d=72*p;a.x+=d;a.face=1;if(live&&d)a.walk=d;break;}
      case '观阵':break;
      default:return false;
    }return true;
  }
  return {layout,status,apply};
})();
