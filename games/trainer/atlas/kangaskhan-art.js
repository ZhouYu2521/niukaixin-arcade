const kangaskhanArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const pals=as=>[as.A,as.F].filter(alive);
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const protect=as=>!as.S.parentAttack&&pals(as).some(b=>b.hp<50&&dist(as.S,b)<=60);
  function sheet(api,k,p,pt,dir=1){
    const im=api.image('move-art/kangaskhan-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(p*25),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(dir,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-32,-26,64,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:127,y:106,parentAttack:!plan.branch});
    if(as.E)Object.assign(as.E,{x:152,y:105});
    if(as.B)Object.assign(as.B,{x:142,y:88});
    if(as.A)Object.assign(as.A,{x:100,y:95});
  }
  function status(as,t,api){const s=as.S;if(alive(s)&&protect(as))sheet(api,'pouch',t%800/800,[s.body[0]+2*s.face,s.body[1]+4],s.face);}
  function damage(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;b.hp=Math.max(0,b.hp-n+block);}
  function joey(api,p,a,b,dir){
    const im=api.image('move-art/kangaskhan-child.png');if(!im.naturalWidth)return;
    const u=phase(p,.54,.97),travel=u<.57?u/.57:(1-u)/.43,w=im.naturalWidth/4,h=im.naturalHeight;
    const src=[a.body[0]+5*dir,a.body[1]+3],dst=[dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];
    const x=src[0]+(dst[0]-src[0])*travel,y=src[1]+(dst[1]-src[1])*travel-7*Math.sin(Math.PI*travel);
    const c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
    c.sprite(im,Math.min(3,Math.floor(u*4))*w,0,w,h,-w/2,-h/2,w,h);c.restore();
  }
  function apply(as,e,p,live,fx,plan,dt,api){
    const {word,from,to}=e,s=as.S,a=as[from];let b=as[to];
    if(word==='=')return false;
    if(!alive(a)||word==='守位')return true;
    if(word==='远离'){a.x-=58*p;if(live){a.walk=58*p;a.face=-1;}return true;}
    if(word==='护身抱摔'){
      const endangered=pals(as).filter(ally=>dist(s,ally)<=60);
      b=foes(as).filter(enemy=>dist(s,enemy)<=65&&enemy.hostileUntil>s.start&&endangered.some(ally=>ally.key===enemy.hostileTarget))
        .sort((l,r)=>dist(s,l)-dist(s,r))[0];
      if(!b)return true;
      const bx=b.x,by=b.y,dir=Math.sign(bx-s.x)||s.face,reach=phase(p,.02,.30);
      const destX=bx-dir*17+dir*23,destY=by;
      s.x+=(bx-dir*17-s.x)*reach;s.y+=(by-s.y)*reach;
      if(live&&reach>0&&reach<1){s.walk=reach*dist(s,b);s.face=dir;}
      if(p>=.30){
        const pose=[36,37,38,39,40,41,42][Math.min(6,Math.floor(phase(p,.35,.68)*7))],g=moveAnchors[s.id][1][pose],h=moveAnchors[b.id][1][0];
        s.face=dir;
        const grip=phase(p,.30,.42),release=phase(p,.72,.86);
        const hand=s.x+dir*g[8]-b.face*h[4],height=s.y-g[3]+g[9]-h[5]+h[3];
        b.x=(bx+(hand-bx)*grip)*(1-release)+destX*release;b.y=by+(destY-by)*release;
        b.flying=(by-height)*grip*(1-release)+4*Math.sin(Math.PI*release);
        if(live){b.frame=0;if(p<.85)s.frame=pose;}
      }
      if(p>=.86){damage(b,24);if(live)fx.push(()=>sheet(api,'slam',phase(p,.86,1),[b.x,b.y]));}
      return true;
    }
    if(!alive(b))return true;
    const tail=word==='尾击',incoming=a!==s,hit=.49,range=tail?65:50,d=dist(a,b);
    if(d>range||(tail&&(b.x-a.x)*a.face<0))return true;
    if(incoming){a.hostileTarget=b.key;a.hostileUntil=s.start+dt+1100;}
    const dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
    const strike=(target,amount,u,kind)=>{
      damage(target,target===s&&protect(as)?Math.ceil(amount*.55):amount);
      if(live&&u>=0&&u<1){target.hit=u;fx.push(()=>sheet(api,kind,u,[dir>0?target.bounds[0]+1:target.bounds[2]-1,target.body[1]],dir));}
    };
    if(tail){
      if(live)a.frame=api.cel(a,p,hit,true);
      if(p>=hit)for(const foe of foes(as))if(dist(a,foe)<=65&&(foe.x-a.x)*dir>=0)strike(foe,14,phase(p,hit,.72),'tail');
      return true;
    }
    const run=phase(p,.02,.29),step=Math.max(0,d-17)*run;
    if(d){a.x+=step*(b.x-a.x)/d;a.y+=step*(b.y-a.y)/d;}
    if(live){if(run<1&&step>0)a.walk=step;else a.frame=api.cel(a,p,hit,word==='重拳');}
    if(p>=hit)strike(b,word==='重拳'?24:incoming?16:14,phase(p,hit,.68),word==='重拳'?'slam':'palm');
    if(a===s&&s.parentAttack&&word==='拍击'&&alive(b)){
      if(live&&p>=.54&&p<.97)fx.push(()=>joey(api,p,s,b,dir));
      if(p>=.785)strike(b,6,phase(p,.785,.97),'joey');
    }
    return true;
  }
  function prepare(as,start){as.S.start=start;}
  return {layout,status,apply,prepare};
})();
