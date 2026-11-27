// Resolve shell contact and ally interception from the actors' positions and actual targets.
const kinglerArt=(()=>{
 const alive=a=>a&&!a.hidden&&a.hp>0,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive),allies=as=>['A','F'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/kingler-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/100,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*100,Math.floor(f/cols)*84,100,84,-48,-49,100,84);c.restore();}
 function layout(as,plan){const {S,E,B,C,A}=as;Object.assign(S,{x:114,y:108,kingBranch:plan.branch});
  if(E)Object.assign(E,{x:128,y:108});if(B)Object.assign(B,{x:125,y:112});if(C)Object.assign(C,{x:102,y:110});
  if(plan.branch===1&&plan.slot==='trait')Object.assign(E,{id:66,x:140,y:108});
  if(plan.branch===1&&plan.slot==='skill'){Object.assign(A,{id:56,x:92,y:112,rangeMode:'body'});Object.assign(E,{x:152,y:105});Object.assign(B,{x:148,y:121});}
  for(const a of Object.values(as))a.cleanHud=true;
 }
 const contactRows={"19":[[-7,5],[-8,5],[-9,4],[-9,9],[-8,8],[-7,9],[-8,10],[-8,11],[-9,10],[-9,8],[-10,7],[-10,6],[-10,5],[-10,3],[-10,2],[-10,-6],[-10,-6],[-9,-7]],"16":[[-2,2],[-3,3],[-4,2],[-5,3],[-6,4],[-8,5],[-9,5],[-9,6],[-8,9],[-8,9],[-2,9],[-2,8],[-2,8],[-2,7],[-1,7],[0,6],[1,5],[2,4]],"27":[[-3,2],[-4,2],[-4,1],[-6,3],[-8,4],[-10,3],[-11,3],[-12,4],[-13,6],[-13,7],[-13,7],[-7,8],[-6,8],[-6,8],[-5,7],[-4,7],[-3,6],[-1,5],[0,4],[1,3],[2,2]],"99":[[-9,0],[-9,0],[-9,-1],[-8,3],[-8,4],[-8,6],[-8,7],[-8,8],[-8,9],[-8,9],[-7,9],[-7,8],[-7,3],[-7,2],[-7,2],[-2,3],[-2,5],[-1,6],[0,7],[1,8],[2,9],[3,9],[4,9],[5,8]],"66":[[-1,1],[-3,2],[-7,2],[-8,1],[-9,2],[-8,2],[-6,2],[-5,2],[-5,2],[-5,4],[-6,5],[-6,5],[-6,5],[-6,5],[-6,4],[-5,4],[-5,3],[-5,3],[-4,3],[-4,3],[-3,2],[-2,1]],"56":[[-2,2],[-3,2],[-5,1],[-6,0],[-5,6],[-5,5],[-7,6],[-11,7],[-12,7],[-12,6],[-11,7],[-10,7],[-10,6],[-10,6],[-9,5],[-9,5],[-10,4],[-10,3],[-9,3],[-2,3],[-2,3],[-2,0],[-2,1],[-2,2],[-2,1],[-1,0]]};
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
 function edge(a,b){return [b.bounds[b.x>=a.x?0:2],b.body[1]];}
 function wound(b,n){const blocked=Math.min(n,Math.max(0,b.shield||0));if(blocked)b.shield-=blocked;b.hp=Math.max(0,b.hp-n+blocked);}
 function broken(b){return b.kingBroken||b.armorCracked||b.defenseDown||b.mark==='破甲'||b.mark==='防御下降';}
 function clampClaw(as,a,b,p,live,fx,api,kind){
  if(!alive(b))return;
  const dir=kind==='sweep'?a.face:Math.sign(b.x-a.x)||a.face;
  const hits=kind==='sweep'?foes(as).filter(e=>(e.x-a.x)*dir>=0&&contact(a,e)):(contact(a,b)?[b]:[]);
  if(!hits.length)return;const at=.50;a.face=dir;
  if(live){pose(a,p<.12?48:p<.28?50:p<.45?53:p<.65?55:59);fx.push(()=>{
   if(p>.18&&p<.70)sheet(api,kind==='sweep'?'sweep':'clip',ramp(p,.18,.70),...a.hand,dir);
  });}
  for(const t of hits){const emph=kind==='basic'&&broken(t);
   if(p>=at){wound(t,kind==='break'?16:emph?24:12);if(kind==='break'){t.kingBroken=true;if(t.defense!==undefined)t.defense=Math.max(0,t.defense*.75);}}
   if(live&&p>=at&&p<.82){fx.push(()=>sheet(api,kind==='break'?'fracture':emph?'heavy':'hit',ramp(p,at,.82),...edge(a,t),dir));}
  }
 }
 function impact(as,a,b,p,live,fx,api,kind){
  if(!alive(b)||dist(a,b)>(kind==='射击'?140:32))return;
  const melee=kind==='伸拳',defend=b.kingBranch===1&&melee&&contact(a,b),dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  const at=.49;if(p>=at)wound(b,defend?9:16);
  if(live){a.frame=api.cel(a,p,at,false);fx.push(()=>{
   const point=edge(a,b);
   if(p>=.23&&p<at){const u=ramp(p,.23,at),[x,y]=a.hand;sheet(api,kind==='射击'?'block':'hammer',u,mix(x,point[0],u),mix(y,point[1],u),dir*.7,.7);}
   if(p>=at&&p<.74)sheet(api,defend?'block':'hit',ramp(p,at,.74),...point,dir);
  });}
 }
 function approach(as,a,t,p,live){
  if(!alive(t))return;const ox=a.x,oy=a.y,d=dist(a,t);if(!d)return;
  const dx=(t.x-ox)/d,dy=(t.y-oy)/d,step=Math.min(20,Math.max(0,d-12));
  a.kingMove={ox,oy,dx:dx*step,dy:dy*step,to:t,beat:as.S.kingBeat};a.x+=dx*step*p;a.y+=dy*step*p;a.face=Math.sign(dx)||a.face;
  if(live)a.walk=step*p;
 }
 function pointAt(t,p,beat){const m=t.kingMove;return m&&m.beat===beat?{x:m.ox+m.dx*p,y:m.oy+m.dy*p}:t;}
 function threat(as,t,at){const s=as.S,m=t.kingMove;if(!m||m.beat!==s.kingBeat||!allies(as).includes(m.to))return false;
  const pt=pointAt(t,at,s.kingBeat);return dist(s,pt)<=42&&(m.to.x-pt.x)*m.dx+(m.to.y-pt.y)*m.dy>0;
 }
 function meleeFocus(as,t){return allies(as).some(a=>{
  const current=a.target??a.currentTarget??a.targetKey,close=a.rangeMode==='body'||a.rangeMode==='melee'||(!a.rangeMode&&reviewRoster.find(m=>m.id===a.id)?.ranges?.[0]?.basic==='近战');
  return close&&(current===t||current===t.key);});}
 function hammer(as,a,p,live,fx,api){
  const at=.50,target=foes(as).filter(t=>threat(as,t,at)).sort((b,c)=>dist(a,pointAt(b,at,a.kingBeat))-dist(a,pointAt(c,at,a.kingBeat)))[0];
  if(!target)return;const locked=meleeFocus(as,target),pt=pointAt(target,at,a.kingBeat),dir=Math.sign(pt.x-a.x)||a.face;
  if(p>=at){wound(target,locked?24:16);
   if(!locked){const ally=target.kingMove.to,d=Math.max(.001,dist(ally,pt)),travel=30*ramp(p,at,.83);
    target.x=pt.x+(pt.x-ally.x)/d*travel;target.y=pt.y+(pt.y-ally.y)/d*travel;target.walk=undefined;}}
  if(!live)return;a.face=dir;pose(a,p<.15?36:p<.31?38:p<.48?40:p<.62?41:45);
  fx.push(()=>{if(p>.25&&p<.62)sheet(api,'hammer',ramp(p,.25,.62),...a.hand,dir);
   if(p>=at&&p<.8)sheet(api,locked?'heavy':'hit',ramp(p,at,.8),pt.x,pt.y-7,dir);});
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==99)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(group=>group.includes(e))??[e];
  if(g[0]===e)s.kingBeat=(s.kingBeat||0)+1;if(!alive(a))return true;
  const word=e.word;
  if(word==='夹击'||word==='碎壳钳'||word==='横钳')clampClaw(as,a,b,p,live,fx,api,word==='夹击'?'basic':word==='横钳'?'sweep':'break');
  else if(['伸拳','射击','重击'].includes(word))impact(as,a,b,p,live,fx,api,word);
  else if(word==='靠近'){const ox=a.x;a.x=mix(ox,s.x+9,p);a.face=Math.sign(s.x+9-ox)||a.face;if(live)a.walk=Math.abs(a.x-ox);}
  else if(word==='逼近')approach(as,a,b,p,live);
  else if(word==='瞄准'){a.target=b?.key;a.face=Math.sign(b.x-a.x)||a.face;}
  else if(word==='蟹钳锤')hammer(as,a,p,live,fx,api);
  else if(word!=='旁观')return false;return true;
 }
 function status(as,time,api){const a=as.S,t=time%850/850;if(alive(a)&&a.kingBranch===1&&a.body&&foes(as).some(b=>contact(a,b)))sheet(api,'shell',t,a.body[0],a.body[1]-3,a.face);
  for(const b of foes(as))if(b.kingBroken&&b.body)sheet(api,'split',t,b.body[0],b.body[1]-1,b.face);}
 return {apply,layout,status};
})();
