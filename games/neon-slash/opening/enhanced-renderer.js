export function skillCamera(id){
 const map={shieldParry:{x:315,y:645,scale:.40},parryCounter:{x:315,y:645,scale:.40},thunder:{x:170,y:620,scale:.32},crossSlash:{x:210,y:630,scale:.32},flyingSlash:{x:420,y:660,scale:.32},chargedSlash:{x:200,y:645,scale:.34},burst:{x:470,y:665,scale:.45},destructionCannon:{x:260,y:650,scale:.46}};
 return map[id]??{x:300,y:645,scale:.36};
}
import {sampleOpening,clamp,smooth,mix,out} from './enhanced-timeline.js';
import {project,bladeTrail} from './cinematography.js';
import {CLIPS,poseFor,solveRig,nodesFor} from './motion-adapter.js';
import {visualRig} from './runtime-v4/combat-visuals.js';
import {SKILLS,skillAnchors} from './runtime-v4/skill-library.js';
import {drawSkillEffects} from './runtime-v4/skill-effects.js';
import {drawMovementTrail} from './runtime-v4/fight-rig-renderer.js';
import {swordPoints} from './runtime-v4/original-rig-model.js';
import {drawCharacter} from './runtime-v4/original-rig-renderer.js';
import {PARTS} from './runtime-v4/original-rig-parts.js';
export {poseFor} from './motion-adapter.js';
const W=960,H=720,CYAN='#7cffff',FONT='"PingFang SC","Microsoft YaHei",sans-serif',BRUSH='"Kaiti SC","STKaiti","PingFang SC",serif';
export function createFilmRenderer(canvas,assets,createCanvas=()=>document.createElement('canvas')){
 const ctx=canvas.getContext('2d',{alpha:false}),actor=createCanvas(),effects=createCanvas();actor.width=effects.width=1280;actor.height=effects.height=720;
 const ac=actor.getContext('2d'),ec=effects.getContext('2d');
 function text(str,x,y,size,color='#aeeeff',align='left',brush=false){ctx.save();ctx.font=`900 ${size}px ${brush?BRUSH:FONT}`;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.restore();}
 function polygon(points,color){ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
 function fill(color){ctx.fillStyle=color;ctx.fillRect(0,0,W,H);}
 function line(a,b,color,width=1){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 function paper(){
  const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#123267');g.addColorStop(.45,'#24598b');g.addColorStop(1,'#163969');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // Broad graphic facets keep the background simpler than the original paper texture.
  polygon([[0,180],[410,75],[960,210],[960,225],[405,98],[0,198]],'#8edfff13');
  polygon([[0,530],[355,610],[960,450],[960,468],[355,629],[0,549]],'#071b391c');
  for(const y of [0,665]){ctx.fillStyle='#081a3988';ctx.fillRect(0,y,960,55);line({x:0,y:y?665:55},{x:960,y:y?665:55},'#92ddff44',2);}
  ctx.save();ctx.globalAlpha=.16;for(let i=0;i<24;i++){const x=i*40;polygon([[x,14],[x+20,29],[x+40,14],[x+20,44]],'#7ebde9');polygon([[x,680],[x+20,695],[x+40,680],[x+20,710]],'#7ebde9');}ctx.restore();
 }
 function cameraAt(pose,part,x,y,scale){const p=solveRig(pose).find(n=>n.id===part).world;return {x:x-p.x*scale,y:y-p.y*scale,scale};}
 function actorAt(pose,c,{alpha=1,tint,ink=false,mono=false,hiddenLayers=[],only,blur=0,nodes}={}){
  ac.clearRect(0,0,1280,720);ac.save();ac.translate(c.x,c.y);ac.scale(c.scale,c.scale);
  const hidden=only?PARTS.filter(p=>!only.includes(p.id)).map(p=>p.id):hiddenLayers;
  drawCharacter(ac,assets.modernCharacter??assets.character,nodes??nodesFor(pose),pose,{hiddenLayers:hidden,jointBackings:assets.backings});ac.restore();
  if(tint){ac.globalCompositeOperation='source-in';ac.fillStyle=tint;ac.fillRect(0,0,1280,720);ac.globalCompositeOperation='source-over';}
  ctx.save();ctx.globalAlpha=alpha;if(ink){ctx.filter='grayscale(1)';ctx.globalCompositeOperation='multiply';}else if(mono)ctx.filter='grayscale(1)';else if(blur)ctx.filter=`blur(${blur}px)`;
  ctx.drawImage(actor,0,0);ctx.restore();
 }
 function vertical(str,x,y,size=43,color='#9cdaef'){
  let row=y;for(const ch of str){text(ch,x,row,size,color,'center',true);row+=size*1.13;}
 }
 function portrait(st,second=false){
  paper();const {local,p}=st,pose=poseFor('idle',local),c=cameraAt(pose,'head',second?700:695,362,second?.88:.83);
  const alpha=smooth(local/.28)*(1-smooth((local-(second?1.17:1.65))/.35));
  ctx.save();ctx.globalAlpha=.3*alpha;text(second?'疾':'浪',565,464,390,'#a6dfff','center',true);ctx.restore();
  actorAt(pose,{...c,x:c.x+mix(54,0,out(local/.55)),y:c.y+Math.sin(p*Math.PI)*8},{alpha:alpha*.9});
  if(local>.35){ctx.save();ctx.globalAlpha=alpha*.68;vertical(second?'一線破夜':'無主之刃',145,290,41,'#b5eaff');ctx.restore();}
 }
 function shadowEffects(action,time,c,alpha){
  ec.clearRect(0,0,1280,720);ec.save();ec.translate(c.x,c.y);ec.scale(c.scale,c.scale);
  drawMovementTrail(ec,assets.modernCharacter??assets.character,action,time,{jointBackings:assets.backings});
  const clip=CLIPS[action],window=(clip.slashWindows??(clip.slashWindow?[clip.slashWindow]:[])).find(([a,b])=>time>=a&&time<=b);
  if(window){
   const start=Math.max(window[0],time-.07),fade=Math.min(1,(window[1]-time)/.1);
   ec.globalAlpha=.9*fade;ec.strokeStyle='#d0ffff';ec.lineWidth=3/c.scale;ec.lineCap='round';ec.lineJoin='round';ec.shadowColor='#64edff';ec.shadowBlur=9/c.scale;ec.beginPath();
   for(let i=0;i<=12;i++){const p=visualRig(action,start+(time-start)*i/12).blade.tip;ec[i?'lineTo':'moveTo'](p.x,p.y);}ec.stroke();
  }
  ec.restore();
  // Keep source effect windows and projected blade anchors, recoloring only this opening layer.
  ec.globalCompositeOperation='source-in';ec.fillStyle='#89f7ff';ec.fillRect(0,0,1280,720);ec.globalCompositeOperation='source-over';
  ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='screen';ctx.drawImage(effects,0,0);ctx.restore();
 }
 function form(st,dash=false){
  paper();const {local,action,actionTime}=st,pose=poseFor(action,actionTime);
  const c=dash?{x:270,y:592,scale:.46}:{x:350,y:590,scale:.44};
  const alpha=1-smooth((local-(dash?2.32:3.6))/.35);
  actorAt(pose,c,{tint:'#06142d',alpha});shadowEffects(action,actionTime,c,alpha);
  const travel=local*(dash?128:103),str=dash?'意到刀至快若流光':'刀隨心動勢若奔雷';
  vertical(str,130,900-travel,45,'#a3dff5');
  ctx.save();ctx.globalAlpha=.13;vertical(dash?'破夜':'斬意',849,285-local*24,99,'#a6dfff');ctx.restore();
 }
 function burn(st){
  paper();actorAt(poseFor('dashAttack',1.65),{x:270,y:592,scale:.46},{tint:'#06142d'});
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
   fill(i===active?['#1c416e','#284e78','#15566a'][i]:'#172b43');actorAt(poses[i],cams[i],{mono:i!==active,alpha:i===active?1:.67});
  });
  const fraction=(local%.46)/.46;if(fraction<.08){ctx.save();ctx.globalAlpha=(1-fraction/.08)*.7;fill('#e8faff');ctx.restore();}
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
 function skillScene(st){
  fill('#02060e');const id=st.skill,t=st.skillTime,c=skillCamera(id),a=skillAnchors(id,t),options={counterSuccess:true};
  if(['flyingSlash','chargedSlash','thunder'].includes(id)){
   const g=ctx.createLinearGradient(0,520,0,720);g.addColorStop(0,'#0b223000');g.addColorStop(1,'#10344066');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   line({x:70,y:c.y},{x:910,y:c.y},'#31516a55',1);
  }
  ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.scale,c.scale);
  drawSkillEffects(ctx,id,t,a,{...options,layer:'back'});ctx.restore();
  if(['thunder','runAttack'].includes(id)&&t>.36&&t<.65){
   for(const [delay,alpha]of [[.09,.08],[.045,.15]]){const ghost=skillAnchors(id,Math.max(0,t-delay));actorAt(ghost.pose,c,{nodes:ghost.nodes,tint:'#56c8ed',alpha});}
  }
  actorAt(a.pose,c,{nodes:a.nodes,hiddenLayers:SKILLS[id].hideSword?['sword']:[]});
  ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.scale,c.scale);drawSkillEffects(ctx,id,t,a,{...options,layer:'front'});ctx.restore();
  // Small hit-only camera feedback; timelines and source skill poses stay at 1x.
  const age=t-(SKILLS[id].hit??0);
  if(age>=0&&age<.065&&['thunder','parryCounter','chargedSlash'].includes(id)){
   ctx.save();ctx.globalAlpha=(1-age/.065)*.13;fill('#c5f5ff');ctx.restore();
  }
  if(st.shot.id==='beam'&&st.p>.90){ctx.save();ctx.globalAlpha=smooth((st.p-.9)/.1)*.96;fill('#eafcff');ctx.restore();}
 }
 function title(st){
  fill('#020306');const {local}=st,pose=poseFor('idle',0),a=smooth(local/.3),blue=smooth((local-.2)/.75);
  actorAt(pose,{x:515,y:662,scale:.52},{tint:local<.15?'#f0fcff':'#153974',alpha:a});
  ctx.save();ctx.globalAlpha=a;ctx.translate(475,305);ctx.transform(1,0,-.08,1,0,0);
  for(const [str,x,y]of [['霓虹',-60,0],['斩击',85,142]]){
   ctx.font=`900 145px ${BRUSH}`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle='#b0e2f4';ctx.strokeText(str,x,y);ctx.lineWidth=5;ctx.strokeStyle='#1c3563';ctx.strokeText(str,x,y);ctx.fillStyle=local<.2?'#f0fcff':mixColor('#dfedfa','#56dfff',blue);ctx.fillText(str,x,y);
  }
  line({x:-315,y:35},{x:315,y:70},'#b3f8ff',5);ctx.restore();
  if(local>.65)text('NEON SLASH',480,525,16,'#99aac3','center');
 }
 function mixColor(a,b,t){const c=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),x=c(a),y=c(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],t)).toString(16).padStart(2,'0')).join('');}
 return function render(time,{entry=false}={}){
  const st=sampleOpening(time);ctx.save();ctx.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,1280,720);ctx.save();ctx.translate(160,0);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(entry){fill('#061021');const pose=poseFor('idle',0);actorAt(pose,{x:700,y:670,scale:.49});}
  else{
   if(st.skill)skillScene(st);
   if(st.shot.id==='mark'){fill('#020306');ctx.save();ctx.globalAlpha=Math.sin(clamp(st.local/1.2)*Math.PI);text('斬',480,414,90,'#76eafa','center',true);ctx.restore();}
   if(st.shot.id==='portrait')portrait(st);
   if(st.shot.id==='portrait2')portrait(st,true);
   if(st.shot.id==='form')form(st);
   if(st.shot.id==='dash')form(st,true);
   if(st.shot.id==='burn')burn(st);
   if(st.shot.id==='reveal')reveal(st);
   if(st.shot.id==='rush')rush(st);
   if(st.shot.id==='montage')montage(st);
   
   if(st.shot.id==='title')title(st);
  }
  ctx.restore();ctx.restore();return st;
 };
}
