// PMD poses stay foot-anchored. Water and shell light are exported pixelfx animations.
const wartortleArt=(()=>{
  const clamp=x=>Math.min(1,Math.max(0,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const mix=(a,b,t)=>a+(b-a)*t;
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/wartortle-'+name+'.png');
    if(!im.naturalWidth)return;
    const f=Math.round(clamp(t)*25),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*72,Math.floor(f/5)*56,72,56,-36,-33,72,56);layers.restore();
  }
  function layout(actors,plan){
    if(plan.mon.id!==8)return;
    const {S,E,A,B}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:A?144:126,y:108,face:1});
    Object.assign(E,{x:A?218:161,y:108,face:-1});
    if(A)Object.assign(A,{x:108,y:109,face:1});
    if(B)Object.assign(B,{x:169,y:91,face:-1});
  }
  function status(actors,time,api){
    const cycle=(time%800)/800;
    if(actors.S.shellCovered){
      const a=actors.S;sheet(api,'shell',cycle,a.body[0],a.body[1]+1,a.face);
    }
    for(const a of Object.values(actors))if(a.waterSlow)sheet(api,'slow',cycle,a.body[0],a.y-1);
  }
  function hurt(b,amount,p,live,hit){
    if(p<hit)return;
    b.hp=Math.max(0,b.hp-amount);
    if(live&&p<hit+.16)b.hit=phase(p,hit,hit+.16);
  }
  function impact(a,b,p,live,fx,api){
    const dir=Math.sign(b.x-a.x)||1,front=(a.x-b.x)*b.face>0,armored=b.shellCovered||front;
    const hit=.52;
    hurt(b,b.shellCovered?5:front?8:16,p,live,hit);
    if(!live)return;
    a.face=dir;
    const g=moveAnchors[a.id][1][0],edge=Math.max(5,g[2]);
    const idle=a.x,reach=b.x-dir*(edge+7);
    a.x=mix(idle,reach,phase(p,.15,hit)*(1-phase(p,hit+.04,.85)));
    a.walk=Math.abs(a.x-idle);
    fx.push(()=>{
      if(p<hit||p>hit+.4)return;
      const x=dir<0?b.bounds[2]-2:b.bounds[0]+2;
      sheet(api,armored?'rim':'bash',.10+.90*phase(p,hit,hit+.4),x,b.body[1],-dir);
    });
  }
  function melee(a,b,tail,p,live,fx,api){
    const dir=Math.sign(b.x-a.x)||1,hit=.53,start=a.x;
    const gap=tail?22:26;
    a.x=mix(start,b.x-dir*gap,phase(p,0,.24));a.face=dir;
    hurt(b,14,p,live,hit);
    if(tail&&b.approaching&&p>=hit)b.waterSlow=true;
    if(!live)return;
    if(p<.24&&Math.abs(start-a.x)>1){a.walk=Math.abs(start-a.x);return;}
    if(tail){
      if(p<.36)a.frame=20;
      else if(p<.45){a.frame=23;a.x-=dir*9;}
      else if(p<.72){a.frame=8;a.face=-dir;}
      else if(p<.85)a.frame=20;
      const baseX=b.x-dir*19;
      fx.push(()=>{
        if(p>=.24&&p<.41)sheet(api,'charge',phase(p,.24,.41),a.tail[0],a.body[1]-2,dir);
        if(p>=.31&&p<.72)sheet(api,'sweep',phase(p,.31,.72),baseX,b.body[1]+1,dir);
        if(p>=hit&&p<hit+.24){
          const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
          sheet(api,'bash',.1+.9*phase(p,hit,hit+.24),x,b.body[1],dir);
        }
      });
    }else{
      a.frame=p<.32?44:p<.43?46:p<.63?48:p<.80?50:0;
      a.x+=dir*3*phase(p,.42,hit)*(1-phase(p,.6,.84));
      fx.push(()=>{
        if(p>=hit&&p<hit+.32){
          const x=dir>0?b.bounds[0]+2:b.bounds[2]-2;
          sheet(api,'bash',.1+.9*phase(p,hit,hit+.32),x,b.body[1],dir);
        }
      });
    }
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==8)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to],{S,A}=actors;
    if(word==='@缩壳'){
      a.shellCovered=p>=.58;
      a.frame=p<.13?36:p<.33?37:p<.58?39:40;return true;
    }
    if(word==='清'){
      if(a===S){
        a.shellCovered=p<.26;
        a.frame=p<.26?40:p<.44?39:p<.63?37:null;
      }else{a.waterSlow=false;a.approaching=false;}
      return true;
    }
    if(word==='绕后'){
      const sx=a.x,sy=a.y;
      a.x=mix(sx,S.x-33,p);a.y=mix(sy,S.y,p)-12*Math.sin(Math.PI*p);
      a.face=p<.88?-1:1;if(live)a.walk=(sx-a.x);
      return true;
    }
    if(word==='撞击'){impact(a,b,p,live,fx,api);return true;}
    if(word==='头锤'||word==='水尾'){melee(a,b,word==='水尾',p,live,fx,api);return true;}
    if(word==='守后'||word==='@受威胁')return true;
    if(word==='前进'||word==='趋友'||word==='回追'||word==='缓行'){
      const old=a.x,dir=Math.sign(A.x-a.x)||-1;
      const returning=word==='回追'&&a.pushedFrom===A.key&&p>0;
      if(returning)a.waterSlow=true;
      const dest=word==='缓行'||returning?a.x+dir*(a.waterSlow?8:28):S.x-dir*28;
      a.x=mix(old,dest,p);a.face=dir;
      a.approaching=Math.abs(a.x-A.x)<=Math.abs(old-A.x);
      if(live)a.walk=Math.abs(old-a.x);
      return true;
    }
    if(word==='@减速')return true;
    if(word==='潮旋推开'){
      const dx=b.x-A.x,dy=b.y-A.y,length=Math.hypot(dx,dy)||1;
      const q=phase(p,.32,.75);b.x+=dx/length*42*q;b.y+=dy/length*42*q;
      if(p>=.32){b.waterSlow=false;b.approaching=false;b.pushedFrom=A.key;}
      if(live){
        a.face=dx<0?-1:1;a.frame=p<.13?0:p<.30?8:p<.53?10:p<.75?9:0;
        fx.push(()=>{
          if(p>.08&&p<.33)sheet(api,'charge',phase(p,.08,.33),a.hand[0],a.hand[1],a.face);
          sheet(api,'vortex',p,b.body[0],b.y-2,a.face);
        });
      }
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
