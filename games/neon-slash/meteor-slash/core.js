export const WIDTH=1280,HEIGHT=720;
// Exponential follow: roughly 230ms to close 90% of the distance, without overshoot.
export const FOLLOW_RATE=10;
// Keep the whole rock inside the reachable combat corridor, above the progress bar.
export const METEOR_CORRIDOR=Object.freeze({top:145,bottom:545});
export function meteorLane(radius){return {top:METEOR_CORRIDOR.top+radius,bottom:METEOR_CORRIDOR.bottom-radius};}
export const scoreForRadius=r=>r<=28?10:r<=47?20:30;
export const hitStopForRadius=r=>.035+.125*Math.pow(Math.max(0,Math.min(1,(r-18)/56)),1.15);
export function segmentDistance(p,a,b){const x=b.x-a.x,y=b.y-a.y,u=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(p.x-a.x-u*x,p.y-a.y-u*y);}
export function sweptBladeHits(p,r,a,b){
 if(!a||!b)return false;
 for(let i=0;i<=12;i++){const u=i/12,g={x:a.grip.x+(b.grip.x-a.grip.x)*u,y:a.grip.y+(b.grip.y-a.grip.y)*u},t={x:a.tip.x+(b.tip.x-a.tip.x)*u,y:a.tip.y+(b.tip.y-a.tip.y)*u};if(segmentDistance(p,g,t)<r+9)return true;}
 return false;
}
export class MeteorWorld{
 constructor(meta,random=Math.random){this.meta=meta;this.random=random;this.player={x:350,y:450};this.target={...this.player};this.rocks=[];this.particles=[];this.flashes=[];this.attackTime=-1;this.queued=false;this.freeze=0;this.shake=0;this.clock=0;this.spawnTimer=.08;this.serial=0;this.hits=0;this.score=0;this.lastHitStop=0;this.lastContact=null;this.collisionFlash=0;this.bodyCooldown=0;this.onHit=null;}
 move(x,y){this.target={x:Math.max(78,Math.min(WIDTH-110,x)),y:Math.max(225,Math.min(HEIGHT-68,y+105))};}
 attack(){if(this.attackTime<0){this.attackTime=0;return true;}if(this.attackTime>=.1)this.queued=true;return false;}
 frameAt(t){return this.meta.attack[Math.min(this.meta.attack.length-1,Math.max(0,Math.floor(t*this.meta.fps)))];}
 bladeAt(t){const b=this.frameAt(t)?.blade;if(!b)return null;return Object.fromEntries(Object.entries(b).map(([k,p])=>[k,{x:this.player.x+p.x,y:this.player.y+p.y}]));}
 spawn(options={}){const z=this.random(),r=options.r??(z<.4?18+this.random()*10:z<.8?32+this.random()*15:53+this.random()*21),lane=meteorLane(r);
  const rock={id:++this.serial,x:WIDTH+r+20,y:lane.top+this.random()*(lane.bottom-lane.top),r,vx:-(150+this.random()*125+(1-z)*70),vy:(this.random()-.5)*27,a:this.random()*6.28,spin:(this.random()-.5)*1.2,shape:Array.from({length:9},()=>.83+this.random()*.2),...options};rock.y=Math.max(lane.top,Math.min(lane.bottom,rock.y));this.rocks.push(rock);return rock;
 }
 breakRock(rock){
  if(!this.rocks.includes(rock))return;
  this.rocks=this.rocks.filter(x=>x!==rock);this.hits++;this.score+=scoreForRadius(rock.r);const pause=hitStopForRadius(rock.r);this.lastHitStop=pause;this.freeze=Math.max(this.freeze,pause);this.shake=Math.max(this.shake,2+rock.r*.09);this.lastContact={x:rock.x,y:rock.y,r:rock.r};
  this.flashes.push({x:rock.x,y:rock.y,r:rock.r,life:.19,max:.19});
  const count=7+Math.floor(rock.r*.16);
  for(let i=0;i<count;i++){const a=this.random()*Math.PI*2,s=110+this.random()*230;this.particles.push({x:rock.x,y:rock.y,vx:Math.cos(a)*s+rock.vx*.25,vy:Math.sin(a)*s,r:4+this.random()*rock.r*.22,a,spin:(this.random()-.5)*7,life:.5+this.random()*.45,max:1,kind:'rock',shape:rock.shape});}
  for(let i=0;i<19+rock.r*.35;i++){const a=this.random()*Math.PI*2,s=100+this.random()*580;this.particles.push({x:rock.x,y:rock.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:1.5+this.random()*3,life:.16+this.random()*.4,max:.6,kind:i%3?'spark':'cyan'});}
  this.onHit?.(rock.r,pause);
 }
 update(raw){
  const dt=Math.max(0,Math.min(raw,.05));
  // Impact particles stay live while both combatants and attack time stop.
  this.shake=Math.max(0,this.shake-dt*28);this.collisionFlash=Math.max(0,this.collisionFlash-dt*4);this.bodyCooldown=Math.max(0,this.bodyCooldown-dt);
  for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.kind==='rock'?70*dt:0;p.a=(p.a||0)+(p.spin||0)*dt;}
  this.particles=this.particles.filter(p=>p.life>0).slice(-350);for(const f of this.flashes)f.life-=dt;this.flashes=this.flashes.filter(f=>f.life>0);
  const frozen=Math.min(this.freeze,dt);this.freeze=Math.max(0,this.freeze-dt);const active=dt-frozen;if(active<=1e-9)return;
  this.clock+=active;
  this.player.x+=(this.target.x-this.player.x)*(1-Math.exp(-active*FOLLOW_RATE));this.player.y+=(this.target.y-this.player.y)*(1-Math.exp(-active*FOLLOW_RATE));
  this.spawnTimer-=active;if(this.spawnTimer<=0){this.spawn();this.spawnTimer=.48+this.random()*.56;}
  for(const r of this.rocks){r.x+=r.vx*active;r.y+=r.vy*active;r.a+=r.spin*active;const lane=meteorLane(r.r);if(r.y<lane.top){r.y=lane.top;r.vy=Math.abs(r.vy);}else if(r.y>lane.bottom){r.y=lane.bottom;r.vy=-Math.abs(r.vy);}}
  if(this.attackTime>=0){
   const old=this.attackTime,next=Math.min(this.meta.duration,old+active),start=this.meta.hit-.035,end=this.meta.activeEnd;
   if(next>=start&&old<=end){
    // Visit every baked interval even when rendering drops a frame.
    const from=Math.max(old,start),to=Math.min(next,end),n=Math.max(1,Math.ceil((to-from)*this.meta.fps));
    for(let i=0;i<n;i++){const a=this.bladeAt(from+(to-from)*i/n),b=this.bladeAt(from+(to-from)*(i+1)/n);for(const rock of [...this.rocks])if(sweptBladeHits(rock,rock.r,a,b))this.breakRock(rock);}
   }
   this.attackTime=next;
   if(next>=this.meta.duration){this.attackTime=this.queued?0:-1;this.queued=false;}
  }
  for(const r of this.rocks){if(!this.bodyCooldown&&Math.hypot((r.x-this.player.x)/.75,r.y-(this.player.y-100))<r.r+38){this.collisionFlash=.65;this.bodyCooldown=.7;this.shake=Math.max(this.shake,3);r.x-=28;}}
  this.rocks=this.rocks.filter(r=>r.x>-r.r-180&&r.y>-100&&r.y<HEIGHT+100);
 }
}
