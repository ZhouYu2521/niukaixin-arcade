import {COMMERCIAL_DETAILS} from './commercial-details.js';
import {chapterTheme,nearestChapterEntity} from './chapter-one-world.js?v=chapter-one-world-18';
const visible=(x,camera,pad=120)=>x>camera-pad&&x<camera+1280+pad;
function box(c,x,y,w,h,fill,r=5){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke();}
function glow(c,x,y,r,color,alpha=.2){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();}
function cross(c,x,y,color){c.fillStyle=color;c.fillRect(x-11,y-3,22,6);c.fillRect(x-3,y-11,6,22);}
export function drawChapterBackdrop(c,b){
 const w=b.chapterWorld;if(!w||w.scene!==b.run.scene)return;const [,,color]=chapterTheme(w.scene),time=w.time;
 c.save();c.lineWidth=4;c.strokeStyle='#0a1324';
 for(let zone=0;zone<6;zone++){
  const x=zone*2044+440-b.camera;
  const gx=x+1320; // A few low grates animate steam in each long segment.
  if(visible(gx,0,100)){
   c.fillStyle='#18293a';c.beginPath();c.ellipse(gx,526,37,8,0,0,Math.PI*2);c.fill();c.strokeStyle='#344b61';c.lineWidth=3;
   for(let n=-2;n<=2;n++){c.beginPath();c.moveTo(gx+n*10-4,523);c.lineTo(gx+n*10+5,530);c.stroke();}
   for(let n=0;n<3;n++){const f=(time*.32+n/3+zone*.17)%1;c.globalAlpha=Math.sin(f*Math.PI)*.16;c.strokeStyle='#a7d8e2';c.lineWidth=6*(1-f*.4);c.beginPath();c.moveTo(gx+(n-1)*11+Math.sin(f*7+n)*7,516-f*54);c.bezierCurveTo(gx-12,500-f*54,gx+20,487-f*54,gx+5,476-f*54);c.stroke();}
   c.globalAlpha=1;c.strokeStyle='#0a1324';c.lineWidth=4;
  }
 }
 // Guide light and footprint belong to each real, usable facility.
 for(const e of w.entities){if(!visible(e.x,b.camera)||e.kind==='crate'||e.kind==='capacitor')continue;const x=e.x-b.camera;
  c.globalAlpha=.32;c.fillStyle=e.used?'#31485a':color;c.beginPath();c.ellipse(x,e.y+2,e.kind==='relay'?54:42,8,0,0,Math.PI*2);c.fill();
  c.globalAlpha=e.used?.18:.5;c.strokeStyle=e.used?'#527080':color;c.lineWidth=2;c.beginPath();c.moveTo(x-43,e.y+11);c.lineTo(x-55,e.y+11);c.lineTo(x-61,e.y+5);c.moveTo(x+43,e.y+11);c.lineTo(x+55,e.y+11);c.lineTo(x+61,e.y+5);c.stroke();c.globalAlpha=1;c.strokeStyle='#0a1324';c.lineWidth=4;
 }
 c.restore();
}
export function drawChapterProp(c,b,e){
 if(!visible(e.x,b.camera)||e.existing)return;const w=b.chapterWorld,x=e.x-b.camera,y=e.y;
 c.save();c.translate(x,y);c.lineJoin='round';c.strokeStyle='#091324';c.lineWidth=4;
 if(e.maxHP>0&&e.hp<=0){c.fillStyle='#293b50';c.beginPath();c.moveTo(-30,0);c.lineTo(-22,-7);c.lineTo(-5,-3);c.lineTo(2,2);c.moveTo(10,1);c.lineTo(16,-8);c.lineTo(28,-6);c.lineTo(34,2);c.fill();c.restore();return;}
 if(e.kind==='crate'){
  c.fillStyle='#08132266';c.beginPath();c.ellipse(1,4,41,9,0,0,Math.PI*2);c.fill();
  box(c,-33,-44,66,44,'#31445d');c.fillStyle='#526680';c.beginPath();c.moveTo(-33,-44);c.lineTo(-24,-54);c.lineTo(26,-54);c.lineTo(33,-44);c.closePath();c.fill();c.stroke();
  c.fillStyle='#202f44';c.fillRect(-26,-32,52,23);c.fillStyle='#dab57e';c.fillRect(-22,-29,6,17);c.fillRect(16,-29,6,17);c.fillStyle='#9baec1';c.fillRect(-9,-25,18,5);
  if(e.hp<e.maxHP){c.strokeStyle='#121c30';c.lineWidth=3;c.beginPath();c.moveTo(-4,-39);c.lineTo(2,-29);c.lineTo(-4,-23);c.lineTo(3,-12);c.stroke();}
 }else if(e.kind==='capacitor'){
  glow(c,0,-34,46,'#65dfff',.2+.04*Math.sin(w.time*3));box(c,-23,-62,46,62,'#273b54',9);
  c.fillStyle='#51647d';c.fillRect(-20,-62,40,9);c.fillStyle='#14253a';c.fillRect(-15,-48,30,32);c.fillStyle='#6ee4ff';c.fillRect(-10,-43,20,8);c.fillRect(-10,-29,20,5);
  c.fillStyle='#d5f8ff';c.beginPath();c.moveTo(2,-49);c.lineTo(-7,-33);c.lineTo(0,-33);c.lineTo(-3,-21);c.lineTo(9,-38);c.lineTo(1,-38);c.fill();c.fillStyle='#cf9874';c.fillRect(-20,-9,40,6);
 }else if(e.kind==='repair'){
  box(c,-31,-86,62,86,'#2c4558',8);box(c,-25,-78,50,44,'#102b36',4);cross(c,0,-56,e.used?'#46616b':'#a6fbd6');
  if(!e.used)glow(c,0,-56,38,'#74eac0',.2);c.fillStyle=e.used?'#40576a':'#7ad7bc';c.fillRect(-19,-25,38,7);c.fillStyle='#14283b';c.fillRect(-35,-9,70,9);
 }else if(e.kind==='relay'){
  box(c,-29,-88,58,88,'#304258',6);box(c,-22,-77,44,47,'#152b42',3);c.fillStyle=e.used?'#5a6570':'#86e7ee';c.fillRect(-15,-69,30,6);
  c.strokeStyle=e.used?'#718591':'#f3be7d';c.lineWidth=4;c.beginPath();c.moveTo(4,-57);c.lineTo(-6,-44);c.lineTo(4,-44);c.lineTo(-3,-32);c.stroke();c.strokeStyle='#091324';c.fillStyle=e.used?'#655d54':'#eeb970';c.fillRect(-16,-19,7,8);c.fillRect(-3,-19,7,8);c.fillRect(10,-19,7,8);
 }
 c.restore();
}
function tag(c,x,y,text,color){c.save();c.font='bold 13px "PingFang SC",sans-serif';const width=c.measureText(text).width+26;c.strokeStyle=color;c.lineWidth=1.5;box(c,x-width/2,y-22,width,30,'#0a192bea',5);c.fillStyle='#e3f4ff';c.textAlign='center';c.fillText(text,x,y-2);c.restore();}
export function drawChapterFeedback(c,b){
 const w=b.chapterWorld;if(!w)return;c.save();
 for(const p of w.pickups){if(!visible(p.x,b.camera))continue;const color=p.kind==='health'?'#9cface':'#81e5ff',x=p.x-b.camera,y=p.y-16-Math.sin(Math.min(1,p.age/.35)*Math.PI)*17;
  glow(c,x,y,25,color,.24);c.strokeStyle='#0b2535';c.lineWidth=3;box(c,x-9,y-12,18,24,color,4);if(p.kind==='health'){c.fillStyle='#1d6b5a';c.fillRect(x-6,y-2,12,4);c.fillRect(x-2,y-6,4,12);}else{c.fillStyle='#276987';c.fillRect(x-4,y-7,8,4);c.fillRect(x-4,y,8,7);}
 }
 for(const f of w.effects){const t=f.age/f.life,x=f.x-b.camera;if(!visible(f.x,b.camera,250))continue;c.save();c.globalAlpha=(1-t)**1.5;c.strokeStyle=f.color;c.fillStyle=f.color;c.lineWidth=3;
  if(f.kind==='blast'){
   const r=24+200*t;glow(c,x,f.y,90,f.color,.3*(1-t));c.beginPath();c.ellipse(x,f.y,r,r*.38,0,0,Math.PI*2);c.stroke();
   for(let n=0;n<9;n++){const a=n*2.399,ex=x+Math.cos(a)*r,ey=f.y+Math.sin(a)*r*.5;c.beginPath();c.moveTo(x+Math.cos(a)*r*.55,f.y+Math.sin(a)*r*.24);c.lineTo(ex-6,ey-8);c.lineTo(ex+5,ey+4);c.stroke();}
  }else if(f.kind==='chips'){
   for(let n=0;n<8;n++){const a=n*2.399,r=15+80*t;c.save();c.translate(x+Math.cos(a)*r,f.y+Math.sin(a)*r*.65+50*t*t);c.rotate(n+t*3);c.fillRect(-4,-3,n%3?6:12,5);c.restore();}
  }else{c.beginPath();c.ellipse(x,f.y-20*t,22+35*t,9+12*t,0,0,Math.PI*2);c.stroke();}
  c.restore();
 }
 for(const machine of w.scene==='commercial'?COMMERCIAL_DETAILS.vending:[]){
  const e=w.entities.find(e=>e.kind==='vendor'&&e.x===machine.x);if(!e||!visible(e.x,b.camera))continue;
  const d=machine.display;c.fillStyle=e.used?'#1b2d42':machine.color;c.globalAlpha=e.used?.95:.65+.2*Math.sin(w.time*2);c.fillRect(d.x-b.camera,d.y,d.w,d.h);c.globalAlpha=1;c.fillStyle=e.used?'#526778':'#dffbff';c.fillRect(d.x-b.camera+5,d.y+5,e.used?7:d.w-10,4);
 }
 const nearby=nearestChapterEntity(b);
 if(b.run.mode==='playing'&&!b.action&&!b.reaction){
  if(nearby)tag(c,nearby.x-b.camera,nearby.y-108,'E','#94eaf1');
  else{const crate=w.entities.find(e=>e.hp>0&&e.maxHP>0&&Math.abs(e.x-b.x)<135&&Math.abs(e.y-b.y)<70);if(crate)tag(c,crate.x-b.camera,crate.y-82,'J','#d9ba8d');}
 }
 c.restore();
}
