import {PARTS} from './original-rig-parts.js';
import {DEFAULT_LAYER_ORDER,normalizeLayers,moveLayer,dropLayer,layerFile,parseLayerFile} from './rig-layers.js';

const STORAGE_KEY='neon-circuit:ronin:layers:v1';
const labels=Object.fromEntries(PARTS.map(p=>[p.id,p.label]));

export function createLayerEditor({onEdit=()=>{},onMessage=()=>{},onSourcesChange=()=>{}}={}) {
 const $=id=>document.getElementById(id),list=$('layer-list');
 let state=normalizeLayers(),selected='head',panel='layers',dragged=null,pointerDrag=null;
 try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){state=normalizeLayers(JSON.parse(saved));$('layer-save-status').textContent='已恢复上次保存的顺序';}}catch{$('layer-save-status').textContent='无法读取本地记录，可导入 JSON 恢复';}

 function save(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(layerFile(state)));$('layer-save-status').textContent='已自动保存在此浏览器';}
  catch{$('layer-save-status').textContent='无法自动保存，请导出 JSON 备份';}
 }
 function select(id){selected=id;for(const row of list.children){const active=row.dataset.layer===id;row.classList.toggle('selected',active);row.querySelector('.layer-select').setAttribute('aria-pressed',String(active));}onEdit();}
 function update(focusAction){
  const scroll=list.scrollTop;
  list.replaceChildren(...state.layerOrder.map((id,index)=>{
   const hidden=state.hiddenLayers.includes(id),repaired=state.repairedLayers.includes(id),assetBase=repaired?'assets/original-rig/':'assets/original-rig-raw/',row=document.createElement('div');
   row.className='layer-row'+(selected===id?' selected':'')+(hidden?' is-hidden':'');row.dataset.layer=id;
   row.innerHTML=`<span class="layer-handle" draggable="false" title="拖动${labels[id]}排序" aria-hidden="true">⠿</span><button class="layer-select" data-action="select" aria-label="选中${labels[id]}" aria-pressed="${selected===id}"><img src="${assetBase}${id}.png" alt="" draggable="false"><span>${labels[id]}</span></button><button class="layer-source" data-action="source" aria-label="${labels[id]}切换为${repaired?'未补绘原图':'补绘版'}" aria-pressed="${repaired}" title="当前${repaired?'补绘版':'未补绘原图'}，点击切换">${repaired?'补':'原'}</button><button class="layer-step" data-action="up" aria-label="${labels[id]}上移一层" title="上移一层" ${index===0?'disabled':''}>↑</button><button class="layer-step" data-action="down" aria-label="${labels[id]}下移一层" title="下移一层" ${index===state.layerOrder.length-1?'disabled':''}>↓</button><button class="layer-visibility" data-action="visibility" aria-label="${hidden?'显示':'隐藏'}${labels[id]}" aria-pressed="${!hidden}" title="${hidden?'显示':'隐藏'}此图层">${hidden?'—':'◉'}</button>`;
   return row;
  }));
  list.scrollTop=scroll;
  if(focusAction){const row=[...list.children].find(r=>r.dataset.layer===selected);let button=row?.querySelector(`[data-action="${focusAction}"]`);if(button?.disabled)button=row.querySelector('.layer-select');button?.focus({preventScroll:true});row?.scrollIntoView({block:'nearest'});}
 }
 function commit(order,focusAction){state.layerOrder=order;save();update(focusAction);onEdit();}
 list.addEventListener('click',e=>{
  const button=e.target.closest('button'),row=e.target.closest('[data-layer]');if(!button||!row)return;
  const id=row.dataset.layer,action=button.dataset.action;selected=id;
  if(action==='up'||action==='down'){const index=state.layerOrder.indexOf(id);commit(moveLayer(state.layerOrder,id,index+(action==='up'?-1:1)),action);}
  else if(action==='visibility'){state.hiddenLayers=state.hiddenLayers.includes(id)?state.hiddenLayers.filter(v=>v!==id):[...state.hiddenLayers,id];save();update('visibility');onEdit();}
  else if(action==='source'){state.repairedLayers=state.repairedLayers.includes(id)?state.repairedLayers.filter(v=>v!==id):[...state.repairedLayers,id];save();update('source');onEdit();onSourcesChange();}
  else select(id);
 });
 list.addEventListener('keydown',e=>{
  if(!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;
  const row=e.target.closest('[data-layer]');if(!row)return;e.preventDefault();selected=row.dataset.layer;
  commit(moveLayer(state.layerOrder,selected,state.layerOrder.indexOf(selected)+(e.key==='ArrowUp'?-1:1)),'select');
 });
 function clearDrop(){for(const row of list.children)row.classList.remove('drop-before','drop-after');}
 function dropTarget(e){
  const box=list.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return null;
  const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-layer]');
  if(!row||!list.contains(row))return null;const r=row.getBoundingClientRect();
  return {row,id:row.dataset.layer,after:e.clientY>r.top+r.height/2};
 }
 list.addEventListener('pointerdown',e=>{
  const handle=e.target.closest('.layer-handle');if(!handle||e.button!==0)return;
  e.preventDefault();handle.setPointerCapture(e.pointerId);
  pointerDrag={handle,id:handle.closest('[data-layer]').dataset.layer,x:e.clientX,y:e.clientY,pointerId:e.pointerId};
 });
 list.addEventListener('pointermove',e=>{
  if(!pointerDrag||pointerDrag.pointerId!==e.pointerId)return;
  if(!dragged&&Math.hypot(e.clientX-pointerDrag.x,e.clientY-pointerDrag.y)<4)return;
  if(!dragged){dragged=pointerDrag.id;select(dragged);pointerDrag.handle.closest('[data-layer]').classList.add('dragging');}
  clearDrop();const target=dropTarget(e);if(target&&target.id!==dragged)target.row.classList.add(target.after?'drop-after':'drop-before');
  const box=list.getBoundingClientRect();if(e.clientY<box.top+35)list.scrollTop-=12;else if(e.clientY>box.bottom-35)list.scrollTop+=12;
 });
 function finishDrag(e,cancel=false){
  if(!pointerDrag||pointerDrag.pointerId!==e.pointerId)return;
  const target=dropTarget(e),id=dragged,handle=pointerDrag.handle;
  pointerDrag=null;dragged=null;if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);
  clearDrop();for(const row of list.children)row.classList.remove('dragging');
  if(id&&target&&!cancel)commit(dropLayer(state.layerOrder,id,target.id,target.after));
 }
 list.addEventListener('pointerup',e=>finishDrag(e));
 list.addEventListener('pointercancel',e=>finishDrag(e,true));

 function setPanel(next){panel=next;for(const name of ['layers','motion']){const active=name===panel;$(`${name}-tab`).setAttribute('aria-selected',String(active));$(`${name}-tab`).tabIndex=active?0:-1;$(`${name}-panel`).hidden=!active;}if(panel==='layers')onEdit();}
 for(const name of ['layers','motion']){
  $(`${name}-tab`).addEventListener('click',()=>setPanel(name));
  $(`${name}-tab`).addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?'layers':e.key==='End'?'motion':panel==='layers'?'motion':'layers';setPanel(next);$(`${next}-tab`).focus();}});
 }
 $('layer-solo').addEventListener('change',onEdit);
 $('layers-reset').addEventListener('click',()=>{commit([...DEFAULT_LAYER_ORDER]);onMessage('已恢复默认图层顺序');});
 $('layers-export').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(layerFile(state),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='ronin-layer-order.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);onMessage('已导出图层顺序和显示状态');
 });
 $('layers-import').addEventListener('click',()=>$('layers-file').click());
 $('layers-file').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{if(file.size>200000)throw Error('图层顺序文件过大，请选择导出的 JSON');state=parseLayerFile(JSON.parse(await file.text()));save();update();onEdit();onSourcesChange();onMessage('已导入图层顺序、原补选择和显示状态');}
  catch(error){onMessage(error instanceof SyntaxError?'文件内容不是有效的 JSON':error.message);}
  finally{e.target.value='';}
 });
 update();
 return {
  getState:()=>normalizeLayers(state),
  setAllRepaired:repaired=>{state.repairedLayers=repaired?[...DEFAULT_LAYER_ORDER]:[];save();update();onEdit();onSourcesChange();},
  isEditing:()=>panel==='layers',
  selectedLabel:()=>labels[selected],
  previewOptions:()=>({layerOrder:state.layerOrder,hiddenLayers:panel==='layers'&&$('layer-solo').checked?DEFAULT_LAYER_ORDER.filter(id=>id!==selected):state.hiddenLayers,selectedPart:panel==='layers'?selected:undefined})
 };
}
