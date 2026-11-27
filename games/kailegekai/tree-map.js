/* One fixed graph, at every viewport. Pan and zoom never change its topology. */
(() => {
  'use strict';
  const P=PackProgression,L=PackSkillLayout,$=id=>document.getElementById(id),world=$('skillNodes'),board=world.closest('.tree-board'),layout=L.nodes;
  const colors={root:'#edc56b',energy:'#8bcdbd',blade:'#dba68e',supply:'#a9c5db',fortune:'#d7c58d'};
  const glyphs={time:'时',capacity:'量',recharge:'回',infinite:'∞',sharp:'斩',range:'域',supply:'速',packBurst:'群',packRain:'雨',fallSlow:'缓',value:'财',goldEvent:'金',tenPull:'抽',hundredPull:'百',spirit:'灵',boss:'丑',pack2:'贰',pack3:'叁',pack4:'肆',pack5:'伍',cardGain:'叠',shinyUnlock:'异',shinyChance:'彩',luck:'幸',infiniteUnlock:'启',experience:'历'};
  const branchNames={root:'成长起点',energy:'能量天赋',blade:'刀法天赋',supply:'卡包天赋',fortune:'收获天赋'};
  // Stepped signet frames keep the existing glyphs and encode states without animation.
  const medal='<svg class="node-medal" viewBox="0 0 64 68" aria-hidden="true"><path class="medal-base" d="M8 4h48v4h4v4h4v48h-4v4h-4v4H8v-4H4v-4H0V12h4V8h4Z"/><path class="medal-rim" d="M8 0h48v4h4v4h4v48h-4v4h-4v4H8v-4H4v-4H0V8h4V4h4Z"/><path class="medal-inset" d="M10 4h44v4h6v48h-6v4H10v-4H4V8h6Z"/><path class="medal-face" d="M12 9h40v4h4v38h-4v4H12v-4H8V13h4Z"/><path class="medal-trim" d="M12 9h40v3H12ZM8 13h3v38H8Z"/><path class="medal-light" d="M8 0h48v4H8ZM0 8h4v48H0Z"/><path class="medal-selection" d="M-5 13V-5h18m38 0h18v18m0 38v18H51m-38 0H-5V51"/><g class="node-lock"><path class="node-status-socket" d="M48 1h15v18H45V4h3Z"/><path class="node-lock-art" d="M50 4h8v3h2v9H48V7h2Zm2 3h4V6h-4Zm1 4v3h2v-3Z"/></g><g class="node-learned"><path class="node-status-socket" d="M48 1h15v18H45V4h3Z"/><path class="node-check-art" d="m48 9 3 3 7-7 3 3-10 10-6-6Z"/></g></svg>';
  const badge=id=>medal+'<svg class="node-glyph" viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="35" text-anchor="middle">'+glyphs[id]+'</text></svg>';
  document.body.classList.add('node-tree-app');
  board.style.setProperty('--tree-width',L.width+'px');board.style.setProperty('--tree-height',L.height+'px');
  $('skillTree').querySelector('.workshop-heading').hidden=true;board.querySelector('.branch-labels').hidden=true;
  const viewport=document.createElement('div');viewport.className='tree-map-viewport';viewport.tabIndex=0;viewport.setAttribute('role','group');viewport.setAttribute('aria-label','技能树画布，拖动探索，滚轮或双指缩放');world.replaceWith(viewport);viewport.append(world);
  const toolbar=document.createElement('div');toolbar.className='tree-map-toolbar';
  toolbar.append($('skillCount'));board.prepend(toolbar);board.querySelector('.tree-legend').hidden=true;
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+L.width+' '+L.height);svg.setAttribute('aria-hidden','true');svg.classList.add('skill-lines','tree-map-lines');
  function roundedPath(points){let d='M'+points[0].join(' ');for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],r=Math.min(30,Math.hypot(b[0]-a[0],b[1]-a[1])/2,Math.hypot(c[0]-b[0],c[1]-b[1])/2),u=Math.hypot(b[0]-a[0],b[1]-a[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]);d+=' L'+(b[0]+(a[0]-b[0])*r/u)+' '+(b[1]+(a[1]-b[1])*r/u)+' L'+(b[0]+(c[0]-b[0])*r/v)+' '+(b[1]+(c[1]-b[1])*r/v);}return d+' L'+points.at(-1).join(' ');}
  const edges=[];
  for(const skill of P.SKILLS){const [x,y,,branch]=layout[skill.id],node=$('node-'+skill.id);node.dataset.branch=branch;node.style.cssText='left:'+x+'px;top:'+y+'px;--branch-color:'+colors[branch];
    const core=node.querySelector('.skill-icon');core.classList.add('skill-core');core.innerHTML=badge(skill.id)+'<span class="node-mini-level" aria-hidden="true"></span>';
    const price=document.createElement('span');price.className='node-price';node.append(price);
    for(const [parent,required]of skill.requires){const path=document.createElementNS(NS,'path');path.id='edge-'+skill.id+(skill.requires[0][0]===parent?'':'-'+parent);path.dataset.from=parent;path.dataset.to=skill.id;if(!P.skillEnabled(skill.id)||!P.skillEnabled(parent))path.style.display='none';path.setAttribute('vector-effect','non-scaling-stroke');path.setAttribute('d',roundedPath(L.routes[parent+':'+skill.id]));path.style.setProperty('--branch-color',colors[branch]);svg.append(path);edges.push({path,parent,child:skill.id,required});}
  }
  world.querySelector('.skill-lines').replaceWith(svg);
  const detail=document.querySelector('.skill-detail'),portrait=document.createElement('div');
  portrait.className='talent-portrait';portrait.setAttribute('aria-hidden','true');
  portrait.innerHTML='<div class="portrait-medal"></div><span class="portrait-branch"></span>';
  detail.prepend(portrait);
  const progress=document.createElement('div');progress.className='talent-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<i></i>';detail.querySelector('.skill-detail-heading').after(progress);
  function updatePortrait(id){const skill=P.SKILLS.find(s=>s.id===id),node=$('node-'+id),n=level(id);if(!skill)return;
    const art=portrait.querySelector('.portrait-medal');if(art.dataset.skill!==id){art.innerHTML=badge(id);art.dataset.skill=id;}
    portrait.querySelector('.portrait-branch').textContent=branchNames[layout[id][3]];
    detail.style.setProperty('--branch-color',colors[layout[id][3]]);detail.classList.toggle('talent-owned',n>0);detail.classList.toggle('talent-locked',node.classList.contains('locked'));detail.classList.toggle('talent-ready',n===0&&node.classList.contains('affordable'));
    detail.classList.toggle('is-repeatable',skill.repeatable===true);progress.querySelector('i').style.width=(skill.repeatable?0:n/skill.max*100)+'%';
  }
  let viewBranch='all',scale=1,x=0,y=0,viewFrame=0,appliedScale=null;
  const previousLevels=new Map();
  const level=id=>Number($('nodeLevel-'+id).dataset.level??$('nodeLevel-'+id).textContent.match(/Lv\.(\d+)/)?.[1]??0);
  function refresh(){const selected=P.SKILLS.find(s=>$('node-'+s.id).classList.contains('selected'))?.id,ancestors=new Set();const visit=id=>{if(ancestors.has(id))return;ancestors.add(id);P.SKILLS.find(s=>s.id===id)?.requires.forEach(([p])=>visit(p));};if(selected){visit(selected);updatePortrait(selected);}
    for(const skill of P.SKILLS){const node=$('node-'+skill.id),n=level(skill.id),cost=!skill.repeatable&&n>=skill.max?'已满级':$('nodeLevel-'+skill.id).dataset.price||P.format(skill.base),price=node.querySelector('.node-price'),badge=node.querySelector('.node-mini-level');if(price.textContent!==cost)price.textContent=cost;const badgeText=skill.repeatable?'×'+P.format(n):n?'Lv.'+n:'';if(badge.textContent!==badgeText)badge.textContent=badgeText;if(previousLevels.has(skill.id)&&n>previousLevels.get(skill.id)){node.classList.add('just-learned');setTimeout(()=>node.classList.remove('just-learned'),500);}previousLevels.set(skill.id,n);node.classList.toggle('on-route',ancestors.has(skill.id));node.classList.toggle('branch-muted',viewBranch!=='all'&&!L.groups[viewBranch].includes(skill.id)&&!ancestors.has(skill.id));}
    for(const edge of edges){edge.path.classList.toggle('branch-muted',viewBranch!=='all'&&![edge.parent,edge.child].every(id=>L.groups[viewBranch].includes(id)||ancestors.has(id)));edge.path.classList.toggle('available',level(edge.parent)>=edge.required);edge.path.classList.toggle('learned',level(edge.child)>0);edge.path.classList.toggle('selected-route',ancestors.has(edge.parent)&&ancestors.has(edge.child));}
    const ordered=[...edges].sort((a,b)=>Number(a.path.classList.contains('learned'))-Number(b.path.classList.contains('learned')));if([...svg.children].some((path,i)=>path!==ordered[i].path))ordered.forEach(edge=>svg.append(edge.path));
  }
  refresh();
  // Input can arrive faster than the display. Commit one transform per frame, with no label measurements.
  function apply(){if(viewFrame)return;viewFrame=requestAnimationFrame(()=>{viewFrame=0;paintView();});}
  function paintView(){const r=viewport.getBoundingClientRect();if(!r.width||!r.height)return;
    const bound=(value,room,size)=>{const visible=Math.min(72,room/2,size/2);return Math.max(visible-size,Math.min(room-visible,value));};
    x=bound(x,r.width,L.width*scale);y=bound(y,r.height,L.height*scale);
    if(appliedScale!==scale){world.style.setProperty('--tree-scale',scale);world.style.setProperty('--node-scale',Math.min(1,scale/.6));appliedScale=scale;}
    world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
  }
  function activeBranch(id){viewBranch=id;refresh();}
  function home(fit=false){const r=viewport.getBoundingClientRect();if(!r.width||!r.height)return;activeBranch('all');scale=Math.max(.18,Math.min((r.width-24)/L.width,(r.height-20)/L.height,1));const responsiveWidth=document.body.classList.contains('portrait-game')?r.width:innerWidth;if(!fit&&responsiveWidth<=1000){scale=responsiveWidth<650?.72:.6;x=r.width/2-layout.time[0]*scale;y=24;}else{x=(r.width-L.width*scale)/2;y=(r.height-L.height*scale)/2;}apply();}
  function focusBranch(id){if(id==='all'){home(true);return;}const ids=L.groups[id].filter(P.skillEnabled),xs=ids.map(id=>layout[id][0]),ys=ids.map(id=>layout[id][1]),a={x:Math.min(...xs)-95,y:Math.min(...ys)-55},b={x:Math.max(...xs)+95,y:Math.max(...ys)+150},r=viewport.getBoundingClientRect();activeBranch(id);scale=Math.max((document.body.classList.contains('portrait-game')?r.width:innerWidth)<650?.5:.35,Math.min(1,(r.width-24)/(b.x-a.x),(r.height-24)/(b.y-a.y)));x=r.width/2-(a.x+b.x)/2*scale;y=r.height/2-(a.y+b.y)/2*scale;apply();const root={energy:'capacity',blade:'sharp',supply:'supply',fortune:'value'}[id];$('node-'+root).click();}
  function zoom(factor,cx,cy){const r=viewport.getBoundingClientRect(),next=Math.max(.18,Math.min(1.6,scale*factor));cx??=r.width/2;cy??=r.height/2;x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;apply();}
  viewport.addEventListener('wheel',event=>{event.preventDefault();const r=viewport.getBoundingClientRect();zoom(Math.exp(-event.deltaY*.0015),event.clientX-r.left,event.clientY-r.top);},{passive:false});
  // A node press remains a click until it moves 6 CSS pixels. Any part of the map can pan.
  const pointers=new Map();let previous=null,startPoint=null,dragging=false,suppressClick=false;
  const sample=()=>{const a=[...pointers.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:a[0];};
  function beginDrag(){dragging=true;suppressClick=true;viewport.classList.add('dragging');viewport.focus({preventScroll:true});for(const id of pointers.keys())viewport.setPointerCapture(id);}
  viewport.addEventListener('selectstart',event=>event.preventDefault());
  viewport.addEventListener('dragstart',event=>event.preventDefault());
  viewport.addEventListener('pointerdown',event=>{
    if(event.button>0)return;
    if(!pointers.size){dragging=false;suppressClick=false;startPoint={x:event.clientX,y:event.clientY};
      const selection=window.getSelection();if(selection&&(viewport.contains(selection.anchorNode)||viewport.contains(selection.focusNode)))selection.removeAllRanges();
    }
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});previous=sample();
    // Capture immediately so dragging keeps working outside the viewport. Keep taps on their node.
    (event.target.closest('.skill-node')||viewport).setPointerCapture(event.pointerId);
    if(pointers.size>1)beginDrag();else if(!event.target.closest('button'))viewport.focus({preventScroll:true});
  });
  window.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId))return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});const now=sample();
    if(!dragging&&Math.hypot(now.x-startPoint.x,now.y-startPoint.y)<6)return;
    if(!dragging)beginDrag();
    if(previous&&now){if(now.d&&previous.d){const r=viewport.getBoundingClientRect();zoom(now.d/Math.max(1,previous.d),now.x-r.left,now.y-r.top);}x+=now.x-previous.x;y+=now.y-previous.y;apply();}
    previous=now;if(event.cancelable)event.preventDefault();
  },{passive:false});
  function release(event){if(event.type==='lostpointercapture'&&event.target!==viewport)return;if(!pointers.has(event.pointerId))return;pointers.delete(event.pointerId);previous=sample();if(!pointers.size){dragging=false;startPoint=null;viewport.classList.remove('dragging');if(event.type!=='pointerup')suppressClick=false;}}
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);viewport.addEventListener('lostpointercapture',release);
  viewport.addEventListener('click',event=>{if(suppressClick&&event.detail>0){event.preventDefault();event.stopImmediatePropagation();suppressClick=false;}},true);
  function cancelGesture(){const ids=[...pointers.keys()];pointers.clear();previous=null;startPoint=null;dragging=false;suppressClick=false;viewport.classList.remove('dragging');for(const id of ids)if(viewport.hasPointerCapture(id))viewport.releasePointerCapture(id);}
  window.addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();});
  viewport.addEventListener('keydown',event=>{if(event.target!==viewport)return;const moves={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]};if(moves[event.key]){event.preventDefault();x+=moves[event.key][0];y+=moves[event.key][1];apply();}else if(event.key==='+'||event.key==='='){event.preventDefault();zoom(1.2);}else if(event.key==='-'){event.preventDefault();zoom(1/1.2);}else if(event.key==='Home'){event.preventDefault();home();}});
  let lastSize=null,lastWindowWidth=innerWidth;new ResizeObserver(()=>{const r=viewport.getBoundingClientRect();if(!r.width||!r.height)return;if(!lastSize||lastWindowWidth!==innerWidth)home();else{x+=(r.width-lastSize.width)/2;y+=(r.height-lastSize.height)/2;apply();}const purchaseId=P.SKILLS.find(s=>s.repeatable&&$('node-'+s.id).classList.contains('selected'))?.id;if(purchaseId&&!$('tenPullResult').hidden){x=r.width/2-layout[purchaseId][0]*scale;y=Math.min(r.height/2,120)-layout[purchaseId][1]*scale;apply();}lastSize={width:r.width,height:r.height};lastWindowWidth=innerWidth;}).observe(viewport);home();
  globalThis.PackSkillMap={home,zoom,refresh,layout,edges,focusBranch};
})();
