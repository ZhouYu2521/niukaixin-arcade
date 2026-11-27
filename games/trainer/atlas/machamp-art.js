// Four-arm attacks share contact and damage timing with the branches that modify them.
const machampArt=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x)),ramp=(p,l,h)=>clamp((p-l)/(h-l)),mix=(a,b,u)=>a+(b-a)*u;
 const alive=a=>a&&!a.hidden&&a.hp>0;
 const enemies=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,name,t,x,y,sx=1,sy=1,angle=0){
  if(t<0||t>1)return;const im=api.image('move-art/machamp-'+name+'.png');if(!im.naturalWidth)return;
  const i=Math.round(t*25),cols=im.naturalWidth/84,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);c.scale(sx,sy);c.sprite(im,i%cols*84,Math.floor(i/cols)*68,84,68,-40,-34,84,68);c.restore();
 }
 function layout(as,plan){
  Object.assign(as.S,{x:126,y:110,machampGuts:plan.branch===1});
  Object.assign(as.E,{x:142,y:110});
  if(as.B)Object.assign(as.B,{x:208,y:117});
  for(const a of Object.values(as))a.cleanHud=true;
 }
 const contactRows={"68":[[-3,0],[-5,1],[-6,0],[-6,2],[-5,3],[-5,2],[-4,2],[-4,3],[-5,3],[-5,3],[-5,2],[-6,5],[-7,6],[-7,6],[-7,5],[-7,5],[-7,5],[-8,6],[-8,6],[-8,6],[-8,7],[-9,7],[-9,6],[-9,6],[-8,6],[-7,5],[-5,5],[-4,6],[-3,5],[1,6],[3,5]],"19":[[-7,5],[-8,5],[-9,4],[-9,9],[-8,8],[-7,9],[-8,10],[-8,11],[-9,10],[-9,8],[-10,7],[-10,6],[-10,5],[-10,3],[-10,2],[-10,-6],[-10,-6],[-9,-7]],"16":[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]],"27":[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]]};
 function contact(a,b){
  if(!alive(b))return false;
  const ar=contactRows[a.id],br=contactRows[b.id];if(!ar||!br)return false;
  const ay=Math.round(a.y),by=Math.round(b.y);
  for(let y=Math.min(ay,by);y>Math.max(ay-ar.length,by-br.length);y--){
   const u=ar[ay-y],v=br[by-y];if(!u.length||!v.length)continue;
   const ax=Math.round(a.x),bx=Math.round(b.x);
   const [al,ah]=a.face<0?[ax-u[1]-1,ax-u[0]-1]:[ax+u[0],ax+u[1]];
   const [bl,bh]=b.face<0?[bx-v[1]-1,bx-v[0]-1]:[bx+v[0],bx+v[1]];
   if(al<=bh+1&&bl<=ah+1)return true;
  }
  return false;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function mark(a,side){return [a.body[0]+side*a.face,a.body[1]-4];}
 function hand(a,i){
  const [x,y]=a.body;return [x+a.face*[4,7,-4,0][i],y+[-7,2,-6,4][i]];
 }
 function edge(b,dir,i){return [b.bounds[dir>0?0:2]+dir*(i%2?4:2),b.body[1]+[-3,1,-1,3][i]];}
 function punch(api,a,b,i,p,at,heavy){
  if(!b.body||p<at-.16||p>at+.18)return;
  const dir=Math.sign(b.x-a.x)||a.face,[x,y]=hand(a,i),[tx,ty]=edge(b,dir,i);
  const t=ramp(p,at-.16,at+.035),v=1-(1-t)**2;
  if(p<at+.035)sheet(api,i%2?'jab':'high',t,mix(x,tx,v),mix(y,ty,v)-Math.sin(t*Math.PI)*(i<2?2:-2),dir,1,Math.atan2((ty-y)*dir,Math.max(1,Math.abs(tx-x))));
  if(p>=at)sheet(api,heavy?'heavy':'hit',ramp(p,at,at+.18),tx,ty,dir);
 }
 function wound(b,p,at,amount,live){
  if(p<at||!alive(b))return 0;const shield=Math.max(0,b.shield||0),blocked=Math.min(shield,amount);
  if(blocked)b.shield=shield-blocked;
  const lost=Math.min(b.hp,amount-blocked);b.hp-=lost;
  if(live&&p<at+.12)b.hit=ramp(p,at,at+.12);return lost;
 }
 function sequence(as,a,b,p,live,fx,api,grapple){
  if(!alive(b)||!contact(a,b))return;
  const side=Math.sign(b.x-a.x)||a.face;
  const near=grapple?null:enemies(as).filter(e=>e!==b&&Math.hypot(e.x-b.x,e.y-b.y)<=35).sort((u,v)=>Math.hypot(u.x-b.x,u.y-b.y)-Math.hypot(v.x-b.x,v.y-b.y))[0];
  const times=grapple?[.42,.60,.78]:[.22,.40,.59,.78];
  a.face=side;
  if(live){
   const stage=times.findIndex(t=>t>=p);const until=stage===-1?1:times[stage]-p;
   pose(a,grapple&&p<.28?37:p>.91?47:until<.08?54:until<.14?52:51);
   if(grapple&&p>.20&&p<.88)fx.push(()=>{
    const [x,y]=edge(b,side,0),t=(p-.20)/.68;
    sheet(api,'grip',t,x,y-2,side);sheet(api,'grip',t,x+2*side,y+7,side,-1);
   });
  }
  times.forEach((at,i)=>{
   const victim=near&&i>=2?near:b;if(!alive(victim))return;
   wound(victim,p,at,grapple?7:4,live);
   if(live)fx.push(()=>punch(api,a,victim,grapple?1+i%2:i,p,at,false));
  });
 }
 function heavy(a,b,p,live,fx,api,drain){
  if(!alive(b)||!contact(a,b))return;
  const dir=Math.sign(b.x-a.x)||a.face,at=.52,boost=a.hp<50,damage=boost?24:16;
  a.face=dir;
  const loss=wound(b,p,at,damage,live);
  if(drain&&p>=.79&&loss)a.hp=Math.min(100,a.hp+loss*.5*(b.maxHp||100)/(a.maxHp||100));
  if(!live)return;
  pose(a,p<.23?47:p<.37?51:p<.49?52:p<.66?54:57);
  fx.push(()=>{
   if(boost&&p<at)sheet(api,'guts',ramp(p,0,at),...a.hand,dir);
   for(const i of (drain?[1]:[0,1,2,3]))punch(api,a,b,i,p,at,i===1);
   const [tx,ty]=edge(b,dir,1),[x,y]=a.body;
   if(drain&&loss&&p>=at&&p<.79){const t=ramp(p,at,.79);sheet(api,'drain',t,mix(tx,x,t),mix(ty,y,t)-4*Math.sin(Math.PI*t),-dir);}
   if(drain&&loss&&p>=.79)sheet(api,'restore',ramp(p,.79,1),x,y);
  });
 }
 function apply(as,event,p,live,fx,plan,dt,api){
  if(plan.mon.id!==68)return false;
  const {from,to,word,n}=event,a=as[from],b=as[to];if(!alive(a))return true;
  if(word==='='){a.hp=n;return true;}
  if(word==='靠近'){const start=a.x;a.x=mix(a.x,as.E.x+20,p);a.face=-1;if(live)a.walk=Math.abs(start-a.x);return true;}
  if(word==='怪力拳'||word==='四臂擒击'){sequence(as,a,b,p,live,fx,api,word==='四臂擒击');return true;}
  if(word==='合拳'||word==='吸取拳'){heavy(a,b,p,live,fx,api,word==='吸取拳');return true;}
  if(word==='撞击'){if(!contact(a,b))return true;wound(b,p,.52,n??16,live);if(live){a.frame=api.cel(a,p,.52,false);fx.push(()=>{if(p>=.52&&p<.76)sheet(api,'hit',ramp(p,.52,.76),...edge(b,a.face,1),a.face);});}return true;}
  return false;
 }
 function status(as,time,api){
  const a=as.S;if(alive(a)&&a.machampGuts&&a.hp<50&&a.body){const t=time%680/680;
   sheet(api,'guts',t,...mark(a,-3),-a.face);sheet(api,'guts',(t+.41)%1,...hand(a,1),a.face);}
 }
 return {layout,apply,status};
})();
