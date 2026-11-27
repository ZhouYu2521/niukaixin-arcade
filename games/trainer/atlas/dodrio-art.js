const dodrioArt=(()=>{
  const multiStrikeGeometry=[[-12,-23,14,7,-3,-5,11,-11,4,-18],[-13,-23,13,7,-4,-5,10,-11,3,-18],[-13,-21,12,7,-4,-5,9,-10,2,-17],[-14,-20,12,6,-5,-5,9,-10,2,-17],[-12,-22,13,8,-3,-6,11,-12,3,-16],[-13,-15,18,2,1,-6,15,-1,15,-6],[-9,-15,22,2,5,-6,19,-1,19,-6],[-2,-15,29,2,12,-6,26,-1,26,-6],[-3,-16,29,1,12,-6,27,-3,26,-7],[-2,-15,29,2,12,-6,26,-1,26,-6],[-3,-16,29,1,12,-6,27,-3,26,-7],[-2,-15,29,2,12,-6,26,-1,26,-6],[-3,-16,29,1,12,-6,27,-3,26,-7],[-2,-22,23,8,7,-6,21,-12,13,-16],[-7,-23,19,7,2,-5,16,-11,9,-18]];
  if(moveAnchors[85][1].length===70)moveAnchors[85][1].push(...multiStrikeGeometry);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function sheet(api,kind,p,pt,dir=1,slope=0){
    const im=api.image('move-art/dodrio-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.transform(dir,slope,0,1,0,0);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*56,64,56,-32,-32,64,56);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    const {S,E,B,C}=as;Object.assign(S,{x:100,y:106,relay:!plan.branch,sequence:0});
    Object.assign(E,{x:plan.branch?145:plan.slot==='skill'?186:139,y:106,ranged:false});
    if(B)Object.assign(B,{id:25,x:plan.branch?208:151,y:92,ranged:!!plan.branch});
    if(C)Object.assign(C,{x:231,y:112,ranged:false});
  }
  function status(as,t,api){
    const s=as.S;
    if(s.longStep)sheet(api,'stride',t%290/290,[s.x,s.y],s.face);
  }
  function damage(a,n){const blk=Math.min(n,a.shield||0);a.shield=(a.shield||0)-blk;a.hp=Math.max(0,a.hp-n+blk);}
  const speed=(a,b)=>!a.relay&&b.ranged?.105:.065;
  function run(a,b,max,stop){
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),step=Math.min(max,Math.max(0,d-stop));a.face=Math.sign(dx)||a.face;
    if(d){a.x+=dx*step/d;a.y+=dy*step/d;}return step;
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const s=as.S,{word,from,to}=ev,a=as[from];let b=as[to];
    if(word==='守位')return true;
    if(word==='追赶'){
      if(!alive(a)||!alive(b))return true;
      const boost=!s.relay&&b.ranged,step=run(a,b,speed(a,b)*p*dt,16);
      if(live&&step>0){a.walk=step;s.longStep=boost;}return true;
    }
    const jump=word==='啄背突袭',ram=word==='猛撞';
    if(jump){
      const eligible=foes(as).filter(e=>dist(a,e)<=150),shooters=eligible.filter(e=>e.ranged);
      b=(shooters.length?shooters:eligible).sort((l,r)=>dist(a,r)-dist(a,l))[0];
    }
    if(!alive(a)||!alive(b)){s.sequence=0;return true;}
    const travel=dist(a,b),stop=16,limit=jump?150:ram?100:55;
    if(travel>(jump||ram?limit:limit+stop)){s.sequence=0;return true;}
    const release=jump?.68:ram?.62:.38,gap=Math.max(0,travel-stop),special=jump||ram;
    const runMs=gap/speed(a,b);
    const reach=special?phase(p,.025,release-.10):runMs?Math.min(1,p*dt/runMs):1;
    const step=run(a,b,gap*reach,stop);
    if(live&&reach>0&&reach<1){
      a.walk=step;a.longStep=!s.relay&&b.ranged;
      if(jump)a.flying=32*Math.sin(Math.PI*reach);
    }
    if(!special){
      if(p*dt<runMs)return true;
      // Once the beaks meet their target, the native striking cadence is the same.
      p=Math.min(1,(p*dt-runMs)/630);
    }
    if(jump||ram){
      s.sequence=0;
      if(live&&reach>=1)a.frame=api.cel(a,p,release,true);
      if(p>=release){damage(b,jump?23:27);
        if(live&&p<release+.24){b.hit=phase(p,release,release+.24);fx.push(()=>sheet(api,'ram',b.hit,b.body,a.face));}}
      return true;
    }
    const cycle=word==='三首连啄'||word==='交错啄',times=cycle?[.39,.59,.79]:[.56];
    const single=['首喙','次喙','末喙'].indexOf(word);
    for(const [i,h] of times.entries()){
      const head=cycle?i:single;
      if(head<0)continue;
      if(live&&p>=h-.08&&p<h+.14){
        const q=phase(p,h-.08,h+.14);
        // The native Jab and MultiStrike cels lower, extend and recoil the three heads.
        const frames=head===0?[37,40,42,44]:head===1?[72,75,78,83]:[53,58,60,65];
        a.frame=frames[Math.min(3,Math.floor(q*4))];
        a.spriteOffsetX=-moveAnchors[a.id][1][a.frame][4]*a.face;
      }
      if(p<h||!alive(b))continue;
      const continuous=s.chainTarget===b.key&&s.sequence===head;
      s.sequence=head===0?1:continuous?head+1:0;s.chainTarget=b.key;
      const heavy=s.relay&&s.sequence===3;
      if(head===2)s.sequence=0;
      damage(b,heavy?16:8);
      if(live&&p<h+.15){
        const u=phase(p,h,h+.15);b.hit=u;
        fx.push(()=>{
          const offsets=word==='交错啄'?[-5,1,4]:[-3,0,3];
          sheet(api,heavy?'third':'peck',u,[a.face>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]+offsets[head]],a.face,[-.34,.08,.43][head]);
        });
      }
    }
    return true;
  }
  return {layout,status,apply};
})();
