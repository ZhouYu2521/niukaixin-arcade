const $=id=>document.getElementById(id);
const byId=new Map(species.map(p=>[p.id,p]));
const children=new Map(species.map(p=>[p.id,[]]));
for(const p of species) if(p.parent) children.get(p.parent).push(p);
function root(p){while(p.parent)p=byId.get(p.parent);return p}
function members(p){return [p,...children.get(p.id).flatMap(members)]}
const families=species.filter(p=>!p.parent).map(p=>({p,group:members(p)}));
function showGrade(p,form){
 const detail=gradeDetails.get(p.id);
 $('gradecard').hidden=!detail||Boolean(form);
 if(!detail||form)return;
 const {score,best,band}=detail;
 const signature=imprintBySpecies.get(p.id);
 const category=[144,145,146,150].includes(p.id)?' · 传说的宝可梦':p.id===151?' · 幻之宝可梦':'';
 $('gradecard').innerHTML='<h2>'+p.name+' · '+band.name+'品质</h2><b>招募品质</b><p>进化上限 '+score+' · '+best.map(f=>f.name).join('、')+' · '+band.slots+' 个刻印槽'+category+'</p>'+
 (signature?'<p>固定吸收产出 · <a href="imprints.html#'+p.id+'">'+signature.name+'</a> · '+signature.grade+'刻印</p><p>'+formatImprintText(signature.description,signature.levels[0])+'</p><details><summary>实际效果</summary><p>'+signature.rule+'</p></details><p>'+signature.axis+' · Lv.1–5　'+signature.levels.join(' → ')+'</p>':'')+
 '<details><summary>品质判定规则</summary><p>基础档位按可到达的最终形态计算，含跨世代进化。多分支取最高种族值总和，无后续进化时取自身。Mega、极巨化与地区限定分支不计入。同一进化路线的宝可梦保持同档。百变怪走特殊招募。龙系转轴没有符合当前权重的档位时，可以招募传说品质的迷你龙。</p><p>'+
 gradeBands.map((b,i)=>b.name+' '+(gradeBands[i+1]?(b.min||'≤')+(b.min?'–':'')+(gradeBands[i+1].min-1):b.min+'+')).join('　')+'</p></details>';
}
for(const band of recruitmentGradeOptions) $('quality').add(new Option(band.name,band.name));
const number=p=>'#'+String(p.id).padStart(4,'0');
const sprite=(p,cls='')=>'<img loading="lazy" class="'+cls+'" src="sprites/'+p.id+'.png" alt="">';
const typeColors={'水':'#3678b6','火':'#b45039','草':'#438345','电':'#987012','冰':'#367e93','超能力':'#af4f7d','恶':'#665565','妖精':'#a04e8f','一般':'#776954','毒':'#82549d','格斗':'#a34d38','飞行':'#5c739e','虫':'#70822d','钢':'#637782','地面':'#967039','岩石':'#867542','龙':'#615ab4','幽灵':'#6a568f'};
function badges(p){return p.types.map(t=>'<span class="type" style="--ink:'+typeColors[t]+'">'+t+'</span>').join(' ')}
const variants=new Map(species.map(p=>[p.id,[]]));
for(const form of [...regionalForms,...battleForms]) variants.get(form.parent).push(form);
function availableForms(p){
 const forms=variants.get(p.id);
 if(!dynamaxSpecies.has(p.id))return forms;
 return [...forms,{id:'dmax',parent:p.id,name:'极巨化'+p.name,kind:'dmax',types:p.types,image:true}];
}
const formLabels={regional:'地区形态',mega:'超级进化 · Mega',dmax:'普通极巨化',gmax:'超极巨化'};
function showForms(p,form){
 const forms=availableForms(p);
 $('forms').hidden=!forms.length;
 const sections=[['地区形态',forms.filter(f=>f.kind==='regional')],['战斗形态',forms.filter(f=>f.kind!=='regional')]];
 $('forms').innerHTML=sections.filter(([,items])=>items.length).map(([label,items])=>
 '<h2>'+p.name+'的'+label+'</h2><div class="formgrid">'+items.map(f=>{
  const img=f.image?sprite({id:f.kind==='dmax'?p.id:f.id}):'<span class="missing">像素图待补</span>';
  return '<button class="formcard" data-form="'+f.id+'" aria-pressed="'+(f.id===form?.id)+'"><small>'+formLabels[f.kind]+'</small>'+img+'<strong>'+f.name+'</strong><span>'+badges(f)+'</span></button>';
 }).join('')+'</div>').join('');
}
let branched=false,selected,current,currentForm;
function choose(p,form=null){
 const hash='#'+p.id+(form?':'+form.id:'');
 if(location.hash!==hash)history.pushState(null,'',hash);
 display(p,form);list();
}
function showMoveset(p,form){
 const panel=$('moveset'), pokemon=reviewRoster.find(entry=>entry.id===p.id);
 panel.hidden=!pokemon||Boolean(form);
 if(panel.hidden)return;
 const routes=pokemon.baby?[[p.name+'（宝宝）',null,null,[pokemon.basic.name,pokemon.basic.effect]]]:pokemon.routes;
 const sections=routes.map(([route,...moves],i)=>{
  const slots=['trait','skill','basic'],labels=['专属特性','主动技能','普攻'];
  const lines=moves.map((move,j)=>{
   if(!move)return '';
   const link='kanto.html?view=builds#p'+p.id+'-'+(i?'b':'a')+'-'+slots[j];
   const range=pokemon.ranges[i][slots[j]];
   return '<p>'+labels[j]+(range?' · '+range:'')+' · <a href="'+link+'">'+move[0]+'</a><br>'+move[1]+'</p>';
  }).join('');
  return '<section><h3>'+route+'</h3>'+lines+'</section>';
 });
 panel.innerHTML='<div class="charttitle"><h2>'+p.name+'的战斗招式</h2></div><div class="profilegrid">'+sections.join('')+'</div>';
}
function showProfile(p,form){
 const id=form && form.kind!=='dmax' ? form.id : p.id;
 const [stats,abilities]=baseProfiles[id];
 const labels=['HP','攻击','防御','特攻','特防','速度'];
 const bars=stats.map((value,index)=>
  '<div class="statrow"><span>'+labels[index]+'</span><i><em style="width:'+value/255*100+'%"></em></i><b>'+value+'</b></div>'
 ).join('');
 const traits=abilities.map(([ability,hidden])=>{
  const [name,description]=abilityText[ability];
  return '<div class="trait"><strong><a href="abilities.html#'+ability+'">'+name+'</a></strong><small>'+(hidden?'隐藏特性':'普通特性')+'</small>'+
   (description?'<p>'+description+'</p>':'')+'</div>';
 }).join('');
 $('profile').innerHTML='<h2>'+(form?.name||p.name)+'的能力</h2><div class="profilegrid"><section><h3>种族值 <span>合计 '+stats.reduce((a,b)=>a+b,0)+'</span></h3>'+bars+
  '</section><section><h3>特性</h3>'+(traits||'<p>数据源暂未收录此形态的特性。</p>')+'</section></div>';
}
let cryAudio=null;
function stopCry(){
 if(cryAudio){
  cryAudio.onended=null;
  cryAudio.onerror=null;
  cryAudio.pause();
  cryAudio=null;
 }
}
function setCry(p,form){
 stopCry();
 const fallback=form && (form.kind==='dmax'||!hasCry(form.id));
 const source=form&&!fallback?form:p;
 const button=$('cryButton'),note=$('cryNote');
 const label='播放'+source.name+'的叫声';
 const hint=fallback?'此形态展示基础形态叫声。':'';
 button.disabled=!hasCry(source.id);
 function reset(){
  stopCry();
  button.textContent=label;
  note.textContent=hint;
 }
 reset();
 if(button.disabled){note.textContent='暂无叫声素材。';return;}
 button.onclick=()=>{
  if(cryAudio){reset();return;}
  const sound=new Audio('cries/'+source.id+'.mp3');
  cryAudio=sound;
  button.textContent='停止播放';
  note.textContent=hint;
  function failed(){
   if(cryAudio!==sound)return;
   reset();
   note.textContent='播放失败，可再次点击重试。';
  }
  sound.onended=()=>{if(cryAudio===sound)reset()};
  sound.onerror=failed;
  sound.play().catch(failed);
 };
}
window.addEventListener('pagehide',()=>{if(cryAudio)setCry(current,currentForm)});
function display(p,form=null){
 current=p;currentForm=form;
 setCry(p,form);
 selected=root(p);
 const group=members(selected), tips=group.filter(v=>!children.get(v.id).length);
 $('serial').textContent='全国图鉴　'+number(selected);
 $('title').textContent=selected.name+'家族';
 $('summary').textContent=group.length+' 种宝可梦　/　'+(group.length===1?'无进化':tips.length+' 条进化路线');
 $('summary').insertAdjacentHTML('beforeend',familyGradeBadges(group));
 $('heroimg').src='sprites/'+selected.id+'.png';
 const path=[];
 for(let node=p;node;node=byId.get(node.parent)) path.unshift(node);
 const route=new Set(path.map(node=>node.id));
 $('position').innerHTML='<div><b>当前位置</b> '+path.map(node=>node.name).join(' › ')+'</div>'+
  '<p>'+(p.rules.length?'进化条件：'+p.rules.join('　或　'):group.length===1?'此宝可梦没有物种进化分支。':'家族起点')+'</p>';
 if(form?.kind==='regional'){
  $('heroimg').src='sprites/'+form.id+'.png';
  const plainEvolutions={52:863,83:865,122:866,222:864,264:862,562:867,211:904,215:903,194:980};
  const next=children.get(p.id).flatMap(child=>{
   const regional=variants.get(child.id).filter(f=>f.region===form.region && !f.en?.endsWith('-zen'));
   if(regional.length)return regional.map(f=>({hash:child.id+':'+f.id,name:f.name}));
   return (child.id===plainEvolutions[p.id] && (p.id!==52 || form.region==='伽勒尔'))?[{hash:child.id,name:child.name}]:[];
  });
  $('position').innerHTML='<div><b>当前位置</b> '+p.name+' › '+form.name+'</div><p>第'+form.gen+'世代 · '+badges(form)+'</p><p>'+
   (next.length?'可进化为 '+next.map(n=>'<a href="#'+n.hash+'">'+n.name+'</a>').join(' 或 '):'此地区形态没有后续物种进化。')+'</p>';
 }else if(form){
  const notes={mega:'在支持超级进化的作品中，于对战中发动。',dmax:'《剑／盾》中可在能量点发动。体型变大，保留原本造型，通常持续 3 回合。',gmax:'《剑／盾》中拥有超极巨化因子的个体在能量点发动，外观变化并可使用超极巨招式。'};
  $('position').innerHTML='<div><b>当前位置</b> '+path.map(n=>n.name).concat(form.name).join(' › ')+'</div><p>'+notes[form.kind]+'</p>';
 }
 showGrade(p,form);
 showMoveset(p,form);
 showProfile(p,form);
 showForms(p,form);
 if(!form) $('position').firstElementChild.insertAdjacentHTML("beforeend",gradeBadge(p));
 const points=[],edges=[];
 let leaves=0,columns=0;
 function place(node,depth){
  const point={node,depth,row:leaves};
  columns=Math.max(columns,depth+1);
  points.push(point);
  const kids=children.get(node.id);
  if(!kids.length)leaves++;
  for(const child of kids) edges.push([point,place(child,depth+1)]);
  return point;
 }
 place(selected,0);
 const lines=edges.map(([from,to])=>{
  const x=from.depth+0.5,y=from.row+0.5,end=to.row+0.5;
  return '<path class="'+(route.has(to.node.id)?'visited':'')+'" d="M'+x+' '+y+' H'+(x+.5)+' V'+end+' H'+(x+1)+'"/>';
 }).sort((a,b)=>Number(a.includes('visited'))-Number(b.includes('visited'))).join('');
 const heading=Array.from({length:columns},(_,i)=>'<b>'+['基础阶段','一次进化','二次进化'][i]+'</b>').join('');
 const cards=points.map(({node,depth,row})=>{
  const active=node===current;
  return '<button class="specimen" data-id="'+node.id+'" aria-current="'+active+'" style="grid-column:'+(depth+1)+';grid-row:'+(row+1)+'">'+
   (active?'<span class="pin">'+(form?'所属物种':'当前位置')+'</span>':'')+sprite(node)+'<span><small>'+number(node)+' '+gradeBadge(node)+'</small><strong>'+node.name+'</strong><span>'+badges(node)+'</span></span></button>';
 }).join('');
 $('tree').style.setProperty('--columns',columns);
 $('tree').innerHTML='<div class="stages">'+heading+'</div><div class="diagram"><svg aria-hidden="true" viewBox="0 0 '+columns+' '+leaves+'" preserveAspectRatio="none">'+lines+'</svg>'+cards+'</div>';
 document.title=selected.name+'家族 · 宝可梦进化图鉴';
}
function list(align=false){
 const q=$('query').value.trim().normalize('NFKC').toLowerCase().replace(/^#/,'');
 const generation=Number($('generation').value);
 const element=$('element').value;
 const quality=$('quality').value;
 const active=Boolean(q||generation||element||quality);
 const results=[];
 for(const {p,group} of families){
  if(branched&&!group.some(m=>children.get(m.id).length>1))continue;
  const matches=[];
  for(const m of group){
   if(quality && recruitmentGrades.get(m.id)!==quality)continue;
   const baseQuery=!q||m.name.includes(q)||m.en.includes(q)||(/^\d+$/.test(q)&&m.id===Number(q));
   if(baseQuery && (!generation||m.gen===generation) && (!element||m.types.includes(element)))matches.push(m);
   if(!active||quality)continue;
   for(const f of variants.get(m.id)){
    const name=f.name.normalize('NFKC').toLowerCase();
    if((baseQuery||name.includes(q)||f.en?.includes(q)||f.kind===q) &&
       (!element||f.types.includes(element)) && (!generation||(f.gen||m.gen)===generation))matches.push(f);
   }
  }
  if(matches.length)results.push({p,group,matches});
 }
 $('detail').hidden=!results.length;
 if(!results.length&&cryAudio)setCry(current,currentForm);
 if(results.length){
  const row=results.find(result=>result.p===selected);
  if(!row || (align===true && !row.matches.includes(currentForm||current))){
   const hit=(row||results[0]).matches[0];
   display(hit.kind?byId.get(hit.parent):hit,hit.kind?hit:null);
   history.replaceState(null,'','#'+current.id+(currentForm?':'+currentForm.id:''));
  }
 }
 $('list').innerHTML=results.map(({p,group,matches})=>{
  const hit=active?matches[0]:p;
  const caption=active ? matches.map(m=>m.name).join('、') : number(p);
  const grade=familyGradeBadges(active?matches:group);
  return '<button class="entry" data-id="'+(hit.kind?hit.parent:hit.id)+'" data-form="'+(hit.kind?hit.id:'')+'" aria-current="'+(p===selected)+'">'+sprite(p)+'<span><strong>'+p.name+'家族</strong>'+grade+'<small>'+caption+'</small></span><i>'+group.length+' 种</i></button>';
 }).join('')||'<p role="status">没有符合这些条件的宝可梦</p>';
}
$('tree').onclick=e=>{
 const button=e.target.closest('[data-id]');
 if(!button)return;
 choose(byId.get(+button.dataset.id));
 $('tree').querySelector('[aria-current="true"]').focus({preventScroll:true});
};
$('list').onclick=e=>{const b=e.target.closest('button');if(b){const p=byId.get(+b.dataset.id);choose(p,variants.get(p.id).find(f=>String(f.id)===b.dataset.form));if(innerWidth<760)$('detail').scrollIntoView()}};
$('query').oninput=()=>list(true);
function filter(v){branched=v;$('all').setAttribute('aria-pressed',!v);$('fork').setAttribute('aria-pressed',v);list(true)}
$('all').onclick=()=>filter(false);$('fork').onclick=()=>filter(true);
function fromHash(){
 const [id,formId]=location.hash.slice(1).split(':');
 const p=byId.get(Number(id))||byId.get(133);
 display(p,availableForms(p).find(f=>String(f.id)===formId));list();
}
const generationLabels='一二三四五六七八九';
for(const gen of [...new Set(species.map(p=>p.gen))].sort((a,b)=>a-b)){
 $('generation').add(new Option('第'+(generationLabels[gen-1]||gen)+'世代',gen));
}
for(const type of new Set(species.flatMap(p=>p.types))) $('element').add(new Option(type,type));
$('generation').onchange=()=>list(true);
$('element').onchange=()=>list(true);
$('quality').onchange=()=>list(true);
$('forms').onclick=e=>{
 const button=e.target.closest('[data-form]');
 if(!button)return;
 const form=availableForms(current).find(f=>String(f.id)===button.dataset.form);
 choose(current,form);
 $('forms').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
};
onhashchange=fromHash;$('total').textContent=species.length.toLocaleString()+' 种宝可梦';fromHash();
