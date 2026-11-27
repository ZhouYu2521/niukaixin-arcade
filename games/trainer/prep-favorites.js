import {bonuses,favoriteCandidates,saveForestFavorite} from './upgrades.js';

let catalog;
const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
function button(label,act){
  const b=el('button',label);b.type='button';b.onclick=act;return b;
}
function icon(core){
  const img=new Image();img.src='original/'+core.icon;img.alt='';return img;
}

export function favoritesPanel(){
  const panel=el('section'),slots=el('div'),status=el('p');
  panel.className='prep-favorites';slots.className='favorite-slots';status.setAttribute('role','status');
  panel.append(el('h3','核心收藏'),slots,status);
  const hint='点击空位选择核心；点击已有收藏开关加权，右键更换。';
  function draw(focus){
    status.textContent=hint;
    slots.replaceChildren();
    const prefs=bonuses();
    prefs.getCoreFavorites().forEach((key,i)=>{
      const slot=i+1,on=prefs.isCoreFavoriteOn(slot),core=catalog.cores.find(c=>c.key===key);
      const name=core?.zhName||'空位';
      const b=button('',()=>{
        if(!key){pick(slot,key,b);return}
        if(saveForestFavorite(slot,key,!on))draw(slot);
        else status.textContent='收藏设置保存失败，请重试';
      });
      const face=el('span');face.className='favorite-face';
      if(core){
        face.append(icon(core),el('small',on?'开启':'关闭'));
        b.onpointerenter=b.onfocus=()=>{status.textContent=name+'　'+core.zhDesc};
        b.onpointerleave=b.onblur=()=>{status.textContent=hint};
      }
      b.append(face,el('span',name));b.setAttribute('aria-label','收藏位 '+slot+'，'+name);
      if(key)b.setAttribute('aria-pressed',String(on));
      const edit=e=>{e.preventDefault();pick(slot,key,b)};
      b.oncontextmenu=edit;b.onkeydown=e=>{if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))edit(e)};
      slots.append(b);if(focus===slot)b.focus();
    });

  }
  function pick(slot,key,trigger){
    if(panel.querySelector('dialog'))return;
    const candidates=favoriteCandidates(catalog);
    const dialog=el('dialog'),grid=el('div'),info=el('p'),actions=el('div');
    dialog.className='favorite-picker';dialog.setAttribute('aria-label','选择收藏核心');grid.className='favorite-grid';
    let page=Math.max(0,Math.floor(candidates.findIndex(c=>c.key===key)/12)),changed=false;
    const saved=bonuses().getCoreFavorites();
    function render(){
      grid.replaceChildren();actions.replaceChildren();
      info.textContent=candidates.length?'选择已收藏的核心可移除收藏。':'尚无可收藏的核心。先在战场三选一中取得核心。';
      for(const core of candidates.slice(page*12,page*12+12)){
        const b=button('',()=>{
          if(!saveForestFavorite(slot,key===core.key?undefined:core.key)){info.textContent='收藏设置保存失败，请重试';return}
          changed=true;dialog.close();dialog.remove();draw(slot);
        });
        b.setAttribute('aria-label',core.zhName);b.append(icon(core));b.setAttribute('aria-pressed',String(core.key===key));
        b.onpointerenter=b.onfocus=()=>{info.textContent=core.zhName+'　'+core.zhDesc+'　'+(key===core.key?'点击移除收藏':saved.includes(core.key)?'点击交换收藏位':'点击收藏')};grid.append(b);
      }
      if(candidates.length>12){
        for(const [label,step] of [['上一页',-1],['下一页',1]]){
          const b=button(label,()=>{page+=step;render();grid.firstElementChild?.focus()});
          b.className=step<0?'prev':'next';b.setAttribute('aria-label',label);
          if(step>0)actions.append(el('span',(page+1)+' / '+Math.ceil(candidates.length/12)));
          b.disabled=page+step<0||(page+step)*12>=candidates.length;actions.append(b);
        }
      }
      actions.append(button('返回',()=>dialog.close()));
    }
    dialog.oncontextmenu=e=>{e.preventDefault();dialog.close()};
    let startedOutside=false;
    const outside=e=>{
      const r=dialog.getBoundingClientRect();
      return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);
    };
    dialog.onpointerdown=e=>{startedOutside=e.button===0&&outside(e)};
    dialog.onpointerup=e=>{if(e.button===0&&startedOutside&&outside(e))dialog.close();startedOutside=false};
    dialog.onclose=()=>{dialog.remove();if(!changed)trigger.focus()};
    render();dialog.append(el('h3','选择收藏核心'),grid,info,actions);panel.append(dialog);dialog.showModal();
  }
  async function load(){
    try{
      if(!catalog){
        const res=await fetch('data/shop-core.json');if(!res.ok)throw Error();
        catalog=await res.json();
      }
      draw();
    }catch{status.replaceChildren('核心资料加载失败 ',button('重试',load))}
  }
  load();return panel;
}
