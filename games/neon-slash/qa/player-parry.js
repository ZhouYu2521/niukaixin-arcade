import {drainParryAudio} from '../parry-audio.js?v=parry-feedback1';
import {Battle} from '../combat-system.js?v=parry-feedback1-parry-impact-17';
import {Progression} from '../progression.js?v=jump-energy3';
import {Renderer} from '../renderer.js?v=parry-feedback1-parry-impact-17';
const $=id=>document.getElementById(id),atlas=await fetch('enemy-atlas.json').then(r=>r.json()),renderer=new Renderer($('canvas'),atlas);
await Promise.all([renderer.loadHero(),renderer.loadScene('alley'),renderer.loadActors(['pipe'])]);
let audio=null;
let b,enemy,paused=true,last=0,accumulator=0,replay=false,countered=false,realTime=0;
function step(){b.step(1/60,{});realTime+=1/60;renderer.update((1/60)*(b.worldTimeScale??1));if(replay&&!countered&&b.action?.id==='shieldParry'&&b.action.t>=.1){b.hurt(20,enemy.x);countered=true;}}
function reset(){const r=new Progression(57);r.mode='playing';b=new Battle(r,atlas);b.waveStarted=true;b.clear=true;b.invulnerable=0;b.x=650;b.camera=190;enemy=b.spawn('pipe',820,585,{hp:1000});enemy.stun=999;paused=true;replay=false;countered=false;realTime=0;draw();}
function buffer(){reset();b.trigger('basic');b.trigger('basic');b.trigger('basic');b.trigger('shieldParry');for(let i=0;i<4;i++)step();draw();}
function guard(){buffer();for(let i=0;i<120&&b.action?.id==='basic';i++)step();for(let i=0;i<6;i++)step();draw();}
function counter(){guard();b.hurt(20,enemy.x);for(let i=0;i<12;i++)step();draw();}
function draw(){renderer.draw(b);drainParryAudio(b,audio,!!audio&&$('sound').checked);$('pause').textContent=paused?'继续':'暂停';const a=b.action;$('status').textContent=`真实时间 ${realTime.toFixed(3)}秒 · 世界时间 ${b.run.time.toFixed(3)}秒 · 世界速度 ${Math.round((b.worldTimeScale??1)*100)}%\n当前 ${a?.id??'待机'} · 动作时间 ${(a?.t??0).toFixed(3)}秒 · 普攻序号 ${a?.id==='basic'?a.combo+1:'—'} · 待插入盾反 ${!!a?.parryQueued}\n保留普攻预输入 ${a?.resumeBasic?.count??a?.queuedCount??0} · 敌方生命 ${enemy.hp}/${enemy.maxHP} · 自身生命 ${b.run.hp} · 命中卡肉 ${(b.hitStop*1000).toFixed(0)}ms · 反击粒子 ${b.fx.filter(f=>f.kind==='hitPixels'&&f.counter).reduce((n,f)=>n+f.particles.length,0)}\n${b.notify.slice(-2).join(' / ')}`;}
$('reset').onclick=reset;$('buffer').onclick=buffer;$('guard').onclick=guard;$('counter').onclick=counter;$('impact').onclick=()=>{guard();b.hurt(20,enemy.x);step();step();draw();};$('sound').onchange=async()=>{if($('sound').checked){audio??=new AudioContext();await audio.resume();}};$('replay').onclick=()=>{buffer();replay=true;paused=false;};$('pause').onclick=()=>{paused=!paused;draw();};
window.addEventListener('keydown',e=>{if(e.target.matches('input,button'))return;if(!e.repeat){if(e.key.toLowerCase()==='j')b.trigger('basic');if(e.key.toLowerCase()==='i')b.trigger('shieldParry');draw();}});
window.addEventListener('blur',()=>{paused=true;draw();});
reset();requestAnimationFrame(function frame(now){accumulator+=Math.min(.05,(now-(last||now))/1000);last=now;if(!paused)while(accumulator>=1/60){step();accumulator-=1/60;}else accumulator=0;draw();requestAnimationFrame(frame);});
