const nidorinaArt=(()=>{
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  function sheet(api,name,p,pt,dir=1){
    const im=api.image('move-art/nidorina-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(p*25),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,f%5*64,Math.floor(f/5)*48,64,48,-32,-28,64,48);layers.restore();
  }
  function ray(api,name,p,from,to){
    const im=api.image('move-art/field-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),layers=api.layers;layers.save();layers.translate(...from);
    layers.transform((to[0]-from[0])/96,(to[1]-from[1])/96,0,1,0,0);
    layers.sprite(im,f%4*124,Math.floor(f/4)*48,124,48,-12,-25,124,48);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,A,B,F}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:132,y:104,face:1,listen:!!plan.branch});
    Object.assign(E,{x:166,y:104,face:-1});
    if(A)Object.assign(A,{x:111,y:103,face:1,battleTarget:'B'});
    if(F)Object.assign(F,{x:94,y:85,face:1,battleTarget:'E'});
    if(B)Object.assign(B,{x:204,y:87,face:-1});
    if(!plan.branch&&plan.slot==='trait'){A.x=148;A.y=106;E.x=166;B.x=216;}
    if(plan.branch&&A){A.x=85;A.y=93;B.x=163;B.y=86;}
  }
  function partners(actors,radius){
    return [actors.A,actors.F].filter(a=>alive(a)&&distance(actors.S,a)<=radius);
  }
  function status(actors,time,api){
    const s=actors.S,u=time%750/750;
    if(!s.listen&&partners(actors,35).length)sheet(api,'spine',u,[s.body[0]-4*s.face,s.bounds[1]+5],s.face);
    if(s.listen)sheet(api,'ear',u,[s.head[0]-2*s.face,s.bounds[1]+2],s.face);
    for(const e of [actors.E,actors.B,actors.C])if(alive(e)&&e.charmed)sheet(api,'charm',u,[e.body[0],e.bounds[1]]);
  }
  function pick(actors,fallback){
    const s=actors.S,enemies=[actors.E,actors.B,actors.C].filter(e=>alive(e)&&distance(s,e)<=120);
    return enemies.find(e=>e.approachingRear&&alive(actors.A))||(enemies.includes(fallback)?fallback:enemies[0]);
  }
  function flash(api,fx,b,p,hit){
    if(p>=hit&&p<hit+.19){b.hit=phase(p,hit,hit+.19);fx.push(()=>sheet(api,'kick',b.hit,b.body));}
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word,n}=event,s=actors.S,a=actors[from],b=actors[to];
    if(word==='守位')return true;
    if(word==='接近后排'){
      if(!alive(actors.A))return true;
      const old=distance(a,actors.A),u=phase(p,.06,.89),dx=actors.A.x-a.x,dy=actors.A.y-a.y;
      a.x+=dx*.54*u;a.y+=dy*.54*u;a.approachingRear=distance(a,actors.A)<old;
      if(live){a.walk=old-distance(a,actors.A);a.face=Math.sign(dx)||a.face;}
      return true;
    }
    if(word==='离开并肩'){
      a.x-=64*phase(p,.1,.85);if(live){a.walk=64*p;a.face=-1;}return true;
    }
    if(word==='近袭'||word==='远射'){
      if(!alive(b)||!alive(a))return true;
      const near=word==='近袭',hit=.55,dir=Math.sign(b.x-a.x)||1;
      if(near&&distance(a,b)>55)return true;
      const counter=!s.listen&&partners(actors,35).includes(b)&&distance(s,a)<=45;
      if(p>=hit){b.hp=Math.max(0,b.hp-(a.charmed?7:14));if(counter)a.hp=Math.max(0,a.hp-8);}
      if(live){
        a.face=dir;a.frame=api.cel(a,p,hit,false);
        if(near)a.x+=dir*4*Math.sin(Math.PI*phase(p,.23,.83));
        else fx.push(()=>ray(api,'gust',Math.min(1,p*.61/hit),a.head,b.body));
        flash(api,fx,b,p,hit);
        if(counter&&p>=.36&&p<.73)fx.push(()=>ray(api,'needle',phase(p,.36,.73),[s.body[0]-s.face*4,s.bounds[1]+5],a.body));
      }
      return true;
    }
    if(word==='协助'){
      const ally=partners(actors,65).sort((l,r)=>baseProfiles[r.id][0][1]-baseProfiles[l.id][0][1])[0];
      if(!ally)return true;
      const target=actors[ally.battleTarget];if(!alive(target))return true;
      const hit=.56,dir=Math.sign(target.x-ally.x)||1;
      if(p>=hit)target.hp=Math.max(0,target.hp-14);
      if(live){
        ally.face=dir;s.face=Math.sign(ally.x-s.x)||1;s.frame=api.cel(s,p,.23,true);
        ally.frame=api.cel(ally,p,.36,false);
        if(p<.45)fx.push(()=>sheet(api,'help',phase(p,0,.45),s.head));
        if(p>.15&&p<.60)fx.push(()=>sheet(api,'help',phase(p,.15,.60),ally.body));
        if(ally.id===25)fx.push(()=>ray(api,'arc',phase(p,.30,.92),[ally.head[0]-2*dir,ally.head[1]+1],target.body));
        else{
          const u=Math.sin(Math.PI*phase(p,.26,.88));ally.x+=(target.x-ally.x-dir*17)*u;ally.y+=(target.y-ally.y)*u;
        }
        flash(api,fx,target,p,hit);
      }
      return true;
    }
    if(word==='二连踢'){
      if(!alive(b)||distance(s,b)>50)return true;
      const dir=Math.sign(b.x-s.x)||1;s.face=dir;
      s.x+=(b.x-dir*33-s.x)*phase(p,.02,.20);
      for(const hit of [.37,.70]){
        if(p>=hit)b.hp=Math.max(0,b.hp-8);
        if(live)flash(api,fx,b,p,hit);
      }
      if(live){
        const u=p<.53?phase(p,.12,.52):phase(p,.52,.98);
        s.frame=u<.3?47:u<.48?49:u<.73?51:55;
      }
      return true;
    }
    if(word==='复原'){a.charmed=false;return true;}
    if(word==='诱惑'||word==='毒针'){
      const target=pick(actors,b);if(!target)return true;
      const charm=word==='诱惑',hit=charm?.52:.49;
      if(p>=hit){if(charm)target.charmed=true;else target.hp=Math.max(0,target.hp-14);}
      if(live){
        s.face=Math.sign(target.x-s.x)||1;s.frame=api.cel(s,p,.24,charm);
        if(charm){
          if(p>.15&&p<.61)fx.push(()=>sheet(api,'charm',phase(p,.15,.61),s.head));
        }else fx.push(()=>ray(api,'needle',p,s.head,target.body));
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
