const zapdosArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,k,p,x,y,end,angle){
    const im=api.image('move-art/zapdos-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(p*25),cols=im.naturalWidth/144,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));
    if(end){const dx=end[0]-x,dy=end[1]-y,d=Math.hypot(dx,dy)||1;c.transform(dx/104,dy/104,-dy/d,dx/d,0,0);}
    if(angle)c.rotate(angle);c.sprite(im,f%cols*144,Math.floor(f/cols)*64,144,64,-20,-34,144,64);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:90,y:104,face:1,count:0,rain:false});
    if(as.A)Object.assign(as.A,{id:7,x:65,y:121,rear:true});
    if(as.F)Object.assign(as.F,{id:25,x:49,y:87,rear:true});
    if(as.E)Object.assign(as.E,{x:185,y:100});
    if(as.B)Object.assign(as.B,{x:plan.slot==='skill'&&plan.branch?141:208,y:82});
    if(as.C)Object.assign(as.C,{x:227,y:117});
  }
  function prepare(as,beat,start,p,dt){as.S.now=start+p*dt;as.S.start=start;}
  function status(as,t,api){const s=as.S,u=t%710/710;
    if(s.count&&alive(s))sheet(api,'count',u,...s.hand);
    for(const b of foes(as)){if(b.charged)sheet(api,'charge',u,...b.body);if(b.paraUntil>s.now)sheet(api,'stun',u,...b.head);}
  }
  function wound(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);}
  function beam(api,k,p,src,dst){sheet(api,k,p,...src,dst);}
  function apply(as,e,p,live,fx,plan,dt,api){const s=as.S,a=as[e.from],b=as[e.to],w=e.word;
    if(w==='降雨'||w==='放晴'){if(p>.15)s.rain=w==='降雨';return true;}
    if(w==='候位'||!alive(a))return true;
    if(w==='后排威胁'){
      const rear=[as.A,as.F].filter(v=>alive(v)&&v.rear);if(!rear.length)return true;
      const near=v=>Math.min(...rear.map(r=>dist(r,v)));
      const target=foes(as).filter(v=>dist(s,v)<=150).sort((l,r)=>near(l)-near(r))[0];if(!target)return true;
      if(p>=.51&&!target.paraImmune&&!target.paralysisImmune&&target.canParalyze!==false)target.paraUntil=s.start+dt*.51+1350;
      if(live){s.frame=api.cel(s,p,.38,true);if(p>=.30&&p<.65)fx.push(()=>beam(api,'bolt',phase(p,.30,.65),s.head,target.body));}return true;
    }
    if(w==='雷羽'){
      const targets=foes(as).filter(v=>dist(s,v)<=135&&(v.x-s.x)*s.face>=dist(s,v)*Math.cos(Math.PI/5));
      if(live){s.frame=api.cel(s,p,.30,false);if(p>.29&&p<.75)fx.push(()=>{
        const q=phase(p,.29,.75);for(const r of [-.58,-.30,0,.30,.58])sheet(api,'quill',q,s.body[0]+135*q*Math.cos(r)*s.face,s.body[1]+135*q*Math.sin(r),null,s.face>0?r:Math.PI-r);
      });}
      for(const v of targets){const h=.29+.46*dist(s,v)/135;if(p>=h){wound(v,11);if(live&&p<h+.14)fx.push(()=>sheet(api,'core',phase(p,h,h+.14),...v.body));}}return true;
    }
    if(!alive(b))return true;
    const main=w==='轰雷',basic=w==='云雷',water=w==='水击',ranged=w==='远程命中';
    if(!main&&!basic&&!water&&!ranged)return true;
    if(dist(a,b)>(main?180:basic?150:160))return true;
    a.face=Math.sign(b.x-a.x)||a.face;
    const near=foes(as).filter(v=>v!==b&&dist(v,b)<=(main?75:60)).sort((l,r)=>dist(l,b)-dist(r,b));
    const splash=main&&s.rain?near.slice(0,2):water&&b.charged?near.slice(0,1):[];
    const h=.52,proc=ranged&&plan.branch&&alive(s)&&[as.A,as.F].includes(a)&&dist(s,a)<=60&&(s.count+1)%5===0;
    if(live){a.frame=api.cel(a,p,.34,main);if(p>=.29&&p<h+.12)fx.push(()=>{
      if(main||basic)beam(api,main?'thunder':'bolt',phase(p,.29,h+.12),[b.x-4,13],b.body);
      else beam(api,water?'water':'bolt',phase(p,.29,h+.12),a.hand,b.body);
    });}
    if(p>=h){wound(b,main?23:basic?14:5);
      if(basic&&s.rain)b.charged=true;
      if(water)b.charged=false;
      if(ranged&&plan.branch&&alive(s)&&[as.A,as.F].includes(a)&&dist(s,a)<=60)s.count=(s.count+1)%5;
    }
    if(p>=h+.10){for(const v of splash){wound(v,main?10:8);if(live&&p<.86)fx.push(()=>beam(api,'bolt',phase(p,.62,.86),b.body,v.body));}
      if(proc&&alive(b)){wound(b,12);if(live&&p<.88)fx.push(()=>beam(api,'thunder',phase(p,.62,.88),[b.x+6,11],b.body));}}
    return true;
  }
  return {layout,prepare,status,apply};
})();
