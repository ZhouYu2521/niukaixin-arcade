import {SKILLS,waveTimes,clamp,smooth,mix,phaseAt,CHARGE_SHAPE,rocketTarget,rocketLaunchSweep,rocketSweptHit,BOSS_SIZE,METEOR_RADIUS,ROCKET_SHAPE,WAVE_SHAPE} from './motion.mjs';
export const FIELD={left:130,right:1310,top:535,bottom:735};
const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*2.1);
export const ringDistance=(p,o)=>Math.hypot(p.x-o.x,(p.y-o.y)*2.1);
export function sweptLane(p,a,b,width=50,radius=42){return Math.abs(p.y-a.y)<=width&&p.x>=Math.min(a.x,b.x)-radius&&p.x<=Math.max(a.x,b.x)+radius}
export class BossArena{
 constructor(){this.reset()}
 reset(){this.time=0;this.player={x:1060,y:640,facing:-1,hp:300,maxHP:300,invuln:0,stun:0,knocked:0,action:null,hits:0,damage:0,walk:0};this.boss={x:460,y:640,facing:1,hp:2500,maxHP:2500,action:null,idle:0,wait:1.3,walk:0,dead:false};this.waves=[];this.effects=[];this.logs=[];this.metrics={casts:{charge:0,meteor:0,rocket:0,waves:0,attack:0},impacts:0,projectileHits:0,waveHits:0};this.cooldowns={};this.cycle=0;this.auto=false;this.safe=false;this.outcome='';this.note('测试就绪：选择技能演示，或开启自动对战。')}
 note(s){this.logs.unshift({t:this.time,text:s});this.logs.length=Math.min(9,this.logs.length)}
 inside(p){p.x=clamp(p.x,(this.field??FIELD).left,(this.field??FIELD).right);p.y=clamp(p.y,(this.field??FIELD).top,(this.field??FIELD).bottom)}
 bossVulnerable(){const a=this.boss.action;return!this.boss.dead&&!(a?.id==='meteor'&&a.t>=.4&&a.t<2.65)}
 cast(id,{force=false}={}){
  const b=this.boss,p=this.player,skill=SKILLS[id];if(!skill||b.dead||(!force&&(b.action||(this.cooldowns[id]??0)>0))||this.outcome)return false;
  if(force){this.waves=[];this.effects=[];}
  b.facing=p.x>=b.x?1:-1;const distance=clamp(Math.abs(p.x-b.x)-CHARGE_SHAPE.stopGap,CHARGE_SHAPE.minTravel,CHARGE_SHAPE.maxTravel),candidate=clamp(b.x+b.facing*distance,(this.field??FIELD).left+80,(this.field??FIELD).right-80),endX=b.facing>0?Math.max(b.x,candidate):Math.min(b.x,candidate);
  b.action={id,t:0,start:{x:b.x,y:b.y},endX,face:b.facing,hit:new Set(),events:new Set(),shadow:{x:p.x,y:p.y},locked:null,hop:null,projectile:null};this.metrics.casts[id]++;this.note('发动 '+skill.name);return true;
 }
 place(kind){const b=this.boss,p=this.player;if(this.boss.dead)return;p.x=clamp(b.x+b.facing*(kind==='near'?155:490),(this.field??FIELD).left,(this.field??FIELD).right);p.y=b.y;p.facing=-b.facing;this.note(kind==='near'?'目标已靠近':'目标已拉远')}
 playerAction(id){const p=this.player;if(p.hp<=0||p.stun>0||this.outcome)return false;if(p.action)return false;const durations={slash:.65,heavy:1,dash:.48,jump:.8};p.action={id,t:0,duration:durations[id],hit:false,facing:p.facing};if(id==='dash')p.invuln=.48;return true}
 hurtPlayer(damage,source,{knock=false,dir=1}={}){const p=this.player;if(p.invuln>0||p.hp<=0)return false;p.hp=Math.max(this.safe?1:0,p.hp-damage);p.damage+=damage;p.hits++;p.invuln=.34;p.stun=knock?.9:.34;p.knocked=knock?.9:0;p.action=null;p.x+=dir*(knock?55:20);this.inside(p);this.note(source+' 命中：'+damage+(knock?' / 击倒':''));this.effects.push({type:'hit',x:p.x,y:p.y-90,life:.35,max:.35});if(p.hp===0){this.outcome='浪人倒下 · 点击重置再试';this.auto=false;}return true}
 hurtBoss(damage,heavy=false){const b=this.boss;if(!this.bossVulnerable())return false;b.hp=Math.max(0,b.hp-damage);this.effects.push({type:'hit',x:b.x,y:b.y-150,life:.3,max:.3});this.note('浪人命中铁拳：'+damage);if(b.hp===0){b.action={id:'death',t:0};b.dead=true;this.waves=[];this.auto=false;this.outcome='铁拳击破 · 可重置再次测试';}else if(!b.action){b.action={id:'hit',t:0};b.wait=heavy?1.3:.8;}return true}
 emit(a,key,fn){if(!a.events.has(key)){a.events.add(key);fn()}}
 updateBoss(dt){
  const b=this.boss,p=this.player,a=b.action;if(b.dead){a.t+=dt;return}b.idle+=dt;
  b.moving=false;if(!a){b.wait-=dt;if(this.auto&&b.wait>.2&&distance(p,b)>260*BOSS_SIZE){b.facing=p.x>=b.x?1:-1;b.x+=b.facing*42*BOSS_SIZE*dt;b.walk+=dt;b.moving=true;}if(this.auto&&b.wait<=0){const ids=['charge','meteor','rocket','waves'],id=ids[this.cycle%4];if((this.cooldowns[id]??0)<=0){this.cycle++;this.cast(id)}else b.wait=.2;}return}
  const prev=a.t;a.t+=dt;const t=Math.round(a.t*1e7)/1e7,id=a.id;
  if(id==='hit'){if(t>=1.267){b.action=null;b.wait=.6}return}
  const skill=SKILLS[id];if(!skill)return;
  if(id==='charge'){
   const old={x:b.x,y:b.y};b.x=mix(a.start.x,a.endX,smooth((t-.55)/.5));
   if(t>=.55&&prev<=1.05&&!a.hit.has('player')&&sweptLane(p,{x:old.x+a.face*CHARGE_SHAPE.front,y:old.y},{x:b.x+a.face*CHARGE_SHAPE.front,y:b.y},CHARGE_SHAPE.lane,CHARGE_SHAPE.radius)){a.hit.add('player');this.hurtPlayer(skill.damage,skill.name,{...skill.impact,dir:a.face})}
   if(t>=1.05)this.emit(a,'brake',()=>this.effects.push({type:'dust',shake:'brake',x:b.x,y:b.y,life:.5,max:.5}));
  }else if(id==='meteor'){
   if(t>=.85&&t<1.85){const max=400*dt,dx=p.x-a.shadow.x,dy=p.y-a.shadow.y,d=Math.hypot(dx,dy);a.shadow.x+=dx*Math.min(1,max/(d||1));a.shadow.y+=dy*Math.min(1,max/(d||1));}
   if(t>=1.85)this.emit(a,'lock',()=>{a.locked={...a.shadow};this.note('重压落点已锁定，可离开红圈')});
   if(t>=2.3){b.x=(a.locked??a.shadow).x;b.y=(a.locked??a.shadow).y;}
   if(t>=2.65)this.emit(a,'land',()=>{this.metrics.impacts++;const contact=this.contact?.(b,a,2.65)??b;this.effects.push({type:'impact',shake:'meteor',x:contact.x,y:contact.y,life:.7,max:.7});if(distance(p,b)<=METEOR_RADIUS)this.hurtPlayer(skill.damage,skill.name,{...skill.impact,dir:Math.sign(p.x-b.x)||a.face});});
   if(t>=3.05){if(!a.hop){const dir=b.x>((this.field??FIELD).left+(this.field??FIELD).right)/2?-1:1;a.hop={from:{x:b.x,y:b.y},to:{x:clamp(b.x+dir*245,(this.field??FIELD).left+80,(this.field??FIELD).right-80),y:clamp(b.y-35,(this.field??FIELD).top+12,(this.field??FIELD).bottom-12)}};}const u=smooth((t-3.05)/.7);b.x=mix(a.hop.from.x,a.hop.to.x,u);b.y=mix(a.hop.from.y,a.hop.to.y,u);}
  }else if(id==='rocket'){
   const launching=t>=.8&&!a.events.has('launch');
   if(t>=.8)this.emit(a,'launch',()=>{const start=this.attachment?.(b,a,.8)??{x:b.x+a.face*110*BOSS_SIZE,y:b.y-110*BOSS_SIZE,facing:a.face,angle:-1.36};a.projectile={start,point:{x:start.x,y:start.y},target:rocketTarget(p,start,a.face,this.field??FIELD),hit:false,returning:false};this.note('飞拳已发射，目标方向固定')});
   const q=a.projectile;if(q&&t<2.65){const old={...q.point},u=t<1.65?smooth((t-.8)/.85):smooth((t-1.65));q.previous=old;q.returning=t>=1.65;const from=q.returning?q.target:q.start,to=q.returning?q.start:q.target;q.point={x:mix(from.x,to.x,u),y:mix(from.y,to.y,u)};
    const contact=rocketLaunchSweep(b,q.start,a.face,p.targetHeight),launchContact=launching&&(p.x-b.x)*a.face>=0&&rocketSweptHit(p,contact.from,contact.to);
    if(!q.hit&&p.invuln<=0&&(launchContact||rocketSweptHit(p,old,q.point))){q.hit=true;q.hitPhase=launchContact?'launch':q.returning?'return':'outbound';if(this.hurtPlayer(skill.damage,skill.name,{...skill.impact,dir:q.returning?-a.face:a.face}))this.metrics.projectileHits++;}
   }
   if(t>=2.65)this.emit(a,'catch',()=>{a.projectile=null;this.note('拳套回收完成')});
  }else if(id==='waves'){
   for(let i=0;i<waveTimes.length;i++)if(t>=waveTimes[i])this.emit(a,'wave'+i,()=>{const contact=this.contact?.(b,a,waveTimes[i])??{x:b.x+55*BOSS_SIZE*a.face,y:b.y};this.waves.push({x:contact.x,y:contact.y,age:0,prevRadius:0,radius:0,hit:false,index:i});this.metrics.impacts++;this.effects.push({type:'impact',shake:'wave'+i,x:contact.x,y:contact.y,life:.35,max:.35});this.note('第'+(i+1)+'道震荡波')});
  }else if(id==='attack'&&t>=.3)this.emit(a,'punch',()=>{if(sweptLane(p,{x:b.x+a.face*20*BOSS_SIZE,y:b.y},{x:b.x+a.face*190*BOSS_SIZE,y:b.y},40*BOSS_SIZE,42*BOSS_SIZE))this.hurtPlayer(skill.damage,skill.name,{...skill.impact,dir:a.face})});
  if(t>=skill.duration){this.cooldowns[id]=skill.cooldown;b.action=null;b.wait=1;this.note(skill.name+' 收势完成')}
 }
 step(dt,input={}){
  dt=clamp(dt,0,.05);this.time+=dt;const p=this.player,b=this.boss;for(const k of Object.keys(this.cooldowns))this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);p.invuln=Math.max(0,p.invuln-dt);p.stun=Math.max(0,p.stun-dt);p.knocked=Math.max(0,p.knocked-dt);
  p.moving=false;if(p.hp>0&&!this.outcome){const dx=input.dx??0,dy=input.dy??0,n=Math.hypot(dx,dy)||1;if(!p.action&&p.stun===0){p.x+=dx/n*275*dt;p.y+=dy/n*165*dt;if(dx)p.facing=Math.sign(dx);if(dx||dy){p.walk+=dt;p.moving=true;}}if(p.action){const a=p.action;a.t+=dt;if(a.id==='dash')p.x+=a.facing*670*dt;if(['slash','heavy'].includes(a.id)&&!a.hit&&a.t>=(a.id==='heavy'?.42:.22)){a.hit=true;if(Math.abs(p.y-b.y)<48+35*(BOSS_SIZE-1)&&(b.x-p.x)*a.facing>=-60&&(b.x-p.x)*a.facing<235+70*(BOSS_SIZE-1))this.hurtBoss(a.id==='heavy'?170:85,a.id==='heavy');}if(a.t>=a.duration)p.action=null;}this.inside(p);}
  this.updateBoss(dt);
  for(const w of this.waves){w.age+=dt;w.prevRadius=w.radius;w.radius=Math.min(w.age,WAVE_SHAPE.lifetime)*WAVE_SHAPE.speed;const d=ringDistance(p,w),jump=p.action?.id==='jump'&&p.action.t>.12&&p.action.t<.68;if(!w.hit&&!jump&&d>=w.prevRadius-WAVE_SHAPE.thickness&&d<=w.radius+WAVE_SHAPE.thickness){if(this.hurtPlayer(SKILLS.waves.damage,'震荡波 '+(w.index+1),{...SKILLS.waves.impact,dir:Math.sign(p.x-w.x)||b.facing}))this.metrics.waveHits++;w.hit=true}}
  this.waves=this.waves.filter(w=>w.age<WAVE_SHAPE.lifetime);for(const e of this.effects)e.life-=dt;this.effects=this.effects.filter(e=>e.life>0);
 }
 get state(){const a=this.boss.action;return{skill:a?.id??'idle',time:a?.t??0,phase:a?phaseAt(a.id,a.t):'等待 / 可触发技能',playerHP:this.player.hp,bossHP:this.boss.hp,locked:a?.locked??null,projectile:!!a?.projectile,waves:this.waves.length,outcome:this.outcome}}
}
