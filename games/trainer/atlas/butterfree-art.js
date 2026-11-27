// Butterfree's powder, wing gusts and psychic effects are baked pixelfx sheets.
const butterfreeArt=(()=>{
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ramp=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,p)=>a+(b-a)*p;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
    if(t<0||t>1)return;
    const im=api.image('move-art/butterfree-'+name+'.png');if(!im.naturalWidth)return;
    const layers=api.layers,w=200,h=88,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25);
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.transform(sx,slope,0,sy,0,0);
    layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-65,-48,w,h);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B}=actors;
    if(plan.branch===0&&plan.slot==='trait'){
      Object.assign(S,{x:66,y:107});Object.assign(E,{x:225,y:107});
    }else if(plan.branch===0&&plan.slot==='skill'){
      Object.assign(S,{x:76,y:105});Object.assign(E,{x:177,y:109});Object.assign(B,{x:208,y:98});
      actors.C={...B,id:27,key:'C',x:290,y:118};
    }else if(plan.branch===1&&plan.slot==='trait'){
      Object.assign(S,{x:69,y:108});Object.assign(E,{x:154,y:114});Object.assign(B,{x:198,y:89});
      actors.C={...B,id:27,key:'C',hp:9,x:263,y:116};
    }
    for(const a of Object.values(actors))a.cleanHud=true;
  }
  function enemies(actors){return ['E','B','C'].map(k=>actors[k]).filter(b=>b&&b.hp>0);}
  function lowest(actors){
    return enemies(actors).filter(b=>dist(actors.S,b)<=150).sort((a,b)=>a.hp-b.hp||dist(actors.S,a)-dist(actors.S,b))[0];
  }
  function sleepable(b){return !b.sleepImmune&&b.canSleep!==false;}
  function circleEdges(a,ra,b,rb){
    const d=dist(a,b);
    if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,along=(ra*ra-rb*rb+d*d)/(2*d);
    const h=Math.sqrt(Math.max(0,ra*ra-along*along)),x=a.x+along*dx,y=a.y+along*dy;
    return [{x:x-h*dy,y:y+h*dx},{x:x+h*dy,y:y-h*dx}];
  }
  function powderCenter(actors,radius=54,eligible=sleepable,reach=150){
    const targets=enemies(actors).filter(b=>!b.hidden&&eligible(b)),points=[],edges=[];
    for(const [i,b] of targets.entries()){
      edges.push(...circleEdges(actors.S,reach,b,radius));
      for(const c of targets.slice(i+1)){
        points.push({x:(b.x+c.x)/2,y:(b.y+c.y)/2});
        edges.push(...circleEdges(b,radius,c,radius));
      }
    }
    let best=null,score=0;
    for(const pt of [...points,...targets,...edges]){
      if(dist(actors.S,pt)>reach+.00001)continue;
      const count=targets.filter(b=>dist(b,pt)<=radius+.00001).length;
      if(count>score){best=pt;score=count;}
    }
    return best;
  }
  function beatWings(a,p){
    const f=p<.14?36:p<.24?38:p<.34?40:p<.46?44:p<.60?47:50;
    a.frame=f;
    a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];
  }
  function wind(a,b,p,live,fx,api,plan){
    if(dist(a,b)>140)return;
    const hit=.60;
    if(p>=hit){b.hp=Math.max(0,b.hp-14);b.butterSlow=true;b.slowUntil=plan.slot==='basic'?1220:Infinity;}
    if(!live)return;
    a.face=Math.sign(b.x-a.x)||1;beatWings(a,p);
    if(p>=hit&&p<hit+.12)b.hit=ramp(p,hit,hit+.12);
    fx.push(()=>{
      const [tx,ty]=contact(a,b),sx=a.body[0]+a.face*2,sy=a.body[1]-1;
      if(p>=.24&&p<hit){
        const u=ramp(p,.24,hit);
        sheet(api,'gale',u,mix(sx,tx,u),mix(sy,ty,u)-3*Math.sin(Math.PI*u),a.face*(.72+.28*u),.8+.2*u);
      }
      if(p>=hit&&p<hit+.25)sheet(api,'windhit',ramp(p,hit,hit+.25),tx,ty,a.face);
    });
  }
  function contact(a,b){return [a.x<b.x?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
  function powder(actors,b,p,live,fx,api){
    if(b!==actors.E)return;
    const a=actors.S,center=powderCenter(actors);if(!center)return;
    if(live){
      beatWings(a,p);
      fx.push(()=>{
        const u=ramp(p,.21,.59),[sx,sy]=a.body,ty=center.y-14;
        if(p>=.21&&p<.59)sheet(api,'pollen',u,mix(sx,center.x,u),mix(sy,ty,u)-9*Math.sin(Math.PI*u),a.face);
        if(p>=.47)sheet(api,'cloud',ramp(p,.47,1),center.x,ty);
      });
    }
    if(p<.68)return;
    for(const target of enemies(actors)){
      if(!sleepable(target)||dist(target,center)>54.00001)continue;
      target.butterSleep=true;if(live)target.frame=28+Math.floor(p*8)%4;
    }
  }
  function ray(a,b,p,live,fx,api,amount){
    if(!b||dist(a,b)>150)return;
    const hit=.48;
    if(p>=hit)b.hp=Math.max(0,b.hp-amount);
    if(!live)return;
    a.face=Math.sign(b.x-a.x)||1;
    const f=p<.08?53:p<.20?55:p<.37?59:p<.7?63:68;
    a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];
    if(p>=hit&&p<hit+.12)b.hit=ramp(p,hit,hit+.12);
    fx.push(()=>{
      const [x,y]=a.head,[tx,ty]=contact(a,b);
      sheet(api,'ray',p,x,y,(tx-x)/112,a.butterDance?1.28:1,(ty-y)/112);
      if(p<=.36)sheet(api,'eye',ramp(p,0,.36),x,y);
      if(p>=hit&&p<hit+.25)sheet(api,'mindhit',ramp(p,hit,hit+.25),tx,ty,a.face*(a.butterDance?1.25:1));
    });
  }
  function walking(a,p,live,d){
    const step=d*p;a.x+=a.face*step;if(live)a.walk=step;
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==12)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to];
    if(word==='='){a.hp=n;return true;}
    if(word==='前进'||word==='缓行'||word==='散粉行'){
      if(word==='散粉行')a.butterSlow=false;
      walking(a,p,live,a.butterSlow?10:42);return true;
    }
    if(word==='翼风'){wind(a,b,p,live,fx,api,plan);return true;}
    if(word==='@减速')return true;
    if(word==='眠粉'){powder(actors,b,p,live,fx,api);return true;}
    if(word==='@睡眠'||word==='安睡'||word==='苏醒'){
      if(from==='E')for(const target of enemies(actors)){
        if(word==='苏醒'&&p>=.36)target.butterSleep=false;
        if(live&&target.butterSleep)target.frame=28+Math.floor(p*4)%4;
      }
      return true;
    }
    if(word==='锁定'){
      const target=lowest(actors);
      if(target&&live){a.face=Math.sign(target.x-a.x)||1;fx.push(()=>sheet(api,'eye',p,...a.head));}
      return true;
    }
    if(word==='念束'||word==='快速念束'){
      const target=lowest(actors);
      ray(a,target,p,live,fx,api,a.butterDance?22:14);return true;
    }
    if(word==='舞动'){
      if(live){
        const seq=[24,25,39,23,22,21,39,26],i=Math.min(7,Math.floor(p*8));
        a.frame=seq[i];a.spriteOffsetX=-a.face*moveAnchors[a.id][1][a.frame][4];
        fx.push(()=>sheet(api,'dance',p,...a.body));
      }
      return true;
    }
    if(word==='@蝶舞'){a.butterDance=true;return true;}
    if(word==='蝶舞散'){if(p>=.30)a.butterDance=false;return true;}
    return false;
  }
  function status(actors,time,api){
    for(const b of Object.values(actors)){
      if(!b.body)continue;
      const p=(time%930)/930;
      if(b.butterSlow&&time<b.slowUntil)sheet(api,'slow',p,b.body[0],b.y-2);
      if(b.butterSleep)sheet(api,'sleep',p,...b.head);
      if(b.butterDance)sheet(api,'dance',p,...b.body);
    }
  }
  return {layout,apply,status,powderCenter,areaCenter:powderCenter};
})();
