const el=id=>document.getElementById(id);
const records=new Map();
const entries=[...species,...regionalForms,...battleForms];
for(const p of entries){
 const base=p.kind?p.parent:p.id;
 const profile=baseProfiles[p.id];
 for(const [ability,hidden] of profile[1]){
  if(!records.has(ability))records.set(ability,[]);
  records.get(ability).push({p,base,hidden,hash:p.kind?base+':'+p.id:String(base)});
 }
}
const inScope=h=>el('scope').value==='all'||(!h.p.kind&&h.base<=151);
const statusOf=id=>imprintDesigns.get(id)?.status||'待讨论';
let selected=65;
function renderCombos(id){
 const pairs=imprintPairs.filter(([a,b])=>a===id||b===id);
 el('combos').hidden=!pairs.length;
 if(!pairs.length)return;
 const cards=pairs.map(([a,b,scope,detail])=>{
  const partner=a===id?b:a;
  let extra='';
  if(b===32){
   const options=Array.from({length:5},(_,i)=>'<option value="'+i+'">Lv.'+(i+1)+'</option>').join('');
   extra='<div class="calc" data-source="'+a+'"><label>'+abilityText[a][0]+' <select>'+options+'</select></label><label>天恩 <select>'+options+'</select></label><output aria-live="polite"></output></div>';
  }
  return '<article><a href="#'+partner+'" data-partner="'+partner+'">'+abilityText[partner][0]+'</a><small>'+scope+'</small><p>'+detail+'</p>'+extra+'</article>';
 });
 el('combos').innerHTML='<h3>特性联动</h3>'+cards.join('');
 for(const calc of el('combos').querySelectorAll('.calc')){
  const [source,boost]=calc.querySelectorAll('select');
  function update(){
   const base=imprintDesigns.get(Number(calc.dataset.source)).values[Number(source.value)];
   const multiplier=imprintDesigns.get(32).values[Number(boost.value)];
   const result=Math.min(100,Number((base*multiplier).toFixed(2)));
   calc.querySelector('output').textContent=base+'% × '+multiplier+' = '+result+'%';
  }
  calc.onchange=update;update();
 }
}
el('combos').onclick=e=>{
 const link=e.target.closest('[data-partner]');
 if(link){el('search').value='';el('status').value='';}
};
function render(){
 const query=el('search').value.trim().toLowerCase();
 const rows=[];
 for(const [id,holders] of records){
  const hits=holders.filter(inScope);
  if(!hits.length||(el('status').value&&statusOf(id)!==el('status').value))continue;
  if(query&&!abilityText[id][0].includes(query)&&!hits.some(h=>h.p.name.includes(query)||h.p.en?.includes(query)))continue;
  rows.push({id,hits});
 }
 rows.sort((a,b)=>Number(!imprintDesigns.has(a.id))-Number(!imprintDesigns.has(b.id))||a.id-b.id);
 el('count').textContent=rows.length+' 项特性';
 const row=rows.find(r=>r.id===selected)||rows[0];
 el('abilitydetail').hidden=!row;
 if(!row){el('abilitylist').innerHTML='<p role="status">没有符合条件的特性</p>';return}
 selected=row.id;
 if(location.hash!=='#'+selected)history.replaceState(null,'','#'+selected);
 el('abilitylist').innerHTML=rows.map(r=>'<button class="abilityentry" aria-current="'+(selected===r.id)+'" data-id="'+r.id+'"><strong>'+abilityText[r.id][0]+'</strong><small>'+statusOf(r.id)+'</small></button>').join('');
 const [name,description]=abilityText[selected];
 el('name').textContent=name;document.title=name+' · 宝可梦特性图鉴';
 el('code').textContent='特性 #'+String(selected).padStart(3,'0')+'　/　原作效果';
 el('effect').textContent=description||'暂无中文效果说明。';
 const design=imprintDesigns.get(selected);
 el('decision').textContent=statusOf(selected);
 el('proposal').textContent=design?.rule||'尚未确定此特性在老虎机中的效果。';
 el('upgradepanel').hidden=!design;
 if(design){
  el('fit').textContent='适配对象：'+design.fit;
  const changesStage=/(?:上升|下降) [12] 级/.test(design.rule);
  el('stageinfo').hidden=!changesStage;
  el('stageinfo').textContent='能力等级在同一场战斗内累计（−6 至 +6），跨波保留，战斗结束后归零。';
  renderCombos(selected);
  el('axis').textContent=design.axis+' · 试玩草案';
  el('levels').innerHTML=design.values.map((value,i)=>'<li><small>Lv.'+(i+1)+'</small><strong>'+value+'</strong></li>').join('');
 }
 const gear=itemData.filter(i=>heldDesigns.get(i.slug)?.links.some(([id])=>id===selected));
 el('gearPartners').hidden=!gear.length;
 el('gearList').innerHTML=gear.map(i=>'<a href="held.html?scope=slot&gen=all#'+i.id+'">'+(i.img?'<img loading="lazy" src="item-icons/'+i.slug+'.png" alt="">':'')+i.name+'</a>').join('');
 el('holders').innerHTML=[0,1].map(hidden=>{
  const holders=row.hits.filter(h=>h.hidden===hidden);
  if(!holders.length)return '';
  return '<section><h3>'+(hidden?'隐藏特性':'普通特性')+' · '+holders.length+'</h3><div class="holdergrid">'+holders.map(({p,hash})=>'<a href="index.html#'+hash+'">'+(p.image===false?'':'<img loading="lazy" src="sprites/'+p.id+'.png" alt="">')+'<span>'+p.name+'</span></a>').join('')+'</div></section>';
 }).join('');
}
function readLocation(){
 selected=Number(location.hash.slice(1))||65;
 if(records.has(selected)&&!records.get(selected).some(inScope))el('scope').value='all';
 render();
}
el('abilitylist').onclick=e=>{
 const b=e.target.closest('[data-id]');if(!b)return;
 selected=Number(b.dataset.id);
 if(location.hash!=='#'+selected)history.pushState(null,'','#'+selected);
 render();if(innerWidth<760)el('abilitydetail').scrollIntoView();
};
el('scope').onchange=render;el('status').onchange=render;el('search').oninput=render;
onhashchange=readLocation;readLocation();
