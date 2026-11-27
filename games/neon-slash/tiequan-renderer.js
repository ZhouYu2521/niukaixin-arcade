import {RIG} from './tiequan/rig-data.mjs';
import {drawRig,solveRig,point} from './tiequan/rig.mjs';
import {motion,BOSS_SCALE,BOSS_SIZE,METEOR_RADIUS,chargeWarning,rocketTarget,rocketLaunchSweep,rocketSweepPolygon,smooth} from './tiequan/motion.mjs';
import {GAME_SCALE as K,GROUND,FIST_CENTER,effectAnchor,attachment} from './tiequan/geometry.mjs';
import {drawSkillBack,drawSkillFront,drawRocketTrail,drawWaveCrest,impactBurst,BOSS_FX_STYLE} from './tiequan/effects.mjs';
import {groundShake} from './tiequan/ground-shake.mjs';
import {tiequanController} from './tiequan-campaign.js?v=tiequan-entry-hit1-corner-hit-1-region-trigger-34';
import {hitFlashAlpha} from './enemy-hit-flash.js';
import {enemyHitDeformation} from './enemy-hit-deformation.js';
import {enemyDeathAlpha} from './enemy-experience.js';
import {drawEnemyBars,enemyBarPosition} from './enemy-bars.js';
import {EnemyHealthBarAnimator} from './enemy-health-bar.js';
import {ENEMY_EYE_POINTS,enemyEyeWarning,drawEnemyEyeCross} from './enemy-eye-warning.js?v=eye-cross3-attack-pacing-30';

