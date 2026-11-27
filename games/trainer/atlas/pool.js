(() => {
  const el=id=>document.getElementById(id);
  const {reels,steps}=reelDexData;
  const labels={water:'水',fire:'火',grass:'草',flying:'飞行',psychic:'超能力',dragon:'龙',ditto:'Joker'};
  const mons=new Map(species.filter(p=>p.id<=151).map(p=>[p.id,p]));
  const children=new Set(Object.values(steps).flatMap(step=>step.slice(1)));
  const roots=[...mons.values()].filter(p=>!children.has(p.id));
  const types=[...new Set([...mons.values()].flatMap(p=>p.types))];
  const byType=Object.fromEntries(types.map(type=>[type,roots.filter(p=>p.types.includes(type)).map(p=>p.id)]));
  const sources=new Map(Object.entries(reels).flatMap(([key,ids])=>ids.map(id=>[id,labels[key]])));
  const bands=[...gradeBands,{name:'特殊',key:'special'}];
  const grade=id=>id===132?bands.at(-1):gradeDetails.get(id).band;
  const matchesBaby=p=>p.id!==132&&!p.parent&&statTotal(p)<400;
  let mode='active';
  for(const band of bands)el('quality').add(new Option(band.name,band.name));
  function paths(id){
    const step=steps[id];
    if(!step)return [[id]];
    return step.slice(1).flatMap(target=>paths(target).map(path=>[id,...path]));
  }
  function textNode(tag,className,value){
    const n=document.createElement(tag);n.className=className;n.textContent=value;return n;
  }
  function portrait(id){
    const p=mons.get(id),band=grade(id);
    const a=document.createElement('a');
    a.className='pool-mon rank-'+(band.key??band.slots);
    a.href='index.html#'+id;
    const img=document.createElement('img');img.src='sprites/'+id+'.png';img.alt='';img.loading='lazy';
    const name=document.createElement('span');
    const displayName=matchesBaby(p)?p.name+'（宝宝）':p.name;
    name.append(textNode('strong','',displayName),textNode('small','','#'+String(id).padStart(3,'0')+' · '+band.name));
    if(id===132)name.append(textNode('small','','流派：复制友方／复制敌方'));
    a.append(img,name);return a;
  }
  function render(){
    const query=el('query').value.trim().replace(/^#/,'');
    const quality=el('quality').value;
    const groups=mode==='active'?reels:byType;
    const list=document.createDocumentFragment(),found=new Set(),evolved=new Set();
    for(const [key,ids] of Object.entries(groups)){
      if(el('group').value&&el('group').value!==key)continue;
      const section=textNode('section','pool-group','');
      section.append(textNode('h2','',mode==='active'?labels[key]+'转轴':key+'属性'));
      for(const id of [...ids].sort((a,b)=>a-b)){
        if(el('baby').checked&&!matchesBaby(mons.get(id)))continue;
        if(quality&&grade(id).name!==quality)continue;
        for(const path of paths(id)){
          if(query&&!path.some(n=>mons.get(n).name.includes(query)||String(n).padStart(3,'0').includes(query)))continue;
          found.add(id);
          const row=textNode('div','pool-row','');
          path.forEach((n,index)=>{
            if(index){evolved.add(n);row.append(textNode('span','pool-level','→ Lv.'+steps[path[index-1]][0]));}
            row.append(portrait(n));
          });
          if(mode==='type')row.append(textNode('span','pool-source',sources.has(id)?sources.get(id)+'转轴可抽':'当前未入池'));
          if(sources.has(id)){
            const preview=textNode('button','pool-preview','预览招募');
            preview.type='button';
            preview.dataset.recruit=id;
            preview.setAttribute('aria-label','预览'+mons.get(id).name+'的招募动画');
            row.append(preview);
          }
          section.append(row);
        }
      }
      if(section.childElementCount>1)list.append(section);
    }
    if(!found.size)list.append(textNode('p','pool-empty','没有符合条件的宝可梦。'));
    el('pool-list').replaceChildren(list);
    el('pool-count').textContent=found.size+(mode==='active'?' 种可直抽':' 种起始形态')+' · '+evolved.size+' 种进化形态';
  }
  function setMode(next){
    mode=next;
    const active=mode==='active';
    el('active-mode').setAttribute('aria-pressed',String(active));
    el('type-mode').setAttribute('aria-pressed',String(!active));
    el('group-label').textContent=active?'转轴':'起始形态属性';
    el('group').replaceChildren(new Option(active?'全部转轴':'全部属性',''));
    for(const key of Object.keys(active?reels:byType))el('group').add(new Option(active?labels[key]:key,key));
    render();
  }
  el('active-mode').onclick=()=>setMode('active');
  el('type-mode').onclick=()=>setMode('type');
  for(const id of ['group','quality','baby'])el(id).onchange=render;
  el('query').oninput=render;
  setMode('active');
})();
