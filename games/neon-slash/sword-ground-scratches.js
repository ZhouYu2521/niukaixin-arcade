import {swordPoints} from './hero/original-rig-model.js';

export const SWORD_GROUND_SCRATCH=Object.freeze({life:.55,aboveGround:18,belowGround:8,maxGap:90,maxSegments:96});

// This is the visible blade tip in world space, including its depth projection.
// Only tips near the actor's ground plane can etch the floor.
export function swordGroundContact(b,q,rootOffset=0){
 const tip=(q.blade??swordPoints(q.nodes)).tip,height=tip.y*.205;
 if(height< -SWORD_GROUND_SCRATCH.aboveGround||height>SWORD_GROUND_SCRATCH.belowGround)return null;
 return {x:b.x+rootOffset+(tip.x-(q.pose.x??0))*.205*b.facing,y:b.y+height};
}

export class SwordGroundScratches{
 constructor(){this.segments=[];this.previous=null;this.owner=null;this.time=null;}
 clear(){this.segments=[];this.previous=null;}
 sample(b,q,time,rootOffset=0){
  if(this.owner!==b||this.time!==null&&time<this.time){this.clear();this.owner=b;}
  this.time=time;this.segments=this.segments.filter(s=>time-s.born<SWORD_GROUND_SCRATCH.life);
  const active=b.run.mode==='playing'&&b.moving&&!b.action&&!b.reaction&&!(b.jump>0);
  const contact=active?swordGroundContact(b,q,rootOffset):null;
  if(contact){
   const p={...contact,t:time,rootX:b.x,rootY:b.y,facing:b.facing,running:!!b.running},prev=this.previous;
   if(prev&&prev.facing===p.facing&&prev.running===p.running&&time>prev.t&&time-prev.t<=.1){
    const rootMove=Math.hypot(p.rootX-prev.rootX,p.rootY-prev.rootY),length=Math.hypot(p.x-prev.x,p.y-prev.y);
    if(rootMove>.02&&rootMove<=SWORD_GROUND_SCRATCH.maxGap&&length>.25&&length<=SWORD_GROUND_SCRATCH.maxGap){
     this.segments.push({a:{x:prev.x,y:prev.y},b:{x:p.x,y:p.y},born:time,running:p.running});
    }
   }
   this.previous=p;
  }else if(b.run.mode!=='paused')this.previous=null;
  if(this.segments.length>SWORD_GROUND_SCRATCH.maxSegments)this.segments.splice(0,this.segments.length-SWORD_GROUND_SCRATCH.maxSegments);
  return this.segments.map(s=>({...s,fade:Math.max(0,1-(time-s.born)/SWORD_GROUND_SCRATCH.life)**1.6}));
 }
}

export function drawSwordGroundScratches(c,segments,camera=0){
 if(!segments.length)return;
 c.save();c.translate(-camera,0);c.lineCap='round';c.lineJoin='round';
 const runs=[];
 for(const s of segments){const run=runs.at(-1),end=run?.at(-1);if(end&&end.running===s.running&&Math.hypot(end.b.x-s.a.x,end.b.y-s.a.y)<1e-6)run.push(s);else runs.push([s]);}
 for(const run of runs){
  const strength=run[0].running?1:.8,width=run[0].running?1.1:.85,points=[{...run[0].a,fade:run[0].fade},...run.map(s=>({...s.b,fade:s.fade}))];
  const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
  const first=points[0],last=points.at(-1);
  // Incise the surface, then light the same world-space cut with a blue bloom.
  for(const [color,w,alpha,blur,blend]of [['#071a2a',width+1.4,.45,0,'source-over'],['#258bff',width+4,.65,2.5,'lighter'],['#43baff',width+1.7,.9,.65,'lighter'],['#b1e7ff',width,1,0,'lighter']]){
   const gradient=c.createLinearGradient(first.x,first.y,last.x===first.x&&last.y===first.y?last.x+1:last.x,last.y),rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
   for(let i=0;i<points.length;i++)gradient.addColorStop(lengths[i]/lengths.at(-1),`rgba(${rgb.join(',')},${points[i].fade})`);
   c.globalCompositeOperation=blend;c.strokeStyle=gradient;c.lineWidth=w;c.globalAlpha=strength*alpha;c.filter=blur?`blur(${blur}px)`:'none';c.beginPath();c.moveTo(first.x,first.y);
   for(let i=1;i<points.length-1;i++)c.quadraticCurveTo(points[i].x,points[i].y,(points[i].x+points[i+1].x)/2,(points[i].y+points[i+1].y)/2);
   c.lineTo(last.x,last.y);c.stroke();
  }
 }
 c.restore();
}
