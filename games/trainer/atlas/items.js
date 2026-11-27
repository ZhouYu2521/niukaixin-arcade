const el=id=>document.getElementById(id);
const heldMode=document.body.dataset.catalog==='held';
const catalogTitle=heldMode?'宝可梦携带物图鉴':'宝可梦道具图鉴';
const heldDescriptions={
 'exp-share':'第二至第五世代中，携带者即使没有上场，也能分得战斗经验值。',
 'adamant-crystal':'在《朱／紫》中，让帝牙卢卡携带可变为起源形态，并增强龙和钢属性招式。',
 'lustrous-globe':'在《朱／紫》中，让帕路奇亚携带可变为起源形态，并增强龙和水属性招式。',
 'griseous-core':'在《朱／紫》中，让骑拉帝纳携带可变为起源形态，并增强龙和幽灵属性招式。'
};
function heldGeneration(item){
 if(['adamant-crystal','lustrous-globe','griseous-core'].includes(item.slug))return 9;
 // The named Hoenn berries and Silk Scarf replaced different Johto items.
 if(heldGroups[item.id]==='树果'||item.slug==='silk-scarf')return Math.max(3,item.gen);
 return Math.max(2,item.gen);
}
const catalogItems=heldMode?itemData.filter(i=>heldGroups[i.id]).map(i=>({
 ...i, group:heldGroups[i.id], gen:heldGeneration(i)
})):itemData;
const index=new Map(catalogItems.map(item=>[item.id,item]));
const pokemon=new Map(species.map(p=>[p.id,p]));
const versions=['','红／蓝','皮卡丘','金／银','水晶','红宝石／蓝宝石','绿宝石','火红／叶绿','钻石／珍珠','白金','心金／魂银','黑／白','圆形竞技场','XD','黑 2／白 2','X／Y','欧米伽红宝石／阿尔法蓝宝石','太阳／月亮','究极之日／究极之月','去吧，皮卡丘／伊布','剑／盾','铠之孤岛','冠之雪原','晶灿钻石／明亮珍珠','传说 阿尔宙斯','朱／紫','碧之假面','蓝之圆盘','红／绿','蓝（日版）','传说 Z-A','超次元爆涌','冠军'];
const category=el('group');
const categories=heldMode?[...new Set(Object.values(heldGroups))]:['树果','进化道具','战斗携带物','战斗用品','药品与回复','精灵球','培育道具','形态变化','招式学习器','关键道具','素材与其他'];
for(const group of categories)category.add(new Option(group,group));
const generation=el('generation');
const genNames=['','第一世代','第二世代','第三世代','第四世代','第五世代','第六世代','第七世代','第八世代','第九世代'];
for(let gen=1;gen<genNames.length;gen++)generation.add(new Option(genNames[gen],String(gen)));
const firstEdition={
 'x-attack':'本场战斗中，己方当前宝可梦的攻击提升 1 级。',
 'x-defense':'本场战斗中，己方当前宝可梦的防御提升 1 级。',
 'x-speed':'本场战斗中，己方当前宝可梦的速度提升 1 级。',
 'x-sp-atk':'本场战斗中，己方当前宝可梦的特殊提升 1 级。初代的特攻与特防共用特殊这一项能力。',
 'exp-share':'放在背包里时，战斗获得的经验值会分给队伍中的宝可梦。',
 'x-accuracy':'本场战斗中，己方当前宝可梦使用招式时跳过通常的命中判定。',
 'oaks-parcel':'在常青市的商店领取，送到真新镇交给大木博士。',
 'super-potion':'为一只宝可梦回复 50 点 HP。',
 'hyper-potion':'为一只宝可梦回复 200 点 HP。',
 'fresh-water':'为一只宝可梦回复 50 点 HP。',
 'soda-pop':'为一只宝可梦回复 60 点 HP。',
 'lemonade':'为一只宝可梦回复 80 点 HP。'
};
const pageSize=40;
let results=catalogItems,currentPage=0,selected;
const icon=item=>item.img?'<img loading="lazy" alt="" src="item-icons/'+item.slug+'.png">':'';
function renderDetail(item){
 selected=item;
 el('itemdetail').hidden=!item;
 if(!item){document.title=catalogTitle;return;}
 el('serial').textContent=genNames[item.gen]+(heldMode?'起可携带 · ':'首次登场 · ')+item.group+'　#'+String(item.id).padStart(4,'0');
 el('name').textContent=item.name;el('english').textContent=item.en;
 el('art').innerHTML=icon(item)||'<span>暂无图标</span>';
 if(heldMode){
  const design=heldDesigns.get(item.slug);
  el('slotEquipment').hidden=!design;
  if(design){
   el('equipFit').textContent='适合对象 · '+design.fit;
   el('equipEffect').textContent=design.effect;
   el('equipLinks').innerHTML=design.links.map(([id,note])=>'<article><a href="abilities.html#'+id+'">'+abilityText[id][0]+'</a><p>'+note+'</p></article>').join('');
  }
 }
 const heldText=heldMode&&heldDescriptions[item.slug];
 const firstText=generation.value==='1'&&(item.firstText||firstEdition[item.slug]);
 el('description').textContent=heldText||firstText||item.desc||item.summary||'该道具暂缺原作效果说明。';
 el('version').textContent=heldText?'':firstText?'说明版本：《红／绿／蓝／皮卡丘》':item.desc?'说明版本：《'+versions[item.v]+'》':item.summary?'用途摘要'+(item.v?' · 《'+versions[item.v]+'》':''):'';
 const evolutions=item.evo.filter(id=>generation.value!=='1'||pokemon.get(id)?.gen===1);
 el('evolutions').hidden=!evolutions.length;
 el('targets').innerHTML=evolutions.map(id=>{
  const p=pokemon.get(id),parent=pokemon.get(p.parent);
  return '<a href="index.html#'+id+'"><img src="sprites/'+id+'.png" alt=""><span>'+parent.name+' → '+p.name+'</span></a>';
 }).join('');
 document.title=item.name+' · '+catalogTitle;
}
function renderPage(){
 const pages=Math.ceil(results.length/pageSize);
 el('count').textContent=results.length+(heldMode?' 件携带物':' 件道具');
 el('page').textContent=pages?(currentPage+1)+' / '+pages:'';
 el('prev').disabled=currentPage<=0;el('next').disabled=currentPage+1>=pages;
 el('catalog').innerHTML=results.slice(currentPage*pageSize,(currentPage+1)*pageSize).map(item=>
 '<button data-id="'+item.id+'" class="abilityentry itementry" aria-current="'+(item===selected)+'">'+icon(item)+'<strong>'+item.name+'</strong></button>').join('')||(heldMode&&generation.value==='1'?'<p>第一世代尚无携带物系统。请选择第二世代或全部世代查看。</p>':'<p>没有符合条件的条目</p>');
 el('catalog').scrollTop=0;
}
function filter(){
 const q=el('search').value.trim().toLowerCase().replace(/^#/,'');
 const designScope=heldMode&&el('designScope').value==='slot';
 function matchDesign(i){
  if(!heldMode)return false;
  const d=heldDesigns.get(i.slug);
  return d&&(d.fit.includes(q)||d.links.some(([id,note])=>abilityText[id][0].includes(q)||note.includes(q)));
 }
 results=catalogItems.filter(i=>(!designScope||heldDesigns.has(i.slug))&&(generation.value==='all'||i.gen===Number(generation.value))&&(!category.value||i.group===category.value||category.value==='进化道具'&&i.evo.length>0)&&(!q||matchDesign(i)||i.name.includes(q)||i.slug.includes(q)||i.en.toLowerCase().includes(q)||(/^\d+$/.test(q)&&i.id===Number(q))));
 const pos=results.indexOf(selected);currentPage=Math.floor(Math.max(pos,0)/pageSize);
 renderDetail(pos<0?results[0]:selected);
 const url=new URL(location.href);url.searchParams.set('gen',generation.value);if(heldMode)url.searchParams.set('scope',el('designScope').value);url.hash=selected?String(selected.id):'';history.replaceState(null,'',url);
 renderPage();
}
function readHash(){
 const item=index.get(Number(location.hash.slice(1)));
 const requested=new URL(location.href).searchParams.get('gen');
 if(heldMode){
  const scope=new URL(location.href).searchParams.get('scope');
  el('designScope').value=scope==='all'||(item&&!heldDesigns.has(item.slug))?'all':'slot';
 }
 generation.value=requested==='all'?'all':String(item?.gen||(/^[1-9]$/.test(requested)?requested:(heldMode?'all':1)));
 selected=item||index.get(heldMode?211:17);
 category.value='';el('search').value='';filter();
}
if(heldMode)el('designScope').onchange=filter;
el('search').oninput=filter;category.onchange=filter;generation.onchange=filter;
el('prev').onclick=()=>{currentPage--;renderPage()};
el('next').onclick=()=>{currentPage++;renderPage()};
el('catalog').onclick=e=>{const button=e.target.closest('[data-id]');if(!button)return;
 const item=index.get(Number(button.dataset.id));if(selected!==item)history.pushState(null,'','#'+item.id);
 renderDetail(item);renderPage();if(innerWidth<760)el('itemdetail').scrollIntoView()};
onhashchange=readHash;readHash();
