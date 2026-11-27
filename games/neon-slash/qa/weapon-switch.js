import {createLaserSword} from './laser-sword/sprite.js';
import {Battle} from '../combat-system.js';
import {Progression} from '../progression.js';
import {Renderer} from '../renderer.js';
import {BASIC_ATTACK} from '../basic-attack.js';
import {HEAVY_ATTACK} from '../heavy-attack.js';
import {DASH_ATTACK} from '../dash-attack.js';
import {PLAYER_PARRY} from '../player-parry.js';
import {SKILLS} from '../hero/skill-library.js';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),view=new Renderer(canvas,{}),b=new Battle(new Progression(1931));
b.run.mode='playing';b.run.weapon='laser';b.waveStarted=true;b.clear=true;b.x=640;b.camera=0;b.invulnerable=0;b.chapterWorld=null;
let time=0,playing=false,last=performance.now(),originalSword,laserSword;
const duration=()=>{const id=$('action').value;return id.startsWith('basic')?BASIC_ATTACK.segments[+id.at(-1)].duration:id==='heavyStrike'?HEAVY_ATTACK.duration:id==='dash'?DASH_ATTACK.duration:id==='shieldParry'?PLAYER_PARRY.duration:id==='parryCounter'?PLAYER_PARRY.counterDuration:id==='death'?SKILLS.knockdown.duration:id==='idle'?2.8:id==='jump'?1.5:id==='walk'?.9:SKILLS[id].duration;};
function draw(){
 const id=$('action').value;b.facing=+$('facing').value;b.run.time=time;b.walkTime=time;b.moving=['walk','run'].includes(id);b.running=id==='run';b.jump=id==='jump'?60+Math.sin(time/1.5*Math.PI)*90:0;b.action=null;b.reaction=null;b.deathSequence=null;b.run.mode='playing';
 if(id.startsWith('basic'))b.action={id:'basic',combo:+id.at(-1),t:time,facing:b.facing,targets:[],events:new Set()};
 else if(id==='hit')b.reaction={id:'hit',t:time,facing:b.facing};
 else if(id==='death'){b.run.mode='dead';b.deathSequence={phase:'falling',t:time,facing:b.facing};}
 else if(!['idle','walk','run','jump'].includes(id))b.action={id,t:time,facing:b.facing,targets:[],events:new Set()};
 $('timeline').max=duration();$('timeline').value=time;$('time').textContent=time.toFixed(3)+'s';view.hero.sword=b.run.weapon==='laser'?laserSword:originalSword;view.draw(b);
}
for(const button of document.querySelectorAll('[data-weapon]'))button.onclick=()=>{b.run.weapon=button.dataset.weapon;for(const btn of document.querySelectorAll('[data-weapon]'))btn.setAttribute('aria-pressed',String(btn===button));draw();};
$('action').onchange=()=>{time=0;draw();};$('facing').onchange=draw;
$('timeline').oninput=()=>{time=+$('timeline').value;playing=false;$('play').textContent='播放';draw();};
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'暂停':'播放';};
await Promise.all([view.loadHero(),view.loadScene('alley')]);originalSword=view.hero.sword;laserSword=createLaserSword((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}));$('play').disabled=false;$('play').textContent='播放';draw();
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(playing){time=(time+dt*+$('speed').value)%duration();view.update(dt);draw();}requestAnimationFrame(tick);}requestAnimationFrame(tick);
