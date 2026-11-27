import {attackSourceTime} from './enemy-attack-timing.js?v=attack-pacing-30';
import {enemyAttachment,enemyEmitter,attachedEffectPoint} from './enemy-attachments.js?v=enemy-free-roam2-attack-pacing-30';
import {enemyDisplay} from './enemy-display.js';
import {attackProfile,projectileVectors,bombTargets,meleeGeometry} from './enemy-behaviors.js?v=attack-pacing-30';

const INK='#11182b',HOT='#ff785d',GOLD='#ffc37d',ICE='#a0e8f3',MINT='#88efbf';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
function path(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function ellipse(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);}
function shard(c,x,y,length,width,angle,color){c.save();c.translate(x,y);c.rotate(angle);path(c,[[0,-width/2],[length*.72,-width/2],[length,0],[length*.72,width/2],[0,width/2]]);c.fillStyle=color;c.fill();c.restore();}
function chevron(c,x,y,dir,color,scale=1){c.save();c.translate(x,y);c.scale(dir*scale,scale);path(c,[[-9,-6],[-3,-6],[5,0],[-3,6],[-9,6],[-1,0]]);c.fillStyle=INK;c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.fillStyle=color;c.fill();c.restore();}
function groundRing(c,x,y,rx,ry,{progress=0,alpha=1,color=HOT,urgent=false}={}){
 c.save();c.globalAlpha*=alpha;c.lineCap='round';
 ellipse(c,x,y,rx,ry);c.fillStyle=urgent?'#ff7c5920':'#ff7c590b';c.fill();
 c.strokeStyle=INK;c.lineWidth=5;c.stroke();c.strokeStyle=color;c.lineWidth=1.7;c.stroke();
 c.strokeStyle=GOLD;c.lineWidth=3;c.beginPath();c.ellipse(x,y,rx,ry,0,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(progress));c.stroke();
 // Four thick perimeter tabs stay readable against the painted floor.
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const tx=x+Math.cos(a)*rx,ty=y+Math.sin(a)*ry;c.save();c.translate(tx,ty);c.rotate(a);c.fillStyle=INK;c.fillRect(-5,-4,10,8);c.fillStyle=color;c.fillRect(-3,-2,6,4);c.restore();}
 c.restore();
}
function chargeRibbon(c,from,to,y,lane,progress){
 const left=Math.min(from,to),right=Math.max(from,to),dir=to>from?1:-1;
 c.save();const g=c.createLinearGradient(from,y,to,y);g.addColorStop(0,'#ff875400');g.addColorStop(1,'#ff87542a');c.fillStyle=g;c.fillRect(left,y-lane,right-left,lane*2);
 c.strokeStyle='#ffab6970';c.lineWidth=2;c.beginPath();c.moveTo(from,y-lane);c.lineTo(to,y-lane);c.moveTo(from,y+lane);c.lineTo(to,y+lane);c.stroke();
 for(let i=1;i<=3;i++)chevron(c,from+(to-from)*i/4,y,dir,progress>.78?GOLD:'#ff9b64',.8+i*.06);
 c.restore();
}
function muzzle(c,x,y,size,color,alpha=1){
 c.save();c.globalAlpha*=alpha;c.translate(x,y);const points=[[-size,0],[-size*.35,-size*.4],[0,-size],[size*.35,-size*.4],[size,0],[size*.35,size*.4],[0,size],[-size*.35,size*.4]];path(c,points);c.fillStyle=INK;c.fill();c.scale(.7,.7);path(c,points);c.fillStyle=color;c.fill();c.restore();
}
function device(c,x,y,rotation=0,armed=false){
 c.save();c.translate(x,y);c.rotate(rotation);c.lineJoin='round';path(c,[[-9,-7],[5,-9],[10,-3],[8,7],[-5,9],[-11,3]]);c.fillStyle='#374455';c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.fill();path(c,[[-7,-5],[4,-6],[7,-2],[-5,1]]);c.fillStyle='#82909c';c.fill();c.fillStyle=armed?GOLD:'#ffa15f';c.fillRect(-6,1,12,3);c.fillStyle='#fff1bc';c.fillRect(1,-10,4,4);c.restore();
}
function barrier(c,x,y,life){
 c.save();c.globalAlpha*=Math.min(1,life/.35);ellipse(c,x,y-100,77,108);c.fillStyle='#77ddeb06';c.fill();
 for(let i=0;i<6;i++){const a=i*Math.PI/3+.1;c.beginPath();c.ellipse(x,y-100,77,108,0,a,a+.64);c.strokeStyle=INK;c.lineWidth=5;c.stroke();c.strokeStyle='#90d9edaa';c.lineWidth=2;c.stroke();}c.restore();
}
function debugGeometry(c,b,e,p){
 const x=e.x-b.camera;c.save();c.strokeStyle='#ff738ddd';c.fillStyle='#ff738d13';c.lineWidth=1;c.setLineDash([5,5]);
 if(['melee','charge'].includes(p.kind)){const g=meleeGeometry(e,p,true);c.fillRect(g.left-b.camera,g.top,g.right-g.left,g.bottom-g.top);c.strokeRect(g.left-b.camera,g.top,g.right-g.left,g.bottom-g.top);}
 else if(['bomb','bombs','mine'].includes(p.kind))for(const a of bombTargets(b,e,p)){ellipse(c,a.x-b.camera,a.y,a.radius,a.laneRadius);c.stroke();}
 else if(p.kind==='slam'){const source=enemyEmitter(e,p.kind,{time:attackSourceTime(p.times[0],p.timing),action:e.ai.action});ellipse(c,source.x-b.camera,e.y,p.radius,p.lane);c.stroke();}
 else if(!['heal','barrier'].includes(p.kind))for(const v of projectileVectors(e,p)){const length=Math.hypot(v.vx,v.vy)||1,range=p.range??650;c.beginPath();c.moveTo(v.x-b.camera,v.sourceY);c.lineTo(v.x+v.vx/length*range-b.camera,v.sourceY+v.vy/length*range);c.stroke();}
 c.setLineDash([]);c.font='12px sans-serif';c.textAlign='center';c.fillStyle='#d3f1fa';c.fillText(p.name+' · '+(e.ai.prep>0?'准备':'锁定'),x,e.y-enemyDisplay(e.type,e.boss).barOffset-15);c.restore();
}
export function drawEnemyWarnings(c,b){
 c.save();const clock=b.run?.time??0;
 for(const e of b.living){
  const x=e.x-b.camera,ai=e.ai,p=attackProfile(e);
  if(e.barrier>0)barrier(c,x,e.y,e.barrierTime??4);
  if(e.guard){const y=e.y-enemyDisplay(e.type,e.boss).barOffset+4;c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(x+47,y-5);c.lineTo(x+47,y+5);c.stroke();c.strokeStyle=ICE;c.lineWidth=2;c.stroke();}
  if(e.boss&&e.type!=='tiequan'&&e.action.startsWith('attack')&&!e.attackDone){groundRing(c,x+e.facing*65,e.y,160,23,{progress:clamp(e.t/.8),alpha:.7});continue;}
  if(!ai||!p||e.attackDone||e.stun>0||e.held>0)continue;
  const tracking=ai.prep>0||p.lock!==undefined&&e.t<p.lock,first=p.times.find(t=>t>=e.t)??p.times.at(-1),progress=ai.prep>0?1-ai.prep/ai.prepTotal:clamp(e.t/first),urgent=!tracking&&first-e.t<.14;
  if(p.kind==='melee'){
   // Ordinary attacks use a small floor cue; exact hitboxes are diagnostic only.
   c.save();c.globalAlpha=.18+.52*progress;chevron(c,x+e.facing*(p.range*.7),e.y,e.facing,urgent?GOLD:HOT,.85);c.restore();
  }else if(p.kind==='charge'){
   const g=meleeGeometry(e,p,true);chargeRibbon(c,ai.originX-b.camera,e.facing>0?g.right-b.camera:g.left-b.camera,e.y,p.lane,progress);
  }else if(p.kind==='slam'){const source=enemyEmitter(e,p.kind,{time:attackSourceTime(p.times[0],p.timing),action:ai.action});groundRing(c,source.x-b.camera,e.y,p.radius,p.lane,{progress,alpha:.65+.35*progress,urgent});}
  else if(['bomb','bombs','mine'].includes(p.kind))for(const a of bombTargets(b,e,p))groundRing(c,a.x-b.camera,a.y,a.radius,a.laneRadius,{progress,alpha:tracking?.45:.75,urgent});
  else if(['heal','barrier'].includes(p.kind)){
   const target=b.living.find(a=>a.id===ai.targetId);if(target){c.save();c.globalAlpha=.4;const source=enemyEmitter(e,p.kind),receiver=enemyAttachment(target,'torso');muzzle(c,source.x-b.camera,source.y,6,p.kind==='heal'?MINT:ICE);muzzle(c,receiver.x-b.camera,receiver.y,5,p.kind==='heal'?MINT:ICE);c.restore();}
  }else{
   const vectors=projectileVectors(e,p),full=['beam','wave'].includes(p.kind);
   for(const v of vectors){
    const length=Math.hypot(v.vx,v.vy)||1,range=full?(p.range??650):Math.min(145,p.range??145),height=p.kind==='wave'?8:e.y-v.sourceY,aimDistance=Math.max(1,Math.hypot(ai.aimX-v.x,ai.aimY-v.y)),fromX=v.x-b.camera,fromY=p.kind==='wave'?e.y-8:v.sourceY,endX=fromX+v.vx/length*range,endY=v.y+v.vy/length*range-(height+((p.kind==='wave'?8:95)-height)*range/aimDistance);
    c.save();c.globalAlpha=full?.5+.35*progress:.25+.3*progress;c.lineCap='round';
    if(full){c.strokeStyle='#ff795b0d';c.lineWidth=(p.lane??24)*2;c.beginPath();c.moveTo(fromX,fromY);c.lineTo(endX,endY);c.stroke();}
    const g=c.createLinearGradient(fromX,fromY,endX,endY);g.addColorStop(0,urgent?'#ffdf99':HOT);g.addColorStop(1,full?'#ff9f6a99':'#ff9f6a00');c.strokeStyle=g;c.lineWidth=full?2:1.5;c.setLineDash(tracking?[6,10]:[]);c.lineDashOffset=-clock*22;c.beginPath();c.moveTo(fromX,fromY);c.lineTo(endX,endY);c.stroke();c.restore();
   }
   
  }
  if(b.debugEnemyGeometry)debugGeometry(c,b,e,p);
 }
 for(const p of b.projectiles)if(p.kind==='grenade')groundRing(c,p.targetX-b.camera,p.targetY,p.radius,p.radius*.48,{progress:clamp(p.age/p.flight),alpha:.7});
 if(b.enemyMark){const x=b.enemyMark.x-b.camera,y=b.enemyMark.y;c.save();c.strokeStyle=ICE;c.lineWidth=2;for(const d of [-1,1]){c.beginPath();c.moveTo(x+d*24,y-13);c.lineTo(x+d*32,y-13);c.lineTo(x+d*32,y+13);c.lineTo(x+d*24,y+13);c.stroke();}c.restore();}
 c.restore();
}
export function drawEnemyProjectile(c,p,b){
 if(!p.enemy||p.floorY===undefined&&p.kind!=='grenade')return false;
 c.save();const x=p.x-b.camera,y=p.y,age=p.visualAge??p.age??0;
 if(p.kind==='groundWave'){
  c.translate(x,y);c.scale(p.vx>=0?1:-1,1);path(c,[[-12,10],[-5,-5],[3,-20],[10,-12],[16,9],[6,18]]);c.fillStyle=INK;c.fill();path(c,[[-5,9],[1,-3],[4,-13],[10,-8],[12,8],[5,12]]);c.fillStyle=HOT;c.fill();path(c,[[2,7],[5,-6],[8,-3],[9,7]]);c.fillStyle='#ffe6a6';c.fill();
 }else if(p.kind==='grenade')device(c,x,y,age*5);
 else if(p.kind==='hook'){
  const owner=b.living.find(e=>e.id===p.ownerId);if(owner){const grip=enemyAttachment(owner,'chainGrip'),fromX=grip.x-b.camera,fromY=grip.y,dx=x-fromX,dy=y-fromY,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),links=Math.min(34,Math.floor(len/14));
   for(let i=0;i<links;i++){const t=(i+.5)/(links||1);c.save();c.translate(fromX+dx*t,fromY+dy*t);c.rotate(angle);ellipse(c,0,0,7,i%2?2:3.5);c.strokeStyle=INK;c.lineWidth=4;c.stroke();c.strokeStyle=i%2?'#7f94a3':'#b3c2cb';c.lineWidth=1.6;c.stroke();c.restore();}}
  c.translate(x,y);c.rotate(Math.atan2(p.vy,p.vx));c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-12,0);c.lineTo(3,0);c.lineTo(11,-9);c.lineTo(15,-5);c.lineTo(12,6);c.lineTo(5,8);c.strokeStyle=INK;c.lineWidth=9;c.stroke();c.strokeStyle='#aabcc6';c.lineWidth=4;c.stroke();
 }else{
  const heightSlope=(p.traveled??0)<(p.aimDistance??Infinity)?((p.launchHeight??p.height??95)-(p.targetHeight??p.height??95))/Math.max(1,p.aimDistance??1):0,angle=Math.atan2(p.vy+heightSlope*Math.hypot(p.vx,p.vy),p.vx),color=p.kind==='pulse'?'#ff8f9d':GOLD;c.translate(x,y);c.rotate(angle);
  const tail=Math.min(45,p.traveled??45),glow=c.createLinearGradient(-Math.max(1,tail),0,10,0);glow.addColorStop(0,'#ff865000');glow.addColorStop(1,'#ffad6c55');c.fillStyle=glow;path(c,[[-tail,-2],[-4,-5],[12,0],[-4,5],[-tail,2]]);c.fill();
  path(c,[[-10,-4],[5,-4],[13,0],[5,4],[-10,4],[-5,0]]);c.strokeStyle=INK;c.lineWidth=3;c.stroke();c.fillStyle=color;c.fill();c.fillStyle='#fff2cc';c.fillRect(-4,-1,10,2);
 }
 c.restore();return true;
}
function explosion(c,h,x){
 const t=clamp((h.age-h.delay)/.32),alpha=1-t;
 c.save();c.globalAlpha=alpha;c.translate(x,h.y);
 if(h.kind==='shockwave'){
  ellipse(c,0,0,h.radius*(.35+.65*t),h.laneRadius*(.35+.65*t));c.strokeStyle=INK;c.lineWidth=7;c.stroke();c.strokeStyle=GOLD;c.lineWidth=3;c.stroke();
  for(let i=0;i<5;i++){const a=i*Math.PI/2.5,reach=h.radius*(.1+.25*t);shard(c,Math.cos(a)*reach,Math.sin(a)*reach*.25,13,4,a,HOT);}
 }else{
  ellipse(c,0,0,h.radius*(.5+.5*t),h.laneRadius*(.5+.5*t));c.strokeStyle='#ffbe6d';c.lineWidth=3*(1-t)+1;c.stroke();
  const size=(25+22*Math.sin(Math.PI*t))*(1-t*.35),points=[[-size*.8,0],[-size,-size*.6],[-size*.35,-size*.55],[-size*.1,-size*1.25],[size*.3,-size*.65],[size*.8,-size*.8],[size*.68,-size*.2],[size,0],[size*.35,size*.2],[-size*.3,size*.2]];path(c,points);c.fillStyle=HOT;c.strokeStyle=INK;c.lineWidth=4;c.lineJoin='round';c.stroke();c.fill();c.scale(.55,.6);path(c,points);c.fillStyle='#ffe2a2';c.fill();
 }
 c.restore();
 if(h.kind!=='shockwave')for(let i=0;i<7;i++){const a=(i/7)*Math.PI*2,r=12+t*(26+i%3*10);c.save();c.globalAlpha=alpha;shard(c,x+Math.cos(a)*r,h.y-12+Math.sin(a)*r*.6-t*15,5+i%3*2,3,a,GOLD);c.restore();}
}
export function drawEnemyAreas(c,b){
 c.save();
 for(const h of b.hazards){const x=h.x-b.camera;
  if(h.damage===undefined){const t=clamp(h.age/.4);c.save();c.globalAlpha=1-t;ellipse(c,x,h.y,h.radius*(.4+.6*t),25+t*45);c.strokeStyle=HOT;c.lineWidth=4*(1-t)+1;c.stroke();c.restore();continue;}
  if(h.kind==='mine'&&!h.triggered){const armed=h.age>=h.armDelay;groundRing(c,x,h.y,h.radius,h.laneRadius,{progress:armed?0:clamp(h.age/h.armDelay),alpha:armed?.45:.3,color:armed?GOLD:HOT});device(c,x,h.y-5,0,armed);continue;}
  if(h.age<h.delay)groundRing(c,x,h.y,h.radius,h.laneRadius,{progress:h.age/h.delay,alpha:.8,urgent:h.delay-h.age<.18});else explosion(c,h,x);
 }
 c.restore();
}
export function drawEnemyAbilityEffect(c,f,camera,b){
 if(['enemyMuzzle','enemyImpact'].includes(f.kind)){const point=attachedEffectPoint(f,b),duration=f.kind==='enemyImpact'?.14:.08;muzzle(c,point.x-camera,point.y,6+9*clamp(f.life/duration),GOLD,clamp(f.life/(duration*.4)));return true;}
 if(!['enemyBeam','repairBeam'].includes(f.kind))return false;
 const source=attachedEffectPoint(f,b),target=f.kind==='repairBeam'?attachedEffectPoint(f,b,true):{x:f.endX,y:f.endY};
 const x=source.x-camera,y=source.y,endX=target.x-camera,endY=target.y,dx=endX-x,dy=endY-y,length=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
 c.save();c.lineCap='round';
 if(f.kind==='enemyBeam'){
  const age=.22-f.life,t=clamp(age/.22),strength=Math.sin(Math.PI*Math.min(1,t*1.4))*(1-t*.4),nx=-dy/length,ny=dx/length,width=4+strength*6;
  c.globalAlpha=clamp(f.life/.08);path(c,[[x+nx*width,y+ny*width],[endX+nx*2,endY+ny*2],[endX+dx/length*12,endY+dy/length*12],[endX-nx*2,endY-ny*2],[x-nx*width,y-ny*width]]);c.fillStyle=INK;c.fill();
  c.strokeStyle=HOT;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke();c.strokeStyle='#ffe8b7';c.lineWidth=Math.max(1,width*.35);c.stroke();muzzle(c,x,y,13*(1-t)+4,GOLD);muzzle(c,endX,endY,11*(1-t)+3,HOT);
 }else{
  const age=.4-f.life,t=clamp(age/.4),color=f.color==='#8cdfff'?ICE:MINT;c.globalAlpha=clamp(f.life/.13);const bend=Math.min(16,length*.06),mx=(x+endX)/2,my=(y+endY)/2-bend;
  c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,endX,endY);c.stroke();c.strokeStyle=color;c.lineWidth=1.7;c.stroke();
  for(let i=0;i<3;i++){const u=(t*2+i/3)%1,px=(1-u)*(1-u)*x+2*(1-u)*u*mx+u*u*endX,py=(1-u)*(1-u)*y+2*(1-u)*u*my+u*u*endY;shard(c,px,py,6,3,angle,color);}
  muzzle(c,endX,endY,6+Math.sin(t*Math.PI)*3,color);
 }
 c.restore();return true;
}
