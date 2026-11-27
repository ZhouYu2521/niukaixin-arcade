import {sampleParryRig} from './player-parry.js?v=parry-priority2';
export const PARRY_FEEDBACK=Object.freeze({duration:.68,guardBurst:.24,counterBurst:.24,shakeDuration:.12,flashDuration:.10});
const clamp=v=>Math.max(0,Math.min(1,v));
function sound(b,kind){b.parryAudioEvents??=[];b.parryAudioEvents.push(kind);if(b.parryAudioEvents.length>4)b.parryAudioEvents.shift();}
export function clearParryFeedback(b){b.parryFeedback=null;b.parryAudioEvents=[];}
export function beginParryFeedback(b,a){
 const q=sampleParryRig('shieldParry',a.t),u=.28,px=q.blade.grip.x+(q.blade.tip.x-q.blade.grip.x)*u,py=q.blade.grip.y+(q.blade.tip.y-q.blade.grip.y)*u;
 b.parryFeedback={age:0,x:b.x+(px-(q.pose.x??0))*.205*a.facing,y:b.y-b.jump+py*.205,facing:a.facing,hitAge:null,hitX:0,hitY:0};sound(b,'guard');
}
export function markParryCounterHit(b,target){const f=b.parryFeedback;if(!f||f.hitAge!==null)return;f.hitAge=0;f.hitX=target?.x??b.x+100*f.facing;f.hitY=(target?.y??b.y)-105;sound(b,'counter');}
export function stepParryFeedback(b,dt){const f=b.parryFeedback;if(!f)return;f.age+=dt;if(f.hitAge!==null)f.hitAge+=dt;if(f.age>=PARRY_FEEDBACK.duration)b.parryFeedback=null;}
export function parryFeedbackFrame(b){
 const f=b.parryFeedback;if(!f||['dead','title','won'].includes(b.run?.mode)||b.deathSequence)return null;
 const guard=clamp(1-f.age/PARRY_FEEDBACK.guardBurst),counter=f.hitAge===null?0:clamp(1-f.hitAge/PARRY_FEEDBACK.counterBurst),kick=clamp(1-f.age/PARRY_FEEDBACK.shakeDuration),hitKick=f.hitAge===null?0:clamp(1-f.hitAge/.09);
 return {...f,guard,counter,flash:Math.max(clamp(1-f.age/PARRY_FEEDBACK.flashDuration)*.7,counter*.32),shakeX:-f.facing*(5*kick*kick+3*hitKick*hitKick),shakeY:-2*Math.sin(Math.PI*clamp(f.age/.12))*kick,labelAlpha:clamp((PARRY_FEEDBACK.duration-f.age)/.16)};
}
function polygon(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function burst(c,x,y,age,duration,facing,strength=1){
 const t=clamp(age/duration),alpha=(1-t)**1.5;if(alpha<=0)return;c.save();c.translate(x,y);c.scale(facing,1);c.globalAlpha*=alpha;c.lineCap='round';c.lineJoin='bevel';
 const radius=(12+75*(1-(1-t)**3))*strength;c.shadowColor='#76efff';c.shadowBlur=12;c.strokeStyle='#d5ffff';c.lineWidth=(5-3*t)*strength;c.beginPath();c.ellipse(0,0,radius*.65,radius,0,-1.4,1.4);c.stroke();c.shadowBlur=0;
 c.strokeStyle='#4fe4ff';c.lineWidth=2;c.beginPath();c.ellipse(0,0,radius*.45,radius*.8,0,1.5,4.8);c.stroke();
 const core=clamp(1-age/.075);if(core>0){c.save();c.globalAlpha*=core;c.shadowColor='#e4ffff';c.shadowBlur=22;polygon(c,[[-7,-32],[3,-8],[26,-3],[7,5],[3,29],[-4,8],[-24,1],[-6,-5]]);c.fillStyle='#f3ffff';c.fill();c.restore();}
 for(let i=0;i<10;i++){
  const a=-1.45+i*.33+(i%2)*.18,speed=210+(i%3)*115,distance=9+speed*age,px=Math.cos(a)*distance,py=Math.sin(a)*distance+70*age*age,length=(i%3===0?22:12)*(1-t)*strength;
  c.save();c.translate(px,py);c.rotate(a);polygon(c,[[0,-2.5],[length,-1],[length+5,0],[length,1],[0,2.5]]);c.fillStyle=i%3===0?'#fff0b4':i%2?'#b9ffff':'#49d7ff';c.fill();c.restore();
 }c.restore();
}
export function drawParryContact(c,b){const f=parryFeedbackFrame(b);if(!f)return;burst(c,f.x-b.camera,f.y,f.age,PARRY_FEEDBACK.guardBurst,f.facing);if(f.hitAge!==null)burst(c,f.hitX-b.camera,f.hitY,f.hitAge,PARRY_FEEDBACK.counterBurst,f.facing,1.15);}
export function drawParryScreen(c,b){
 const f=parryFeedbackFrame(b);if(!f)return;c.save();const cx=f.x-b.camera,cy=f.y,focus=clamp(1-f.age/.32);
 if(focus>0){const g=c.createRadialGradient(cx,cy,80,cx,cy,850);g.addColorStop(0,'rgba(5,14,30,0)');g.addColorStop(.35,'rgba(5,14,30,0)');g.addColorStop(1,`rgba(5,14,30,${focus*.32})`);c.fillStyle=g;c.fillRect(0,0,1280,724);}
 if(f.labelAlpha>0){c.globalAlpha*=f.labelAlpha;const x=b.x-b.camera,y=b.y-b.jump-265-Math.min(10,f.age*20);c.textAlign='center';c.textBaseline='middle';c.font='900 23px "PingFang SC","Microsoft YaHei",sans-serif';c.strokeStyle='#061322';c.lineWidth=5;c.strokeText('盾反成功',x,y);c.shadowColor='#4ee9ff';c.shadowBlur=12;c.fillStyle='#e1ffff';c.fillText('盾反成功',x,y);c.shadowBlur=0;c.strokeStyle='#73eaff';c.lineWidth=2;for(const side of [-1,1]){c.beginPath();c.moveTo(x+side*64,y-5);c.lineTo(x+side*72,y-5);c.lineTo(x+side*72,y+5);c.stroke();}}
 c.restore();
}
export function tintParryFrame(canvas,alpha){const c=canvas.getContext('2d');c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=alpha;c.fillStyle='#c5ffff';c.fillRect(0,0,canvas.width,canvas.height);c.restore();}
