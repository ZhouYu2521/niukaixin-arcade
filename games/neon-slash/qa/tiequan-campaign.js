import {Battle} from '../combat-system.js?v=20261023-player-impact17-tiequan-campaign1';
import {Progression} from '../progression.js';
import {Renderer} from '../renderer.js?v=20261023-player-impact17-tiequan-campaign1';
import {MovementInput} from '../movement-input.js';
import {tiequanController} from '../tiequan-campaign.js?v=tiequan-entry-hit1-corner-hit-1-region-trigger-34';
import {SKILLS,phaseAt} from '../tiequan/motion.mjs';
const $=id=>document.getElementById(id),canvas=$('canvas'),keys=new Set(),movement=new MovementInput(keys);
const atlas=await fetch('enemy-atlas.json?v=tiequan-campaign1').then(r=>r.json()),renderer=new Renderer(canvas,atlas);let battle,enemy,control,paused=false,last=0;
await Promise.all([renderer.loadHero(),renderer.loadActors(['tiequan','shield','gunner','pipe']),renderer.loadScene('stronghold')]);
function reset(id){const run=new Progression(241);run.scene='stronghold';run.mode='playing';battle=new Battle(run,atlas);run.wave=5;battle.waveStarted=true;battle.x=11120;battle.y=590;battle.camera=10620;battle.invulnerable=0;battle.practiceProtection=$('safe').checked;movement.clear();paused=false;
 if(id==='entry'){battle.waveStarted=false;battle.spawnWave();enemy=battle.enemies.find(e=>e.type==='tiequan');control=null;}else{enemy=battle.spawn('tiequan',11320,590,{boss:true,name:'铁拳',hp:1350});control=tiequanController(battle,enemy);control.auto=id==='auto';if(SKILLS[id])control.cast(id,{force:true});}
 canvas.focus();draw();}
function update(dt){if(battle.run.mode!=='playing')return;battle.practiceProtection=$('safe').checked;battle.step(dt,{...movement.sample(),jump:keys.has(' ')});renderer.update(dt);if(!enemy.entry)control=tiequanController(battle,enemy);}
function draw(){renderer.draw(battle);const a=control?.boss.action,id=a?.id??(enemy.entry?'entry':'idle');$('pause').textContent=paused?'继续':'暂停';$('status').textContent=`浪人 HP ${Math.ceil(battle.run.hp)} / ${battle.run.stats().maxHP}　铁拳 HP ${Math.ceil(enemy.hp)} / ${enemy.maxHP}\n${enemy.entry?'入场 · '+enemy.entry.phase:(SKILLS[id]?.name??id)+' · '+phaseAt(id,a?.t??0)}　${(a?.t??0).toFixed(2)}s　经验 ${battle.run.totalXP}　${battle.clear?'据点已清除，可进入第二章':''}`;Object.assign(canvas.dataset,{ready:'true',skill:id,time:String(a?.t??0),hp:String(battle.run.hp),bossHp:String(enemy.hp),entry:enemy.entry?.phase??'complete',paused:String(paused),clear:String(battle.clear)});}
for(const button of document.querySelectorAll('[data-skill]'))button.onclick=()=>reset(button.dataset.skill);
$('auto').onclick=()=>reset('auto');$('entry').onclick=()=>reset('entry');$('pause').onclick=()=>{paused=!paused;movement.clear();draw();};$('step').onclick=()=>{paused=true;update(1/30);draw();};$('defeat').onclick=()=>{if(control?.boss.action?.id==='meteor')reset('auto');battle.damage(enemy,1e9,{hitPause:0});draw();};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;const key=e.key.length===1?e.key.toLowerCase():e.key;if(key===' '||key.startsWith('Arrow'))e.preventDefault();if(key==='p'||key==='Escape'){if(!e.repeat)$('pause').click();return;}if(paused)return;keys.add(key);movement.press(key,performance.now(),e.repeat);const action={j:'basic',k:'heavyStrike',l:'dash',i:'shieldParry'}[key];if(action&&!e.repeat)battle.trigger(action,movement.sample());});
window.addEventListener('keyup',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(key);movement.release(key);});window.addEventListener('blur',()=>{movement.clear();keys.clear();paused=true;draw();});
reset(new URLSearchParams(location.search).get('skill')??'auto');requestAnimationFrame(function frame(now){const dt=Math.min(.04,(now-(last||now))/1000)*Number($('speed').value);last=now;if(!paused)update(dt);draw();requestAnimationFrame(frame);});

// Only this dedicated QA origin may seed a disposable campaign save.
if(location.hostname==='127.0.0.1'&&location.port==='4363'){$('campaign').hidden=false;$('campaign').onclick=()=>{localStorage.setItem('neon-slash-campaign-v1',JSON.stringify(battle.save()));location.href='./';};}
