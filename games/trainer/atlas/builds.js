(() => {
  const el=id=>document.getElementById(id);
  const entries=species.filter(p=>kantoKits[p.id]);
  const designedCount=entries.filter(p=>branchDesigns[p.id]?.length).length;
  const routeCount=entries.reduce((total,p)=>total+(branchDesigns[p.id]?.length??0),0);
  const byId=new Map(entries.map(p=>[p.id,p]));
  const roles=['普攻','技能','控制','辅助','治疗','护卫','续航','天气','机动','经济'];
  const roleSelect=el('build-role');
  const gradeSelect=el('build-grade');
  const statusSelect=el('build-status');
  statusSelect.closest('label').hidden=designedCount===entries.length;
  const search=el('build-search');
  const list=el('build-list');
  const controls=el('build-switch');
  const picker=el('build-picker');
  const library=el('branch-library');
  const compactViewport=matchMedia('(max-width:760px)');
  if(!atlasPreview)return;
  const fmt=id=>String(id).padStart(3,'0');
  for(const role of roles)roleSelect.add(new Option(role+'流',role));
  for(const {name} of recruitmentGradeOptions)gradeSelect.add(new Option(name,name));
  let selected=entries.find(p=>branchDesigns[p.id])??entries[0];
  let branch=0;
  let slot='skill';

  function portrait(p,size,lazy=false){
    return '<img '+(lazy?'loading="lazy" ':'')+'src="sprites/'+p.id+'.png" alt="" width="'+size+'" height="'+size+'">';
  }
  function markSelection(reveal=false){
    list.querySelector('[aria-current="true"]')?.removeAttribute('aria-current');
    const item=list.querySelector('[data-species="'+selected.id+'"]');
    if(!item)return;
    item.setAttribute('aria-current','true');
    if(!reveal||!list.clientHeight)return;
    const view=list.getBoundingClientRect();
    const card=item.getBoundingClientRect();
    if(card.top<view.top)list.scrollTop+=card.top-view.top-7;
    else if(card.bottom>view.bottom)list.scrollTop+=card.bottom-view.bottom+7;
  }
  function setPicker(open,focusSearch=false){
    library.classList.toggle('picker-open',open);
    picker.setAttribute('aria-expanded',String(open));
    if(open){
      markSelection(true);
      if(focusSearch)search.focus({preventScroll:true});
    }
  }
  function familyRoot(p){
    while(byId.has(p.parent))p=byId.get(p.parent);
    return p.id;
  }
  const families=new Map();
  for(const entry of entries){
    const root=familyRoot(entry);
    if(!families.has(root))families.set(root,[]);
    families.get(root).push(entry);
  }
  function evolutionStages(p){
    return families.get(familyRoot(p));
  }
  function evolutionLabel(p){
    const hasParent=byId.has(p.parent);
    const hasChild=entries.some(entry=>entry.parent===p.id);
    return hasParent?(hasChild?'中间形态':'进化形态'):hasChild?'初始形态':'';
  }
  function buildHash(p,index){
    return '#p'+p.id+'-'+(index?'b':'a');
  }
  function moveButton(name,kind,activeSlot=slot){
    return '<button class="branch-watch" type="button" data-slot="'+kind+'" aria-label="预览'+name+'" aria-pressed="'+
      (activeSlot===kind)+'"><span aria-hidden="true">▶</span> '+name+'</button>';
  }
  function preview(autoplay){
    const route=branchDesigns[selected.id]?.[branch];
    const previewSlot=route?.opening?'opening':(route||kantoKits[selected.id].skill)?slot:'basic';
    atlasPreview.selectBranch(selected.id,route,previewSlot,autoplay);
  }
  function updateSelection(autoplay=false){
    const options=branchDesigns[selected.id]??[];
    const route=options[branch];
    picker.textContent='选择宝可梦 · '+selected.name;
    const stages=evolutionStages(selected);
    const stageLabel=evolutionLabel(selected);
    const stageLinks=stages.length>1?'<div class="build-line" role="group" aria-label="家族形态">'+
      '<span>家族形态</span>'+stages.map(p=>'<a href="'+buildHash(p,branch)+'"'+(p===selected?' aria-current="true"':'')+'>'+p.name+'</a>').join('')+'</div>':'';
    el('build-identity').innerHTML=portrait(selected,55)+'<div><small>#'+fmt(selected.id)+(stageLabel?' · '+stageLabel:'')+'</small><h2 id="build-species">'+selected.name+'</h2></div>'+stageLinks;
    el('branch-caption').hidden=!route;
    controls.hidden=!route;
    if(!route){
      const kit=kantoKits[selected.id];
      el('build-detail').innerHTML='<p class="build-play"><strong>流派待设计</strong> · 可预览现有招式。</p>'+
        '<dl class="build-moves"><div><dt>普攻</dt><dd>'+moveButton(kit.basic.name,'basic',kit.skill?slot:'basic')+'</dd></div>'+
        '<div><dt>主动技能</dt><dd>'+(kit.skill?moveButton(kit.skill.name,'skill'):'<p>'+kit.empty+'</p>')+'</dd></div></dl>';
    }else{
      if(!controls.children.length){
        controls.innerHTML=options.map((_,i)=>'<button type="button" data-branch="'+i+'"></button>').join('');
      }
      for(const [i,button] of Array.from(controls.children).entries()){
        const option=options[i];
        button.innerHTML=option.name+'<small>'+option.roles.map(role=>role+'流').join(' · ')+'</small>';
        button.setAttribute('aria-pressed',String(i===branch));
      }
      el('build-detail').innerHTML='<p class="build-route-meta"><strong>'+route.position+'</strong></p>'+
        '<p class="build-play">'+route.play+'</p>'+
        '<dl class="build-moves">'+
        '<div><dt>普攻</dt><dd>'+(route.opening?route.basic[0]:moveButton(route.basic[0],'basic')+'<p>'+route.basic[1]+'</p>')+'</dd></div>'+
        '<div><dt>主动技能</dt><dd>'+(route.opening?route.skill[0]:moveButton(route.skill[0],'skill')+'<p>'+route.skill[1]+'</p>')+'</dd></div>'+
        '<div><dt>分支特性</dt><dd><strong>'+route.trait[0]+'</strong><p>'+route.trait[1]+'</p>'+
        (route.opening?moveButton(route.opening[0],'opening','opening'):'')+'</dd></div>'+
        '</dl>';
    }
    markSelection();
    preview(autoplay);
  }
  function filter(refresh=false){
    const previous=selected;
    const previousBranch=branch;
    const role=roleSelect.value;
    const grade=gradeSelect.value;
    const status=statusSelect.value;
    const query=search.value.trim().replace(/^#/,'').toLowerCase();
    const results=entries.filter(p=>{
      const routes=branchDesigns[p.id]??[];
      if(grade&&recruitmentGrades.get(p.id)!==grade)return false;
      if(status&&(status==='ready')!==Boolean(routes.length))return false;
      if(role&&!routes.some(route=>route.roles.includes(role)))return false;
      const kit=kantoKits[p.id];
      const terms=[p.name,p.en,kit.basic.name,kit.skill?.name,...routes.flatMap(r=>[r.name,...r.roles,r.basic[0],r.skill[0],r.trait[0],r.opening?.[0]])];
      return !query||Number(query)===p.id||terms.some(value=>value?.toLowerCase().includes(query));
    });
    list.innerHTML=results.map(p=>'<button type="button" class="build-pokemon" data-species="'+p.id+'">'+portrait(p,42,true)+
      '<span class="build-pokemon-name"><small>#'+fmt(p.id)+'</small>'+p.name+'</span>'+gradeBadge(p)+
      (branchDesigns[p.id]?'':'<small class="build-pending">待设计</small>')+'</button>').join('')||
      '<p class="build-empty">没有符合条件的宝可梦。</p>';
    const total='关都 '+entries.length+' 只 · '+(designedCount===entries.length?routeCount+' 套流派':'已设计 '+designedCount+' 只');
    el('build-count').textContent=results.length===entries.length?total:'筛出 '+results.length+' 只 · '+total;
    if(results.length){
      if(!results.includes(selected)){selected=results[0];branch=0;}
      const routes=branchDesigns[selected.id]??[];
      if(role&&!routes[branch].roles.includes(role))branch=routes.findIndex(route=>route.roles.includes(role));
    }
    if(refresh||previous!==selected||previousBranch!==branch)updateSelection();
    markSelection(true);
  }
  function selectFromHash(){
    const match=/^#p(\d+)-(a|b)$/.exec(location.hash);
    if(!match)return;
    const p=byId.get(Number(match[1]));
    if(!p)return;
    selected=p;
    branch=Number(Boolean(branchDesigns[p.id])&&match[2]==='b');
    search.value=roleSelect.value=gradeSelect.value=statusSelect.value='';
    roleSelect.disabled=false;
  }
  function saveSelection(){
    history.replaceState(null,'',buildHash(selected,branch));
  }
  list.onclick=event=>{
    const button=event.target.closest('[data-species]');
    if(!button)return;
    const next=byId.get(Number(button.dataset.species));
    const sameLine=selected===next||evolutionStages(selected).includes(next);
    selected=next;
    const mode=roleSelect.value;
    const options=branchDesigns[selected.id]??[];
    if(mode&&!options[branch].roles.includes(mode))branch=options.findIndex(route=>route.roles.includes(mode));
    else if(!sameLine&&!mode)branch=0;
    updateSelection();
    saveSelection();
    if(compactViewport.matches){
      setPicker(false);
      picker.focus({preventScroll:true});
    }
  };
  controls.onclick=event=>{
    const button=event.target.closest('[data-branch]');
    if(!button)return;
    branch=Number(button.dataset.branch);
    updateSelection(true);
    saveSelection();
  };
  el('build-detail').onclick=event=>{
    const button=event.target.closest('.branch-watch');
    if(!button)return;
    if(button.dataset.slot!=='opening')slot=button.dataset.slot;
    el('build-detail').querySelectorAll('.branch-watch').forEach(control=>
      control.setAttribute('aria-pressed',String(control===button)));
    preview(true);
  };
  picker.onclick=event=>setPicker(picker.getAttribute('aria-expanded')==='false',event.detail===0);
  library.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||picker.getAttribute('aria-expanded')!=='true')return;
    setPicker(false);
    picker.focus({preventScroll:true});
  });
  compactViewport.addEventListener('change',()=>setPicker(false));
  search.oninput=roleSelect.onchange=gradeSelect.onchange=()=>filter();
  statusSelect.onchange=()=>{
    if(statusSelect.value==='pending')roleSelect.value='';
    roleSelect.disabled=statusSelect.value==='pending';
    filter();
  };
  window.addEventListener('hashchange',()=>{selectFromHash();filter(true);});
  selectFromHash();
  filter(true);
})();
