// Separate heads are cropped directly from Dugtrio's PMD idle cel, not generated particles.
const dugtrioArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=b=>b&&!b.hidden&&b.hp>0;
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;const im=api.image('move-art/dugtrio-'+name+'.png');if(!im.naturalWidth)return;
  const w=160,h=150,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25),layers=api.layers;
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-80,-77,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,A,B,C}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:128,y:106});Object.assign(E,{x:148,y:119});Object.assign(B,{x:204,y:94});
   Object.assign(A,{x:100,y:93});
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:71,y:106});Object.assign(E,{x:126,y:119});Object.assign(B,{x:211,y:103});Object.assign(A,{x:142,y:86});
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:145,y:108});Object.assign(E,{x:167,y:112});Object.assign(B,{x:131,y:92});
   Object.assign(C,{x:143,y:132});
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:142,y:105});Object.assign(E,{x:211,y:98});Object.assign(B,{x:77,y:109});
   actors.C={...B,key:'C',id:27,x:210,y:128};
  }else{Object.assign(S,{x:114,y:108});Object.assign(E,{x:137,y:109});}
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function hit(b,p,at,n,live){if(p<at)return;b.hp=Math.max(0,b.hp-n);if(live&&p<at+.11)b.hit=ramp(p,at,at+.11);}
 function contact(a,b){
  // Native PMD horn/hand tip and target silhouette define body-contact reach on this atlas page.
  const geo=moveAnchors[b.id][1][0],tip=Math.abs(moveAnchors[a.id][3][4][0]);
  return dist(a,b)<=tip+Math.max(4,(geo[2]-geo[0])*.5)+2;
 }
 function choose(actors,reach){
  const a=actors.S,near=foes(actors).filter(b=>reach===null?contact(a,b):dist(a,b)<=reach).sort((b,c)=>dist(a,b)-dist(a,c));
  const friends=[actors.A,actors.F].filter(alive);
  return near.find(b=>friends.some(f=>(b.dugVx??0)*(f.x-b.x)+(b.dugVy??0)*(f.y-b.y)>0))??(near.includes(actors.E)?actors.E:near[0]);
 }
 function step(a,x,y,p,live){
  const dx=x-a.x,dy=y-a.y;a.dugVx=dx;a.dugVy=dy;a.x+=dx*p;a.y+=dy*p;
  a.face=Math.sign(dx)||a.face;if(live)a.walk=Math.hypot(dx,dy)*p;
 }
 function listen(a,b,p,fx,api){
  if(!b)return;fx.push(()=>{sheet(api,'listen',p,a.x,a.y,1,.85);sheet(api,'listen',p,b.x,b.y,.75,.7);});
 }
 function sweep(actors,p,live,fx,api){
  const a=actors.S,b=choose(actors,null);if(!b)return;
  const dir=Math.sign(b.x-a.x)||a.face;a.face=dir;hit(b,p,.49,14,live);if(!live)return;
  pose(a,p<.16?36:p<.36?37:p<.65?38:43);
  fx.push(()=>{if(p>.40&&p<.84)sheet(api,'sand',ramp(p,.40,.84),b.x-dir*5,b.y,dir);
    if(p>=.49&&p<.66)sheet(api,'blow',ramp(p,.49,.66),b.body[0],b.body[1]+2,dir);});
 }
 function heads(actors,p,live,fx,api){
  const a=actors.S,list=foes(actors).filter(b=>contact(a,b)).sort((b,c)=>dist(a,b)-dist(a,c));
  const main=list.includes(actors.E)?actors.E:list[0];if(!main)return;
  const targets=[main,...list.filter(b=>b!==main)];while(targets.length<3)targets.push(main);
  const order=[.30,.53,.75];
  for(let i=0;i<3;i++){
   if(!alive(targets[i]))targets[i]=list.find(alive);
   if(targets[i])hit(targets[i],p,order[i],7,live);
  }
  if(!live)return;
  if(p<.13||p>.94){pose(a,0);return;}
  pose(a,54);
  fx.push(()=>{
   const im=api.image('move-art/dugtrio-heads.png'),layers=api.layers;
   for(let i=0;i<3;i++){
    const b=targets[i];if(!b)continue;const positions=targets.map((v,j)=>v===b?j:-1).filter(j=>j>=0);
    const rank=positions.indexOf(i),offset=(rank-(positions.length-1)/2)*10;
    const x=Math.round(b.x+offset),ground=Math.round(b.y+3+(rank%2)*3);
    const at=order[i],start=at-.17,end=at+.19;
    if(p<start-.06||p>end+.05)continue;
    sheet(api,'mouth',ramp(p,start-.06,end+.05),x,ground,.85,.85);
    const extent=Math.round(14*ramp(p,start,at)*(1-ramp(p,at+.05,end)));
    if(extent>0&&im.naturalWidth){
     layers.save();layers.translate(x,ground);layers.scale(Math.sign(b.x-a.x)||1,1);
     layers.sprite(im,i*18,0,18,extent,-9,-extent,18,extent);layers.restore();
    }
    if(p>=at-.025&&p<end+.02)sheet(api,'breach',ramp(p,at-.025,end+.02),x,ground,.67,.67);
    if(p>=at&&p<at+.12)sheet(api,'blow',ramp(p,at,at+.12),x,ground-12,.67,.67);
   }
  });
 }
 function quake(actors,p,live,fx,api){
  const a=actors.S;
  if(live){pose(a,p<.18?0:p<.30?52:p<.52?50:0);a.dugQuake=p;}
  for(const b of foes(actors)){
   const r=dist(a,b);if(r>55)continue;
   const t=.07+.69*(.5-Math.sin(Math.asin(1-2*clamp(r/55))/3));hit(b,p,t,14,live);
   if(live&&p>=t&&p<t+.21)fx.push(()=>sheet(api,'breach',ramp(p,t,t+.21),b.x,b.y,.8,.7));
  }
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==51)return false;
  const {from,to,word}=event,a=actors[from],b=actors[to];
  if(!a||a.hp<=0)return true;
  const group=plan.beats?.find(g=>g.includes(event));
  if(!group||group[0]===event)for(const e of foes(actors)){e.dugVx=0;e.dugVy=0;}
  if(word==='趋友'){
   const ally=[actors.A,actors.F].find(alive);if(!ally)return true;
   step(a,mix(a.x,ally.x,.52),mix(a.y,ally.y,.52),p,live);return true;
  }
  if(word==='锁定'||word==='潜听'){
   const dive=word==='潜听',chosen=choose(actors,dive?140:null);
   if(dive&&chosen)a.dugTarget=chosen.key;
   if(live&&chosen)listen(a,chosen,p,fx,api);return true;
  }
  if(word==='砂爪'){sweep(actors,p,live,fx,api);return true;}
  if(word==='入土'){
   if(!a.dugTarget)return true;
   a.burrowDepth=25*ease(ramp(p,.12,.71));a.hidden=p>=.73;
   if(live){pose(a,p<.19?0:53);fx.push(()=>sheet(api,'breach',ramp(p,.04,.85),a.x,a.y));}return true;
  }
  if(word==='潜行'){
   const t=actors[a.dugTarget];if(!alive(t)){a.hidden=false;a.burrowDepth=0;return true;}
   const dir=Math.sign(t.x-a.x)||a.face;a.face=dir;a.x=mix(a.x,t.x-dir*12,ease(p));a.y=mix(a.y,t.y,ease(p));a.hidden=true;
   if(live)fx.push(()=>{
    sheet(api,'mouth',(p*2.4)%1,a.x,a.y,.67,.57);
    sheet(api,'sand',(p*2.4)%1,a.x-dir*6,a.y,-dir*.68,.75);
    sheet(api,'breach',(p*2.4+.46)%1,a.x-dir*2,a.y,.47,.60);
   });return true;
  }
  if(word==='破土'){
   const t=actors[a.dugTarget];if(!alive(t)){a.hidden=false;a.burrowDepth=0;return true;}
   a.hidden=p<.07;a.burrowDepth=25*(1-ease(ramp(p,.07,.43)));
   if(live){pose(a,p<.60?0:4);fx.push(()=>{if(p<.87)sheet(api,'breach',ramp(p,.09,.87),a.x,a.y,1.3,1.15);
    if(p>=.36&&p<.60)sheet(api,'blow',ramp(p,.36,.60),t.x,t.y-8);});}
   hit(t,p,.36,20,live);return true;
  }
  if(word==='三穴连顶'||word==='三穴分击'){heads(actors,p,live,fx,api);return true;}
  if(word==='退远'){step(a,a.x+70*(Math.sign(a.x-actors.S.x)||1),a.y,p,live);return true;}
  if(word==='靠近'||word==='侧近'){
   const s=actors.S;step(a,s.x+(word==='靠近'?27:-30),s.y+(word==='靠近'?-7:9),p,live);return true;
  }
  if(word==='地震'){quake(actors,p,live,fx,api);return true;}
  if(word==='旁观')return true;
  return false;
 }
 function floor(actors,time,api){
  const a=actors.S;if(a.dugQuake!==undefined)sheet(api,'quake',a.dugQuake,a.x,a.y);
 }
 return {apply,layout,floor};
})();
