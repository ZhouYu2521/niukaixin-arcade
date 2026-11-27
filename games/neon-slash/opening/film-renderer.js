import {sampleOpening,clamp,smooth,mix,out} from './timeline.js';
import {solveRig,swordPoints} from './runtime/original-rig-model.js';
import {drawCharacter} from './runtime/original-rig-renderer.js';
import {poseFor,CAMERAS,bladeTrail,project} from './cinematography.js';
export {poseFor} from './cinematography.js';
const W=1280,H=720,CYAN='#8be6ed',CREAM='#edf4ed',font='"PingFang SC","Microsoft YaHei",sans-serif';
export function createFilmRenderer(canvas,assets,createCanvas=()=>document.createElement('canvas')){
 const ctx=canvas.getContext('2d',{alpha:false}),actor=createCanvas();actor.width=W;actor.height=H;
 const ac=actor.getContext('2d');
 function text(str,x,y,size=20,color=CREAM,weight=500,align='left'){
  ctx.save();ctx.font=`${Math.round(weight/100)*100} ${size}px ${font}`;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.restore();
 }
 function tracked(str,x,y,size,gap,color=CYAN,align='left'){
  ctx.save();ctx.font=`500 ${size}px ${font}`;ctx.fillStyle=color;
  const chars=[...str],width=chars.reduce((n,c)=>n+ctx.measureText(c).width,0)+(chars.length-1)*gap;
  if(align==='center')x-=width/2;for(const ch of chars){ctx.fillText(ch,x,y);x+=ctx.measureText(ch).width+gap;}ctx.restore();
 }
 function line(a,b,color=CYAN,width=1){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function polygon(points,color){ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 function clip(points,draw){ctx.save();ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.clip();draw();ctx.restore();}
 function background(a='#102737',b='#050b14'){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }
 function vignette(strength=.45){
  const g=ctx.createRadialGradient(660,355,160,660,355,810);g.addColorStop(0,'#02061000');g.addColorStop(1,`rgba(1,4,10,${strength})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }
 function city(offset,dark=.6){
  ctx.fillStyle='#0a1424';ctx.fillRect(0,0,W,H);
  for(const [name,speed]of [['background',.4],['midground',1]]){
   const im=assets[name];ctx.drawImage(im,clamp(offset*speed,0,im.width-W),0,W,724,0,0,W,H);
  }
  ctx.fillStyle=`rgba(2,9,19,${dark})`;ctx.fillRect(0,0,W,H);
 }
 function dust(time,count=10){
  ctx.save();for(let i=0;i<count;i++){
   ctx.globalAlpha=.12+.12*Math.sin(i+time);ctx.fillStyle=CYAN;
   ctx.fillRect((i*211+time*(5+i%4))%W,(i*113-time*4+H*3)%H,2,2);
  }ctx.restore();
 }
 function actorAt(pose,camera,{alpha=1,tint,hiddenLayers=[]}={}){
  ac.clearRect(0,0,W,H);ac.save();ac.translate(camera.x,camera.y);ac.rotate(camera.rotation||0);ac.scale(camera.scale,camera.scale);
  drawCharacter(ac,assets.character,solveRig(pose),pose,{hiddenLayers});ac.restore();
  if(tint){ac.globalCompositeOperation='source-in';ac.fillStyle=tint;ac.fillRect(0,0,W,H);ac.globalCompositeOperation='source-over';}
  ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(actor,0,0);ctx.restore();
 }
 function focusCamera(pose,part,x,y,scale){const pt=solveRig(pose).find(n=>n.id===part).world;return {x:x-pt.x*scale,y:y-pt.y*scale,scale};}
 function pointCamera(point,x,y,scale,rotation=0){const p=project(point,{x:0,y:0,scale,rotation});return {x:x-p.x,y:y-p.y,scale,rotation};}
 function trail(action,time,camera,{silhouette=false,strength=1}={}){
  const points=bladeTrail(action,time);if(points.length<2)return;
  const tips=points.map(p=>project(p.tip,camera)),inners=points.map(p=>project(p.inner,camera));
  const travel=Math.hypot(tips.at(-1).x-tips[0].x,tips.at(-1).y-tips[0].y);if(travel<4)return;
  ctx.save();
  // Only the outer blade leaves light. Older segments narrow and fade away.
  for(let i=1;i<tips.length;i++){
   const u=i/(tips.length-1),v=(i-1)/(tips.length-1),width=.18*u;
   const inner=(tip,base,w)=>[tip.x+(base.x-tip.x)*w,tip.y+(base.y-tip.y)*w];
   ctx.globalAlpha=(silhouette?.40:.47)*strength*u*u;
   polygon([[tips[i-1].x,tips[i-1].y],[tips[i].x,tips[i].y],inner(tips[i],inners[i],width),inner(tips[i-1],inners[i-1],.18*v)],'#8deaf3');
   ctx.globalAlpha=.55*strength*u*u;line(tips[i-1],tips[i],'#ceffff',1.5);
  }ctx.restore();
 }
 function glint(pose,camera,fraction,amount=1){
  if(amount<=0)return;const {grip,tip}=swordPoints(solveRig(pose)),p=project({x:mix(grip.x,tip.x,fraction),y:mix(grip.y,tip.y,fraction)},camera);
  const angle=Math.atan2(tip.y-grip.y,tip.x-grip.x)+Math.PI/2,length=9*amount;
  ctx.save();ctx.shadowColor=CYAN;ctx.shadowBlur=8;line({x:p.x-Math.cos(angle)*length,y:p.y-Math.sin(angle)*length},{x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length},'#eaffff',2);ctx.restore();
 }
 function sparks(action,time,camera,age){
  if(age<0||age>.3)return;
  const {grip,tip}=swordPoints(solveRig(poseFor(action,time))),p=project({x:mix(grip.x,tip.x,.63),y:mix(grip.y,tip.y,.63)},camera);
  ctx.save();ctx.globalAlpha=(1-age/.3)*.8;
  for(let i=0;i<8;i++){
   const a=-1.3+i*.39,r=10+age*(120+i*18),len=5+9*(1-age/.3);
   line({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r},{x:p.x+Math.cos(a)*(r+len),y:p.y+Math.sin(a)*(r+len)},i%3?CYAN:'#e6f6c9',i%3?1.5:2.5);
  }ctx.restore();
 }
 function flash(amount){if(amount<=0)return;ctx.save();ctx.globalAlpha=clamp(amount,0,.26);ctx.fillStyle='#d7f7ff';ctx.fillRect(0,0,W,H);ctx.restore();}
 function signal(local){
  background('#081520','#02060c');const p=out(local/1.6),alpha=smooth(local/.4)*(1-smooth((local-1.7)/.3));
  ctx.save();ctx.globalAlpha=alpha;tracked('旧城 · 长夜',640,345,16,9,'#a7c9cc','center');
  const x=mix(510,770,p);line({x:510,y:387},{x:770,y:387},'#23414d');line({x:x-12,y:387},{x,y:387},'#c7fffa',2);ctx.restore();
 }
 function portrait(local,p,t){
  city(2200+p*70,.78);
  const shade=ctx.createLinearGradient(0,0,930,0);shade.addColorStop(0,'#050d18f5');shade.addColorStop(.48,'#050d18a0');shade.addColorStop(1,'#050d1800');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  const pose=poseFor('idle',local%2.8),scale=mix(.79,.825,p),c=focusCamera(pose,'head',mix(880,838,out(local/.9)),370,scale);
  actorAt(pose,c,{alpha:smooth(local/.5)});vignette(.45);
  ctx.save();ctx.globalAlpha=smooth((local-.5)/.6);text('浪 人',126,452,76,CREAM,800);tracked('RONIN',133,493,14,8,'#89b7c1');ctx.restore();
  dust(t,8);
 }
 function silhouette(local,p,t,pose,action,actionTime){
  background('#18313d','#091523');
  const g=ctx.createRadialGradient(625,330,40,625,330,560);g.addColorStop(0,'#335a64');g.addColorStop(1,'#12253200');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const c=CAMERAS.silhouette;
  line({x:170,y:647},{x:1110,y:647},'#44657266');
  trail(action,actionTime,c,{silhouette:true});actorAt(pose,c,{tint:'#060e1b'});
  ctx.save();ctx.globalAlpha=smooth(local/.5)*(1-smooth((local-4.5)/.4));tracked('刀 随 心 行',640,94,13,7,'#789ca6','center');ctx.restore();
 }
 function blade(local,p,t){
  background('#07141f','#02060d');const pose=poseFor('idle',0),{grip}=swordPoints(solveRig(pose)),sc=mix(1.10,1.16,p);
  const c=pointCamera(grip,650-p*12,960,sc,-Math.PI/18);
  actorAt(pose,c);
  const shade=ctx.createLinearGradient(0,0,850,0);shade.addColorStop(0,'#020711');shade.addColorStop(.72,'#020711');shade.addColorStop(1,'#02071100');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  glint(pose,c,mix(.35,.96,smooth(local/1.8)),Math.sin(clamp(local/2.2)*Math.PI));vignette(.5);
 }
 function dash(local,p,t,pose,action,actionTime){
  city(2800+out(p)*230,.48);const c=CAMERAS.dash;
  const foot=project({x:pose.x,y:40},c);ctx.fillStyle='#03091380';ctx.beginPath();ctx.ellipse(foot.x,foot.y+7,76,10,0,0,Math.PI*2);ctx.fill();
  if(actionTime>.26&&actionTime<.64){for(const [d,a]of [[.12,.08],[.06,.14]])actorAt(poseFor(action,Math.max(0,actionTime-d)),c,{tint:'#57c7e5',alpha:a});}
  trail(action,actionTime,c);actorAt(pose,c);sparks(action,.711,c,actionTime-.711);vignette(.43);
 }
 function split(local,p,t){
  background();const edge=mix(1280,1000,out(local/.5));
  clip([[0,0],[edge,0],[edge-170,720],[0,720]],()=>{
   background('#172c3b','#08111c');const pose=poseFor('idle',local%2.8),c=focusCamera(pose,'head',430-p*20,372,.92);
   actorAt(pose,c,{hiddenLayers:['sword']});
  });
  clip([[edge+10,0],[1280,0],[1280,720],[edge-160,720]],()=>{
   background('#071622','#030911');const pose=poseFor('idle',0),{grip}=swordPoints(solveRig(pose));
   const c=pointCamera(grip,1000,645,.82,-Math.PI/9);actorAt(pose,c);glint(pose,c,.7,.4);
  });
  line({x:edge+5,y:0},{x:edge-165,y:720},'#7497a8',1);vignette(.35);
 }
 function impact(local,p,t,pose,action,actionTime){
  background('#132d3c','#030911');
  const base=CAMERAS.impact,zoom=local<1.7?0:out((local-1.7)/.24),recovery=smooth((local-2.08)/.9),close=focusCamera(pose,'head',650,352,mix(.84,.77,recovery));
  const c={x:mix(base.x,close.x,zoom),y:mix(base.y,close.y,zoom),scale:mix(base.scale,close.scale,zoom)};
  const age=local-1.94,shake=age>=0&&age<.17?(1-age/.17):0;c.x+=Math.sin(age*92)*5*shake;c.y+=Math.cos(age*77)*3*shake;
  // The charge glows behind the actual blade, leaving the face readable.
  if(local<1.94){const {grip,tip}=swordPoints(solveRig(pose)),p=project({x:mix(grip.x,tip.x,.65),y:mix(grip.y,tip.y,.65)},c);
   const glow=ctx.createRadialGradient(p.x,p.y,2,p.x,p.y,145);glow.addColorStop(0,`rgba(76,196,227,${.05+.08*smooth(local/1.7)})`);glow.addColorStop(1,'#54dbff00');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  }
  trail(action,actionTime,c,{strength:1.35});actorAt(pose,c);sparks(action,1.04,c,age);
  flash(Math.max(0,1-Math.abs(age)/.045)*.23);
  if(local>3.05){const q=smooth((local-3.05)/.45);ctx.fillStyle=`rgba(2,6,12,${q})`;ctx.fillRect(0,0,W,H);}
  vignette(.38);
 }
 function title(local,p,t){
  background('#0b1b29','#030810');const a=smooth(local/.6),q=out(local/.8);
  ctx.save();ctx.globalAlpha=a;ctx.translate(640,322);ctx.scale(mix(1.07,1,q),mix(1.07,1,q));ctx.transform(1,0,-.1,1,0,0);
  text('霓虹斩击',0,0,128,CREAM,900,'center');line({x:-245,y:30},{x:245,y:30},'#53d9e8',3);ctx.restore();
  ctx.save();ctx.globalAlpha=smooth((local-.35)/.5);tracked('NEON SLASH',640,403,18,10,'#95c8d0','center');tracked('浪人序章',640,463,13,6,'#627f91','center');ctx.restore();
  dust(t,7);vignette(.25);
 }
 return function render(time,{entry=false}={}){
  const st=sampleOpening(time),{shot,local,p,t,action,actionTime}=st,pose=poseFor(action,actionTime);
  ctx.save();ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
  if(entry){city(2200,.5);actorAt(poseFor('idle',t%2.8),{x:985,y:660,scale:.49});vignette(.4);}
  else{
   if(shot.id==='signal')signal(local);
   if(shot.id==='portrait')portrait(local,p,t);
   if(shot.id==='silhouette')silhouette(local,p,t,pose,action,actionTime);
   if(shot.id==='blade')blade(local,p,t);
   if(shot.id==='dash')dash(local,p,t,pose,action,actionTime);
   if(shot.id==='split')split(local,p,t);
   if(shot.id==='impact')impact(local,p,t,pose,action,actionTime);
   if(shot.id==='title')title(local,p,t);
  }
  ctx.restore();return st;
 };
}
