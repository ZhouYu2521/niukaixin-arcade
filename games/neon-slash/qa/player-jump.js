import {Battle} from '../combat-system.js?v=jump-hover-16';
import {Progression} from '../progression.js?v=jump-energy3';
import {Renderer} from '../renderer.js?v=jump-hover-16';
const $=id=>document.getElementById(id),keys=new Set(),atlas=await fetch('enemy-atlas.json').then(r=>r.json()),renderer=new Renderer($('canvas'),atlas);
await Promise.all([renderer.loadHero(),renderer.loadScene('alley')]);
let b,paused=false,last=0,accumulator=0;
function reset(){const run=new Progression(57);run.mode='playing';run.passives.flight=$('flight').checked?1:0;b=new Battle(run,atlas);b.waveStarted=true;b.clear=true;b.x=650;b.camera=190;b.invulnerable=999;keys.clear();paused=false;draw();}
function step(input){b.step(1/60,input??{jump:keys.has(' '),dx:Number(keys.has('d'))-Number(keys.has('a')),dy:Number(keys.has('s'))-Number(keys.has('w'))});renderer.update(1/60);}
function draw(){renderer.draw(b);$('energy-label').textContent=`推进能量 ${Math.floor(b.run.energy)} / 100`;$('energy').style.width=b.run.energy+'%';$('energy').style.background=b.run.energy<20?'#e5aa62':'#55ccef';$('pause').textContent=paused?'继续':'暂停';$('status').textContent=`${b.run.time.toFixed(3)}秒 · ${b.jumpState?.phase??'ground'} · 高度${b.jump.toFixed(2)} · 能量${b.run.energy.toFixed(2)} · 恢复等待${b.run.energyRegenDelay.toFixed(2)}秒`;}
$('reset').onclick=reset;$('flight').onchange=reset;$('jump').onclick=()=>{step({jump:false});step({jump:true});$('canvas').focus();};$('pause').onclick=()=>{paused=!paused;draw();};
$('takeoff').onclick=()=>{reset();for(let i=0;i<12;i++)step({jump:i===0});paused=true;draw();};
$('hover').onclick=()=>{reset();for(let i=0;i<60;i++)step({jump:true});paused=true;draw();};
$('empty').onclick=()=>{reset();b.run.energy=25;for(let i=0;i<42;i++)step({jump:true});paused=true;draw();};
window.addEventListener('keydown',e=>{if(e.target.matches('input,button'))return;const key=e.key.length===1?e.key.toLowerCase():e.key;if(key===' ')e.preventDefault();keys.add(key);});window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',()=>{keys.clear();paused=true;draw();});
reset();requestAnimationFrame(function frame(now){accumulator+=Math.min(.05,(now-(last||now))/1000);last=now;if(!paused)while(accumulator>=1/60){step();accumulator-=1/60;}else accumulator=0;draw();requestAnimationFrame(frame);});
