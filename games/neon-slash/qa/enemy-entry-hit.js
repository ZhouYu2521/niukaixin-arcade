import {Battle} from '../combat-system.js?v=entry-hit1';
import {Progression} from '../progression.js';
import {Renderer} from '../renderer.js?v=entry-hit1';
import {planEnemyEntrance,stepEnemyEntrance} from '../enemy-entrances.js?v=entry-hit1';
const $=id=>document.getElementById(id),atlas=await fetch('enemy-atlas.json').then(r=>r.json()),renderer=new Renderer($('canvas'),atlas);
await Promise.all([renderer.loadHero(),renderer.loadScene('alley'),renderer.loadActors(['shield'])]);
let b,e;
function draw(){renderer.draw(b);$('status').textContent=`盾卫血量：${e.hp} / ${e.maxHP}，已受伤害 ${e.maxHP-e.hp}\n可被命中：${b.targetable.includes(e)?'是':'否'} · ${e.entry?'仍在入场接近途中':'受击后已结束入场路线'}\n盾卫 x=${e.x.toFixed(2)}，玩家 x=${b.x.toFixed(2)}，原入场目标 x=1060；时间 ${b.run.time.toFixed(3)}秒`;}
function reset(){const run=new Progression(57);run.mode='playing';b=new Battle(run,atlas);b.waveStarted=true;b.x=600;b.y=585;b.invulnerable=999;e=b.spawn('shield',1100,585,{hp:1000});e.entry=planEnemyEntrance(b,e.type,0,{x:1100,y:585},{street:true,streetSide:'right'});stepEnemyEntrance(b,e,0);b.x=e.x-150;b.camera=b.x-460;b.facing=1;draw();}
$('reset').onclick=reset;$('step').onclick=()=>{b.step(1/60);renderer.update(1/60);draw();};$('attack').onclick=()=>{reset();b.trigger('basic');for(let i=0;i<15;i++){b.step(1/60);renderer.update(1/60);}draw();};reset();
