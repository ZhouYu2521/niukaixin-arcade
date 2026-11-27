const omastarArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  function sheet(api,k,p,x,y,end,scale=1,face=1){
    const im=api.image('move-art/omastar-'+k+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*p),cols=im.naturalWidth/144,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));
    if(end){const dx=end[0]-x,dy=end[1]-y,d=Math.hypot(dx,dy)||1;c.transform(dx/104,dy/104,-dy/d,dx/d,0,0);}
    c.scale(scale*face,scale);c.sprite(im,i%cols*144,Math.floor(i/cols)*48,144,48,-16,-27,144,48);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:85,y:104,face:1,shots:[],progress:.55});
    if(as.E)Object.assign(as.E,{x:plan.branch?187:plan.slot==='trait'?163:127,y:103});
    if(as.B)Object.assign(as.B,{x:plan.branch?168:165,y:plan.branch?78:117});
    if(as.C)Object.assign(as.C,{x:188,y:128});
  }
  function damage(b,n){const absorb=Math.min(n,b.shield||0);b.shield=(b.shield||0)-absorb;b.hp=Math.max(0,b.hp-n+absorb);}
  function salvo(as,at){
    const s=as.S,main=as[s.target||'E'];if(!alive(main)||dist(s,main)>150)return false;
    const dx=main.x-s.x,dy=main.y-s.y,others=foes(as).filter(v=>v!==main&&dist(s,v)<=150&&dx*(v.x-s.x)+dy*(v.y-s.y)>0);
    const cross=v=>dx*(v.y-s.y)-dy*(v.x-s.x);
    const wings=[-1,1].map(sign=>others.filter(v=>cross(v)*sign>0).sort((a,b)=>dist(main,a)-dist(main,b))[0]);
    s.face=Math.sign(dx)||s.face;s.lastShot=at;
    for(const v of [main,...wings])if(v)s.shots.push({at,key:v.key,weak:v!==main,port:v===main?0:Math.sign(cross(v)),hit:false});return true;
  }
  function prepare(as,beat,start,p,dt){
    const s=as.S,end=start+p*dt;s.now=end;s.start=start;
    const spray=beat.some(e=>e.word==='水炮交战'||e.word==='加压交战'),boost=beat.some(e=>e.word==='加压交战');
    if(boost&&p>=.19)s.pressureEnd=start+.19*dt+1700;
    const walkers=beat.filter(e=>e.word==='靠近螺壳').map(e=>as[e.from]).filter(alive);
    const speed=.040;let nearest;
    for(const v of walkers){const d=dist(s,v);if(d<=17||end===start)continue;
      const at=start+Math.max(0,d-60)/speed;if(at<=end&&(!nearest||at<nearest.at))nearest={v,at};
    }
    if(nearest&&s.armed){s.armed=false;nearest.v.heldAt=nearest.at;nearest.v.heldUntil=nearest.at+780;}
    for(const v of walkers){
      const d=dist(s,v)||1,paused=Math.max(0,Math.min(end,v.heldUntil||0)-Math.max(start,v.heldAt??Infinity)),travel=Math.min(Math.max(0,d-17),speed*(p*dt-paused));
      v.x+=(s.x-v.x)*travel/d;v.y+=(s.y-v.y)*travel/d;v.face=Math.sign(s.x-v.x)||v.face;
      v.stride=(v.stride||0)+travel;if(travel>0&&end>=(v.heldUntil||0)&&d-travel>17.01)v.walk=v.stride;else delete v.walk;
    }
    for(let t=start;t<end;){
      const next=Math.min(end,t+10),on=start+.19*dt,until=s.pressureEnd||0;
      const boosted=Math.max(0,Math.min(next,until)-Math.max(t,boost?on:-Infinity));
      if(spray&&alive(s)){
        s.progress+=(next-t-boosted)/820+boosted/420;
        if(s.progress>=1)s.progress=salvo(as,next)?s.progress-1:1;
      }
      for(const shot of s.shots)if(!shot.hit&&next>=shot.at+160){shot.hit=true;const v=as[shot.key];if(alive(v))damage(v,shot.weak?5:12);}
      t=next;
    }
    s.shots=s.shots.filter(shot=>end-shot.at<405);
  }
  function status(as,t,api){const s=as.S,loop=t%660/660;
    if(s.armed)sheet(api,'brace',loop,s.x,s.y-3);
    if(s.now<s.pressureEnd)sheet(api,'pressure',loop,...s.body);
    for(const v of foes(as))if(s.now>=v.heldAt&&s.now<v.heldUntil)sheet(api,'arm',.5,...s.body,[v.x,v.y-2]);
    for(const shot of s.shots){const v=as[shot.key],age=s.now-shot.at;
      const port=shot.port,fromX=s.head[0]+s.face*(port?0:3),fromY=s.head[1]+2+port*4;
      const edge=[v.bounds[s.face>0?0:2]+s.face*2,v.body[1]];
      if(age<360)sheet(api,shot.weak?'side':'stream',phase(age,0,360),fromX,fromY,edge);
      if(age>=160)sheet(api,'spray',phase(age,160,405),...edge,null,shot.weak?.68:1,s.face);
    }
  }
  function apply(as,e,p,live,fx,plan,dt,api){
    const s=as.S,b=as[e.to],w=e.word;
    if(w==='伏下'){if(p>=.40)s.armed=true;if(live)s.tucked=p>=.4;return true;}
    if(live&&s.armed)s.tucked=true;
    if(w==='水炮交战'||w==='加压交战'){
      const age=s.now-s.lastShot;if(live&&age>=0&&age<220)s.frame=api.cel(s,.38+age/550,.46,false);return true;
    }
    if(w!=='螺壳冲撞'&&w!=='连续腕击')return true;
    const close=w==='螺壳冲撞';if(!alive(s)||!alive(b)||dist(s,b)>(close?55:85))return true;
    const d=dist(s,b)||1,dx=b.x-s.x,dy=b.y-s.y,len=close?Math.max(0,d-15):0,step=phase(p,0,.30);s.face=Math.sign(dx)||s.face;
    s.x+=dx/d*len*step;s.y+=dy/d*len*step;
    const hits=close?[.56]:[.32,.49,.66,.83];
    if(live){if(len&&step>0&&step<1)s.walk=len*step;
      else{const h=hits.find(v=>v>p-.10)??hits[hits.length-1];s.frame=api.cel(s,phase(p,h-.14,h+.13),.52,!close);}}
    for(const [i,h] of hits.entries()){
      if(!alive(b))break;
      if(p>=h)damage(b,close?16:5);
      if(live&&!close&&p>=h-.11&&p<h+.095)fx.push(()=>sheet(api,'arm',phase(p,h-.11,h+.095),s.body[0],s.body[1]+(i%2?3:-2),b.body));
      if(live&&p>=h&&p<h+.12)fx.push(()=>sheet(api,'contact',phase(p,h,h+.12),...b.body));
    }return true;
  }
  return {layout,prepare,status,apply};
})();
