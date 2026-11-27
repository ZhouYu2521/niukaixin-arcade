import {PARTS} from './runtime/original-rig-parts.js';
import {DURATION,TITLE_TIME,clamp,sampleOpening} from './enhanced-timeline.js';
import {createFilmRenderer} from './enhanced-renderer.js';
import {createSoundtrack} from './soundtrack.js';

const $=id=>document.getElementById(id),canvas=$('film'),params=new URLSearchParams(location.search);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let time=clamp(Number(params.get('t'))||0,0,DURATION),playing=!params.has('paused')&&!reduced,ready=false,last=0,entry=false,render;
if(reduced&&!params.has('t'))time=DURATION;
const sound=createSoundtrack();
canvas.width=1280;canvas.height=720;
$('seek').max=DURATION;document.querySelector('.time').lastChild.textContent='00:'+String(DURATION).padStart(2,'0');
const assets={character:{},modernCharacter:{},backings:{}};
let loaded=0;
function load(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{loaded++;$('load-status').textContent=`装载浪人原始素材 ${loaded} / 44`;resolve(image);};image.onerror=()=>reject(Error(`素材加载失败：${src}`));image.src=src;});}
function sync(){
 const st=sampleOpening(time);
 document.body.classList.toggle('is-paused',!playing);
 $('seek').value=time;$('seek').style.setProperty('--progress',`${time/DURATION*100}%`);
 $('current').textContent=`${String(Math.floor(time/60)).padStart(2,'0')}:${String(Math.floor(time%60)).padStart(2,'0')}`;
 $('shot-name').textContent=entry?'游戏入口':st.shot.label;
 $('play').textContent=playing?'Ⅱ':'▷';$('play').setAttribute('aria-label',playing?'暂停动画':'播放动画');
 $('title-actions').hidden=entry||time<TITLE_TIME+.75;
 $('entry').hidden=!entry;$('skip').hidden=entry||time>=TITLE_TIME;
 canvas.dataset.time=time.toFixed(3);canvas.dataset.shot=st.shot.id;canvas.dataset.playing=String(playing);canvas.dataset.ready=String(ready);canvas.dataset.entry=String(entry);
}
function seek(value){time=clamp(value,0,DURATION);sound.reset(time);render?.(time,{entry});sync();}
function replay(){entry=false;playing=true;seek(0);last=performance.now();}
function title(){entry=false;playing=false;seek(DURATION);$('start').focus({preventScroll:true});}
function toggle(){if(!ready||entry)return;if(time>=DURATION){replay();return;}playing=!playing;sync();}
function start(){playing=false;parent.postMessage({type:'neon-start'},location.origin);}
$('play').onclick=toggle;$('replay').onclick=$('title-replay').onclick=replay;
$('seek').oninput=e=>{entry=false;seek(Number(e.target.value));};
$('skip').onclick=e=>{e.preventDefault();title();};$('start').onclick=start;$('back-title').onclick=title;
$('sound').onclick=async()=>{
 try{const enabled=await sound.toggle(time);$('sound').setAttribute('aria-pressed',String(enabled));$('sound').setAttribute('aria-label',enabled?'关闭声音':'开启声音');$('sound').innerHTML=enabled?'♪ <span>声音已开启</span>':'♪ <span>开启声音</span>';}
 catch{$('sound').innerHTML='♪ <span>声音暂不可用</span>';}
};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.cinema').requestFullscreen();}catch{$('fullscreen').setAttribute('aria-label','此浏览器暂不支持全屏');}};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea'))return;
 if(e.key===' '){e.preventDefault();if(!e.repeat)toggle();}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();entry=false;seek(time+(e.key==='ArrowRight'?1:-1));}
 if(e.key==='Enter'&&e.target===document.body){e.preventDefault();time<TITLE_TIME+.75?title():start();}
 if(e.key==='Escape'&&!document.fullscreenElement&&!entry)title();
});
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden&&playing){playing=false;sync();}});
function frame(now){
 const dt=Math.min((now-last)/1000||0,.08);last=now;
 if(ready){
  const previous=time;
  if(playing&&!entry){time=Math.min(DURATION,time+dt);if(time===DURATION)playing=false;}
  sound.update(previous,time,playing&&!entry);
  render(time,{entry});sync();
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
Promise.all([
 Promise.all(PARTS.map(async p=>assets.character[p.id]=await load(`assets/character/${p.id}.png`))),
 Promise.all(PARTS.map(async p=>assets.modernCharacter[p.id]=await load(`assets/ronin-v4/raw/${p.id}.png`))),
 Promise.all(['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'].map(async id=>assets.backings[id]=await load(`assets/ronin-v4/backings/${id}.png`))),
 ...['background','midground'].map(async name=>assets[name]=await load(`assets/scene/${name}.png`))
]).then(()=>{render=createFilmRenderer(canvas,assets);ready=true;last=performance.now();$('loading').hidden=true;sync();render(time);}).catch(error=>{$('load-status').textContent=error.message;console.error(error);});
