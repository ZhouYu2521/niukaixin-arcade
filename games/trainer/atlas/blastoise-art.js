// The caster and target anchors are resolved from the current PMD frame before compositing pixelfx sheets.
const blastoiseArt=(()=>{
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ramp=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,p)=>a+(b-a)*p;
  function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
    if(t<0||t>1)return;
    const im=api.image('move-art/blastoise-'+name+'.png');
    if(!im.naturalWidth)return;
    const layers=api.layers,w=156,h=76,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25);
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.transform(sx,slope,0,sy,0,0);
    layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-29,-40,w,h);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B}=actors;
    if(plan.branch===0&&plan.slot==='trait'){
      Object.assign(S,{x:106,y:108,face:-1});Object.assign(E,{id:7,x:216,y:108});
    }else if(plan.branch===0&&plan.slot==='skill'){
      Object.assign(S,{x:149,y:105});Object.assign(E,{x:216,y:100});Object.assign(B,{x:81,y:113});
      actors.C={...B,id:27,key:'C',x:234,y:113};
    }else if(plan.branch===1&&plan.slot==='trait'){
      Object.assign(S,{x:69,y:103});Object.assign(E,{x:187,y:103});Object.assign(B,{x:207,y:85});
    }else if(plan.branch===1&&plan.slot==='skill'){
      Object.assign(S,{x:60,y:106});Object.assign(E,{x:167,y:107});Object.assign(B,{x:232,y:104});
      actors.C={...B,id:27,key:'C',x:208,y:133};
    }
    for(const a of Object.values(actors))a.cleanHud=true;
  }
  function hurt(b,p,hit,amount,live){
    if(p<hit)return;
    b.hp=Math.max(0,b.hp-amount);
    if(live&&p<hit+.13)b.hit=ramp(p,hit,hit+.13);
  }
  function muzzle(a,upper){
    if(a.id!==9)return a.head;
    // These two openings are separate on Shoot's contact pose, including in the right-facing atlas.
    const geometry=moveAnchors[a.id][1][a.frame];
    return [a.spriteX+(upper?12:9)*a.face,a.y-geometry[3]-(upper?14:3)];
  }
  function contact(a,b){return [a.x<b.x?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
  function shootPose(a,p){
    a.frame=p<.14?40:p<.23?41:p<.78?43:p<.89?46:47;
  }
  function projectile(a,b,p,live,fx,api,{amount=14,side=false,guard=false}={}){
    const launch=side?.41:.25,hit=side?.78:.62;
    hurt(b,p,hit,amount,live);
    if(!live)return;
    if(!side){a.face=Math.sign(b.x-a.x)||a.face;if(a.id===9)shootPose(a,p);else a.frame=api.cel(a,p,launch,false);}
    fx.push(()=>{
      const [sx,sy]=muzzle(a,side),[tx,ty]=contact(a,b),dir=Math.sign(tx-sx)||1;
      const phase=ramp(p,launch,hit);
      if(p>=launch&&p<hit){
        sheet(api,'ball',phase,mix(sx,tx,phase),mix(sy,ty,phase),dir*(side?.72:1),side?.72:1);
      }
      if(p>=launch&&p<launch+.13)sheet(api,'hit',ramp(p,launch,launch+.13),sx,sy,dir*.53,.53);
      if(p>=hit&&p<hit+.22)sheet(api,guard?'guard':'hit',ramp(p,hit,hit+.22),tx,ty,guard?-dir:dir,1);
    });
  }
  function centerShell(a){
    // Rotate contains its own forward travel. Remove that baked-in offset so the shell turns at its feet.
    a.spriteOffsetX=-a.face*moveAnchors[a.id][1][a.frame][4];
  }
  function tackle(a,b,p,live,fx,api,amount){
    const dir=Math.sign(b.x-a.x)||1,gap=18,close=ramp(p,.06,.61),back=ramp(p,.65,.90);
    const travel=Math.max(0,Math.abs(b.x-a.x)-gap);
    a.x+=dir*(travel*close-8*back);a.y=mix(a.y,b.y,close);
    hurt(b,p,.61,amount,live);
    if(!live)return;
    if(a.id===9){
      a.frame=p<.18?24:p<.42?21:p<.69?22:p<.83?23:24;
      a.face=dir;centerShell(a);
    }else{a.face=dir;a.frame=api.cel(a,p,.61,false);}
    if(p>=.61&&p<.88)fx.push(()=>sheet(api,'bump',ramp(p,.61,.88),...contact(a,b),dir,1));
  }
  function turn(a,p){
    const seq=[20,22,23,22,21,21,22,23,22,20],mirror=[1,-1,1,1,1,-1,-1,-1,1,1];
    const i=Math.floor(p*10)%10;
    a.frame=seq[i];a.face=mirror[i];centerShell(a);
  }
  function cannon(actors,b,p,live,fx,api){
    const a=actors.S,dx=(b.x-a.x)*a.face;
    if(b===actors.E&&live){
      shootPose(a,p);if(p>.26&&p<.41)a.frame=44;
      fx.push(()=>{
        for(const upper of [true,false]){
          const [x,y]=muzzle(a,upper);
          const reach=a.x+210*a.face-x,ey=a.y-(upper?16:10);
          sheet(api,'tube',p,x,y,reach/114,.83,(ey-y)/114);
        }
      });
    }
    if(dx<=0||dx>210||Math.abs(b.y-a.y)>15)return;
    const fraction=clamp((dx-10)/200);
    const hit=.05+.5*(.5-Math.sin(Math.asin(1-2*fraction)/3));
    hurt(b,p,hit,18,live);
    if(live&&p>=hit&&p<hit+.22)fx.push(()=>sheet(api,'hit',ramp(p,hit,hit+.22),...contact(a,b),a.face,.88));
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==9)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to];
    if(word==='靠近'||word==='侧近')return false;
    if(word==='箭'){projectile(a,b,p,live,fx,api,{amount:n,guard:true});return true;}
    if(word==='撞击'){tackle(a,b,p,live,fx,api,n??14);return true;}
    if(word==='旋身'){
      if(live){turn(a,p);fx.push(()=>sheet(api,'spin',p,a.x,a.body[1],.8,.8));}
      return true;
    }
    if(word==='壳旋'||word==='速旋壳击'){
      if(b===actors.E&&live){turn(a,p);fx.push(()=>sheet(api,'spin',p,a.x,a.body[1]));}
      if(Math.hypot(b.x-a.x,b.y-a.y)>55)return true;
      const hit=b.x<a.x?.55:.32;hurt(b,p,hit,12,live);
      if(live&&p>=hit&&p<hit+.20)fx.push(()=>sheet(api,'bump',ramp(p,hit,hit+.20),...contact(a,b),Math.sign(b.x-a.x)*.8,.8));
      return true;
    }
    if(word==='水弹'||word==='水枪'||word==='副炮'){
      const side=word==='副炮'||b!==actors.E;
      if(side&&(b===actors.E||Math.hypot(b.x-actors.E.x,b.y-actors.E.y)>35))return true;
      projectile(a,b,p,live,fx,api,{side,amount:n??14});return true;
    }
    if(word==='贯穿双炮'){cannon(actors,b,p,live,fx,api);return true;}
    return false;
  }
  return {layout,apply};
})();
