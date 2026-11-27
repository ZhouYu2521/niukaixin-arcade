function openBoostPreview(stage,ailments){
  const el=id=>document.getElementById(id);
  const types=ailments?Object.entries(ailmentVisual).map(([key,[name]])=>[key,name]):abilityBoosts.types.flatMap(([key,name])=>[[key,name],['down-'+key,name.replace('提升','下降')]]);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const duration=3600;
  let picked=[],kind,ms=0,raf=0,last=0,playing=false;
  document.body.classList.add('move-dex','boost-dex');
  const title=ailments?'异常状态图鉴':'能力变化图鉴';
  document.title=title+' · 赌狗训练师';
  el('book-title').textContent=title;
  el(ailments?'ailment-view':'boost-view').setAttribute('aria-current','page');
  el('kitrows').closest('section').hidden=true;
  el('motion-scene').parentElement.hidden=true;
  const notes=document.querySelector('.move-notes');
  const heading=document.createElement('h2');
  const buttons=document.createElement('div');buttons.className='boost-options';
  buttons.setAttribute('role','group');buttons.setAttribute('aria-label',ailments?'选择异常状态':'选择能力提升或下降');
  const label=document.createElement('label');label.textContent='预览宝可梦 ';
  const species=document.createElement('select');
  for(const mon of reviewRoster)species.add(new Option(mon.name,mon.id));
  species.value='25';label.append(species);notes.replaceChildren(heading,buttons,label);
  const multi=document.createElement('input');multi.type='checkbox';
  if(!ailments){
    const toggle=document.createElement('label');toggle.append(multi,' 叠加预览');
    buttons.before(toggle);
    multi.onchange=()=>{if(!multi.checked&&picked.length>1)location.hash=picked[0];};
  }
  const slider=el('time'),play=el('play');
  function paint(){
    stage.previewBoost(Number(species.value),ailments?kind:picked,ms,ailments);
    slider.value=Math.round(ms/duration*1000);
    el('clock').value=(ms/1000).toFixed(1)+' 秒';
    slider.setAttribute('aria-valuetext',el('clock').value);
    play.textContent=playing?'暂停':ms>=duration?'重播':'播放';
  }
  function stop(){cancelAnimationFrame(raf);playing=false;}
  function tick(now){
    ms=Math.min(duration,ms+now-last);last=now;
    if(ms===duration)stop();
    paint();
    if(playing)raf=requestAnimationFrame(tick);
  }
  function start(){
    stop();if(ms===duration)ms=0;
    last=performance.now();playing=true;paint();raf=requestAnimationFrame(tick);
  }
  function select(){
    const keys=location.hash.slice(1).split(',');
    picked=types.map(([key])=>key).filter(key=>keys.includes(key));
    if(!picked.length)picked=[ailments?types[0][0]:'down-accuracy'];
    if(ailments)picked=picked.slice(0,1);
    if(picked.length>1)multi.checked=true;
    kind=picked[0];
    const names=types.filter(([key])=>picked.includes(key)).map(([,name])=>name);
    heading.textContent=picked.length>1?'能力叠加':names[0];heading.id='move-title';
    el('stage').setAttribute('aria-label',species.selectedOptions[0].text+'的'+names.join('、')+'特效预览');
    for(const b of buttons.children)b.setAttribute('aria-pressed',String(picked.includes(b.dataset.kind)));
    stop();ms=reduced.matches||multi.checked?1200:0;if(ms)paint();else start();
  }
  for(const [key,name] of types){
    const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.kind=key;
    if(!ailments){
      const icon=document.createElement('span');
      icon.className='boost-key-icon';icon.setAttribute('aria-hidden','true');
      icon.style.backgroundImage="url('move-art/"+abilityBoosts.sprite(key).file+".png')";
      b.prepend(icon);
    }
    b.onclick=()=>{
      let next=[key];
      if(multi.checked){
        const stat=key.replace(/^down-/,'');
        next=picked.filter(k=>k.replace(/^down-/,'')!==stat);
        if(!picked.includes(key)||!next.length)next.push(key);
      }
      const hash='#'+next.join(',');
      if(location.hash===hash)select();else location.hash=hash;
    };buttons.append(b);
  }
  play.onclick=()=>{if(playing){stop();paint();}else start();};
  slider.oninput=()=>{stop();ms=Number(slider.value)*duration/1000;paint();};
  species.onchange=select;
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();paint();}});
  reduced.addEventListener('change',select);
  window.addEventListener('hashchange',select);stage.onLoad(paint);select();
}
