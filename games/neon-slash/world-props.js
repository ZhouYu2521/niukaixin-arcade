import {ATTACK} from './combat.js';
import {WORLD,clamp} from './scene-config.js';
export function createWorldProps(segments){return {objects:segments.flatMap((segment,i)=>[
 {id:`crate-${i}`,type:'crate',x:segment.x+560,y:585,broken:false},
 {id:`bin-${i}`,type:'bin',x:segment.x+1150,y:560,push:null}
 ]),time:0,shards:[],drops:[],broken:0,pushes:0,collected:0};}
export function strikeProps(world,player,facing){const hits=[];
 for(const prop of world.objects){const ahead=(prop.x-player.x)*facing;
  if(prop.type!=='crate'||prop.broken||ahead<25||ahead>ATTACK.reach||Math.abs(prop.y-player.y)>ATTACK.lane)continue;
  prop.broken=true;world.broken++;
  for(let i=0;i<4;i++)world.shards.push({x:prop.x,y:prop.y-25,vx:(i-1.5)*55,vy:-90-i*12,age:0});
  world.drops.push({x:prop.x,y:prop.y,age:0,collected:false});
  hits.push({x:prop.x,y:prop.y-45,damage:ATTACK.damage,facing,kind:'crate'});
 }
 return hits;
}
export function nearestBin(world,player){return world.objects.filter(prop=>prop.type==='bin'&&!prop.push&&Math.abs(prop.x-player.x)<125&&Math.abs(prop.y-player.y)<55).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]??null;}
export function resolvePropMovement(world,previous,next){
 const blocked=(x,y)=>world.objects.some(prop=>!prop.broken&&Math.abs(x-prop.x)<(prop.type==='crate'?65:76)&&Math.abs(y-prop.y)<29);
 const result={x:next.x,y:previous.y};if(blocked(result.x,result.y))result.x=previous.x;
 result.y=next.y;if(blocked(result.x,result.y))result.y=previous.y;
 return result;
}
export function pushBin(world,bin,facing){if(!bin||bin.type!=='bin'||bin.push)return false;
 const to=clamp(bin.x+facing*140,80,WORLD.width-80);if(to===bin.x)return false;
 bin.push={from:bin.x,to,start:world.time};world.pushes++;return true;
}
export function updateWorldProps(world,player,dt){
 world.time+=dt;let picked=0;
 for(const prop of world.objects)if(prop.push){const t=clamp((world.time-prop.push.start)/.6,0,1);prop.x=prop.push.from+(prop.push.to-prop.push.from)*(1-(1-t)**3);if(t===1)prop.push=null;}
 for(const shard of world.shards){shard.age+=dt;shard.x+=shard.vx*dt;shard.y+=shard.vy*dt;shard.vy+=400*dt;}
 world.shards=world.shards.filter(shard=>shard.age<.65);
 for(const drop of world.drops){if(drop.collected)continue;drop.age+=dt;
  const dx=player.x-drop.x,dy=player.y-drop.y,distance=Math.hypot(dx,dy*1.6);
  if(distance<125){const follow=1-Math.exp(-dt*10);drop.x+=dx*follow;drop.y+=dy*follow;}
  if(Math.hypot(player.x-drop.x,(player.y-drop.y)*1.6)<28){drop.collected=true;picked++;world.collected++;}
 }
 return picked;
}
export function drawProp(ctx,prop,camera,player){if(prop.broken)return;const x=prop.x-camera;if(x< -100||x>1380)return;
 ctx.save();ctx.translate(x,prop.y);ctx.strokeStyle='#0b1428';ctx.lineWidth=5;ctx.lineJoin='round';
 if(prop.type==='crate'){
  ctx.fillStyle='#886e73';ctx.fillRect(-36,-59,72,59);ctx.strokeRect(-36,-59,72,59);
  ctx.fillStyle='#ac9191';ctx.beginPath();ctx.moveTo(-36,-59);ctx.lineTo(-22,-72);ctx.lineTo(42,-72);ctx.lineTo(36,-59);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#625263';ctx.beginPath();ctx.moveTo(36,-59);ctx.lineTo(42,-72);ctx.lineTo(42,-13);ctx.lineTo(36,0);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#c1a7a0';ctx.fillRect(-8,-58,16,58);ctx.fillStyle='#a28c8d';ctx.fillRect(-8,-72,16,12);
  if(Math.abs(prop.x-player.x)<290){ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillStyle='#b5becf';ctx.fillText('J 斩碎',0,-87);}
 }else{
  ctx.fillStyle='#21445a';ctx.beginPath();ctx.moveTo(-50,-76);ctx.lineTo(49,-76);ctx.lineTo(43,-12);ctx.lineTo(-42,-12);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#315b70';ctx.fillRect(-55,-90,110,17);ctx.strokeRect(-55,-90,110,17);ctx.fillStyle='#4b7388';ctx.fillRect(-44,-86,87,5);
  ctx.fillStyle='#14283b';ctx.fillRect(-35,-64,70,8);ctx.fillStyle='#518391';ctx.fillRect(-35,-64,28,4);
  for(const wheel of [-30,30]){ctx.fillStyle='#142639';ctx.beginPath();ctx.arc(wheel,-8,9,0,Math.PI*2);ctx.fill();ctx.stroke();}
 }
 ctx.restore();
}
export function drawPropEffects(ctx,world,camera){
 ctx.save();for(const drop of world.drops){if(drop.collected)continue;const x=drop.x-camera,y=drop.y-15-Math.sin(drop.age*4)*4;if(x< -30||x>1310)continue;ctx.save();ctx.translate(x,y);ctx.fillStyle='#286777';ctx.strokeStyle='#0b2131';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(10,0);ctx.lineTo(0,12);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#a5f2e3';ctx.fillRect(-2,-6,4,12);ctx.restore();}
 for(const shard of world.shards){ctx.globalAlpha=Math.max(0,1-shard.age/.65);ctx.fillStyle='#a58b88';ctx.save();ctx.translate(shard.x-camera,shard.y);ctx.rotate(shard.age*5);ctx.fillRect(-7,-4,14,8);ctx.restore();}ctx.restore();
}
