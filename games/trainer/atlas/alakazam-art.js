// Absolute replay times keep stationary focus, temporary meditation and first-entry countershots independent of beat labels.
const alakazamArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=b=>b&&!b.hidden&&b.hp>0;
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
 function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
  if(t<0||t>1)return;const im=api.image('move-art/alakazam-'+name+'.png');if(!im.naturalWidth)return;
  const w=180,h=98,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.transform(sx,slope,0,sy,0,0);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-40,-55,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,B}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:73,y:106});Object.assign(E,{x:241,y:105});Object.assign(B,{x:154,y:122});
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:142,y:107});Object.assign(E,{x:222,y:109});Object.assign(B,{x:58,y:97});
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:68,y:106});Object.assign(E,{x:145,y:107});Object.assign(B,{x:33,y:106});
  }else{Object.assign(S,{x:82,y:107});Object.assign(E,{x:199,y:109});}
  S.psyFocusRoute=plan.branch===0;
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function clock(s,event,p,plan,dt){
  const group=plan.beats?.find(g=>g.includes(event))??[event];if(group[0]!==event)return;
  s.psyStart=s.psyTime??0;s.psyTime=s.psyStart+dt*p;
  const moving=group.some(e=>e.from==='S'&&['移步','撤离判定'].includes(e.word));
  s.psyStillStart=s.psyStill??0;s.psyMoving=moving;s.psyStill=moving?0:s.psyStillStart+dt*p;
 }
 function edge(dir,b){return [dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function spoons(a){
  const [x,y]=a.body,dir=a.face;
  return [[x+6*dir,y+1],[x-4*dir,y+2]];
 }
 // Per-row silhouettes extracted from the four native idle cels, indexed upward from the feet.
 const contactRows={"65":[[[-9,-8],[-10,4],[-10,5],[-9,5],[-8,6],[-7,5],[-7,7],[-7,8],[-6,8],[-6,7],[-5,7],[-5,7],[-6,7],[-6,7],[-6,6],[-5,6],[-4,6],[-4,5],[-4,4],[-5,3],[-6,2],[-6,1],[-2,1],[-2,0],[-2,-1]],[[-9,-8],[-10,4],[-10,5],[-9,5],[-8,6],[-7,5],[-7,7],[-7,8],[-6,8],[-6,7],[-5,7],[-5,7],[-6,7],[-6,7],[-6,6],[-5,6],[-4,6],[-4,5],[-4,4],[-5,3],[-6,2],[-6,1],[-2,1],[-2,0],[-2,-1]],[[-9,-8],[-10,4],[-10,5],[-9,5],[-8,6],[-7,5],[-7,7],[-7,8],[-6,8],[-6,7],[-5,7],[-5,7],[-6,7],[-6,7],[-6,6],[-5,6],[-4,6],[-4,5],[-4,4],[-5,3],[-6,2],[-6,1],[-2,1],[-2,0],[-2,-1]],[[-9,-8],[-10,4],[-10,5],[-9,5],[-8,6],[-7,5],[-7,7],[-7,8],[-6,8],[-6,7],[-5,7],[-5,7],[-6,7],[-6,7],[-6,6],[-5,6],[-4,6],[-4,5],[-4,4],[-5,3],[-6,2],[-6,1],[-2,1],[-2,0],[-2,-1]]],"19":[[[-7,5],[-8,5],[-9,4],[-9,9],[-8,8],[-7,9],[-8,10],[-8,11],[-9,10],[-9,8],[-10,7],[-10,6],[-10,5],[-10,3],[-10,2],[-10,-6],[-10,-6],[-9,-7]],[[-10,-9],[-10,-7],[-10,-6],[-9,3],[-9,5],[-8,8],[-7,9],[-9,9],[-10,10],[-12,11],[-13,12],[-14,11],[-14,9],[-14,8],[-13,7],[3,6],[2,4],[2,3]],[[-10,-9],[-10,-7],[-10,-6],[-9,3],[-9,5],[-8,8],[-7,9],[-9,9],[-10,10],[-12,11],[-13,12],[-14,11],[-14,9],[-14,8],[-13,7],[3,6],[2,4],[2,3]],[[-10,-9],[-10,-7],[-10,-6],[-9,3],[-9,5],[-8,8],[-7,9],[-9,9],[-10,10],[-12,11],[-13,12],[-14,11],[-14,9],[-14,8],[-13,7],[3,6],[2,4],[2,3]]],"16":[[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]],[[-3,-3],[-4,-2],[-4,-1],[-8,2],[-9,3],[-9,4],[-9,5],[-8,5],[-5,5],[-4,7],[-3,10],[-2,10],[-1,10],[-1,9],[-1,9],[0,8],[0,8],[1,7],[2,6],[3,5]],[[-3,-3],[-4,-2],[-4,-1],[-8,2],[-9,3],[-9,4],[-9,5],[-8,5],[-5,5],[-4,7],[-3,10],[-2,10],[-1,10],[-1,9],[-1,9],[0,8],[0,8],[1,7],[2,6],[3,5]],[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]]],"27":[[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]]]};
 function contact(a,b){
  if(!alive(b))return false;
  const f=Math.floor((a.psyTime||0)/150)%4;
  const ar=contactRows[a.id]?.[f],br=contactRows[b.id]?.[f];if(!ar||!br)return false;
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
 function inc(s,b,ms){
  if(!alive(s)||!alive(b)||b.psySeen)return;
  b.psySeen=true;b.psyShot={time:ms,x:s.x,y:s.y-11,done:false};
 }
 function moveFoe(actors,b,p,live,word,dt){
  const s=actors.S,old={x:b.x,y:b.y},side=Math.sign(b.x-s.x)||1;
  let dest;
  if(word==='封锁者移开')dest={x:156,y:87};
  else if(word==='离开')dest={x:s.x+side*85,y:b.y};
  else if(word==='贴身')dest={x:s.x+side*17,y:s.y};
  else dest={x:s.x+side*34,y:s.y+side*4};
  const dx=dest.x-old.x,dy=dest.y-old.y;b.x+=dx*p;b.y+=dy*p;b.face=Math.sign(dx)||b.face;if(live)b.walk=Math.hypot(dx,dy)*p;
  const rx=old.x-s.x,ry=old.y-s.y,A=dx*dx+dy*dy,B=2*(rx*dx+ry*dy),C=rx*rx+ry*ry-3600,disc=B*B-4*A*C;
  if(C<0||A===0||disc<0||B>=0)return;
  const t=(-B-Math.sqrt(disc))/(2*A);
  if(t>=0&&t<=p)inc(s,b,s.psyStart+t*dt);
 }
 function resolveCounters(actors,live){
  const s=actors.S;
  for(const b of foes(actors)){
   const shot=b.psyShot;
   if(shot&&live&&alive(s)&&s.frame==null&&s.walk===undefined&&s.psyTime>=shot.time&&s.psyTime<shot.time+135){
    s.face=Math.sign(b.x-s.x)||1;pose(s,s.psyTime<shot.time+60?48:51);
   }
   if(shot&&!shot.done&&s.psyTime>=shot.time+135){shot.done=true;b.hp=Math.max(0,b.hp-14);}
  }
 }
 function flick(api,a,b,t,dir){
  const [x,y]=spoons(a)[0],[tx,ty]=edge(dir,b);
  sheet(api,'blade',t,mix(x,tx,t),mix(y,ty,t)-3*Math.sin(Math.PI*t),dir,1);
 }
 function basic(a,b,p,live,fx,api,dt,beam){
  if(!alive(b)||!alive(a))return;
  const chargeTime=.19,focused=beam&&!a.psyMoving&&a.psyStillStart+chargeTime*dt>=900;
  if(dist(a,b)>(focused?180:150))return;
  const hit=.57,now=a.psyStart+hit*dt,boost=(a.psyBoostUntil??-1)>now;
  const dir=Math.sign(b.x-a.x)||1;
  if(p>=hit)b.hp=Math.max(0,b.hp-(boost?22:14));
  if(!live)return;
  a.face=dir;pose(a,p<.12?45:p<.26?48:p<.46?51:p<.66?52:56);
  if(p>=hit&&p<.68)b.hit=ramp(p,hit,.68);
  fx.push(()=>{
   const hands=spoons(a),[x,y]=hands[0],[tx,ty]=edge(dir,b);
   if(p<.33){sheet(api,'spoon',ramp(p,.02,.33),x,y);if(beam)sheet(api,'spoon',ramp(p,.02,.33),...hands[1]);}
   if(beam)sheet(api,boost?'amplified':'beam',p,x,y,(tx-x)/112,1,(ty-y)/112);
   else if(p>=.23&&p<hit)flick(api,a,b,ramp(p,.23,hit),dir);
   if(p>=hit&&p<.83)sheet(api,'hit',ramp(p,hit,.83),tx,ty,dir*(boost?1.25:1));
  });
 }
 function landing(actors){
  const s=actors.S,enemies=foes(actors),allies=[actors.A,actors.F].filter(alive);
  if(!enemies.some(b=>contact(s,b)))return;
  const right=Math.min(85,Math.floor(s.x-24));if(right<21)return;
  let best=null,score=-Infinity;
  for(let x=21;x<=right;x+=3)for(let y=86;y<=128;y+=3){
   const pt={x,y};if(allies.some(b=>dist(pt,b)<19))continue;
   const clearance=Math.min(...enemies.map(b=>dist(pt,b)));if(clearance<40)continue;
   const value=clearance-.15*dist(s,pt);
   if(value>score){score=value;best=pt;}
  }
  return best;
 }
 function blink(actors,p,live,fx,api){
  const a=actors.S;if(a.psyEscaped)return;
  const dest=landing(actors);if(!dest)return;
  const x=a.x,y=a.y;
  if(p>=.40){a.x=dest.x;a.y=dest.y;a.psyEscaped=true;}
  a.hidden=p>=.38&&p<.53;
  if(live){
   if(!a.hidden)pose(a,p<.4?28:p<.73?30:0);
   fx.push(()=>{if(p<.48)sheet(api,'depart',ramp(p,.08,.47),x,y-11);
    if(p>=.42&&p<.84)sheet(api,'arrive',ramp(p,.42,.84),dest.x,dest.y-11);});
  }
 }
 function action(actors,event,p,live,fx,plan,dt,api){
  const {from,to,word}=event,a=actors[from],b=actors[to],s=actors.S;
  if(!alive(a))return;
  if(word==='移步'){a.y+=4*p;if(live)a.walk=12*p;return;}
  if(word==='念束'||word==='念刃'){basic(a,b,p,live,fx,api,dt,word==='念束');return;}
  if(word==='冥想'){
   if(p>=.44)a.psyBoostUntil=a.psyStart+.44*dt+1400;
   if(live){pose(a,28+Math.floor(p*4)%4);if(p<.82)fx.push(()=>sheet(api,'mind',ramp(p,.08,.82),a.body[0],a.body[1]-4));}
   return;
  }
  if(word==='靠近'||word==='离开'||word==='贴身'||word==='封锁者移开'){moveFoe(actors,a,p,live,word,dt);return;}
  if(word==='撤离判定'){blink(actors,p,live,fx,api);return;}
 }
 function apply(actors,event,p,live,fx,plan,dt,api){
  if(plan.mon.id!==65)return false;
  clock(actors.S,event,p,plan,dt);
  action(actors,event,p,live,fx,plan,dt,api);
  resolveCounters(actors,live);
  return true;
 }
 function status(actors,time,api){
  const a=actors.S,now=a.psyTime??0,t=(time%810)/810;
  if(alive(a)&&a.body){
   if(a.psyFocusRoute&&a.psyStill>=900)for(const xy of spoons(a))sheet(api,'focus',t,...xy);
   if((a.psyBoostUntil??-1)>now)sheet(api,'aura',t,...a.body);
  }
  for(const b of foes(actors)){
   const q=b.psyShot;if(!q||!b.body)continue;const age=now-q.time,dir=Math.sign(b.x-q.x)||1;
   if(age<0||age>310)continue;
   const [tx,ty]=edge(dir,b),u=clamp(age/135);
   if(age<125)sheet(api,'spoon',ramp(age,0,125),q.x+4*dir,q.y);
   if(age<135)sheet(api,'blade',u,mix(q.x+4*dir,tx,u),mix(q.y,ty,u),dir);
   else sheet(api,'hit',ramp(age,135,310),tx,ty,dir);
  }
 }
 return {apply,layout,status};
})();
