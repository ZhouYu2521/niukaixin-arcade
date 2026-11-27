// Bite, flame wheel and Extreme Speed use different PMD poses, targeting rules and contact timings.
const arcanineArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,ease=t=>t*t*(3-2*t);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=b=>b&&!b.hidden&&b.hp>0;
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;const im=api.image('move-art/arcanine-'+name+'.png');if(!im.naturalWidth)return;
  const w=156,h=156,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-40,-78,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,A,B}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:112,y:108});Object.assign(E,{id:7,x:211,y:110});
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:112,y:106});Object.assign(E,{x:177,y:115});Object.assign(B,{x:195,y:87});
   actors.C={...B,key:'C',id:27,x:83,y:116};
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:96,y:109});Object.assign(E,{x:134,y:108});Object.assign(B,{x:165,y:101});Object.assign(A,{id:7,x:55,y:125});
   actors.C={...B,key:'C',id:27,hp:7,x:228,y:115};
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:82,y:107});Object.assign(E,{x:171,y:111});Object.assign(B,{x:207,y:95});
   actors.C={...B,key:'C',id:27,hp:7,x:262,y:117};
  }else{Object.assign(S,{x:108,y:108});Object.assign(E,{x:plan.branch===0?140:168,y:108});}
  S.arcanineAura=plan.branch===0;
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function edge(dir,b){return [dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];}
 function low(actors,skill){
  const a=actors.S,near=foes(actors).filter(b=>dist(a,b)<=(skill?150:80));
  if(skill)return near.sort((b,c)=>b.hp-c.hp||dist(a,b)-dist(a,c))[0];
  const wounded=near.filter(b=>b.hp<50);
  if(wounded.length)return wounded.includes(actors.E)?actors.E:wounded.sort((b,c)=>dist(a,b)-dist(a,c))[0];
  return near.includes(actors.E)?actors.E:near[0];
 }
 function weak(s,b){return alive(s)&&s.arcanineAura&&alive(b)&&dist(s,b)<=60;}
 function hurt(b,p,at,n,live){if(p<at)return;b.hp=Math.max(0,b.hp-n);if(live&&p<at+.10)b.hit=ramp(p,at,at+.10);}
 function focus(a,b,p,fx,api){
  if(b)fx.push(()=>{sheet(api,'focus',p,...a.head);sheet(api,'mark',p,...b.body);});
 }
 function projectile(actors,a,b,p,live,fx,api,n){
  if(!alive(b))return;
  const at=.61,dir=Math.sign(b.x-a.x)||1,cut=foes(actors).includes(a)&&weak(actors.S,a),damage=cut?Math.round(n*9/16):n;
  hurt(b,p,at,damage,live);
  if(!live)return;a.face=dir;a.frame=api.cel(a,p,.23,false);
  fx.push(()=>{const [x,y]=a.head,[tx,ty]=edge(dir,b),u=ramp(p,.23,at);
   if(p>=.23&&p<at)sheet(api,'water',u,mix(x,tx,u),mix(y,ty,u),dir*(cut?.70:1),cut?.70:1);
   if(p>=at&&p<.81)sheet(api,'windhit',ramp(p,at,.81),tx,ty,dir*(cut?.65:1),cut?.65:1);});
 }
 function bite(a,b,p,live,fx,api){
  if(!alive(b)||dist(a,b)>55)return;
  const dir=Math.sign(b.x-a.x)||a.face,at=.46;
  a.face=dir;const travel=Math.hypot(b.x-dir*18-a.x,b.y-a.y);
  const u=ease(ramp(p,.09,at-.055))*(1-ease(ramp(p,.65,.92)));
  a.x=mix(a.x,b.x-dir*18,u);a.y=mix(a.y,b.y,u);
  hurt(b,p,at,14,live);
  if(p>=at){a.arcanineBiteSeed=((a.arcanineBiteSeed??33)*16807)%2147483647;
   if(a.arcanineBiteSeed%100<30&&alive(b)&&!b.burnImmune&&b.canBurn!==false)b.arcanineBurn=true;}
  if(!live)return;
  if(u>0&&u<1)a.walk=travel*u;
  else pose(a,p<.13?49:p<.45?53:p<.60?54:61);
  fx.push(()=>{const [tx,ty]=edge(dir,b);
   if(p>.28&&p<.64)sheet(api,'fang',ramp(p,.28,.64),tx,ty,dir);
   if(p>=at&&p<.67)sheet(api,'firehit',ramp(p,at,.67),tx,ty,dir);});
 }
 function charge(actors,p,live,fx,api,speed){
  const a=actors.S,b=low(actors,speed);if(!b)return;
  const dir=Math.sign(b.x-a.x)||a.face,at=speed?.39:.59,u=ease(ramp(p,speed?.07:.11,speed?at-.045:at));
  const travel=Math.hypot(b.x-dir*18-a.x,b.y-a.y);
  a.x=mix(a.x,b.x-dir*18,u);a.y=mix(a.y,b.y,u);a.face=dir;
  if(!speed)a.flying=7*Math.sin(Math.PI*u);
  hurt(b,p,at,speed?20:14,live);if(!live)return;
  if(speed&&u>0&&u<1)a.walk=travel*u;
  else pose(a,p<.12?48:p<at*.6?51:p<at+.07?(speed?54:52):p<.68?53:61);
  fx.push(()=>{
   if(p<.16)sheet(api,'focus',ramp(p,0,.16),...a.head);
   if(p>.08&&p<at+.15)sheet(api,speed?'rush':'coat',ramp(p,.08,at+.15),...a.body,dir);
   if(p>=at&&p<at+.22)sheet(api,speed?'windhit':'firehit',ramp(p,at,at+.22),...edge(dir,b),dir);
  });
 }
 function roar(actors,p,live,fx,api){
  const a=actors.S,dir=a.face;
  if(live){
   pose(a,p<.13?36:p<.25?37:p<.53?41:48);
   fx.push(()=>{if(p<.32)sheet(api,'focus',ramp(p,.07,.32),...a.head);sheet(api,'roar',p,a.x,a.y-12,dir*2,2);});
  }
  for(const b of foes(actors)){
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(dx*dir<=0||d>120||b.fearImmune||b.canFear===false)continue;
   const at=.12+.66*(.5-Math.sin(Math.asin(1-2*clamp(d/120))/3));
   if(p<at)continue;
   const travel=32*ease(ramp(p,at,Math.min(.98,at+.30)));
   b.x+=dx/d*travel;b.y+=dy/d*travel;b.face=Math.sign(dx)||dir;
   if(live){b.walk=travel;if(p<at+.15)fx.push(()=>sheet(api,'mark',ramp(p,at,at+.15),...b.head,.72,.72));}
  }
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==59)return false;
  const {from,to,word,n}=event,a=actors[from],b=actors[to];if(!alive(a))return true;
  if(word==='='){a.hp=n;return true;}
  if(word==='箭'||word==='水弹'){projectile(actors,a,b,p,live,fx,api,n??16);return true;}
  if(word==='靠近'||word==='远离'){
   const old=a.x,x=actors.S.x+(word==='靠近'?44:96);a.x=mix(old,x,p);a.face=Math.sign(x-old)||a.face;
   if(live)a.walk=Math.abs(a.x-old);return true;
  }
  if(word==='火牙'){bite(a,b,p,live,fx,api);return true;}
  if(word==='吼声'){roar(actors,p,live,fx,api);return true;}
  if(word==='锁定'){const t=low(actors,plan.slot==='skill');if(live)focus(a,t,p,fx,api);return true;}
  if(word==='火滚冲'||word==='神速'){charge(actors,p,live,fx,api,word==='神速');return true;}
  if(word==='旁观')return true;
  return false;
 }
 function status(actors,time,api){
  const a=actors.S,t=(time%900)/900;
  if(alive(a)&&a.arcanineAura&&a.body)sheet(api,'mane',t,a.body[0]+4*a.face,a.body[1]-3,a.face);
  for(const b of foes(actors)){
   if(!b.body)continue;b.arcanineWeak=Boolean(weak(a,b));
   if(b.arcanineWeak)sheet(api,'weak',t,b.body[0],b.body[1]-1);
   if(b.arcanineBurn)sheet(api,'burn',t,b.body[0],b.body[1]+3);
  }
 }
 return {apply,layout,status};
})();
