// Retained optional projectile engine. Default basic attacks do not emit this blade.
export const BASIC_SLASH_PROJECTILE=Object.freeze({speed:850,range:650,multiplier:.65,lane:49,radius:22,offset:68,height:90});

export function createBasicSlashProjectile(b,action,segment,meleeHits=[]){
 const cfg=BASIC_SLASH_PROJECTILE,facing=action.facing,x=b.x+facing*cfg.offset;
 return {kind:'basicSlash',x,y:b.y-cfg.height-(b.jump??0),start:x,vx:facing*cfg.speed,vy:0,
  damage:b.attackPower()*cfg.multiplier*segment.multiplier*b.run.stats().swordMultiplier,
  range:cfg.range,enemy:false,hit:meleeHits.map(e=>e.id),life:cfg.range/cfg.speed,age:0,combo:action.combo};
}

export function stepBasicSlashProjectile(b,p,dt){
 if(p.kind!=='basicSlash')return false;
 const cfg=BASIC_SLASH_PROJECTILE,direction=Math.sign(p.vx),oldX=p.x;
 const duration=Math.min(Math.max(0,dt),Math.max(0,p.life)),distance=Math.max(0,p.range-Math.abs(p.x-p.start));
 p.x+=direction*Math.min(Math.abs(p.vx)*duration,distance);p.age+=duration;p.life=Math.max(0,p.life-duration);
 // Sort along the flight path so array order cannot change which enemy blocks the blade.
 const targets=b.targetable.filter(e=>!p.hit.includes(e.id)&&Math.abs(e.y-cfg.height-p.y)<=cfg.lane&&
  (e.x-oldX)*direction>=-cfg.radius&&(e.x-p.x)*direction<=cfg.radius)
  .sort((a,z)=>(a.x-z.x)*direction);
 if(targets.length){const e=targets[0];p.hit.push(e.id);b.damage(e,p.damage,{pushDirection:direction,sourceX:oldX,slash:true});p.life=0;}
 if(Math.abs(p.x-p.start)>=p.range-1e-6)p.life=0;
 return true;
}

export function drawBasicSlashProjectile(c,p,b){
 if(p.kind!=='basicSlash')return false;
 const distance=Math.abs(p.x-p.start),fade=Math.min(1,Math.max(0,(p.range-distance)/105)),grow=.8+.2*Math.min(1,(p.age??0)/.045);
 c.save();c.translate(p.x-b.camera,p.y);c.scale(Math.sign(p.vx)*grow,grow);c.globalAlpha=fade;
 // A narrow crescent with a bright cutting edge, rather than a round energy orb.
 const trail=c.createLinearGradient(-96,0,12,0);trail.addColorStop(0,'#44aaff00');trail.addColorStop(.8,'#55cfff44');trail.addColorStop(1,'#a9eaff99');
 c.fillStyle=trail;c.beginPath();c.moveTo(0,-34);c.quadraticCurveTo(-20,-12,-92,-3);c.lineTo(-64,4);c.quadraticCurveTo(-19,17,0,34);c.quadraticCurveTo(34,0,0,-34);c.fill();
 c.shadowColor='#40c8ff';c.shadowBlur=10;c.fillStyle='#69cfff';c.beginPath();c.moveTo(-4,-43);c.quadraticCurveTo(40,0,-4,43);c.quadraticCurveTo(23,0,-4,-43);c.fill();
 c.shadowBlur=4;c.strokeStyle='#e8faff';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(-4,-41);c.quadraticCurveTo(35,0,-4,41);c.stroke();
 c.globalAlpha=fade*.45;c.shadowBlur=0;c.strokeStyle='#77cfff';c.lineWidth=1.2;
 for(const [x,y,length] of [[-40,-16,20],[-57,13,27],[-21,29,13]]){c.beginPath();c.moveTo(x-length,y);c.lineTo(x,y);c.stroke();}
 c.restore();return true;
}
