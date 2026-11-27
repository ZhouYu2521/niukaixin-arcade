// Time-integrated rolling, body contact and a tempo-controlled two-hand throw.
const gravelerArt=(()=>{
 const native=[[-12,-14,9,9,-1,-4,4,-1,-3,-4],[-14,-26,12,1,-2,-10,2,-16,-7,-22],[-14,-29,12,-2,-2,-13,2,-19,-7,-25],[-14,-31,12,-4,-2,-15,2,-21,-7,-27],[-10,-33,9,-5,-1,-15,4,-17,0,-30],[-12,-23,9,0,-1,-13,4,-10,-3,-13],[-12,-18,9,5,-1,-8,4,-5,-3,-8],[-12,-14,9,9,-1,-4,4,-1,-3,-4],[-12,-15,9,8,-1,-5,4,-2,-3,-5],[-12,-14,9,9,-1,-4,4,-1,-3,-4],[-12,-15,9,8,-1,-5,4,-2,-3,-5],[-12,-14,9,9,-1,-4,4,-1,-3,-4]];
 if(moveAnchors[75][1].length===58)moveAnchors[75][1].push(...native);
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const alive=a=>a&&!a.hidden&&a.hp>0,foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/graveler-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/88,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*88,Math.floor(f/cols)*72,88,72,-44,-36,88,72);c.restore();}
 const contactRows={"19":[[-7,5],[-8,5],[-9,4],[-9,9],[-8,8],[-7,9],[-8,10],[-8,11],[-9,10],[-9,8],[-10,7],[-10,6],[-10,5],[-10,3],[-10,2],[-10,-6],[-10,-6],[-9,-7]],"16":[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]],"27":[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],"75":[[-3,1],[-4,2],[-5,3],[-5,2],[-6,4],[-7,5],[-8,6],[-8,6],[-9,5],[-9,7],[-9,8],[-9,8],[-10,8],[-10,7],[-10,6],[-10,5],[-9,5],[-9,4],[-9,3],[-9,2],[-9,3],[-8,2],[-8,0],[-7,2],[-7,3],[-6,2],[-5,1],[-4,-1]]};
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
 function layout(as,plan){
  const {S,E,B,C}=as;Object.assign(S,{x:85,y:110,gravelB:plan.branch===1});
  if(E)Object.assign(E,{x:plan.slot==='basic'&&!plan.branch||plan.branch&&plan.slot==='trait'?99:plan.branch?190:134,y:110});
  if(B)Object.assign(B,{x:185,y:110});if(C)Object.assign(C,{x:164,y:85});
  for(const a of Object.values(as))a.cleanHud=true;
 }
 function wound(b,n){
  const absorbed=Math.min(n,Math.max(0,b.shield||0));if(absorbed)b.shield-=absorbed;
  const dmg=n-absorbed;if(b.gravelB&&b.hp===100&&dmg>=b.hp){b.hp=1;return true;}
  b.hp=Math.max(0,b.hp-dmg);return false;
 }
 function kinetic(a,dir,dt){const start=dir===a.gravelDir?(a.gravelSpeed||9):9;
  const acc=.045,cap=56,seconds=dt/1000,lead=Math.min(seconds,(cap-start)/(acc*1000));
  const d=start*lead+acc*1000*lead*lead/2+cap*(seconds-lead);a.gravelSpeed=Math.min(cap,start+dt*acc);a.gravelDir=dir;return d;}
 function roll(as,p,live,fx,api,word,dt,b){
  const a=as.S,pass=word==='穿阵',ox=a.x,oy=a.y;
  let dx=1,dy=0,len;
  if(pass){if(!alive(b))return;const d=Math.hypot(b.x-ox,b.y-oy);if(!d)return;dx=(b.x-ox)/d;dy=(b.y-oy)/d;len=125*ramp(p,.15,.90)**1.65;}
  else{dx=word==='向左滚'?-1:1;len=kinetic(a,dx,dt*p);}
  a.x=ox+dx*len;a.y=oy+dy*len;a.face=Math.sign(dx)||a.face;
  if(live){pose(a,pass&&p<.15?58+Math.floor(ramp(p,0,.15)*4):36+Math.floor((a.gravelRoll||0)+len/3.5)%6);
   if(len>0)fx.push(()=>sheet(api,'grit',(.17+len/18)%1,a.x-6*a.face,a.y-1,a.face));}
  a.gravelRoll=(a.gravelRoll||0)+len/3.5;
  if(!pass)return;
  for(const e of foes(as)){
   const vx=e.x-ox,vy=e.y-oy,along=vx*dx+vy*dy,lateral=Math.abs(vx*dy-vy*dx);
   const radius=9;if(lateral>radius||along<0||along>125+radius)continue;
   const cross=Math.max(0,along-Math.sqrt(radius**2-lateral**2));if(len<cross)continue;
   wound(e,16);
   const age=(p-(.15+.75*(cross/125)**(1/1.65)))*dt;
   if(live&&age>=0&&age<180){e.hit=age/180;fx.push(()=>sheet(api,'strike',age/180,...e.body,a.face));}
  }
 }
 function shoulder(a,b,p,live,fx,api){
  if(!alive(b)||!contact(a,b))return;const dir=Math.sign(b.x-a.x)||a.face,at=.49;a.face=dir;
  if(p>=at)wound(b,16);
  if(live){pose(a,p<.16?42:p<.38?43:p<.61?44:p<.8?48:51);
   fx.push(()=>{if(p>.18&&p<at)sheet(api,'glint',ramp(p,.18,at),a.head[0],a.head[1]+1,dir);
    if(p>=at&&p<.73)sheet(api,'strike',ramp(p,at,.73),b.bounds[dir>0?0:2],b.body[1],dir);});}
 }
 function throws(a,b,p,live,fx,api,dt){
  const now=a.gravelStart+dt*p;
  if(!alive(b)||Math.hypot(a.x-b.x,a.y-b.y)>120){resolveShots(a,now,live,fx,api,false);return;}
  const dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  let next=Math.max(a.gravelStart,a.gravelNext||0);
  const shots=(a.gravelShots||[]).filter(s=>s.start+s.period>=a.gravelStart-200);
  while(next<=now){
   const period=next<(a.gravelBuffUntil||0)?340:680;
   shots.push({start:next,period,target:b,hand:(a.gravelThrows||0)%2,hit:false});
   a.gravelThrows=(a.gravelThrows||0)+1;next+=period;
  }
  a.gravelNext=next;a.gravelShots=shots;resolveShots(a,now,live,fx,api,true);
 }
 function resolveShots(a,now,live,fx,api,animate){
  for(const shot of a.gravelShots||[]){
   const b=shot.target,dir=Math.sign(b.x-a.x)||a.face;
   const t=(now-shot.start)/shot.period;if(!shot.hit&&t>=.70&&alive(b)){wound(b,8);shot.hit=true;}
   if(!live||t<0||t>1)continue;
   if(animate)pose(a,58+Math.min(11,Math.floor(t*12)));fx.push(()=>{
    const [bx,by]=a.body,tx=b.bounds[dir>0?0:2]+dir,ty=b.body[1];
    const hx=bx+dir*(shot.hand?1:6),hy=by-(shot.hand?3:7);
    if(t<.33){const u=ramp(t,.03,.33);sheet(api,'rock',u,mix(a.x+dir*(shot.hand?0:8),hx,u),mix(a.y-1,hy,u),dir);}
    else if(t<.70){const u=ramp(t,.33,.70);sheet(api,'rock',u,mix(hx,tx,u),mix(hy,ty,u)-11*Math.sin(Math.PI*u),dir);}
    else if(t<.97)sheet(api,'strike',ramp(t,.70,.97),tx,ty,dir);
   });
  }
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==75)return false;const {word,n}=e,a=as[e.from],b=as[e.to],s=as.S;
  if((plan.beats?.find(g=>g.includes(e))??[e])[0]===e){s.gravelStart=s.gravelClock||0;s.gravelClock=s.gravelStart+dt*p;
   const group=plan.beats?.find(g=>g.includes(e))??[e];
   if(p>0&&!group.some(beat=>beat.from==='S'&&['向右滚','向左滚'].includes(beat.word))){s.gravelDir=0;s.gravelSpeed=0;}
   if(word!=='抛石')resolveShots(s,s.gravelClock,live,fx,api,false);}
  if(!alive(a))return true;
  if(word==='='){a.hp=n;return true;}
  if(word==='旁观')return true;
  if(word==='穿阵'||word==='向右滚'||word==='向左滚'){roll(as,p,live,fx,api,word,dt,b);return true;}
  if(word==='肩撞'){shoulder(a,b,p,live,fx,api);return true;}
  if(word==='抛石'){throws(a,b,p,live,fx,api,dt);return true;}
  if(word==='打磨'){if(p>=.52)a.gravelBuffUntil=s.gravelStart+.52*dt+1900;
   if(live){pose(a,p<.26?0:p<.67?13:14);fx.push(()=>{if(p>.13&&p<.84)sheet(api,'polish',ramp(p,.13,.84),...a.body,a.face);});}return true;}
  if(word==='重击'){if(!alive(b)||!contact(a,b))return true;let proc=false;
   if(p>=.49)proc=wound(b,n??125);if(live){a.frame=api.cel(a,p,.49,false);fx.push(()=>{if(p>=.49&&p<.76)sheet(api,'strike',ramp(p,.49,.76),...b.body,a.face);if(proc&&p>=.49)sheet(api,'sturdy',ramp(p,.49,1),...b.body);});}return true;}
  return false;
 }
 function status(as,time,api){const a=as.S;if(!alive(a)||!a.body)return;
  if(a.gravelB&&a.hp===100)sheet(api,'glint',time%1060/1060,a.body[0]-3,a.body[1]-3);
  if(a.gravelClock<(a.gravelBuffUntil||0))sheet(api,'glint',time%550/550,...a.hand,a.face);}
 return {apply,layout,status};
})();
