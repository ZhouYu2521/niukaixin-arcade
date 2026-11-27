import {hasHeavyThreat,arenaBounds} from './enemy-director.js?v=enemy-free-roam2';
import {BossArena,ringDistance} from './tiequan/engine.mjs';
import {SKILLS,WAVE_SHAPE,BOSS_SIZE,clamp} from './tiequan/motion.mjs';
import {GAME_SCALE as K,attachment,groundContact} from './tiequan/geometry.mjs';

const controllers=new WeakMap(),ids=new Set(['charge','meteor','rocket','waves','attack','hit','death']);
const jsonCopy=value=>JSON.parse(JSON.stringify(value,(_k,v)=>v instanceof Set?[...v]:v));
class CampaignTiequan extends BossArena{
 constructor(game,enemy){
  super();this.game=game;this.enemy=enemy;this.origin=Math.min(5,Math.max(0,enemy.encounterWave??game.run.wave))*2044;this.wasEntering=!!enemy.entry;
  this.boss={x:(enemy.x-this.origin)*K,y:enemy.y*K,facing:enemy.facing,hp:enemy.hp,maxHP:enemy.maxHP,action:null,idle:0,wait:enemy.wait??1.3,walk:0,dead:enemy.hp<=0};
  this.auto=true;this.logs=[];this.attachment=attachment;this.contact=groundContact;
  const c=this;this.player={};for(const [name,get]of Object.entries({x:()=> (game.x-c.origin)*K,y:()=>game.y*K,hp:()=>game.run.hp,invuln:()=>game.invulnerable,lift:()=>game.jump*K,targetHeight:()=>85*K}))Object.defineProperty(this.player,name,{get,enumerable:true});
  const saved=enemy.tiequan;
  if(saved){this.origin=saved.origin;for(const key of ['time','cooldowns','cycle','waves','effects'])this[key]=jsonCopy(saved[key]);Object.assign(this.boss,jsonCopy(saved.boss));if(this.boss.action){this.boss.action.hit=new Set(this.boss.action.hit??[]);this.boss.action.events=new Set(this.boss.action.events??[]);}}
  const [left,right]=arenaBounds();this.field={left:(left-this.origin)*K,right:(right-this.origin)*K,top:515*K,bottom:643*K};
  if(enemy.hp<=0){this.boss.dead=true;this.boss.action={id:'death',t:enemy.t};this.waves=[];this.effects=[];}
 }
 note(text){this.logs.unshift({t:this.time,text});this.logs.length=Math.min(9,this.logs.length);}
 hurtPlayer(damage,_source,{knock=false,push=0,pushDuration=.24,dir=this.boss.facing}={}){
  return this.game.hurt(damage,this.game.x-dir*50,{knockdown:knock,push:push/K,pushDuration,direction:dir});
 }
 sync(){const e=this.enemy,b=this.boss;b.hp=e.hp;b.maxHP=e.maxHP;e.x=this.origin+b.x/K;e.y=b.y/K;e.facing=b.facing;
  const id=b.action?.id;e.action=id?['charge','meteor','rocket','waves'].includes(id)?id:id==='attack'?'attack1':id:b.moving?'walk':'idle';e.t=b.action?.t??(b.moving?b.walk:b.idle);e.locomoting=!!b.moving;e.attackDone=!!id&&b.action?.t>=(id==='attack'?.3:SKILLS[id]?.duration??Infinity);e.wait=b.wait;e.bossSkill=id??null;e.bossThreat=!!SKILLS[id]||this.waves.length>0;
 }
 step(dt,pushed){
  const e=this.enemy,b=this.boss;if(this.wasEntering){b.x=(e.x-this.origin)*K;b.y=e.y*K;b.facing=e.facing;this.wasEntering=false;}this.time+=dt;b.hp=e.hp;b.maxHP=e.maxHP;
  // Source world movement pauses during the campaign's existing controls.
  if(pushed||e.held>0||e.stun>0){b.x=(e.x-this.origin)*K;b.y=clamp(e.y*K,this.field.top,this.field.bottom);b.action={id:'hit',t:e.held>0?.2:Math.min(1.267,(b.action?.id==='hit'?b.action.t:0)+dt)};b.moving=false;e.held=Math.max(0,e.held-dt);e.stun=Math.max(0,e.stun-dt);this.sync();return;}
  if(b.x<this.field.left||b.x>this.field.right){const target=clamp(b.x,this.field.left,this.field.right),delta=target-b.x;b.x+=Math.sign(delta)*Math.min(Math.abs(delta),42*BOSS_SIZE*dt);b.facing=Math.sign(delta)||b.facing;b.action=null;b.moving=true;b.walk+=dt;b.wait=Math.max(b.wait,.2);this.sync();return;}
  for(const key of Object.keys(this.cooldowns))this.cooldowns[key]=Math.max(0,this.cooldowns[key]-dt);
  if(!b.action&&b.wait<=dt&&(hasHeavyThreat(this.game)||this.waves.length)){b.wait=0;b.idle+=dt;b.moving=false;}else this.updateBoss(dt);b.x=clamp(b.x,this.field.left,this.field.right);b.y=clamp(b.y,this.field.top,this.field.bottom);this.sync();
  if(this.game.run.mode!=='playing')return;
  for(const w of this.waves){w.age+=dt;w.prevRadius=w.radius;w.radius=Math.min(w.age,WAVE_SHAPE.lifetime)*WAVE_SHAPE.speed;const d=ringDistance(this.player,w);if(!w.hit&&d>=w.prevRadius-WAVE_SHAPE.thickness&&d<=w.radius+WAVE_SHAPE.thickness){if(this.hurtPlayer(SKILLS.waves.damage,'震荡波',{...SKILLS.waves.impact,dir:Math.sign(this.player.x-w.x)||b.facing}))this.metrics.waveHits++;w.hit=true;}}
  this.waves=this.waves.filter(w=>w.age<WAVE_SHAPE.lifetime);for(const effect of this.effects)effect.life-=dt;this.effects=this.effects.filter(effect=>effect.life>0);
 }
}
export function tiequanController(game,e){let c=controllers.get(e);if(!c){c=new CampaignTiequan(game,e);controllers.set(e,c);}return c;}
export function stepTiequan(game,e,dt,pushed=false){tiequanController(game,e).step(dt,pushed);}
export function tiequanTargetable(e){const c=controllers.get(e),a=c?.boss.action??e.tiequan?.boss?.action;return !(a?.id==='meteor'&&a.t>=.4&&a.t<2.65);}
export function syncTiequanDamage(game,e){if(e.type!=='tiequan')return;const c=tiequanController(game,e);if(c.wasEntering&&!e.entry){c.boss.x=(e.x-c.origin)*K;c.boss.y=e.y*K;c.boss.facing=e.facing;c.wasEntering=false;}c.boss.hp=e.hp;if(e.hp<=0){c.boss.dead=true;c.boss.action={id:'death',t:0};c.waves=[];c.effects=[];c.auto=false;}else if(e.stun>0){c.boss.action={id:'hit',t:0};}else return;c.sync();}
export function resetTiequanOnRevive(game,e){if(e.type!=='tiequan')return;const c=tiequanController(game,e);c.boss.action=null;c.boss.wait=1.5;c.boss.moving=false;c.waves=[];c.effects=[];c.auto=true;c.outcome='';}
export function tiequanSnapshot(e){if(e.type!=='tiequan')return undefined;const c=controllers.get(e);if(!c)return e.tiequan?jsonCopy(e.tiequan):undefined;return jsonCopy({version:1,origin:c.origin,time:c.time,boundaryReturn:c.boss.x<c.field.left||c.boss.x>c.field.right,boss:c.boss,cooldowns:c.cooldowns,cycle:c.cycle,waves:c.waves,effects:c.effects});}
export function validTiequanSnapshot(e){
 const s=e.tiequan;if(s==null)return true;if(e.type!=='tiequan'||s.version!==1||!Number.isFinite(s.origin)||s.origin<0||s.origin>12288||!Number.isFinite(s.time)||s.time<0||!Number.isSafeInteger(s.cycle)||s.cycle<0||!s.boss||typeof s.boss!=='object'||!s.cooldowns||typeof s.cooldowns!=='object'||Array.isArray(s.cooldowns)||!Array.isArray(s.waves)||s.waves.length>6||!Array.isArray(s.effects)||s.effects.length>40)return false;
 const b=s.boss,a=b.action,finite=v=>Number.isFinite(v),[left,right]=arenaBounds(),returning=s.boundaryReturn===true,edgeRoom=!!e.entry||returning;
 if(s.boundaryReturn!==undefined&&typeof s.boundaryReturn!=='boolean')return false;
 if(returning&&!e.entry&&(!(e.x<left||e.x>right)||Math.abs(s.origin+b.x/K-e.x)>1e-6))return false;
 if(![b.x,b.y,b.idle,b.walk,b.wait,b.hp,b.maxHP].every(finite)||![1,-1].includes(b.facing)||b.x<((edgeRoom?left-1300:left)-s.origin)*K-1||b.x>((edgeRoom?right+1500:right)-s.origin)*K+1||b.y<(e.entry?0:515)*K-1||b.y>(e.entry?724:643)*K+1)return false;
 if(Object.entries(s.cooldowns).some(([id,t])=>!SKILLS[id]||!finite(t)||t<0||t>SKILLS[id].cooldown))return false;
 if(a){if(!ids.has(a.id)||!finite(a.t)||a.t<0||a.t>60)return false;if(SKILLS[a.id]){if(!a.start||![a.start.x,a.start.y,a.endX,a.face,a.shadow?.x,a.shadow?.y].every(finite)||![1,-1].includes(a.face)||!Array.isArray(a.hit)||!Array.isArray(a.events)||a.hit.some(x=>typeof x!=='string')||a.events.some(x=>typeof x!=='string'))return false;if(a.locked&&![a.locked.x,a.locked.y].every(finite)||a.hop&&![a.hop.from?.x,a.hop.from?.y,a.hop.to?.x,a.hop.to?.y].every(finite))return false;const q=a.projectile;if(q&&![q.start?.x,q.start?.y,q.point?.x,q.point?.y,q.target?.x,q.target?.y].every(finite))return false;}}
 if(s.waves.some(w=>!w||![w.x,w.y,w.age,w.radius,w.prevRadius,w.index].every(finite)||w.age<0||w.age>WAVE_SHAPE.lifetime||w.radius<0||typeof w.hit!=='boolean'))return false;
 if(s.effects.some(f=>!f||![f.x,f.y,f.life,f.max].every(finite)||f.life<=0||f.life>f.max||f.max>2))return false;
 return JSON.stringify(s).length<30000;
}
