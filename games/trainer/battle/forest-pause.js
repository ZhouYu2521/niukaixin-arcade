const actions=[
 ['resume','继续游戏'],['settings','设置'],['atlas','进化图鉴'],
 ['restart','重新开始'],['menu','返回主菜单'],['surrender','投降']
];
const clockText=seconds=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,Math.floor(seconds)%60]
 .map(value=>String(value).padStart(2,'0')).join(':');

export function createPauseMenu({elapsed,battleActive,change,settled,restart,toMenu,surrender}){
 const dialog=document.createElement('dialog');
 dialog.id='forest-pause';dialog.setAttribute('aria-labelledby','pause-title');
 document.body.append(dialog);
 let pausedAt,pausedTime=0,opening=0,page='main',cancelConfirm,atlasOpener;
 const now=()=> (pausedAt??performance.now())-pausedTime;
 const active=()=>pausedAt!==undefined;
 function resumeClock(){
   if(!active())return;
   pausedTime+=performance.now()-pausedAt;pausedAt=undefined;opening++;settled(false);change(false);
 }
 function close(){
   dialog.close();resumeClock();
   if(page==='direct-atlas'){
     dialog.replaceChildren();atlasOpener?.focus({preventScroll:true});atlasOpener=undefined;
   }
 }
 function open(){
   if(active())return;
   showMain();dialog.showModal();pausedAt=performance.now();change(true);
   const version=++opening;
   const drop=dialog.getAnimations().find(a=>a.animationName==='pause-drop');
   const landed=()=>{if(version===opening&&dialog.open)settled(true)};
   if(drop)drop.finished.then(landed,()=>{});else landed();
 }
 function openAtlas(opener){
   if(active())return;
   atlasOpener=opener;showAtlas(true);dialog.showModal();pausedAt=performance.now();change(true);
 }
 function header(title,detail=''){
   return '<header class="pause-rail"><h1 id="pause-title">'+title+'</h1>'+detail+'</header>';
 }
 function showMain(focusAction='resume'){
   cancelConfirm=undefined;
   page='main';dialog.classList.remove('pause-atlas','direct-atlas');
   dialog.innerHTML=header('暂停','<span class="pause-clock">游玩时间 <output>'+clockText(elapsed())+'</output></span>')+`
     <nav class="pause-actions" aria-label="暂停操作">${actions.map(([id,label])=>
       '<button type="button" data-action="'+id+'"'+(id==='resume'?' autofocus':'')+'>'+label+'</button>').join('')}</nav>
     <details class="pause-credits"><summary>制作人员</summary>
       <dl><dt>原作参考</dt><dd>Min Kim / Optima Arch</dd>
       <dt>宝可梦动作</dt><dd>PMD SpriteCollab</dd>
       <dt>道具图标</dt><dd>PokéAPI</dd></dl>
     </details>`;
   const handlers={resume:close,restart:()=>confirm('restart'),settings:showSettings,menu:()=>confirm('menu'),atlas:()=>showAtlas(false),surrender:()=>confirm('surrender')};
   for(const button of dialog.querySelectorAll('[data-action]'))button.onclick=handlers[button.dataset.action];
   if(dialog.open)dialog.querySelector('[data-action="'+focusAction+'"]').focus();
 }
 function confirm(action){
   page='confirm';
   const locked=action==='menu'&&battleActive();
   const title=action==='surrender'?'投降并立即结算本局奖励？':locked?'战斗中无法返回主菜单。':action==='menu'?'返回主菜单？':'重新开始游戏？';
   dialog.innerHTML=header(actions.find(([id])=>id===action)[1])+`<section class="pause-confirm">
     <h2>${title}</h2>
     ${action==='restart'?'<p>本局进度将由新一局替换。</p>':''}
     <p class="pause-error" role="status"></p>
     <footer><button type="button" autofocus>${locked?'确定':'取消'}</button>
     ${locked?'':'<button type="button" data-confirm>'+actions.find(([id])=>id===action)[1]+'</button>'}</footer></section>`;
   const back=dialog.querySelector('[autofocus]'),yes=dialog.querySelector('[data-confirm]');
   const paper=dialog.querySelector('.pause-confirm');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let y=370,velocity=0,target=253,last=performance.now(),frame;
   function move(now){
     frame=undefined;
     if(!paper.isConnected)return;
     const dt=Math.min((now-last)/1000,1/30);last=now;
     velocity=Math.max(-2000,Math.min(2000,velocity+((target-y)*90-12*velocity)*dt));
     y+=velocity*dt;
     if(target===370&&y>=359){showMain(action);return}
     if(Math.abs(velocity)<.02&&Math.abs(target-y)<.5){paper.style.translate='';return}
     paper.style.translate='0 '+((y-253)/117*100)+'%';
     frame=requestAnimationFrame(move);
   }
   if(!reduced.matches){paper.style.translate='0 100%';frame=requestAnimationFrame(move)}
   cancelConfirm=()=>{
     if(target===370)return;
     target=370;paper.inert=true;
     if(reduced.matches){showMain(action);return}
     if(frame===undefined){last=performance.now();frame=requestAnimationFrame(move)}
   };
   back.onclick=cancelConfirm;back.focus({preventScroll:true});
   if(yes)yes.onclick=()=>{
     const result=action==='surrender'?surrender():action==='menu'?toMenu():restart();
     if(result)dialog.querySelector('.pause-error').textContent=result;
   };
 }
 function showSettings(){
   page='settings';
   dialog.innerHTML=header('设置')+`<section class="pause-settings">
     <div class="pause-setting"><span>显示模式</span><button type="button" data-fullscreen></button></div>
     <label class="pause-setting">屏幕震动 <input type="checkbox" data-shake></label>
     ${['背景音乐','其他音效','战斗音效'].map((name,index)=>`<label class="pause-setting">${name}<span><input type="range" min="0" max="100" data-volume="${index}"><output></output></span></label>`).join('')}
     <footer><button type="button" autofocus>返回暂停</button></footer>
   </section>`;
   const fullscreen=dialog.querySelector('[data-fullscreen]'),
     shake=dialog.querySelector('[data-shake]');
   const viewMode=()=>{fullscreen.textContent=document.fullscreenElement?'退出全屏':'进入全屏'};
   viewMode();fullscreen.disabled=!document.fullscreenEnabled;
   fullscreen.onclick=async()=>{
     try{
       if(document.fullscreenElement)await document.exitFullscreen();
       else await document.documentElement.requestFullscreen();
       viewMode();
     }catch{fullscreen.textContent='全屏不可用'}
   };
   try{
     shake.checked=localStorage.getItem('dugou.shake')!=='false';
   }catch{shake.checked=true}
   for(const input of dialog.querySelectorAll('[data-volume]')){
     const key='dugou.volume.'+input.dataset.volume;
     input.value=localStorage.getItem(key)??100;
     const update=()=>input.nextElementSibling.value=input.value+'%';
     update();input.oninput=()=>{localStorage.setItem(key,input.value);update()};
   }
   shake.onchange=()=>{try{localStorage.setItem('dugou.shake',String(shake.checked))}catch{}};
   const back=dialog.querySelector('[autofocus]');back.onclick=()=>showMain('settings');back.focus();
 }
 function showAtlas(direct){
   page=direct?'direct-atlas':'atlas';dialog.classList.add('pause-atlas');
   dialog.classList.toggle('direct-atlas',direct);
   dialog.innerHTML=header('进化图鉴')+'<button class="pause-atlas-back" type="button"></button>';
   const back=dialog.querySelector('button');back.textContent=direct?'关闭图鉴':'返回暂停';back.onclick=escape;back.autofocus=true;back.focus();
   const frame=document.createElement('iframe');frame.title='宝可梦进化图鉴';frame.src='../atlas/';
   frame.onload=()=>frame.contentDocument?.addEventListener('keydown',atlasKeyDown);
   dialog.append(frame);
 }
 function atlasKeyDown(event){
   if(!dialog.open||(page!=='direct-atlas'&&page!=='atlas')||event.defaultPrevented||event.isComposing)return;
   if(event.key!=='Escape'){
     if(event.code!=='KeyC'||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
     if(event.target.isContentEditable||event.target.closest?.('input,textarea,select'))return;
   }
   event.preventDefault();event.stopPropagation();
   if(!event.repeat)escape();
 }
 dialog.addEventListener('keydown',atlasKeyDown);
 function escape(){
   if(page==='confirm')cancelConfirm?.();
   else if(page==='atlas')showMain('atlas');
   else close();
 }
 dialog.addEventListener('cancel',event=>{event.preventDefault();escape()});
 dialog.addEventListener('close',()=>{if(!dialog.open)resumeClock()});
 return {open,openAtlas,active,now,escape};
}
