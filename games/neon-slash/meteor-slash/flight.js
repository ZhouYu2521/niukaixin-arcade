// Effects follow each baked foot socket; character cutouts and bones stay rigid.
export class FlightFX{
 constructor(){this.clock=0;this.last=null;this.speed=0;this.velocity={x:0,y:0};this.trail=[];this.emission=0;}
 draw(c,w,meta,frame,dt){
  this.clock+=dt;const p=w.player,ports=meta.thrusters?.[frame]??[{x:-45,y:0},{x:62,y:-5}];
  if(this.last&&dt>0){const blend=1-Math.exp(-dt*12);this.velocity.x+=((p.x-this.last.x)/dt-this.velocity.x)*blend;this.velocity.y+=((p.y-this.last.y)/dt-this.velocity.y)*blend;}
  this.last={...p};this.speed=Math.min(1,Math.hypot(this.velocity.x,this.velocity.y)/850);
  for(const t of this.trail){t.life-=dt;t.x+=t.vx*dt;t.y+=t.vy*dt;}
  this.trail=this.trail.filter(t=>t.life>0).slice(-80);
  this.emission+=dt;
  if(this.emission>=1/45){this.emission%=1/45;for(const s of ports)this.trail.push({x:p.x+s.x-10,y:p.y+s.y+5,vx:-100-this.speed*120-this.velocity.x*.08,vy:35-this.velocity.y*.09,life:.28+this.speed*.12,max:.4,size:2+this.speed*2});}
  c.save();c.globalCompositeOperation='lighter';
  for(const t of this.trail){c.globalAlpha=t.life/t.max*.42;c.strokeStyle='#4ddfff';c.lineWidth=t.size*t.life/t.max;c.lineCap='round';c.beginPath();c.moveTo(t.x,t.y);c.lineTo(t.x-8-this.speed*12,t.y+3);c.stroke();}
  c.globalAlpha=1;
  ports.forEach((s,i)=>{
   const flicker=1+Math.sin(this.clock*34+i*2.3)*.09+Math.sin(this.clock*57+i)*.045,length=(42+this.speed*52)*flicker,width=8+this.speed*4;
   c.save();c.translate(p.x+s.x,p.y+s.y-3);
   // Narrow exhaust cones fan behind the boots while steering adds a small bend.
   c.rotate(2.7+Math.max(-.18,Math.min(.18,this.velocity.y*.00017)));
   const g=c.createLinearGradient(0,0,length*1.35,0);g.addColorStop(0,'#48deff88');g.addColorStop(1,'#1d90ff00');c.fillStyle=g;c.beginPath();c.moveTo(0,-width*1.2);c.quadraticCurveTo(length*.55,-width,length*1.35,0);c.quadraticCurveTo(length*.55,width,0,width*1.2);c.closePath();c.fill();
   c.fillStyle='#1673e5';c.beginPath();c.moveTo(0,-width*.72);c.lineTo(length*.3,-width*.55);c.lineTo(length,0);c.lineTo(length*.35,width*.6);c.lineTo(0,width*.72);c.closePath();c.fill();
   c.fillStyle='#48e8ff';c.beginPath();c.moveTo(0,-width*.48);c.lineTo(length*.3,-width*.3);c.lineTo(length*.79,0);c.lineTo(length*.28,width*.35);c.lineTo(0,width*.48);c.closePath();c.fill();
   c.fillStyle='#edffff';c.beginPath();c.moveTo(-2,-width*.26);c.lineTo(length*.51,0);c.lineTo(-2,width*.26);c.closePath();c.fill();
   c.restore();
  });c.restore();
 }
}
