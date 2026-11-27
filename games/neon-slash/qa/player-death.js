import {Battle} from '../combat-system.js?v=death-reverse3';
import {Progression} from '../progression.js?v=jump-energy3';
import {Renderer} from '../renderer.js?v=death-reverse3';
import {PLAYER_DEATH,playerDeathLocked,deathDialogReady,playerDeathView} from '../player-death.js?v=death-reverse3';
const $=id=>document.getElementById(id),atlas=await fetch('enemy-atlas.json').then(r=>r.json()),renderer=new Renderer($('canvas'),atlas);
await Promise.all([renderer.loadHero(),renderer.loadScene('alley')]);let b,paused=false,last=0;
function reset(){const r=new Progression(81);r.mode='playing';r.revives=$('used').checked?1:0;b=new Battle(r,atlas);b.waveStarted=true;b.clear=true;b.x=650;b.camera=190;b.invulnerable=0;paused=false;draw();}
function step(dt){b.step(dt,{});if(b.run.mode==='playing'&&!playerDeathLocked(b))renderer.update(dt);}
function advance(time){for(let t=0;t<time-1e-9;t+=1/60)step(Math.min(1/60,time-t));}
function kill(){if(playerDeathLocked(b))return;b.invulnerable=0;b.hurt(10000,b.x+100);paused=false;draw();}
function settled(){reset();kill();advance(PLAYER_DEATH.fallDuration+PLAYER_DEATH.hold);paused=true;draw();}
function draw(){renderer.draw(b);const v=playerDeathView(b),ready=deathDialogReady(b);$('death-dialog').hidden=!ready;$('revive').hidden=b.run.revives>=1;$('title').textContent=b.run.revives>=1?'这一次，刀锋已尽。':'信号，尚未熄灭。';$('note').textContent=b.run.revives>=1?'唯一复活已使用。':'点击复活，倒放起身并恢复色彩。';$('kill').disabled=playerDeathLocked(b);$('pause').textContent=paused?'继续演出':'暂停演出';$('status').textContent=`阶段 ${v.phase} · 源动作时间 ${v.sourceTime.toFixed(3)}秒 · 黑白 ${(v.grayscale*100).toFixed(1)}%\n弹窗 ${ready?'显示':'隐藏'} · 操作 ${playerDeathLocked(b)?'锁定':'可用'} · 生命 ${b.run.hp} · 已复活 ${b.run.revives}次 · 保护 ${b.invulnerable.toFixed(2)}秒`;}
$('reset').onclick=$('restart').onclick=reset;$('used').onchange=reset;$('kill').onclick=kill;$('fallen').onclick=settled;$('falling').onclick=()=>{reset();kill();advance(2.1);paused=true;draw();};$('rising').onclick=()=>{$('used').checked=false;settled();b.revive();advance(PLAYER_DEATH.riseDuration/2);paused=true;draw();};$('revive').onclick=()=>{if(b.revive()){paused=false;draw();}};$('pause').onclick=()=>{paused=!paused;draw();};
$('formal').disabled=location.port!=='4364';$('formal').title='仅在4364独立端口使用，避免覆盖正式游戏存档';$('formal').onclick=()=>{if(location.port!=='4364')return;$('used').checked=false;reset();kill();localStorage.setItem('neon-slash-campaign-v1',JSON.stringify(b.save()));location.href=new URL('../',location.href).href;};
reset();requestAnimationFrame(function frame(now){const dt=Math.max(0,Math.min(.05,(now-(last||now))/1000));last=now;if(!paused&&!document.hidden)step(dt);draw();requestAnimationFrame(frame);});
