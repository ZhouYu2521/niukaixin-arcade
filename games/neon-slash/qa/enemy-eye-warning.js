import {Battle} from '../combat-system.js?v=eye-cross3';
import {Progression} from '../progression.js?v=jump-energy3';
import {Renderer} from '../renderer.js?v=eye-cross3';
import {startMobAttack,attackProfile} from '../enemy-behaviors.js';
import {enemyEyeWarning} from '../enemy-eye-warning.js?v=eye-cross3';
import {tiequanController} from '../tiequan-campaign.js?v=tiequan-entry-hit1-corner-hit-1-region-trigger-34';
const $=id=>document.getElementById(id),atlas=await fetch('enemy-atlas.json').then(r=>r.json()),renderer=new Renderer($('canvas'),atlas);
await Promise.all([renderer.loadHero(),renderer.loadScene('alley')]);let b,right;
async function reset(recovery=false){const type=$('type').value;await renderer.loadActors([type]);const r=new Progression(81);r.mode='playing';b=new Battle(r,atlas);b.waveStarted=true;b.clear=true;b.x=300;b.camera=0;
 for(const [i,x] of [690,1030].entries()){
  const e=b.spawn(type,x,585,{boss:['tiequan','kuangju'].includes(type),hp:1000});e.facing=-1;
  if(type==='tiequan'){const c=tiequanController(b,e);c.auto=false;c.cast('charge',{force:true});c.boss.action.t=recovery?1.2:.4;c.sync();}
  else if(e.boss){e.action='attack1';e.t=atlas[type].clips.attack1.duration*(recovery?.7:.3);e.attackDone=recovery;}
  else {startMobAttack(b,e,'attack1');e.ai.prep=0;e.ai.advanceLeft=0;e.action=e.ai.action;e.t=recovery?attackProfile(e).times.at(-1)+.1:attackProfile(e).times[0]*.7;e.attackDone=recovery;}
  if(!i)e.stun=1;else right=e;
 }draw();
}
function draw(){renderer.draw(b);$('status').textContent=`${right.type} · ${right.action} · 动作${right.t.toFixed(3)}秒 · 右侧红光强度 ${enemyEyeWarning(right,atlas).toFixed(3)}`;}
$('type').onchange=()=>reset();$('reset').onclick=()=>reset();$('recovery').onclick=()=>reset(true);await reset();
requestAnimationFrame(function frame(){if(b)draw();requestAnimationFrame(frame);});
