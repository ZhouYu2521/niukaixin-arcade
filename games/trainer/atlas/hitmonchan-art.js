const hitmonchanArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,k,u,pt,dir=1){
    const im=api.image('move-art/hitmonchan-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*u),cols=im.naturalWidth/64,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));c.scale(dir,1);
    c.sprite(im,f%cols*64,Math.floor(f/cols)*48,64,48,-32,-28,64,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:133,y:106,comboRoute:!plan.branch,chain:0,left:true,current:'E',log:[]});
    if(as.E)Object.assign(as.E,{x:159,y:106});
    if(as.B)Object.assign(as.B,{x:plan.branch?106:169,y:plan.branch?108:94});
  }
  function guarding(s,b){return !s.comboRoute&&alive(b)&&b.key===s.current&&(b.x-s.x)*s.face>0;}
  function status(as,t,api){
    const s=as.S;if(s.comboRoute&&s.chain===2)sheet(api,'ready',t%640/640,s.hand,s.face);
    if(guarding(s,as[s.current]))sheet(api,'guard',t%700/700,[s.head[0]+2*s.face,s.head[1]+2],s.face);
  }
  function damage(b,n){
    const absorbed=Math.min(n,b.shield||0);b.shield=(b.shield||0)-absorbed;
    const lost=Math.min(b.hp,n-absorbed);b.hp-=lost;return lost;
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const s=as.S,{from,to,word,n}=ev,a=as[from];let b=as[to];
    if(word==='守位')return true;
    if(word==='盾值'){if(alive(a)&&p>=.20)a.shield=n;return true;}
    if(word==='绕背'){
      const x=s.x-24*s.face,dx=x-a.x;a.x+=dx*p;a.y+=13*Math.sin(Math.PI*p);
      if(live)a.walk=Math.abs(dx*p);return true;
    }
    const incoming=a!==s,fast=word==='音速拳',counter=word==='双倍奉还';
    if(!alive(a))return true;
    if(fast)b=as[s.engaged];
    if(counter)b=s.log.slice().reverse().map(entry=>as[entry.key]).find(e=>alive(e)&&dist(s,e)<=55);
    if(word==='试探刺拳')b=foes(as).filter(e=>dist(s,e)<=50).sort((l,r)=>dist(s,l)-dist(s,r))[0];
    if(!alive(b))return true;
    const d=dist(a,b),reach=counter?55:50;if(d>reach)return true;
    a.face=Math.sign(b.x-a.x)||a.face;
    const run=clamp(p,.03,fast?.16:.33),gap=Math.max(0,d-16);
    if(d){a.x+=gap*run*(b.x-a.x)/d;a.y+=gap*run*(b.y-a.y)/d;}
    const at=fast?.30:.52,follow=.74;
    const same=s.engaged===b.key,chain=same?s.chain:0;
    const extra=!incoming&&s.comboRoute&&chain===2;
    const left=s.left;
    if(!incoming){s.current=b.key;if(s.engaged!==b.key){s.chain=0;s.engaged=b.key;}}
    if(live){
      if(gap*run>0&&run<1)a.walk=gap*run;
      else{const after=extra&&p>.64;
        a.frame=api.cel(a,after?clamp(p,.62,.96):p,after?.35:at,a===s&&(after?!left:!left||counter));
        if(a.frame!==null&&a.frame!==undefined)a.spriteOffsetX=-moveAnchors[a.id][1][a.frame][4]*a.face;
      }
    }
    if(p>=at){
      const guard=incoming&&word==='来拳'&&guarding(s,a);
      const receipt=counter?s.log.slice().reverse().find(entry=>entry.key===b.key):null;
      const harm=incoming?(guard?8:16):counter?12+100*(receipt?.lost||0)/(b.maxHp||100):12;
      const loss=damage(b,harm);
      if(incoming&&loss>0){s.log=s.log.filter(entry=>entry.key!==a.key);s.log.push({key:a.key,lost:loss*(b.maxHp||100)/100});}
      if(!incoming&&s.comboRoute){s.chain=extra?0:chain+1;s.left=!left;}
      if(live&&p<at+.19){
        const u=clamp(p,at,at+.19);b.hit=u;
        fx.push(()=>{const point=[a.face>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];
          sheet(api,counter?'counter':fast?'speed':'jab',u,point,a.face);
          if(guard)sheet(api,'guard',u,[b.head[0]+3*b.face,b.head[1]+2],b.face);});
      }
    }
    if(extra&&p>=follow&&alive(b)){
      damage(b,12);
      if(live&&p<.97){const u=clamp(p,follow,.97);b.hit=u;fx.push(()=>sheet(api,'double',u,[a.face>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]+2],a.face));}
    }
    return true;
  }
  return {layout,status,apply};
})();
