import {samplePose,motionBounds,phaseAt} from './fight-rig-model.js';
import {visualRig} from './combat-visuals.js';import {drawCharacter} from './original-rig-renderer.js';import {PARTS} from './original-rig-parts.js';
const $=id=>document.getElementById(id),canvas=$('mech'),ctx=canvas.getContext('2d'),images={},repairs={},references=[];
const load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error(src));i.src=src;});
try{
 await Promise.all(PARTS.map(async p=>images[p.id]=await load('assets/original-rig-raw/'+p.id+'.png')));
 await Promise.all(['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'].map(async id=>repairs[id]=await load('assets/original-rig/'+id+'.png')));
 await Promise.all(Array.from({length:30},async(_,i)=>references[i]=await load('http://127.0.0.1:5197/wuxia-combo/'+String(i).padStart(3,'0')+'.png')));
}catch(e){$('clock').textContent='参考服务未启动（5197）';throw e;}
let index=0,playing=false,last=performance.now(),elapsed=0,drawn=-1;const b=motionBounds('combo3'),scale=Math.min(550/(b.maxX-b.minX),520/(b.maxY-b.minY)),ox=300-(b.minX+b.maxX)/2*scale,oy=570-b.maxY*scale;
function draw(){const t=index*.04;$('source').src=references[index].src;$('frame').value=index;$('clock').textContent=`第 ${index+1} / 30 帧 · ${t.toFixed(2)} / 1.20s`;$('phase').textContent=phaseAt('combo3',t)+(samplePose('combo3',t).supportGrip>.5?' · 双手合握（参考双手过顶；当前机甲受骨长限制，合握点仍低于参考）':'');ctx.fillStyle='#0b1726';ctx.fillRect(0,0,600,600);ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);drawCharacter(ctx,images,visualRig('combo3',t).nodes,samplePose('combo3',t),{jointBackings:repairs});ctx.restore();drawn=index;}
function seek(i){playing=false;$('play').textContent='播放';index=Math.max(0,Math.min(29,i));elapsed=index*.04;draw();}
$('prev').onclick=()=>seek(index-1);$('next').onclick=()=>seek(index+1);$('frame').oninput=()=>seek(Number($('frame').value));$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'暂停':'播放';last=performance.now();};
function tick(now){if(playing){elapsed+=(now-last)/1000*Number($('speed').value);index=Math.floor(elapsed%1.2/.04+1e-7);if(index!==drawn)draw();}last=now;requestAnimationFrame(tick);}draw();requestAnimationFrame(tick);
