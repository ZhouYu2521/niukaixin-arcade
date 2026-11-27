const pikachuArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,name,p,pt,dir=1){
    const im=api.image('move-art/pikachu-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*p),layers=api.layers;layers.save();layers.translate(Math.round(pt[0]),Math.round(pt[1]));layers.scale(dir,1);
    layers.sprite(im,i%5*144,Math.floor(i/5)*112,144,112,-72,-56,144,112);layers.restore();
  }
  function cheek(a){return [a.head[0]-2*a.face,a.head[1]+1];}
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:plan.branch?144:80,y:102,face:1,chargeRoute:!plan.branch});
    Object.assign(E,{x:plan.branch?181:132,y:102,face:-1});
    if(!plan.branch&&['trait','basic'].includes(plan.slot))S.x=64;
    if(plan.branch===0&&plan.slot==='skill'){
      E.x=141;E.y=106;Object.assign(B,{x:207,y:102,face:-1});
      Object.assign(C,{x:151,y:130,face:-1});
    }
    if(plan.branch===1&&plan.slot==='skill'){
      E.x=175;Object.assign(B,{x:111,y:110});Object.assign(C,{x:219,y:102});
    }
    if(plan.branch===1&&plan.slot==='trait'){E.x=166;Object.assign(B,{x:224,y:102});}
  }
  function status(actors,t,api){
    const s=actors.S;
    if(s.charged)sheet(api,'stored',t%550/550,cheek(s),s.face);
    if(s.cloak!==undefined)sheet(api,'cloak',s.cloak,s.body,s.face);
    for(const a of Object.values(actors))if(a.staticLock)babyFieldArt.status({...a,shotShock:true},t,api);
  }
  function sparkOn(api,fx,b,p,hit){
    if(p>=hit&&p<hit+.26)fx.push(()=>sheet(api,'shock',phase(p,hit,hit+.26),b.body));
  }
  function arc(api,a,b,p,asset='arc'){
    const im=api.image('move-art/field-'+asset+'.png');if(!im.naturalWidth)return;
    const from=asset==='arc'?cheek(a):a.head,to=[a.face>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]],i=Math.round(25*p),layers=api.layers;
    layers.save();layers.translate(...from);layers.transform((to[0]-from[0])/96,(to[1]-from[1])/96,0,1,0,0);
    layers.sprite(im,i%4*124,Math.floor(i/4)*48,124,48,-12,-25,124,48);layers.restore();
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    const {from,to,word,n}=event,s=actors.S,a=actors[from],b=actors[to];
    if(word==='前进'){
      const stride=phase(p,.10,.88),dx=33*stride;s.x+=dx;
      if(dx>0&&s.chargeRoute)s.charged=true;
      if(live&&stride>0&&stride<1){
        const [first,ticks]=moveAnchors[s.id][4];
        s.frame=first+Math.floor(dx/4)%ticks.length;
      }
      return true;
    }
    if(word==='守位'||word==='观察')return true;
    if(word==='电扑'){
      const dx=b.x-s.x,dy=b.y-s.y,distance=Math.hypot(dx,dy);
      if(distance>80||b.hp<=0)return true;
      const travel=Math.max(0,distance-19),step=phase(p,.28,.55);
      s.face=Math.sign(dx)||s.face;
      if(distance>0){s.x+=dx/distance*travel*step;s.y+=dy/distance*travel*step;}
      const charged=!!s.charged;
      if(p>=.55){b.hp=Math.max(0,b.hp-(n??14)-(charged?6:0));s.charged=false;}
      if(live){
        // Push off, extend in the air, then plant both feet at contact.
        const attack=moveAnchors[s.id][3][0];
        s.frame=p<.12||p>=.85?0:attack+(p<.20?0:p<.28?1:p<.38?2:p<.46?3:p<.62?4:p<.73?5:9);
        if(travel>0)s.flying=Math.round(8*4*step*(1-step));
        if(charged&&p>=.25&&p<.55)fx.push(()=>sheet(api,'rush',phase(p,.25,.55),s.body,s.face));
        if(charged&&p>=.55&&p<.82)fx.push(()=>sheet(api,'contact',phase(p,.55,.82),b.body));
        if(p>=.55&&p<.74)b.hit=phase(p,.55,.74);
      }
      return true;
    }
    if(word==='穿阵'){
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len>145||b.hp<=0)return true;
      const ux=len?dx/len:a.face,uy=len?dy/len:0,travel=Math.max(0,len-12),step=phase(p,.22,.71);
      const targets=Object.values(actors).filter(e=>['E','B','C'].includes(e.key)&&e.hp>0);
      for(const e of targets){
        const ex=e.x-a.x,ey=e.y-a.y,along=ex*ux+ey*uy,off=Math.abs(ex*uy-ey*ux);
        if(along<0||along>len+1||off>12)continue;
        const hit=.22+.49*(travel>0?phase(along-12,0,travel):0);
        if(p>=hit)e.hp=Math.max(0,e.hp-(e===b?20:10));
        if(live){sparkOn(api,fx,e,p,hit);if(p>=hit&&p<hit+.12)e.hit=phase(p,hit,hit+.12);}
      }
      a.face=Math.sign(dx)||1;a.x+=ux*travel*step;a.y+=uy*travel*step;
      if(live){if(step>0&&step<1&&travel>0)a.walk=travel*step;else a.frame=api.cel(a,p,.71,false);if(p>.15&&p<.8)a.cloak=phase(p,.15,.8);}
      return true;
    }
    if(word==='抓'||word==='远射'){
      const melee=word!=='远射',hit=.55;
      // Replay a deterministic random roll only when a real melee hit occurs.
      let proc=false;
      if(p>=hit){
        s.hp=Math.max(0,s.hp-10);
        if(melee){
          s.staticSeed=((s.staticSeed??33)*16807)%2147483647;
          proc=(s.staticSeed%100)<30;
          if(proc)a.staticLock=true;
        }
      }
      if(live){
        a.face=Math.sign(s.x-a.x)||1;a.frame=api.cel(a,p,hit,false);
        if(melee)a.x+=a.face*5*Math.sin(Math.PI*phase(p,.23,.81));
        if(p>=hit&&p<.75)s.hit=phase(p,hit,.75);
        if(proc)sparkOn(api,fx,a,p,hit);
        if(!melee)fx.push(()=>arc(api,a,s,Math.min(1,p*.61/hit),'gust'));
      }
      return true;
    }
    if(word==='周身放电'){
      if(live){
        s.frame=api.cel(s,p,.29,true);
        if(p<.31)fx.push(()=>sheet(api,'gather',phase(p,0,.31),cheek(s),s.face));
        fx.push(()=>sheet(api,'burst',p,s.body));
      }
      for(const e of Object.values(actors)){
        if(!['E','B','C'].includes(e.key))continue;
        const d=Math.hypot(e.x-s.x,e.y-s.y);if(d>65)continue;
        // The front of the current expands on the sheet using cubic smoothstep.
        const u=.5-Math.sin(Math.asin(1-2*d/65)/3);
        const hit=.27+.33*u;
        if(p>=hit)e.hp=Math.max(0,e.hp-16);
        if(live&&p>=hit&&p<hit+.25){
          e.hit=phase(p,hit,hit+.25);
          fx.push(()=>sheet(api,'contact',e.hit,e.body));
        }
      }
      return true;
    }
    if(word==='电击'){
      if(Math.hypot(b.x-a.x,b.y-a.y)>120)return true;
      if(p>=.42)b.hp=Math.max(0,b.hp-14);
      if(live){a.face=Math.sign(b.x-a.x)||1;a.frame=api.cel(a,p,.30,false);fx.push(()=>arc(api,a,b,p));}
      return true;
    }
    return false;
  }
  return {layout,status,apply,arc};
})();
