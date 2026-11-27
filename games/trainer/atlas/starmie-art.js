const starmieArt=(()=>{
  const spinFrames=[[-6,-15,7,8,0,-3,5,-2,2,-9],[-9,-15,10,7,0,-4,3,-2,6,-9],[-10,-14,11,5,0,-4,0,-1,-8,-7],[-9,-15,10,7,0,-4,-3,-2,-6,-9],[-6,-15,7,8,0,-3,-5,-2,-2,-9],[-9,-14,10,7,1,-4,-1,-6,5,-8],[-10,-14,11,6,0,-4,0,-6,8,-7],[-9,-14,10,7,-1,-4,1,-6,-5,-8],[-6,-15,7,8,0,-3,5,-2,2,-9]],cores=[[5,-2],[0,-1],null,null,[3,-9],[-4,-6],[-5,-6],[20,-6],[2,-2],null,[0,-4],[9,-4],[5,-5],[5,-4],[5,-5],[5,-4],[-2,-9],[-2,-9],[-3,-9],[-3,-9],[5,-2],[17,-4],null,null,[3,-9],[-4,-6],[-5,-6],[20,-6],[-1,-2],[-1,-2],[-1,-1],[-1,-1],[3,-9],[3,-29],[5,-26],[5,-2],[2,-2],null,[0,-4],[5,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[6,-4],[2,-2],null,[0,-4],[5,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[9,-4],[6,-4],[5,-4],[4,-2],[5,-4],null,[5,-2],[3,-1],[0,-1],[-3,-1],[-5,-2],null,null,null,[5,-2]];
  if(moveAnchors[121][1].length===64)moveAnchors[121][1].push(...spinFrames);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  function core(a){
    const f=a.frame??0,pt=cores[f],g=moveAnchors[a.id][1][f];
    return pt&&g?[a.spriteX+pt[0]*a.face,a.y-g[3]+pt[1]-(a.flying||0)]:a.body;
  }
  function sheet(api,k,u,pt,end){
    const im=api.image('move-art/starmie-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*u),cols=im.naturalWidth/160,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));
    if(end)c.transform((end[0]-pt[0])/104,(end[1]-pt[1])/104,0,1,0,0);
    c.sprite(im,f%cols*160,Math.floor(f/cols)*64,160,64,-24,-36,160,64);c.restore();
  }
  function layout(as,plan){
    const {S,E,B,C}=as;for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:112,y:106,cutRoute:!plan.branch,progress:.65});
    if(E)Object.assign(E,{x:plan.branch?199:144,y:106});
    if(B)Object.assign(B,{x:plan.branch?225:plan.slot==='trait'?201:140,y:88});
    if(C)Object.assign(C,{x:plan.branch?249:190,y:115});
  }
  function status(as,t,api){const s=as.S;if(s.cutRoute&&foes(as).filter(e=>distance(e,s)<=60).length>=2)sheet(api,'swift',t%360/360,[s.x,s.body[1]+4]);}
  function hurt(e,n){const block=Math.min(n,e.shield||0);e.shield=(e.shield||0)-block;e.hp=Math.max(0,e.hp-(n-block));}
  function apply(as,ev,p,live,fx,plan,dt,api){
    const {word,from,to}=ev,s=as.S,a=as[from],b=as[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(!alive(a))return true;
    if(word==='入圈'||word==='出圈'){
      const tx=s.x+(word==='入圈'?29:91),dx=tx-a.x;a.x+=dx*p;a.face=Math.sign(dx)||a.face;if(live)a.walk=Math.abs(dx*p);return true;
    }
    if(word==='自我再生'){
      if(live)s.frame=api.cel(s,p,.56,true);
      if(live)fx.push(()=>sheet(api,'regen',p,core(s)));
      if(p>=.59)s.hp=Math.min(100,s.hp+50);return true;
    }
    if(word==='旋切时段'){
      const inner=foes(as).filter(e=>distance(s,e)<=55);
      if(!inner.length)return true;
      const faster=foes(as).filter(e=>distance(s,e)<=60).length>=2;
      const span=faster?510:850,age=s.progress*span+p*dt,n=Math.floor(age/span);
      s.progress=age/span-n;
      for(let i=0;i<n;i++)for(const e of inner)if(alive(e))hurt(e,10);
      if(live){
        const q=s.progress;s.frame=64+Math.min(spinFrames.length-1,Math.floor(q*spinFrames.length));
        fx.push(()=>sheet(api,'spin',q,core(s)));
        if(n&&q<.39)for(const e of inner){e.hit=q/.39;fx.push(()=>sheet(api,'hit',q/.39,e.body));}
      }return true;
    }
    if(!alive(b)||distance(s,b)>150)return true;
    const power=word==='力量宝石',launch=power?.31:.22,hit=launch+.22;
    if(live){
      a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,launch,power);
      if(p<launch)fx.push(()=>sheet(api,'charge',phase(p,.02,launch),core(a)));
      if(p>=launch&&p<hit+.15)fx.push(()=>sheet(api,power?'power':'thin',phase(p,launch,hit+.15),core(a),b.body));
    }
    if(p<hit)return true;
    hurt(b,power?26:14);
    const bounceRadius=plan.slot==='trait'?35:60;
    const neighbor=foes(as).filter(e=>e!==b&&distance(b,e)<=bounceRadius).sort((l,r)=>distance(l,b)-distance(r,b))[0];
    if(live&&p<hit+.17){b.hit=phase(p,hit,hit+.17);fx.push(()=>sheet(api,'hit',b.hit,b.body));}
    if(neighbor){
      const bounce=hit+.16;
      if(live&&p<bounce+.14)fx.push(()=>sheet(api,'bend',phase(p,hit,bounce+.14),b.body,neighbor.body));
      if(p>=bounce){hurt(neighbor,power?13:7);if(live&&p<bounce+.16){neighbor.hit=phase(p,bounce,bounce+.16);fx.push(()=>sheet(api,'hit',neighbor.hit,neighbor.body));}}
    }return true;
  }
  return {layout,status,apply};
})();
