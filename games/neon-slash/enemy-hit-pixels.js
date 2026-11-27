import {enemyDisplay} from './enemy-display.js';

export const HIT_PIXELS=Object.freeze({duration:.6,maxBursts:32,pixel:3,spread:2.05,speedScale:1});
const COUNTER_COLORS=['#ff6aaa','#ff8ac6','#ffb3db','#ff74a0','#ffd0e9'];
const COLORS=['#ff3972','#ff5b91','#ff70bd','#ff4b85','#ff95bc'];
const glowSprites=new Map();
const clamp01=n=>Math.max(0,Math.min(1,n));
const snap=n=>Math.round(n/HIT_PIXELS.pixel)*HIT_PIXELS.pixel;
// Local visual RNG never consumes progression/loot randomness.
function randomFor(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}

export function createEnemyHitPixels(enemy,{direction=1,heavy=false,sequence=0,counter=false}={}){
 const random=randomFor(Math.imul(enemy.id??1,73856093)^Math.imul(sequence+1,19349663));
 const facing=Math.sign(direction)||((sequence&1)?-1:1),display=enemyDisplay(enemy.type,enemy.boss);
 const height=display.barOffset-(enemy.boss?38:25),strength=(counter?1.18:heavy?1.2:1)*HIT_PIXELS.speedScale,colors=counter?COUNTER_COLORS:COLORS,duration=counter?.7:HIT_PIXELS.duration;
 const burst={kind:'hitPixels',counter,x:enemy.x-facing*12,y:enemy.y-height*.55-(enemy.held>0?85:0),groundY:enemy.y,life:duration,duration,particles:[]};
 for(let i=0;i<(counter?72:heavy?36:24);i++){
  const jet=i%3===0,chunk=i%3===1,angle=-1.15+random()*(counter?2.3:HIT_PIXELS.spread);
  const speed=(jet?750+random()*450:chunk?430+random()*330:200+random()*330)*strength;
  burst.particles.push({x:(random()-.5)*8,y:(random()-.5)*14,vx:Math.cos(angle)*speed*facing,vy:Math.sin(angle)*speed-(jet?80:110),life:jet?.25+random()*.12:.4+random()*.2,delay:random()*.012,drag:jet?5:2.5,gravity:chunk?1500:1100,size:jet?3:chunk?(random()<.3?9:6):3,color:colors[Math.floor(random()*colors.length)],trail:jet||chunk});
 }
 return burst;
}

export function addEnemyHitPixels(fx,enemy,options){
 let count=0;for(let i=fx.length-1;i>=0;i--)if(fx[i].kind==='hitPixels'&&++count>=HIT_PIXELS.maxBursts)fx.splice(i,1);
 fx.push(createEnemyHitPixels(enemy,options));
}

// Bake each small soft halo once; combat frames never run a per-particle blur.
function glowSprite(ctx,p){
 const key=p.color+':'+p.size;if(glowSprites.has(key))return glowSprites.get(key);
 const doc=ctx.canvas?.ownerDocument??(typeof document!=='undefined'?document:null);if(!doc)return null;
 const pad=14,canvas=doc.createElement('canvas');canvas.width=canvas.height=p.size+pad*2;
 const g=canvas.getContext('2d'),center=canvas.width/2,radius=center;
 const halo=g.createRadialGradient(center,center,0,center,center,radius);
 halo.addColorStop(0,p.color+'ee');halo.addColorStop(.2,p.color+'a6');halo.addColorStop(.55,p.color+'40');halo.addColorStop(1,p.color+'00');
 g.fillStyle=halo;g.fillRect(0,0,canvas.width,canvas.height);
 const sprite={canvas,pad};glowSprites.set(key,sprite);return sprite;
}

export function hitPixelPosition(burst,p,time,camera=0){
 const t=Math.max(0,time),travel=(1-Math.exp(-t*p.drag))/p.drag;
 return {x:burst.x+p.x+p.vx*travel-camera,y:burst.y+p.y+p.vy*travel+.5*p.gravity*t*t};
}

export function drawEnemyHitPixels(ctx,burst,camera=0){
 const age=Math.max(0,burst.duration-burst.life);if(age>=burst.duration)return;
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(const p of burst.particles){
  const t=age-p.delay;if(t<0||t>=p.life)continue;
  const position=hitPixelPosition(burst,p,t,camera);
  if(position.y>burst.groundY||position.x< -80||position.x>1360)continue;
  // Fast launch, slower arcing fall, then dim and shrink by whole pixel steps.
  const fade=clamp01((p.life-t)/.15),heat=clamp01(1-t/.22),alpha=fade*fade;
  const size=t>p.life-.13?Math.max(3,p.size-3):p.size,x=snap(position.x),y=snap(position.y);
  ctx.globalCompositeOperation='source-over';
  if(p.trail&&t>.015&&t<.3){
   for(let j=2;j>=1;j--){const tail=hitPixelPosition(burst,p,Math.max(0,t-j*.018),camera);ctx.globalAlpha=alpha*(.3/j)*clamp01(1-t/.3);ctx.fillStyle=p.color;ctx.fillRect(snap(tail.x),snap(tail.y),3,3);}
  }
  const sprite=glowSprite(ctx,p);
  if(sprite){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*(burst.counter?1:.62+heat*.35);ctx.drawImage(sprite.canvas,x-sprite.pad,y-sprite.pad);}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=alpha;ctx.fillStyle=p.color;ctx.fillRect(x,y,size,size);
  // Crisp hot center over the colored square; never turn the entire spray white.
  if(size>=6||heat>.35){ctx.globalAlpha=alpha*(.35+heat*.65);ctx.fillStyle=burst.counter?'#fffaff':heat>.6?'#fff5ff':'#ffd0e8';ctx.fillRect(x+(size>=9?3:0),y,3,3);}
 }
 ctx.restore();
}
