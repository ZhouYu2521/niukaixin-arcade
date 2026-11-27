// The foreground/underground boundary clips only the character; all dirt, cuts and quills are pixelfx atlases.
const sandslashArt=(()=>{
 const clamp=n=>Math.max(0,Math.min(1,n)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,p)=>a+(b-a)*p;
 const ease=t=>t*t*(3-2*t),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(b=>b&&b.hp>0);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;const img=api.image('move-art/sandslash-'+name+'.png');if(!img.naturalWidth)return;
  const w=112,h=86,cols=Math.round(img.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(img,f%cols*w,Math.floor(f/cols)*h,w,h,-53,-52,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,B}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:86,y:108});Object.assign(E,{x:119,y:108,face:1});
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:70,y:106});Object.assign(B,{x:204,y:105,sandBackRow:true});
   actors.E={...B,key:'E',id:19,x:143,y:109,sandBackRow:false};
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:141,y:105});Object.assign(E,{x:219,y:106});
   Object.assign(B,{x:53,y:113,face:1});
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:85,y:107});Object.assign(E,{x:130,y:106});Object.assign(B,{x:176,y:109});
   actors.C={...B,key:'C',id:27,x:151,y:80};
  }else{
   Object.assign(S,{x:115,y:106});Object.assign(E,{x:149,y:106});
  }
  S.sandSpines=plan.branch===1;
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function edge(dir,b){return [dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];}
 function hurt(b,p,t,n,live){
  if(p<t)return;b.hp=Math.max(0,b.hp-n);if(live&&p<t+.11)b.hit=ramp(p,t,t+.11);
 }
 function approach(a,b,u,gap){
  const dir=Math.sign(b.x-a.x)||1;a.sandGait=Math.hypot(b.x-dir*gap-a.x,b.y-a.y)*u;a.face=dir;a.x=mix(a.x,b.x-dir*gap,u);a.y=mix(a.y,b.y,u);return dir;
 }
 function claw(a,b,p,live,fx,api,preview){
  if(!b||b.hp<=0||distance(a,b)>55)return;
  const at=.49,n=(a.sandCount??0)+1,third=n%3===0;
  const intercept=preview?{x:b.x+14*.34,y:b.y}:b;
  if(preview){
   const stride=14*(third?Math.min(p,at):p);b.x+=stride;
   if(live&&(!third||p<at))b.walk=stride;
  }
  const dir=approach(a,intercept,ease(ramp(p,0,.34)),17);
  if(p>=at){a.sandCount=n;if(third)b.sandStopped=true;}
  hurt(b,p,at,14,live);if(!live)return;
  pose(a,p<.38?0:p<.42?41:p<.48?42:p<.63?43:41);
  if(p<.34&&a.sandGait>0){a.walk=a.sandGait;a.spriteOffsetX=0;}
  fx.push(()=>{
   const [x,y]=edge(dir,b);
   if(p>at-.12&&p<at+.22)sheet(api,'claw',ramp(p,at-.12,at+.22),x,y,dir);
   if(p>=at&&p<at+.22)sheet(api,'rip',ramp(p,at,at+.22),x,y,dir);
   if(third&&p>at-.03)sheet(api,'soil',ramp(p,at-.03,1),b.body[0],b.y);
  });
 }
 function invade(actors,b,p,live,fx,api){
  const a=actors.S,dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
  if(!length)return;
  const entering=length>=60&&!b.sandPricked;
  const end=31,contact=entering?(length-60)/(length-end):Infinity;
  // The remaining portion slows at the boundary, so the original walk speed is visible on the same approach.
  const slow=entering&&p>=contact,u=slow?contact+(p-contact)*.45:p;
  const travel=(length-end)*u;
  b.x-=dx/length*travel;b.y-=dy/length*travel;b.face=Math.sign(-dx)||b.face;
  if(live)b.walk=travel;
  if(!slow)return;
  hurt(b,p,contact,12,live);b.sandPricked=true;b.sandSlow=true;
  if(live&&p<contact+.31){
   a.sandQuillPhase=ramp(p,contact,contact+.31);
   fx.push(()=>sheet(api,'prick',ramp(p,contact,contact+.31),...edge(Math.sign(dx)||1,b),Math.sign(dx)||1));
  }
 }
 function roll(actors,p,live,fx,api){
  const a=actors.S,near=foes(actors).filter(b=>distance(a,b)<=120).sort((b,c)=>distance(a,b)-distance(a,c))[0];if(!near)return;
  const ox=a.x,oy=a.y,l=distance(a,near)||1,dx=(near.x-ox)/l,dy=(near.y-oy)/l;
  const u=ease(ramp(p,.22,.84)),travel=120*u;
  a.x+=dx*travel;a.y+=dy*travel;a.face=Math.sign(dx)||a.face;
  if(live){pose(a,p<.09?0:p<.20?5:p<.86?20+Math.floor(u*24)%4:p<.94?5:0);
   if(p>.13&&p<.88)fx.push(()=>{sheet(api,'curl',ramp(p,.13,.88),...a.body);sheet(api,'soil',(p*4)%1,a.x-dx*9,a.y,.62,.55);});}
  for(const b of foes(actors)){
   const ex=b.x-ox,ey=b.y-oy,along=ex*dx+ey*dy,across=Math.abs(ex*dy-ey*dx);
   if(along<0||along>120||across>13)continue;
   const hit=.22+.62*(.5-Math.sin(Math.asin(1-2*clamp((along-9)/120))/3));
   hurt(b,p,hit,14,live);
   if(live&&p>=hit&&p<hit+.13)fx.push(()=>sheet(api,'prick',ramp(p,hit,hit+.13),...edge(Math.sign(dx)||1,b),Math.sign(dx)||1));
  }
 }
 function backBump(a,b,p,live,fx,api){
  if(!b||b.hp<=0||distance(a,b)>55)return;
  const dir=approach(a,b,ease(ramp(p,0,.30)),15);
  if(live){a.face=p>.35&&p<.77?-dir:dir;pose(a,p<.35?0:p<.45?25:p<.64?27:p<.77?26:0);
   if(p<.30&&a.sandGait>0){a.walk=a.sandGait;a.spriteOffsetX=0;}}
  hurt(b,p,.49,14,live);
  if(live&&p>=.49&&p<.71)fx.push(()=>sheet(api,'prick',ramp(p,.49,.71),...edge(dir,b),dir));
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==28)return false;
  const {from,to,word}=event,a=actors[from],b=actors[to];
  if(['抓','沙爪','抓裂'].includes(word)){claw(a,b,p,live,fx,api,plan.slot==='trait');return true;}
  if(word==='复行'){
   if(p>=.30){a.sandStopped=false;a.x+=14*ramp(p,.30,1);if(live)a.walk=14*ramp(p,.30,1);}return true;
  }
  if(word==='@后排'){a.sandBackRow=true;return true;}
  if(word==='隐身'){
   const target=foes(actors).find(b=>b.sandBackRow&&distance(a,b)<=150);
   if(!target)return true;
   a.sandTarget=target.key;a.burrowDepth=29*ease(ramp(p,.12,.78));a.hidden=p>=.78;
   if(live){pose(a,p<.18?42:p<.4?43:20);fx.push(()=>{sheet(api,'mouth',p,a.x,a.y);sheet(api,'soil',p,a.x,a.y);});}return true;
  }
  if(word==='潜后排'){
   const goal=actors[a.sandTarget];if(!goal)return true;
   const dir=Math.sign(goal.x-a.x)||1,u=ease(p);a.x=mix(a.x,goal.x-dir*15,u);a.y=mix(a.y,goal.y,u);a.hidden=true;
   if(live)fx.push(()=>{sheet(api,'tunnel',(p*2.6)%1,a.x,a.y,dir);sheet(api,'soil',(p*2.6)%1,a.x-5*dir,a.y,.84,.78);});return true;
  }
  if(word==='现身'){
   if(!a.sandTarget)return true;
   a.hidden=p<.09;a.burrowDepth=28*(1-ease(ramp(p,.05,.47)));
   if(live){pose(a,p<.20?20:p<.39?5:43);fx.push(()=>{sheet(api,'mouth',ramp(p,0,.71),a.x,a.y);sheet(api,'burst',ramp(p,.10,.88),a.x,a.y);});}return true;
  }
  if(word==='破土爪'){
   if(b.key!==a.sandTarget)return true;
   hurt(b,p,.43,18,live);if(live&&p>=.33&&p<.66)fx.push(()=>sheet(api,'claw',ramp(p,.33,.66),...edge(a.face,b),a.face));return true;
  }
  if(word==='靠近棘背'){invade(actors,a,p,live,fx,api);return true;}
  if(word==='缓行'){
   const d=11*p;a.x+=a.face*d;if(live)a.walk=d;if(p>.86)a.sandSlow=false;return true;
  }
  if(word==='撤出'){
   const dx=a.x-actors.S.x,dy=a.y-actors.S.y,l=Math.hypot(dx,dy)||1;
   const d=(82-l)*p;a.x+=dx/l*d;a.y+=dy/l*d;a.face=Math.sign(dx)||a.face;if(live)a.walk=d;return true;
  }
  if(word==='刺球穿阵'){roll(actors,p,live,fx,api);return true;}
  if(word==='擦撞')return true;
  if(word==='背刺撞'){backBump(a,b,p,live,fx,api);return true;}
  return false;
 }
 function status(actors,time,api){
  const cycle=(time%800)/800;
  for(const a of Object.values(actors)){
   if(a.hidden||!a.body)continue;
   if(a.sandStopped)sheet(api,'slow',cycle,a.body[0],a.y-2);
   if(a.sandSlow)sheet(api,'slow',cycle,a.body[0],a.y-4);
   if(a.sandSpines){const active=a.sandQuillPhase!==undefined;sheet(api,active?'quill':'rest',active?a.sandQuillPhase:cycle,a.body[0]-3*a.face,a.body[1]-4,a.face);}
  }
 }
 return {apply,layout,status};
})();
