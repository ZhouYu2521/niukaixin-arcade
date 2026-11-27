import {visualRig} from './combat-visuals.js';
import {DURATIONS,CLIPS,clipKeyTimes,samplePose,solveRig,point,DEFAULT_OFFSETS,phaseAt,contactPoint,clipPreviewOptions,animationData,motionBounds,hitEvents} from './fight-rig-model.js';
import {effectiveHits,defenseOutcome,sampleCombatPose} from './combat-feedback.js';
import {drawCombatEffects} from './combat-effects.js';
import {drawCombatPreview} from './combat-preview-renderer.js';
import {PARTS} from './original-rig-parts.js';
import {drawCharacter,drawSlashTrail} from './original-rig-renderer.js';
import {drawMovementTrail} from './fight-rig-renderer.js';
import {createHeadMotion} from './head-motion.mjs';
import {createLayerEditor} from './rig-layer-editor.js';
import {createPlayback,playbackAt,advancePlayback} from './rig-playback.js';
const $=id=>document.getElementById(id),canvas=$('stage'),ctx=canvas.getContext('2d');
const partNames=Object.fromEntries(PARTS.map(p=>[p.id,p.label]));
const images={},offsets={...DEFAULT_OFFSETS};let headMotion,layerEditor,ambientTime=0,assetVersion='raw';
const imageSets={raw:{},repaired:{}},headMotions={};
const clipBounds=Object.fromEntries(Object.keys(CLIPS).map(id=>[id,motionBounds(id)]));
const attackIds=Object.keys(CLIPS).filter(id=>CLIPS[id].attackClass),attackBounds={minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity};
for(const id of attackIds){const b=clipBounds[id];attackBounds.minX=Math.min(attackBounds.minX,b.minX);attackBounds.minY=Math.min(attackBounds.minY,b.minY);attackBounds.maxX=Math.max(attackBounds.maxX,b.maxX);attackBounds.maxY=Math.max(attackBounds.maxY,b.maxY);}
for(const id of attackIds)clipBounds[id]=attackBounds;
const jointRepairParts=['rightUpperArm','rightForearm','leftThigh','rightThigh','leftShin','rightShin'];
try{$('joint-backings').checked=localStorage.getItem('neon-circuit:ronin:joint-backings:v1')!=='off';}catch{}
$('joint-backings').addEventListener('change',()=>{try{localStorage.setItem('neon-circuit:ronin:joint-backings:v1',$('joint-backings').checked?'on':'off');}catch{}});
function motionPreviewOptions(){const options=layerEditor.previewOptions();if(!$('joint-backings').checked||layerEditor.isEditing())return options;return {...options,jointBackings:Object.fromEntries(jointRepairParts.map(id=>[id,imageSets.repaired[id]]))};}
const assetBases={raw:'assets/original-rig-raw/',repaired:'assets/original-rig/'};
let action='idle',time=0,playing=false,speed=1,bones=false,checker=false,ready=false,previous=performance.now(),impactAge=99,W=900,H=550,toastTimer,frameCount=0,frameElapsed=0;
let playback=createPlayback();
const combatCanvas=$('combat-stage'),combatCtx=combatCanvas.getContext('2d');
const defenseContext=()=>({incomingTime:Number($('defense-timing').value)});
const activeHits=()=>effectiveHits(action,defenseContext());
const loadImage=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('素材加载失败：'+src));image.src=src;});
function showToast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2400);}
function syncControls(){
 $('play').textContent=playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',playing?'暂停':'播放');
 $('timeline').max=String(DURATIONS[action]*1000);$('timeline').value=String(time*1000);$('clock').textContent=`${time.toFixed(2)} / ${DURATIONS[action].toFixed(2)}s`;
 const count=activeHits().length;$('combo-count').textContent=String(playback.nextHit).padStart(2,'0');
 $('combo-total').textContent='/ '+count+' HITS';
 for(const button of $('combo-hits').querySelectorAll('button'))button.setAttribute('aria-pressed',String(Number(button.dataset.hit)===playback.nextHit-1));
}
function applyPlayback(next){
 playback=next;time=next.time;impactAge=next.impactAge;
 const event=next.lastHit??activeHits()[0];contact=event?contactPoint(action,event.time,event.contactPart):null;
}
function configureHits(){
 const events=activeHits(),box=$('combo-hits');box.replaceChildren();box.hidden=events.length<2;
 if(events.length<2)return;
 for(const [i,event]of events.entries()){
  const button=document.createElement('button');button.textContent=`${i+1} · ${event.label}`;button.dataset.hit=i;button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>seek(event.time));box.append(button);
 }
}
function setAction(next,configureLoop=true){
 action=next;$('clip-quick').value=next;$('reference-source').hidden=!CLIPS[next].motionReference;$('reference-source').href=CLIPS[next].motionReference?.url??'https://ludo.ai/tools/animation-presets';configureDefense();if(configureLoop&&CLIPS[next].loop!=null)$('loop').checked=CLIPS[next].loop;
 $('reference-presets').replaceChildren();for(const ref of CLIPS[next].motionReference?.presets??[]){const link=document.createElement('a');link.href=ref.url;link.textContent=ref.label+' ↗';link.target='_blank';link.rel='noopener noreferrer';$('reference-presets').append(link);}
 $('motion-note').textContent=CLIPS[next].note??'可慢放、逐个关键帧检查；关节底层可开关对照。';
 applyPlayback(createPlayback());playing=true;configureHits();
 document.querySelectorAll('.clip').forEach(b=>{b.classList.toggle('active',b.dataset.action===action);b.setAttribute('aria-pressed',String(b.dataset.action===action));});syncControls();
}
function configureDefense(){
 const c=CLIPS[action];$('defense-controls').hidden=!c.parryWindow;
 if(!c.parryWindow)return;for(const [id,range]of [['block-window',c.blockWindow],['parry-window',c.parryWindow]]){$(id).style.left=range[0]/c.duration*100+'%';$(id).style.width=(range[1]-range[0])/c.duration*100+'%';}
 $('incoming-marker').style.left=Number($('defense-timing').value)/c.duration*100+'%';
}
function resize(){const box=canvas.parentElement.getBoundingClientRect();W=box.width;H=box.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
new ResizeObserver(resize).observe(canvas.parentElement);
function scene(){
 if(checker){const cell=22;for(let y=0;y<H;y+=cell)for(let x=0;x<W;x+=cell){ctx.fillStyle=(x/cell+y/cell)%2?'#26384c':'#1c2a3c';ctx.fillRect(x,y,cell,cell);}return;}
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#09182e');sky.addColorStop(.6,'#09233b');sky.addColorStop(1,'#081224');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#40edff09';ctx.beginPath();ctx.arc(W*.23,H*.21,H*.13,0,Math.PI*2);ctx.fill();
 for(let n=0;n<13;n++){const x=n*W/12-15,h=45+((n*83)%150);ctx.fillStyle=n%2?'#08182b':'#0d2137';ctx.fillRect(x,H*.59-h,W/11,h);if(n%3!==1){ctx.fillStyle=n%2?'#e437a744':'#2adbed55';ctx.fillRect(x+W/40,H*.59-h+20,3,Math.min(h-20,60));}}
 const ground=H*.64;ctx.fillStyle='#09192b';ctx.fillRect(0,ground,W,H-ground);ctx.lineWidth=.7;ctx.strokeStyle='#2b749642';
 for(let x=-W;x<=W*2;x+=W/9){ctx.beginPath();ctx.moveTo(W*.5+(x-W*.5)*.1,ground);ctx.lineTo(x,H);ctx.stroke();}
 for(let n=0;n<9;n++){const y=ground+(H-ground)*((n/8)**1.8);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 ctx.save();ctx.shadowBlur=16;ctx.shadowColor='#32eaff';ctx.strokeStyle='#32eaff66';ctx.lineWidth=1.7;ctx.beginPath();ctx.ellipse(W*.4,H*.86,W*.245,H*.053,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 ctx.fillStyle='#33deee15';ctx.beginPath();ctx.ellipse(W*.4,H*.86,W*.245,H*.053,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#ff49ad22';ctx.beginPath();ctx.moveTo(0,H*.63);ctx.lineTo(W,H*.63);ctx.stroke();
}
let contact=null;
function target(scale,ground,originX,originY){if(checker)return;const x=originX+contact.x*scale,y=originY+contact.y*scale;ctx.save();ctx.translate(x,y);ctx.globalAlpha=impactAge<.24?.9:.45;ctx.strokeStyle=impactAge<.24?'#fff4ff':'#ff59bd';ctx.lineWidth=1.5;ctx.shadowBlur=12;ctx.shadowColor='#ff42b5';ctx.setLineDash([5,6]);ctx.beginPath();ctx.ellipse(0,0,34,67,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(-43,0);ctx.lineTo(43,0);ctx.moveTo(0,-77);ctx.lineTo(0,77);ctx.stroke();ctx.fillStyle='#f8a6d5';ctx.font='9px Rajdhani, sans-serif';ctx.textAlign='center';ctx.fillText(impactAge<.24?'CONTACT':'TARGET / 01',0,88);ctx.restore();}
function drawShield(nodes,amount){if(amount<=.001)return;const hand=nodes.find(n=>n.id==='leftHand').world,center=point(hand,180,-45);ctx.save();ctx.translate(center.x,center.y);ctx.scale((.42+amount*.58)*2.1,2.1);ctx.globalAlpha=amount;const grad=ctx.createRadialGradient(0,0,10,0,0,120);grad.addColorStop(0,'#45eaff05');grad.addColorStop(.75,'#45eaff12');grad.addColorStop(1,'#45eaff55');ctx.fillStyle=grad;ctx.strokeStyle='#83f7ff';ctx.shadowColor='#3edcff';ctx.shadowBlur=20;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,67,120,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.save();ctx.clip();ctx.strokeStyle='#a7f5ff55';ctx.lineWidth=.7;const r=15;for(let row=-5;row<6;row++)for(let col=-3;col<4;col++){const x=col*r*1.74+(row%2)*r*.87,y=row*r*1.5;ctx.beginPath();for(let j=0;j<6;j++){const a=(j*60+30)*Math.PI/180;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;j?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.stroke();}ctx.restore();ctx.strokeStyle='#e4ffffcc';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(-7,-4,58,110,0,Math.PI*.88,Math.PI*1.63);ctx.stroke();ctx.restore();}
function drawBones(nodes){const map=new Map(nodes.map(n=>[n.id,n]));ctx.save();ctx.lineWidth=1.8;ctx.strokeStyle='#ffe46a';ctx.fillStyle='#fff5b5';ctx.shadowColor='#000';ctx.shadowBlur=3;for(const node of nodes){if(!node.parent||node.id.includes('Pad'))continue;const parent=map.get(node.parent);ctx.beginPath();ctx.moveTo(parent.world.x,parent.world.y);ctx.lineTo(node.world.x,node.world.y);ctx.stroke();ctx.beginPath();ctx.arc(node.world.x,node.world.y,3.5,0,Math.PI*2);ctx.fill();}ctx.font='9px Rajdhani,sans-serif';for(const id of ['head','rightUpperArm','rightForearm','rightHand','rightShin','sword']){const n=map.get(id);ctx.fillText(id,n.world.x+7,n.world.y-5);}ctx.restore();}
function impact(){if(impactAge>.3)return;const strength=playback.lastHit?.strength??1;ctx.save();ctx.translate(contact.x,contact.y);ctx.scale(strength,strength);ctx.globalAlpha=Math.max(0,1-impactAge/.3);ctx.strokeStyle=playback.lastHit?.color??'#ecffff';ctx.shadowBlur=25;ctx.shadowColor='#47eaff';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-35,-100);ctx.quadraticCurveTo(80,0,25,100);ctx.stroke();ctx.lineWidth=4;for(let i=0;i<11;i++){const a=i*Math.PI*2/11,l=45+impactAge*280;ctx.strokeStyle=i%2?(playback.lastHit?.color??'#ff79d6'):'#8bffff';ctx.beginPath();ctx.moveTo(Math.cos(a)*l*.35,Math.sin(a)*l*.35);ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l);ctx.stroke();}ctx.restore();}
function currentPose(){const pose=sampleCombatPose(action,time,defenseContext());for(const [key,value]of Object.entries(offsets))pose[key]+=value;return pose;}
function render(){$('joint-repair-status').textContent=!layerEditor?.isEditing()&&$('joint-backings').checked?'6 处关节补全':'';$('combo-hud').hidden=layerEditor?.isEditing()||activeHits().length<2;$('pose-shortcuts').hidden=layerEditor?.isEditing()||!activeHits().length;ctx.clearRect(0,0,W,H);scene();if(!ready)return;const editing=layerEditor?.isEditing(),b=clipBounds[action],scale=editing?Math.min((W-35)/2150,(H-65)/1720):Math.min((W-80)/(b.maxX-b.minX),(H-120)/(b.maxY-b.minY)),ground=H*.9,originX=editing?W*.32:W/2-(b.minX+b.maxX)/2*scale,originY=editing?ground:H-50-b.maxY*scale;if(!layerEditor?.isEditing()&&contact)target(scale,ground,originX,originY);const pose=currentPose(),nodes=editing?solveRig(pose):visualRig(action,time,pose,defenseContext()).nodes;ctx.save();ctx.translate(originX,originY);ctx.scale(scale,scale);if(!editing){const options=clipPreviewOptions(action,motionPreviewOptions());if($('fx-enabled').checked&&(!CLIPS[action].requiresParry||defenseOutcome(action,defenseContext().incomingTime)?.result==='parry'))drawMovementTrail(ctx,images,action,time,options);}if(headMotion)images.head=headMotion.frame(ambientTime);drawCharacter(ctx,images,nodes,pose,clipPreviewOptions(action,motionPreviewOptions(),layerEditor?.isEditing()));if(!editing&&$('fx-enabled').checked){drawShield(nodes,pose.shield);drawCombatEffects(ctx,action,time,defenseContext(),pose);if(contact)impact();}if(bones)drawBones(nodes);ctx.restore();const demo=renderCombatDemo(editing);$('phase').textContent=editing?'图层调整 · '+layerEditor.selectedLabel():CLIPS[action].parryWindow?demo.status:phaseAt(action,time);}
function renderCombatDemo(editing){
 $('combat-demo').hidden=editing;if(editing)return;
 const width=combatCanvas.clientWidth,height=220,dpr=Math.min(devicePixelRatio||1,2);
 if(combatCanvas.width!==Math.round(width*dpr)||combatCanvas.height!==Math.round(height*dpr)){combatCanvas.width=Math.round(width*dpr);combatCanvas.height=Math.round(height*dpr);}
 combatCtx.setTransform(dpr,0,0,dpr,0,0);const result=drawCombatPreview(combatCtx,images,action,time,motionPreviewOptions(),defenseContext(),$('fx-enabled').checked,width,height);
 $('combat-status').textContent=result.status;$('target-status').textContent=result.enemyStatus;
 if(CLIPS[action].parryWindow)$('defense-result').textContent=result.status;return result;
}
function frame(now){
 const dt=Math.min((now-previous)/1000,.05);previous=now;
 if(ready&&playing){ambientTime+=dt*speed;const result=advancePlayback(action,playback,dt*speed,$('loop').checked,defenseContext());applyPlayback(result.state);if(playback.done)playing=false;syncControls();}
 render();frameCount++;frameElapsed+=dt;if(frameElapsed>.6){$('fps').textContent=Math.round(frameCount/frameElapsed)+' FPS';frameCount=0;frameElapsed=0;}requestAnimationFrame(frame);
}
for(const group of [...new Set(Object.values(CLIPS).map(c=>c.group))]){
 const optionGroup=document.createElement('optgroup');optionGroup.label=group;$('clip-quick').append(optionGroup);
 const heading=document.createElement('h3');heading.className='clip-group';heading.textContent=group;$('clip-list').append(heading);
 for(const [id,clip]of Object.entries(CLIPS).filter(([,c])=>c.group===group)){
  const option=document.createElement('option');option.value=id;option.textContent=clip.label;option.selected=id===action;optionGroup.append(option);
  const button=document.createElement('button');button.className='clip';button.dataset.action=id;button.setAttribute('aria-pressed',String(id===action));
  button.innerHTML=`<span class="clip-icon">${clip.icon}</span><span><b>${clip.label}</b><small>${clip.description}</small></span><em>${clip.duration.toFixed(2)}s</em>`;$('clip-list').append(button);
 }
}
$('clip-quick').addEventListener('change',e=>{document.getElementById('motion-tab').click();setAction(e.target.value);});
function seek(t){playing=false;applyPlayback(playbackAt(action,t,defenseContext()));syncControls();}
for(const button of document.querySelectorAll('[data-incoming]'))button.addEventListener('click',()=>{$('defense-timing').value=button.dataset.incoming;for(const b of document.querySelectorAll('[data-incoming]'))b.setAttribute('aria-pressed',String(b===button));configureDefense();configureHits();seek(0);});
for(const button of document.querySelectorAll('[data-pose-stage]'))button.addEventListener('click',()=>{const c=CLIPS[action],h=activeHits().at(-1)?.time??0,stages=c.poseStages??[Math.max(0,h-.12),h,Math.min(c.duration,h+.14)];seek(stages[Number(button.dataset.poseStage)]);});
$('defense-replay').addEventListener('click',()=>setAction(action));
$('defense-contact').addEventListener('click',()=>seek(Number($('defense-timing').value)));
$('key-prev').addEventListener('click',()=>{const keys=clipKeyTimes(action);seek([...keys].reverse().find(t=>t<time-.001)??0);});
$('key-next').addEventListener('click',()=>{const keys=clipKeyTimes(action);seek(keys.find(t=>t>time+.001)??DURATIONS[action]);});
$('key-pose').addEventListener('click',()=>seek(CLIPS[action].reviewTime));
for(const button of document.querySelectorAll('.clip'))button.addEventListener('click',()=>setAction(button.dataset.action));
$('play').addEventListener('click',()=>{if(time>=DURATIONS[action])applyPlayback(createPlayback());playing=!playing;syncControls();});$('restart').addEventListener('click',()=>setAction(action,false));$('speed').addEventListener('change',e=>speed=Number(e.target.value));$('timeline').addEventListener('input',e=>{seek(Number(e.target.value)/1000);});$('bones').addEventListener('click',()=>{bones=!bones;$('bones').setAttribute('aria-pressed',String(bones));$('bones').textContent=bones?'◇ 隐藏骨骼':'◇ 显示骨骼';});$('background').addEventListener('click',()=>{checker=!checker;$('background').setAttribute('aria-pressed',String(checker));});
const jointNames={body:'腰部旋转',frontArm:'持刀侧 · 肩关节',frontElbow:'持刀侧 · 肘关节',weapon:'持刀侧 · 手腕',frontKnee:'前腿 · 膝关节'};
for(const [key,name]of Object.entries(jointNames)){const row=document.createElement('div');row.className='joint-control';row.innerHTML=`<label for="joint-${key}">${name}<output id="value-${key}">0°</output></label><input id="joint-${key}" type="range" min="-50" max="50" value="0" step="1" aria-label="${name}角度偏移">`;row.querySelector('input').addEventListener('input',e=>{offsets[key]=Number(e.target.value);$('value-'+key).textContent=(offsets[key]>0?'+':'')+offsets[key]+'°';playing=false;syncControls();});$('joint-controls').append(row);}
$('reset-offsets').addEventListener('click',()=>{for(const key of Object.keys(offsets)){offsets[key]=0;$('joint-'+key).value='0';$('value-'+key).textContent='0°';}showToast('关节微调已重置');});
$('export').addEventListener('click',()=>{const layerState=layerEditor.getState(),rank=new Map(layerState.layerOrder.map((id,i)=>[id,layerState.layerOrder.length-1-i]));const data={format:'neon-circuit-original-rig',version:5,character:'ronin',orderDirection:'front-to-back',...layerState,assetVersion,assets:assetBases[assetVersion]??null,assetSources:Object.fromEntries(Object.keys(partNames).map(id=>[id,assetBases[layerState.repairedLayers.includes(id)?'repaired':'raw']+id+'.png'])),skeleton:solveRig(samplePose('idle',0)).map(({world,...node})=>node.part?{...node,z:rank.get(node.part)}:node),jointBackingsEnabled:$('joint-backings').checked,jointBackingSources:Object.fromEntries(jointRepairParts.map(id=>[id,assetBases.repaired+id+'.png'])),offsets:{...offsets},animations:animationData()};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ronin-skeleton-animations.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('已导出骨骼、动作、关节微调和图层顺序');});
layerEditor=createLayerEditor({onEdit:()=>{playing=false;syncControls();},onMessage:showToast,onSourcesChange:()=>{if(ready)applyPartSources();}});
function applyPartSources(){
 const repaired=layerEditor.getState().repairedLayers,count=repaired.length;assetVersion=count===0?'raw':count===PARTS.length?'repaired':'mixed';
 for(const name of Object.keys(partNames))images[name]=imageSets[repaired.includes(name)?'repaired':'raw'][name];
 headMotion=headMotions[repaired.includes('head')?'repaired':'raw'];$('asset-version').value=assetVersion;
 $('asset-caption').textContent=assetVersion==='raw'?'ORIGINAL CUTOUTS / UNREPAIRED':assetVersion==='repaired'?'REPAIRED SURFACES / JOINT BACKING':'MIXED CUTOUTS / INDIVIDUAL SOURCES';
 $('source-version-label').textContent=assetVersion==='raw'?'未补绘原图':assetVersion==='repaired'?'补绘版':'按部位混合';
 $('source-note-title').textContent=assetVersion==='mixed'?'按部位混合切片':assetVersion==='raw'?'未补绘的原始切片':'补绘后的部件';
 $('source-note').textContent='当前 '+count+' 个部位使用补绘，'+(PARTS.length-count)+' 个部位使用原图。可用图层旁的“原 / 补”逐个调整。';
 $('bone-count').textContent=solveRig(samplePose('idle',0)).length+' 骨骼 · '+count+' 补绘 / '+(PARTS.length-count)+' 原图';
 $('asset-list').replaceChildren();
 for(const name of Object.keys(partNames)){const mode=repaired.includes(name)?'repaired':'raw',a=document.createElement('a');a.className='asset';a.href=imageSets[mode][name].src;a.download=name+'.png';a.innerHTML='<img src="'+a.href+'" alt="'+partNames[name]+'透明部件"><span>'+partNames[name]+' · '+(mode==='repaired'?'补':'原')+'</span>';$('asset-list').append(a);}
}
$('asset-version').addEventListener('change',e=>{if(!ready||e.target.value==='mixed')return;layerEditor.setAllRepaired(e.target.value==='repaired');showToast('已切换至'+(e.target.value==='raw'?'全部未补绘原图':'全部补绘版'));});

try{
 await Promise.all(Object.keys(imageSets).flatMap(version=>Object.keys(partNames).map(async name=>{imageSets[version][name]=await loadImage(assetBases[version]+name+'.png');})));
 for(const version of Object.keys(imageSets))headMotions[version]=createHeadMotion(imageSets[version].head,(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c});
 applyPartSources();ready=true;document.querySelectorAll('.clip').forEach(b=>b.classList.toggle('active',b.dataset.action===action));$('loading').hidden=true;
}catch(error){$('loading').textContent=error.message;}

const requestedClip=new URLSearchParams(location.search).get('clip');if(ready&&CLIPS[requestedClip]){setAction(requestedClip);$('motion-tab').click();}
resize();syncControls();requestAnimationFrame(frame);
