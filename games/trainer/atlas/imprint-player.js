// Each family owns its choreography. The player supplies the forest, PMD actors and exported pixelfx sheets.
const imprintScenes=Object.create(null);
const imprintPlayer=(()=>{
  const el=id=>document.getElementById(id);
  const stage=el('imprint-stage'),viewport=el('imprint-viewport');
  function part(parent,className){
    const node=document.createElement('div');node.className=className;parent.append(node);return node;
  }
  const sky=part(stage,'imprint-scene-layer'),figures=part(stage,'imprint-scene-layer');
  const artLayer=part(stage,'imprint-scene-layer imprint-art-layer'),art=imprintSheets.mount(artLayer);
  const child=part(stage,'imprint-joey'),weatherLayer=part(stage,'imprint-scene-layer imprint-art-layer');
  const weather=imprintSheets.mount(weatherLayer),meters=part(stage,'imprint-scene-layer');
  for(const [i,layer] of [sky,figures,artLayer,child,weatherLayer,meters].entries())layer.style.zIndex=i;
  const figuresByRole=new Map();
  function resize(){stage.style.transform='scale('+viewport.getBoundingClientRect().width/320+')'}
  new ResizeObserver(resize).observe(viewport);resize();
  const images=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const kind of ['mist','pulse'])imprintSheetIndex['../poison-'+kind]={fps:25,frames:26,frameSize:[48,48],pivot:[24,30],columns:6};
  let duration=4100;
  let chosen=null,t=0,raf=0,playing=false,start=0,userPaused=false;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function load(key,path){
    if(!images.has(key)){
      const img=new Image();images.set(key,img);
      img.onload=()=>{if(chosen&&!playing)paint();};img.src=path;
    }
    return images.get(key);
  }
  sky.style.background='url("move-art/forest-sun.png") center / 100% 100%';sky.style.opacity=0;
  child.style.backgroundImage='url("move-art/kangaskhan-child.png")';child.hidden=true;
  function actor(id,x,y,visible,facing){return {id,x,y,visible,facing,pose:'idle'};}
  // Sample only pose changes when selecting a scene. This keeps wind-up, strike and
  // recovery deterministic even when the player scrubs the timeline backwards.
  const roles=['self','ally','foe','back','side'];
  let attackSpans={};
  function sceneAt(time,preload=false){
    const level=Number(el('imprint-level').value);
    const f={t:time,level,value:chosen.levels[level-1],self:actor(chosen.id,72,100,true,1),
      ally:actor(25,110,118,false,1),foe:actor(19,201,100,true,-1),back:actor(21,249,83,false,-1),
      side:actor(27,241,119,false,-1),phase:(a,b)=>clamp((time-a)/(b-a)),note:text=>{f.caption=text;}};
    f.effects=[];
    f.fx=preload?key=>imprintSheets.load(key,()=>{if(chosen&&!playing)paint();}):(key,anchor,age,options)=>f.effects.push({key,anchor,age,options});
    f.duration=duration/1000;
    imprintScenes[chosen.id](f);
    if(preload&&f.rain)imprintSheets.load('145-rain',()=>{if(chosen&&!playing)paint()});
    return f;
  }
  function collectAttacks(){
    attackSpans=Object.fromEntries(roles.map(key=>[key,[]]));
    for(let i=0;i<=180;i++){
      const at=i/180,f=sceneAt(at,true);
      for(const key of roles){
        if(f[key].pose!=='attack')continue;
        const list=attackSpans[key],last=list.at(-1);
        if(last&&last.end>at-.001)last.end=(i+1)/180;
        else list.push({start:at,end:(i+1)/180});
      }
    }
  }
  function weightedFrame(weights,phase){
    let remaining=phase*weights.reduce((a,b)=>a+b,0);
    for(let i=0;i<weights.length;i++){remaining-=weights[i];if(remaining<=0)return i;}
    return weights.length-1;
  }
  function drawActor(a,key){
    const species=a.form??a.id,atlas=moveAnchors[species],img=load(species,'move-art/'+species+'.png');
    if(!img.naturalWidth||!atlas)return;
    const [size,geometry,,attack,walk]=atlas;
    let frame=Math.floor(t*duration/150)%4;
    if(a.pose==='walk' && walk){
      const stride=Math.max(15,Math.min(32,(geometry[0][2]-geometry[0][0])*1.05));
      frame=walk[0]+weightedFrame(walk[1],((a.walkDistance??(t*80))/stride)%1);
    }
    if(a.pose==='attack' && attack){
      const span=attackSpans[key].find(s=>t>=s.start-.006 && t<=s.end+.006);
      const u=span?clamp((t-span.start)/(span.end-span.start)):.5;
      frame=attack[0]+weightedFrame(attack[2],u);
    }
    if(a.pose==='sleep')frame=28+Math.floor(t*duration/280)%4;
    if(a.pose==='brace')frame=16+Math.min(3,Math.floor((a.progress??0)*4));
    if(a.pose==='charge')frame=12+Math.min(3,Math.floor((a.progress??0)*4));
    if(a.pose==='fly')frame=a.id===142?walk[0]+weightedFrame(walk[1],t*5%1):frame;
    const body=geometry[frame]??geometry[0];
    a.body={x:a.x+a.facing*body[4],y:a.y+body[5]-geometry[0][3]};
    const view=figuresByRole.get(key);
    const turns=a.turnFrame!==undefined&&a.id===19;
    const sheet=turns?load('turn-19','move-art/19-turn.png'):img;
    const tile=turns?32:size;
    const tileX=(turns?a.turnFrame:frame%4)*tile,tileY=turns?0:Math.floor(frame/4)*tile;
    const sheetUrl='url("'+sheet.src+'")',offset=-tileX+'px '+(-tileY)+'px';
    Object.assign(view.sprite.style,{width:tile+'px',height:tile+'px',
      left:Math.round(a.x-tile/2)+'px',top:Math.round(a.y-tile/2-geometry[0][3])+'px',
      transform:'scaleX('+a.facing+')',backgroundImage:sheetUrl,backgroundPosition:offset});
    view.tint.hidden=!a.tint;
    if(a.tint)Object.assign(view.tint.style,{backgroundColor:a.tint,maskImage:sheetUrl,maskPosition:offset});
  }
  function drawVitals(a,view){
    const g=moveAnchors[a.form??a.id]?.[1]?.[0];
    function gauge(node,ratio,y,fill,bg){
      node.hidden=!g||ratio===undefined;if(node.hidden)return;
      node.style.left=(Math.round(a.x)-13)+'px';node.style.top=y+'px';node.style.backgroundColor=bg;
      node.firstChild.style.backgroundColor=fill;
      node.firstChild.style.width=Math.min(24,Math.max(ratio>0?1:0,Math.round(24*ratio)))+'px';
    }
    const y=g?Math.max(2,Math.round(a.y+g[1]-g[3])-7):0;
    gauge(view.health,a.health,y,a.health<=.34?'#ff917b':a.health<=.5?'#ffd070':'#9ce788','#694e52');
    gauge(view.cast,a.cast,y-(a.health===undefined?0:5),'#ffe49a','#6b5a72');
  }
  for(const key of roles){
    const group=part(figures,'imprint-scene-layer'),shadow=part(group,'imprint-foot'),sprite=part(group,'imprint-figure');
    const tint=document.createElement('i');sprite.append(tint);
    const health=part(meters,'imprint-vital'),cast=part(meters,'imprint-vital');
    health.append(document.createElement('i'));cast.append(document.createElement('i'));
    group.hidden=health.hidden=cast.hidden=true;
    figuresByRole.set(key,{group,shadow,sprite,tint,health,cast});
  }
  function paint(){
    if(!chosen)return;
    const f=sceneAt(t);
    sky.style.opacity=f.sunAge===undefined?0:sunlightLevel(f.sunAge,f.sunTail??0);
    for(const key of roles){
      const a=f[key],view=figuresByRole.get(key);view.group.hidden=!a.visible;
      if(!a.visible){view.health.hidden=view.cast.hidden=true;continue}
      view.group.style.zIndex=Math.round(a.y);
      view.shadow.style.transform='translate('+(Math.round(a.x)-8)+'px,'+(Math.round(a.groundY??a.y)-1)+'px)';
      drawActor(a,key);drawVitals(a,view);
    }
    art.begin();
    for(const key of roles){
      const a=f[key];
      if(!a.visible||!a.body||a.poisonEnd===undefined)continue;
      poisonVisual.frames(t*duration,a.poisonEnd*1000,a.poisonTick*1000,undefined,(kind,frame,opacity,rise)=>{
        art.draw('../poison-'+kind,a.body.x,a.body.y-rise,(frame+.01)/25,{opacity});
      });
    }
    for(const {key,anchor,age,options} of f.effects){
      const point=anchor.body??anchor;art.draw(key,point.x,point.y,age,options);
    }
    art.end();child.hidden=true;
    if(f.childHop!==undefined)placeKangaskhanChild(child,f.childHop,f.self.x+6,f.self.y-3,f.foe.x-5,f.foe.y-2);
    weather.begin();
    if(f.rain)placeFieldRain(weather,320,144,t*duration/1000,f.rain==='storm',reduced.matches);
    weather.end();
    const caption=f.caption||chosen.name;
    if(el('imprint-cue').textContent!==caption)el('imprint-cue').textContent=caption;
    el('imprint-time').value=Math.round(t*1000);
    el('imprint-time').setAttribute('aria-valuetext',(t*duration/1000).toFixed(1)+' 秒');
  }
  function stop(){
    cancelAnimationFrame(raf);playing=false;
    el('imprint-play').textContent=t>=1?'重播':'播放';
  }
  function tick(now){
    t=clamp((now-start)/duration);paint();
    if(t>=1)stop();else raf=requestAnimationFrame(tick);
  }
  function play(){
    if(!chosen)return;
    if(t>=1)t=0;
    playing=true;userPaused=false;start=performance.now()-t*duration;
    el('imprint-play').textContent='暂停';raf=requestAnimationFrame(tick);
  }
  function showLevel(){
    const level=Number(el('imprint-level').value);
    for(const [i,li] of [...el('levels').children].entries())li.classList.toggle('preview-level',i+1===level);
  }
  el('imprint-level').onchange=()=>{showLevel();if(chosen){collectAttacks();paint();}};
  el('imprint-play').onclick=()=>{if(playing){stop();userPaused=true;}else play();};
  el('imprint-time').oninput=e=>{stop();userPaused=true;t=+e.target.value/1000;paint();el('imprint-play').textContent=t>=1?'重播':'播放';};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop();});
  reduced.addEventListener('change',()=>{if(reduced.matches)stop();});
  return {select(d){
    if(chosen===d)return;
    stop();
    const available=d && typeof imprintScenes[d.id]==='function';
    viewport.parentElement.hidden=!available;
    el('nest-replay').hidden=d?.id!==29;
    chosen=available?d:null;
    duration=d?.id===43?7200:d?.id===48?8000:d?.id===92?9000:[16,54,56,58,63,72,77,79,83,84,86,88,95,98].includes(d?.id)?6000:4100;
    if(!chosen)return;
    for(const key of Object.keys(imprintSheetIndex)){
      if(key.startsWith(d.id+'-'))imprintSheets.load(key,()=>{if(chosen===d&&!playing)paint();});
    }
    collectAttacks();
    t=reduced.matches || userPaused ? .56 : 0;
    stage.setAttribute('aria-label',d.name+'刻印触发演示');
    paint();if(!reduced.matches&&!userPaused&&!document.hidden)play();
  }};
})();
