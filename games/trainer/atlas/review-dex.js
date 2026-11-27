(() => {
  const el=id=>document.getElementById(id);
  const view=new URLSearchParams(location.search).get('view');
  const builds=view==='builds', basic=view==='basic';
  const stage=createReviewStage(el('stage'));
  if(view==='boosts'||view==='ailments'){openBoostPreview(stage,view==='ailments');return;}
  el('facts').remove();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const titles={trait:'专属特性',skill:'主动技能',basic:'普攻'};
  const moves=[];
  for(const mon of reviewRoster){
    const routes=mon.baby?[[mon.name+' · 宝宝普攻',null,null,[mon.basic.name,mon.basic.effect]]]:mon.routes;
    routes.forEach(([route,trait,skill,attack],i)=>{
      const key=mon.id+(mon.baby?'':i?'b':'a');
      const scripts=reviewScores.get(key);
      for(const [j,[slot,pair]] of Object.entries({trait,skill,basic:attack}).entries()){
        if(!pair)continue;
        const raw=scripts?.[mon.baby?0:j];
        moves.push({mon,route,i,range:mon.ranges[i][slot],aim:mon.aim[i][slot],key:'p'+mon.id+'-'+(i?'b':'a')+'-'+slot,slot,name:pair[0],desc:pair[1],plan:raw&&stage.compile(mon,slot,raw,i)});
      }
    });
  }
  let current,sequence=[],raf=0,time=0,start=0,playing=false,onlyBaby=false;
  let aimScene=false;
  const sceneDuration=()=>aimScene?current.plan.aim.phaseMs:current.plan.motionDuration;
  const sceneTime=()=>aimScene?Math.min(time,current.plan.aim.phaseMs-1):current.plan.aim.phaseMs+time;
  const url=(m,v)=>'kanto.html'+(v?'?view='+v:'')+'#'+m.key;
  const same=(m,slot)=>moves.find(x=>x.mon===m.mon&&x.i===m.i&&x.slot===slot)||m;
  function paint(){
    if(!current?.plan)return;
    el('outcome').textContent=stage.render(current.plan,sceneTime());
    el('time').value=Math.round(time/sceneDuration()*1000);
    el('clock').value=(time/1000).toFixed(1)+' 秒';
    el('time').setAttribute('aria-valuetext',el('clock').value);
  }
  stage.onLoad(paint);
  function stop(){
    cancelAnimationFrame(raf);playing=false;
    el('play').textContent=current?.plan&&time>=sceneDuration()?'重播':'播放';
  }
  function play(){
    if(!current?.plan)return;
    stop();if(time>=sceneDuration())time=0;
    start=performance.now()-time;playing=true;el('play').textContent='暂停';
    function tick(now){time=Math.min(now-start,sceneDuration());paint();if(time>=sceneDuration())stop();else raf=requestAnimationFrame(tick);}
    raf=requestAnimationFrame(tick);
  }
  function rankClass(mon){return 'rank-'+(mon.grade==='特殊'?'special':mon.rank);}
  function slotLabel(m){
    return m.range?titles[m.slot]+' · '+m.range:titles[m.slot];
  }
  function button(m){
    return '<button type="button" class="branch-watch watch" data-key="'+m.key+'" aria-pressed="'+(current===m)+'">▶ '+m.name+'</button>';
  }
  function select(m,autoplay=false,save=true){
    if(!m)return;
    stop();current=m;time=0;
    if(save)history.replaceState(null,'',url(m,view));
    el('flow-view').href=url(m,'builds');el('skill-view').href=url(m,'');el('basic-view').href=url(same(m,'basic'),'basic');
    el('preview-label').textContent=slotLabel(m);
    el('performer').textContent='#'+String(m.mon.id).padStart(3,'0')+' '+m.mon.name+' / '+m.route;
    el('move-title').textContent=m.name;el('description').textContent=m.desc;
    el('move-aim').hidden=!m.aim;
    el('move-distance').textContent=m.aim?.distance||'';
    el('move-target').textContent=m.aim?.target||'';
    el('theater').dataset.previewKey=m.key;
    el('example').hidden=Boolean(m.plan);
    el('example').textContent=m.plan?'':'这段演示正在制作中。';
    el('outcome').hidden=false;el('outcome').textContent='';
    el('stage').setAttribute('aria-label',m.mon.name+'的'+m.name+'。'+m.desc);
    el('play').disabled=el('time').disabled=!m.plan;
    if(builds){
      const mon=m.mon, options=moves.filter(x=>x.mon===mon);
      el('build-picker').textContent='选择宝可梦 · '+mon.name;
      el('build-identity').className='build-identity '+rankClass(mon);
      el('build-identity').innerHTML='<img src="sprites/'+mon.id+'.png" width="55" height="55" alt=""><div><small>#'+mon.id+' · '+mon.grade+'</small><h2 id="build-species">'+mon.name+'</h2></div>';
      el('build-switch').innerHTML=options.filter(x=>x.slot==='basic').map(x=>'<button type="button" data-key="'+same(x,m.slot).key+'" aria-pressed="'+(x.i===m.i)+'">'+x.route+'</button>').join('');
      el('build-switch').hidden=mon.baby;
      el('build-detail').innerHTML='<dl class="build-moves">'+options.filter(x=>x.i===m.i).map(x=>'<div><dt>'+slotLabel(x)+'</dt><dd>'+button(x)+'<p>'+x.desc+'</p></dd></div>').join('')+'</dl>';
      document.querySelectorAll('[data-mon]').forEach(b=>b.setAttribute('aria-current',String(Number(b.dataset.mon)===mon.id)));
    }else document.querySelectorAll('.watch[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===m.key)));
    if(m.plan){paint();if(autoplay&&!reduced.matches)play();}
    else stage.clear();
  }
  function drawList(){
    const query=el(builds?'build-search':'kitquery').value.trim().replace(/^#/,'');
    const grade=el('build-grade').value,role=el('build-role').value;
    sequence=moves.filter(m=>(!basic||m.slot==='basic')&&(!onlyBaby||m.mon.baby)&&(!builds||(!grade||m.mon.grade===grade)&&(!role||m.route.includes(role)))&&(!query||Number(query)===m.mon.id||[m.mon.name,m.name,m.desc,m.route,m.range||''].some(t=>t.includes(query))));
    const mons=[...new Set(sequence.map(m=>m.mon))];
    el(builds?'build-count':'found').textContent=mons.length+' 只 · '+sequence.length+' 段演示';
    if(builds)el('build-list').innerHTML=mons.map(p=>'<button class="build-pokemon '+rankClass(p)+'" type="button" data-mon="'+p.id+'" aria-current="'+(current?.mon===p)+'"><img loading="lazy" width="42" height="42" src="sprites/'+p.id+'.png" alt=""><span class="build-pokemon-name"><small>#'+p.id+'</small>'+p.name+'</span><small>'+p.grade+'</small></button>').join('');
    else el('kitrows').innerHTML=mons.map(p=>'<article class="'+rankClass(p)+'"><a href="index.html#'+p.id+'"><img loading="lazy" src="sprites/'+p.id+'.png" width="48" height="48" alt=""><strong>'+p.name+'</strong></a>'+[0,1].map(i=>{const row=sequence.filter(m=>m.mon===p&&m.i===i);return row.length?'<div><b>'+row[0].route+'</b>'+row.map(m=>'<p>'+slotLabel(m)+' '+button(m)+'</p>').join('')+'</div>':'';}).join('')+'</article>').join('');
  }
  function chooseScene(aim){
    stop();aimScene=aim;time=0;
    el('motion-scene').setAttribute('aria-pressed',String(!aim));
    el('aim-scene').setAttribute('aria-pressed',String(aim));
    paint();
    if(!reduced.matches)play();
  }
  el('motion-scene').onclick=()=>chooseScene(false);
  el('aim-scene').onclick=()=>chooseScene(true);
  el('play').onclick=()=>playing?stop():play();
  el('time').oninput=()=>{stop();time=sceneDuration()*Number(el('time').value)/1000;paint();};
  function page(n){if(sequence.length)select(sequence[(sequence.indexOf(current)+n+sequence.length)%sequence.length],true);}
  el('prev').onclick=()=>page(-1);el('next').onclick=()=>page(1);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  reduced.addEventListener('change',()=>{if(reduced.matches)stop();});
  document.body.classList.add('move-dex');
  if(builds){document.body.classList.add('branch-dex');el('branch-library').hidden=false;el('build-workspace').prepend(el('theater-home'));el('kitrows').closest('.move-library').hidden=true;}
  el('book-title').textContent=builds?'关都流派图鉴':basic?'关都普攻图鉴':'关都招式图鉴';
  document.title=el('book-title').textContent+' · 赌狗训练师';
  el(builds?'flow-view':basic?'basic-view':'skill-view').setAttribute('aria-current','page');
  el('basic-mode-filter').hidden=true;
  el('build-status').closest('label').hidden=true;
  for(const grade of new Set(reviewRoster.map(p=>p.grade)))el('build-grade').add(new Option(grade,grade));
  for(const role of ['前排','后排','近战','护','治疗','雨','火','冰','毒'])el('build-role').add(new Option(role,role));
  el('kitquery').oninput=el('build-search').oninput=el('build-grade').onchange=el('build-role').onchange=drawList;
  el('basic').textContent='宝宝普攻';for(const key of ['basic','full'])el(key).onclick=()=>{onlyBaby=key==='basic';el('basic').setAttribute('aria-pressed',String(onlyBaby));el('full').setAttribute('aria-pressed',String(!onlyBaby));drawList();};
  function picker(open){el('branch-library').classList.toggle('picker-open',open);el('build-picker').setAttribute('aria-expanded',String(open));}
  el('build-picker').onclick=()=>picker(el('build-picker').getAttribute('aria-expanded')!=='true');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')picker(false);});
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-key],[data-mon]');if(!b)return;
    if(b.dataset.key)select(moves.find(m=>m.key===b.dataset.key),true);
    else{const options=sequence.filter(m=>m.mon.id===Number(b.dataset.mon));select(options.find(m=>m.i===current.i&&m.slot===current.slot)||options[0]);picker(false);}
  });
  function fromHash(){
    const key=location.hash.slice(1),legacy=/^p(\d+)(?:-(a|b|skill|basic))?$/.exec(key);
    const m=moves.find(x=>x.key===key)||legacy&&moves.find(x=>x.mon.id===Number(legacy[1])&&x.i===Number(legacy[2]==='b')&&(x.mon.baby||x.slot===(legacy[2]==='basic'?'basic':'skill')));
    select(m?(basic?same(m,'basic'):m):moves.find(x=>x.mon.id===(basic?1:5)&&x.slot===(basic?'basic':'skill')),false,false);
  }
  window.addEventListener('hashchange',fromHash);drawList();fromHash();
})();
