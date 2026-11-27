'use strict';
const stage = document.getElementById('camp');
const panel = document.getElementById('panel');
const content = document.getElementById('content');
const byId = Object.fromEntries(layers.map(layer => [layer.id, layer]));
const screenBox = {x:0,y:0,w:1672,h:941};
function place(node, rect, parent=screenBox) {
  for (const [key,value] of Object.entries({x:(rect.x-parent.x)/parent.w,y:(rect.y-parent.y)/parent.h,w:rect.w/parent.w,h:rect.h/parent.h})) node.style.setProperty('--'+key,100*value+'%');
}
function menuKey(parent,id,label,item){
 const button=document.createElement('button');
 button.type='button';button.dataset.action=id;
 const face=document.createElement('span');face.className='button-face';
 if(item){
   const icon=new Image();icon.alt='';icon.src='atlas/item-icons/'+item+'.png';face.append(icon);
 }
 face.append(document.createTextNode(label));button.append(face);
 button.onclick=()=>openPanel(id,label);parent.append(button);
}
for(const id of ['title','version'])place(document.getElementById(id),byId[id]);
for(const [id,label] of [['start','开始游戏'],['settings','设置'],['exit','退出']])
 menuKey(document.getElementById('frame'),id,label);
for(const [id,label,item] of [['upgrade','升级','rare-candy'],['dex','图鉴','pal-pad'],['achievement','成就','medal-box']])
 menuKey(document.getElementById('shortcuts'),id,label,item);
for(const [id,label] of [['updates','更新说明'],['controls','控制说明']])
 menuKey(document.getElementById('help'),id,label);
function settings(){
 const html=['BGM','其他音效','战斗音效'].map((n,i)=>'<label class="setting">'+n+'<output></output><input type="range" min="0" max="100" data-volume="'+i+'"></label>').join('');
 content.innerHTML = `
   <div class="settings-list" tabindex="0" role="region" aria-label="设置列表">
     <div class="setting">显示模式<button id="fullscreen"></button></div>
     <div class="setting">垂直同步<span>由浏览器管理</span></div>
     <label class="setting">帧率上限<select data-pref="fps"><option>无限制</option><option>30 FPS</option><option>60 FPS</option><option>120 FPS</option></select></label>
     <label class="setting">屏幕震动<input type="checkbox" data-pref="shake" checked></label>
     ${html}
     <details><summary>操作设置</summary><p>${messages.controls}</p></details>
   </div>`;
 for (const field of content.querySelectorAll('[data-pref]')) {
   const key = 'dugou.' + field.dataset.pref;
   try {
     const saved = localStorage.getItem(key);
     if (saved !== null) {
       if (field.type === 'checkbox') field.checked = saved === 'true';
       else if ([...field.options].some(option => option.value === saved)) field.value = saved;
     }
   } catch {}
   field.onchange = () => {
     try { localStorage.setItem(key, field.type === 'checkbox' ? field.checked : field.value); } catch {}
   };
 }
 const fs=document.getElementById('fullscreen');
 function update(){fs.textContent=document.fullscreenElement?'退出全屏':'进入全屏';}
 update();fs.disabled=!document.fullscreenEnabled;
 fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{fs.textContent='此浏览器限制全屏';}};
 document.addEventListener('fullscreenchange',update);panel.addEventListener('close',()=>document.removeEventListener('fullscreenchange',update),{once:true});
 for(const input of content.querySelectorAll('input[data-volume]')){
  const key='dugou.volume.'+input.dataset.volume;let value='100';
  try{value=localStorage.getItem(key)??value;}catch{}
  input.value=value;const output=input.previousElementSibling;
  output.value=input.value+'%';input.oninput=()=>{output.value=input.value+'%';try{localStorage.setItem(key,input.value);}catch{}};
 }
}
const messages={controls:'键鼠：Tab 切换、Enter 确认、Esc 返回。战场：点击摇杆抽取，点击列键微调，拖动宝可梦布阵。手柄：方向键或左摇杆选择，A 确认，B 返回；选中队员后右摇杆布阵，选中机身核心后 X 打开操作。',updates:'v0.1　黄昏营地主页上线，加入进化图鉴、显示模式和音量偏好设置。'};
function openPanel(id,label){
 if(id==='upgrade'){location.assign('upgrade.html');return;}
 if(id==='start'){location.assign('selection.html');return;}
 panel.classList.toggle('settings-panel',id==='settings');
 panel.classList.toggle('atlas',id==='dex');panel.querySelector('h2').textContent=label;content.replaceChildren();
 if(id==='dex'){
  const frame=document.createElement('iframe');frame.title='宝可梦进化图鉴';frame.src='atlas/index.html';
  frame.addEventListener('load',()=>frame.contentDocument?.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||event.isComposing)return;
   event.preventDefault();if(!event.repeat)closePanel();
  }));
  content.append(frame);
 }
 else if(id==='achievement')import('./achievements.js').then(module=>{if(panel.open&&panel.querySelector('h2').textContent===label)module.showAchievements(content)});
 else if(id==='controls'){
  content.textContent=messages.controls;
  const restore=document.createElement('button');restore.textContent='重新开启战场引导';
  restore.onclick=()=>{localStorage.removeItem('dugou.fieldGuide.v1');restore.textContent='下次进入森林时显示引导';restore.disabled=true};
  content.append(document.createElement('p'),restore);
 }
 else if(id==='settings')settings();
 else if(id==='exit'){content.innerHTML='<p>退出营地主页？</p><button>退出</button>';content.querySelector('button').onclick=()=>{document.body.classList.add('resting');stage.inert=true;panel.querySelector('h2').textContent='已退出营地';content.innerHTML='<button>返回营地</button>';content.firstElementChild.onclick=()=>panel.close();content.firstElementChild.focus();};}
 else content.textContent=messages[id];
 panel.showModal();
}
panel.setAttribute('aria-labelledby','dialog-title');panel.querySelector('h2').id='dialog-title';
function closePanel() {
 if (panel.classList.contains('closing')) return;
 panel.classList.add('closing');
 const leave = panel.getAnimations().find(animation => animation.animationName === 'settings-leave');
 if (leave) leave.finished.then(() => panel.close(), () => panel.close());
 else panel.close();
}
document.getElementById('back').onclick=closePanel;
panel.addEventListener('cancel',event=>{event.preventDefault();closePanel();});
panel.addEventListener('close',()=>{panel.classList.remove('closing');stage.inert=false;document.body.classList.remove('resting');content.replaceChildren();});
