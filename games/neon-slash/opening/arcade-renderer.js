import {sampleOpening,clamp,smooth,mix,out} from './arcade-timeline.js';
import {poseFor,project,bladeTrail} from './cinematography.js';
import {solveRig,swordPoints} from './runtime/original-rig-model.js';
import {drawCharacter} from './runtime/original-rig-renderer.js';
import {PARTS} from './runtime/original-rig-parts.js';
export {poseFor} from './cinematography.js';
const W=960,H=720,CYAN='#7cffff',FONT='"PingFang SC","Microsoft YaHei",sans-serif',BRUSH='"Kaiti SC","STKaiti","PingFang SC",serif';
export function createFilmRenderer(canvas,assets,createCanvas=()=>document.createElement('canvas')){
 const ctx=canvas.getContext('2d',{alpha:false}),actor=createCanvas();actor.width=1280;actor.height=720;
 const ac=actor.getContext('2d');
 function text(str,x,y,size,color='#f5d483',align='left',brush=false){ctx.save();ctx.font=`900 ${size}px ${brush?BRUSH:FONT}`;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.restore();}
 function polygon(points,color){ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 function fill(color){ctx.fillStyle=color;ctx.fillRect(0,0,W,H);}
 function line(a,b,color,width=1){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function paper(){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#a95619');g.addColorStop(.45,'#be752c');g.addColorStop(1,'#a65c22');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // Broad graphic facets keep the background simpler than the original paper texture.
  polygon([[0,180],[410,75],[960,210],[960,225],[405,98],[0,198]],'#df9b4c13');
  polygon([[0,530],[355,610],[960,450],[960,468],[355,629],[0,549]],'#6b361410');
  for(const y of [0,665]){ctx.fillStyle='#62361788';ctx.fillRect(0,y,960,55);line({x:0,y:y?665:55},{x:960,y:y?665:55},'#e5ac6044',2);}
  ctx.save();ctx.globalAlpha=.16;for(let i=0;i<24;i++){const x=i*40;polygon([[x,14],[x+20,29],[x+40,14],[x+20,44]],'#dba359');polygon([[x,680],[x+20,695],[x+40,680],[x+20,710]],'#dba359');}ctx.restore();
 }
 function cameraAt(pose,part,x,y,scale){const p=solveRig(pose).find(n=>n.id===part).world;return {x:x-p.x*scale,y:y-p.y*scale,scale};}
 function actorAt(pose,c,{alpha=1,tint,ink=false,mono=false,hiddenLayers=[],only,blur=0}={}){
  ac.clearRect(0,0,1280,720);ac.save();ac.translate(c.x,c.y);ac.scale(c.scale,c.scale);
  const hidden=only?PARTS.filter(p=>!only.includes(p.id)).map(p=>p.id):hiddenLayers;
  drawCharacter(ac,assets.character,solveRig(pose),pose,{hiddenLayers:hidden});ac.restore();
  if(tint){ac.globalCompositeOperation='source-in';ac.fillStyle=tint;ac.fillRect(0,0,1280,720);ac.globalCompositeOperation='source-over';}
  ctx.save();ctx.globalAlpha=alpha;if(ink){ctx.filter='grayscale(1) sepia(1)';ctx.globalCompositeOperation='multiply';}else if(mono)ctx.filter='grayscale(1)';else if(blur)ctx.filter=`blur(${blur}px)`;
  ctx.drawImage(actor,0,0);ctx.restore();
 }
 function vertical(str,x,y,size=43,color='#e7b875'){
  let row=y;for(const ch of str){text(ch,x,row,size,color,'center',true);row+=size*1.13;}
 }
 function portrait(st,second=false){
  paper();const {local,p}=st,pose=poseFor('idle',local),c=cameraAt(pose,'head',second?700:695,362,second?.88:.83);
  const alpha=smooth(local/.28)*(1-smooth((local-(second?1.17:1.65))/.35));
  ctx.save();ctx.globalAlpha=.3*alpha;text(second?'疾':'浪',565,464,390,'#efc987','center',true);ctx.restore();
  actorAt(pose,{...c,x:c.x+mix(54,0,out(local/.55)),y:c.y+Math.sin(p*Math.PI)*8},{alpha:alpha*.9,ink:true});
  if(local>.35){ctx.save();ctx.globalAlpha=alpha*.68;vertical(second?'一線破夜':'無主之刃',145,290,41,'#eac087');ctx.restore();}
 }
 function form(st,dash=false){
  paper();const {local,action,actionTime}=st,pose=poseFor(action,actionTime);
  const c=dash?{x:270,y:592,scale:.46}:{x:440,y:590,scale:.44};
  actorAt(pose,c,{tint:'#262116',alpha:1-smooth((local-(dash?2.32:3.6))/.35)});
  const travel=local*(dash?128:103),str=dash?'意到刀至快若流光':'刀隨心動勢若奔雷';
  vertical(str,130,900-travel,45,'#e7bd7b');
  ctx.save();ctx.globalAlpha=.13;vertical(dash?'破夜':'斬意',849,285-local*24,99,'#e5b566');ctx.restore();
 }
 function burn(st){
  paper();actorAt(poseFor('dashAttack',1.65),{x:270,y:592,scale:.46},{tint:'#262116'});
  const q=smooth(st.p),edge=[];for(let y=-40;y<=760;y+=25)edge.push([mix(-550,1500,q)+(y-360)*.35+Math.sin(y*.048+st.local*17)*18,y]);
  polygon([[0,-40],...edge,[0,760]],'#020306');
  ctx.save();ctx.beginPath();edge.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.strokeStyle='#7df6ff';ctx.lineWidth=8;ctx.shadowColor='#22b8f5';ctx.shadowBlur=13;ctx.stroke();ctx.restore();
 }
 function reveal(st){
  fill('#020306');const {local}=st,pose=poseFor('idle',local%2.8),c={x:338,y:895,scale:.745},nodes=solveRig(pose),{grip,tip}=swordPoints(nodes);
  const a=smooth((local-.85)/.55),body=smooth((local-2.45)/.7);
  actorAt(pose,c,{only:['sword','rightHand'],alpha:a});
  actorAt(pose,c,{hiddenLayers:['sword','rightHand'],alpha:body});
  const f=mix(.98,.59,smooth(local/2.15)),pt=project({x:mix(grip.x,tip.x,f),y:mix(grip.y,tip.y,f)},c);
  if(local<2.7){ctx.save();ctx.globalAlpha=1-smooth((local-2.15)/.55);ctx.shadowColor='#40dcff';ctx.shadowBlur=18;const r=2+5*smooth(local/1.5);polygon([[pt.x,pt.y-r*2],[pt.x+r,pt.y],[pt.x,pt.y+r*2],[pt.x-r,pt.y]],'#c6ffff');ctx.restore();}
  if(local>3.35){const q=out((local-3.35)/.55);polygon([[0,0],[W*(1-q),0],[0,H*(1-q)]],'#d9e0df');polygon([[W,H],[W*q,H],[W,H*q]],'#d9e0df');}
 }
 function rush(st){
  fill('#020306');const {local,actionTime}=st,pose=poseFor('heavyAttack',actionTime);
  if(local<.25){const q=1-local/.25;polygon([[0,0],[W*q,0],[0,H*q]],'#edf0e8');polygon([[W,H],[W*(1-q),H],[W,H*(1-q)]],'#edf0e8');}
  if(local<.9){actorAt(pose,cameraAt(pose,'head',630,320,.95));}
  else if(local<1.04){actorAt(pose,{x:405,y:650,scale:.47},{tint:'#f8f4e5'});}
  else{
   const q=out((local-1.04)/.42),sc=mix(.47,1.3,q),c=cameraAt(pose,'torso',mix(450,555,q),mix(390,380,q),sc);
   actorAt(pose,c,{blur:7*q});
   if(local>1.4){ctx.save();ctx.globalAlpha=smooth((local-1.4)/.35)*.85;fill('#f3f4e8');ctx.restore();}
  }
 }
 function clipped(points,fn){ctx.save();ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.clip();fn();ctx.restore();}
 function montage(st){
  fill('#16151c');const {local}=st,active=Math.min(2,Math.floor(local/.46));
  const frames=[
   [[0,0],[335,0],[435,720],[0,720]],
   [[350,0],[960,0],[960,375],[400,505]],
   [[414,520],[960,390],[960,720],[446,720]]
  ];
  const poses=[poseFor('heavyAttack',.9),poseFor('idle',0),poseFor('heavyAttack',1.04)];
  const cams=[cameraAt(poses[0],'head',170,308,.78),cameraAt(poses[1],'head',680,250,.67),cameraAt(poses[2],'torso',700,600,.63)];
  for(let i=0;i<3;i++)clipped(frames[i],()=>{
   fill(i===active?['#713939','#3c506c','#1a665b'][i]:'#36333c');actorAt(poses[i],cams[i],{mono:i!==active,alpha:i===active?1:.67});
  });
  const fraction=(local%.46)/.46;if(fraction<.08){ctx.save();ctx.globalAlpha=(1-fraction/.08)*.7;fill('#f5f3e5');ctx.restore();}
 }
 function energy(local,camera,pose){
  const q=smooth(local/.9);ctx.save();ctx.globalAlpha=.85*q;
  for(let i=0;i<8;i++){
   const x=100+i*115,width=65+(i%3)*14,top=95+(i%3)*80+Math.sin(local*9+i*2)*35,tipX=x+Math.sin(local*6+i)*50;
   ctx.beginPath();ctx.moveTo(x-width,740);ctx.bezierCurveTo(x-width*1.4,440,tipX+90,top+130,tipX,top);ctx.bezierCurveTo(tipX-25,top+170,x+width,470,x+width,740);ctx.closePath();ctx.fillStyle=i%2?'#086a92':'#0c466b';ctx.fill();
   ctx.beginPath();ctx.moveTo(x-width*.45,740);ctx.bezierCurveTo(x-width*.5,500,tipX+50,top+280,tipX+4,top+135);ctx.bezierCurveTo(tipX+10,top+300,x+width*.6,520,x+width*.45,740);ctx.closePath();ctx.fillStyle='#28bcd2';ctx.fill();
  }ctx.restore();
 }
 function burst(st){
  fill('#020306');const {local,actionTime}=st,pose=poseFor('heavyAttack',actionTime),c=cameraAt(pose,'head',470,330,.9);
  energy(local,c,pose);actorAt(pose,c);
  const pts=bladeTrail('heavyAttack',actionTime);if(local<1.06&&pts.length>1){ctx.save();ctx.globalAlpha=.35*(1-smooth((local-.98)/.08));const tips=pts.map(p=>project(p.tip,c)),inner=pts.map(p=>project(p.inner,c));polygon([...tips.map(p=>[p.x,p.y]),...inner.toReversed().map(p=>[p.x,p.y])],'#d7ffff');ctx.restore();}
  if(local>.97){const q=smooth((local-.97)/.9);ctx.save();ctx.globalAlpha=q;const g=ctx.createRadialGradient(490,395,10,490,395,750);g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#e4ffff');g.addColorStop(.7,'#4ce7ff');g.addColorStop(1,'#117bb100');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
  if(local>1.65){ctx.save();ctx.globalAlpha=smooth((local-1.65)/.4);fill('#f9fff5');ctx.restore();}
 }
 function title(st){
  fill('#020306');const {local}=st,pose=poseFor('idle',0),a=smooth(local/.3),blue=smooth((local-.2)/.75);
  actorAt(pose,{x:515,y:662,scale:.52},{tint:local<.15?'#faf7e7':'#153974',alpha:a});
  ctx.save();ctx.globalAlpha=a;ctx.translate(475,305);ctx.transform(1,0,-.08,1,0,0);
  for(const [str,x,y]of [['霓虹',-60,0],['斩击',85,142]]){
   ctx.font=`900 145px ${BRUSH}`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle='#b0d1db';ctx.strokeText(str,x,y);ctx.lineWidth=5;ctx.strokeStyle='#1c3563';ctx.strokeText(str,x,y);ctx.fillStyle=local<.2?'#f5f3e6':mixColor('#dbddcd','#ef8048',blue);ctx.fillText(str,x,y);
  }
  line({x:-315,y:35},{x:315,y:70},'#f6d179',5);ctx.restore();
  if(local>.65)text('NEON SLASH',480,525,16,'#99aac3','center');
 }
 function mixColor(a,b,t){const c=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),x=c(a),y=c(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('');}
 return function render(time,{entry=false}={}){
  const st=sampleOpening(time);ctx.save();ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,1280,720);ctx.save();ctx.translate(160,0);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(entry){fill('#061021');const pose=poseFor('idle',0);actorAt(pose,{x:700,y:670,scale:.49});}
  else{
   if(st.shot.id==='mark'){fill('#020306');ctx.save();ctx.globalAlpha=Math.sin(clamp(st.local/1.2)*Math.PI);text('斬',480,414,90,'#76eafa','center',true);ctx.restore();}
   if(st.shot.id==='portrait')portrait(st);
   if(st.shot.id==='portrait2')portrait(st,true);
   if(st.shot.id==='form')form(st);
   if(st.shot.id==='dash')form(st,true);
   if(st.shot.id==='burn')burn(st);
   if(st.shot.id==='reveal')reveal(st);
   if(st.shot.id==='rush')rush(st);
   if(st.shot.id==='montage')montage(st);
   if(st.shot.id==='burst')burst(st);
   if(st.shot.id==='title')title(st);
  }
  ctx.restore();ctx.restore();return st;
 };
}
