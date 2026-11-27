import {CLIPS,samplePose,motionBounds,clipPreviewOptions} from './fight-rig-model.js';
import {visualRig} from './combat-visuals.js';
import {drawCharacter} from './original-rig-renderer.js';
import {PARTS} from './original-rig-parts.js';
const $=id=>document.getElementById(id),images={},repairs={},parts=['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'];
const load=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error(src));i.src=src;});
await Promise.all(PARTS.map(async p=>{images[p.id]=await load('assets/original-rig-raw/'+p.id+'.png');}));
await Promise.all(parts.map(async id=>{repairs[id]=await load('assets/original-rig/'+id+'.png');}));
const cards=[];
for(const group of new Set(Object.values(CLIPS).map(c=>c.group))){const o=document.createElement('option');o.value=group;o.textContent=group;$('group').append(o);}
for(const [id,c]of Object.entries(CLIPS)){
 const article=document.createElement('article'),canvas=document.createElement('canvas');canvas.width=600;canvas.height=520;canvas.setAttribute('aria-label',c.label+'动作预览');article.append(canvas);
 const info=document.createElement('div');info.className='info';const h=document.createElement('h2');h.textContent=c.label;info.append(h);
 const caption=document.createElement('div');caption.className='caption';caption.innerHTML='<small>'+c.group+'</small><span class="chip">'+c.duration.toFixed(2)+'s · 已重编</span>';info.append(caption);
 const links=document.createElement('div');links.className='refs';for(const ref of c.motionReference.presets){const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=ref.label+' ↗';links.append(a);}info.append(links);if(c.motionReference.name.startsWith('Wuxia')){const details=document.createElement('details'),summary=document.createElement('summary'),img=document.createElement('img');summary.textContent='展开 Wuxia 原动作参考';img.loading='lazy';img.src=c.motionReference.presets[0].url;img.alt=c.motionReference.presets[0].label+' · 作者公开预览';details.append(summary,img);info.append(details);}article.append(info);$('cards').append(article);
 cards.push({id,c,article,canvas,ctx:canvas.getContext('2d'),bounds:motionBounds(id)});
}
let elapsed=0,last=performance.now(),lastPaint=0,lastState='';const visible=new WeakSet();const observer=new IntersectionObserver(entries=>{for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);});for(const item of cards)observer.observe(item.article);$('restart').onclick=()=>{elapsed=0;$('mode').value='play';};$('group').onchange=()=>{for(const item of cards)item.article.hidden=$('group').value==='wuxia'?!item.c.motionReference.name.startsWith('Wuxia'):$('group').value!=='all'&&item.c.group!==$('group').value;};
$('status').textContent='14 项 Wuxia · 12 项保留';$('group').onchange();
function frame(now){elapsed+=(now-last)/1000*Number($('speed').value);last=now;const state=[$('mode').value,$('group').value,$('repair').checked].join('|');if(now-lastPaint<33||($('mode').value!=='play'&&state===lastState)){requestAnimationFrame(frame);return;}lastPaint=now;lastState=state;for(const item of cards){if(item.article.hidden||($('mode').value==='play'&&!visible.has(item.article)))continue;
 const {id,c,ctx,bounds:b}=item,mode=$('mode').value,hit=id==='parryCounter'?c.hitTime:c.reviewTime??c.hitTime??c.duration/2,stages=c.poseStages??[Math.max(0,hit-.16),hit,Math.min(c.duration,hit+.18)];
 const t=mode==='play'?elapsed%(c.duration+(c.frameTiming?0:.2)):mode==='prepare'?stages[0]:mode==='follow'?stages[2]:hit,p=samplePose(id,Math.min(t,c.duration));
 const scale=Math.min(540/(b.maxX-b.minX),440/(b.maxY-b.minY)),ox=300-(b.minX+b.maxX)/2*scale,oy=485-b.maxY*scale;
 ctx.fillStyle='#0b1726';ctx.fillRect(0,0,600,520);ctx.strokeStyle='#294659';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(20,oy);ctx.lineTo(580,oy);ctx.stroke();ctx.fillStyle='#6d95ab';ctx.font='16px monospace';ctx.fillText(t.toFixed(2)+'s',22,30);
 ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);drawCharacter(ctx,images,visualRig(id,Math.min(t,c.duration),p).nodes,p,clipPreviewOptions(id,$('repair').checked?{jointBackings:repairs}:{}));ctx.restore();
 }requestAnimationFrame(frame);}
requestAnimationFrame(frame);