const ellipse=(c,x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke();}};
function band(c,from,to){const points=rocketSweepPolygon(from,to);c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle='#ffbe771c';c.fill();}
export function tiequanAssets(){return [...RIG.parts.map(p=>[p.id,p.file]),...RIG.backings.map(p=>['backing:'+p.id,p.file])].filter(([,file])=>file);}
export async function loadTiequan(renderer,image,onProgress=()=>{}){if(renderer.tiequanImages)return;const images={};let done=0;const files=tiequanAssets();await Promise.all(files.map(async([id,url])=>{images[id]=await image(url);onProgress(++done,files.length);}));renderer.tiequanImages=images;}
function world(c,b,controller){c.translate(controller.origin-b.camera,0);c.scale(1/K,1/K);}
export function tiequanShake(b){const effects=b.enemies.filter(e=>e.type==='tiequan'&&!e.entry&&e.hp>0).flatMap(e=>tiequanController(b,e).effects);const q=groundShake(effects);return {x:q.x/K,y:q.y/K};}
export function tiequanShadowVisible(b,e){const a=tiequanController(b,e).boss.action;return !(a?.id==='meteor'&&a.t>=.4&&a.t<2.65);}
export function drawTiequan(renderer,e,b){
 const c=renderer.ctx,control=tiequanController(b,e),boss=control.boss;if(!renderer.tiequanImages)return;
 if(e.entry||e.hp<=0){boss.x=(e.x-control.origin)*K;boss.y=e.y*K;boss.facing=e.facing;boss.walk=e.t;boss.moving=true;}
 const id=e.hp<=0?'death':boss.action?.id??(boss.moving?'walk':'idle'),t=e.hp<=0?e.t:boss.action?.t??(boss.moving?boss.walk:boss.idle);
 c.save();world(c,b,control);c.globalAlpha*=enemyDeathAlpha(e,renderer.atlas);body(renderer,control,e,id,t);c.restore();
 if(!e.entry){renderer.enemyHealthBars??=new EnemyHealthBarAnimator();const health=renderer.enemyHealthBars.sample(e,b.run.time),bar=enemyBarPosition(e,b.camera);if(health.alpha>0&&motion(RIG,id,t).visible)drawEnemyBars(c,e,bar.x,bar.y,health);}
}
function body(renderer,control,e,id,t,{x=control.boss.x,y=control.boss.y,flash=true}={}){
 const c=renderer.ctx,q=motion(RIG,id,t);if(!q.visible)return;let rig=RIG,nodes=solveRig(RIG,q.pose);
 const images=renderer.tiequanImages,progress=flash?enemyEyeWarning(e,renderer.atlas,{id,time:t}):0;
 if(q.detach){rig={...RIG,backings:RIG.backings.filter(p=>p.id!=='gauntletR')};nodes=nodes.map(n=>n.id==='gauntletR'?{...n,file:null}:n);}
 c.save();c.translate(x,y-q.lift-(e.held>0?85*K:0));const d=enemyHitDeformation(e);c.transform(d.scaleX,0,d.shear,d.scaleY,0,0);c.scale(control.boss.facing*BOSS_SCALE,BOSS_SCALE);c.translate(-RIG.anchor[0],-GROUND);
 if(flash&&e.flash>0){const canvas=renderer.tiequanPaint??=renderer.createCanvas?.(2300,1700)??Object.assign(document.createElement('canvas'),{width:2300,height:1700}),paint=canvas.getContext('2d');paint.clearRect(0,0,2300,1700);drawRig(paint,rig,images,nodes);paint.save();paint.globalCompositeOperation='source-atop';paint.globalAlpha=hitFlashAlpha(e.flash);paint.fillStyle='#fff';paint.fillRect(0,0,2300,1700);paint.restore();c.drawImage(canvas,0,0);}else drawRig(c,rig,images,nodes);
 if(progress>0){const head=nodes.find(n=>n.id==='head');if(head&&head.opacity>.05)drawEnemyEyeCross(c,...point(head,ENEMY_EYE_POINTS.tiequan.point),progress,K/BOSS_SCALE);}
 c.restore();
}
export function drawTiequanEffects(renderer,b,{front=false}={}){
 const c=renderer.ctx;
 for(const e of b.enemies){if(e.type!=='tiequan'||e.entry||e.hp<=0)continue;const arena=tiequanController(b,e),boss=arena.boss,a=boss.action;c.save();world(c,b,arena);
  if(!front){
   if(a?.id==='meteor'&&a.t>=.4&&a.t<2.65){const p=a.locked??a.shadow,locked=!!a.locked;ellipse(c,p.x,p.y,METEOR_RADIUS,METEOR_RADIUS/2.1,'#080a12a6',locked?BOSS_FX_STYLE.heat:BOSS_FX_STYLE.edge);ellipse(c,p.x,p.y,METEOR_RADIUS-18,(METEOR_RADIUS-18)/2.1,`rgba(255,${locked?'89,38':'138,50'},${.3+.12*Math.sin(arena.time*12)})`);c.font='bold 17px system-ui';c.textAlign='center';c.fillStyle='#fff1d7';c.fillText(locked?'落点锁定':'阴影追踪',p.x,p.y-METEOR_RADIUS/2.1-17);}
   if(a?.id==='charge'&&a.t<.55){const q=chargeWarning(a);c.fillStyle='#f4a74e29';c.fillRect(q.x,q.y,q.width,q.height);c.strokeStyle='#ffc17b';c.setLineDash([15,9]);c.strokeRect(q.x,q.y,q.width,q.height);c.setLineDash([]);}
   if(a?.id==='rocket'&&a.t<.8){const from=attachment(boss,a,.8),to=rocketTarget(arena.player,from,a.face,arena.field),contact=rocketLaunchSweep(boss,from,a.face,arena.player.targetHeight);band(c,from,to);c.save();c.beginPath();const left=a.face>0?boss.x:arena.field.left;c.rect(left,0,a.face>0?arena.field.right-left:boss.x-left,724*K);c.clip();band(c,contact.from,contact.to);c.restore();c.strokeStyle='#ffbe7777';c.setLineDash([14,12]);c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();c.setLineDash([]);}
   drawSkillBack(c,arena,effectAnchor);
   if(a?.id==='charge'&&a.t>=.65&&a.t<1.05&&renderer.tiequanImages){c.save();c.globalAlpha=.08;body(renderer,arena,e,'charge',a.t-.1,{x:a.start.x+(a.endX-a.start.x)*smooth((a.t-.1-.55)/.5),flash:false});c.restore();}
   c.save();c.beginPath();c.rect(-12288*K,515*K,24576*K,209*K);c.clip();for(const f of arena.effects)if(f.type==='impact'&&a?.id!=='waves')impactBurst(c,f.x,f.y,f.max-f.life,{strength:f.max>.5?1.3*BOSS_SIZE:.7*BOSS_SIZE,duration:f.max});for(const w of arena.waves)drawWaveCrest(c,w);c.restore();
  }else{
   const projectile=a?.id==='rocket'?a.projectile:null;
   if(projectile&&renderer.tiequanImages){drawRocketTrail(c,projectile,a.t,BOSS_SIZE);const part=RIG.parts.find(p=>p.id==='gauntletR');c.save();c.translate(projectile.point.x,projectile.point.y);c.scale((projectile.start.facing??1)*BOSS_SCALE,BOSS_SCALE);c.rotate(projectile.start.angle??-1.36);c.drawImage(renderer.tiequanImages.gauntletR,part.x0-FIST_CENTER[0],part.y0-FIST_CENTER[1]);c.restore();}
   drawSkillFront(c,arena,effectAnchor);for(const f of arena.effects)if(f.type==='impact'||f.type==='dust')impactBurst(c,f.x,f.y,f.max-f.life,{front:true,strength:f.type==='dust'?.4*BOSS_SIZE:f.max>.5?1.3*BOSS_SIZE:.75*BOSS_SIZE,duration:f.max});
  }
  c.restore();
 }
}
