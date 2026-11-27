import {OriginalRunPrepMachine} from './machine-prep.js';
import {favoritesPanel} from './prep-favorites.js';
import {bonuses,forestStoneStand,tree} from './upgrades.js';
import {stoneCard,stoneEffect,stoneOrderKey} from './fate-stones.js?v=move-category-1';
const names=['开阔森林','深邃洞窟','荒原','失落遗迹','猩红地狱','冰冷宇宙'];
const ranks=['简单','普通','困难'];
const rankIcons=['poke-ball','great-ball','ultra-ball'];
const get=id=>document.getElementById(id);
const modal=document.querySelector('dialog');
const stoneStand=get('fate-stand');
let rankingScope=new URLSearchParams(location.search).get('board');
let stage=1, page=0, selected=1, level=1;
const asset=name=>'ui/select/'+name+'.webp';
function stageInfo(id){
  const info=CampaignProgress.stageInfo(id);

  let run,records;
  try {
    run=JSON.parse(localStorage.getItem(CampaignProgress.runKey(id)));
    records=JSON.parse(localStorage.getItem(CampaignProgress.recordKey(id)))||{};
  }catch{records={}}
  const save=run&&(!run.done||run.rewardPending)&&run.stage===id ? {supported:true,difficulty:run.difficulty,wave:run.round,machine:run.machine}
    : info.save ? {...info.save,supported:false} : null;
  const levels=info.levels.map((level,i)=>{
    const seconds=records[i+1];
    const best=seconds ? Math.floor(seconds/60)+'分 '+Math.floor(seconds%60)+'秒' : level.best;
    return {...level,unlocked:level.unlocked,cleared:level.cleared||Boolean(seconds),best};
  });
  return {...info,save,levels};
}
let machine='nudge';
function enterBattle(difficulty,resume=false,order){
  location.assign('battle/?stage='+stage+'&difficulty='+difficulty+(resume?'&resume=1':'')+(order?'&stoneOrder='+order:'')+(!resume&&machine==='blast'?'&machine=blast':''));
}
function launch(difficulty,resume=false){
  if(resume){enterBattle(difficulty,resume);return;}
  let previous='',unfinished;
  try{previous=JSON.parse(localStorage.getItem(CampaignProgress.runKey(stage)))?.runId??''}catch{}
  try{unfinished=JSON.parse(sessionStorage.getItem(stoneOrderKey))}catch{}
  const {balance,offers,pending,paidOrder,status,carried}=forestStoneStand(difficulty,previous);
  const body=stoneStand.querySelector('.fate-body');
  const intro=document.createElement('p');intro.className='fate-intro';
  intro.textContent='源石 '+balance+(pending?'（含旧局待结算 '+pending+'）':'')+'　·　可携带 1 颗命运石出征';
  intro.setAttribute('role','status');
  if(unfinished&&paidOrder?.id===unfinished.id&&unfinished.previous===previous&&(unfinished.stage??1)===stage){
    intro.textContent='已有一颗命运石付款成功，继续出征即可带入新局。';
    const actions=document.createElement('div');actions.className='fate-footer fate-actions';
    const back=makeButton('返回难度选择',()=>stoneStand.close());back.textContent='返回';back.className='secondary';
    const recover=makeButton('恢复已购出征',()=>{machine=unfinished.machine??'nudge';enterBattle(paidOrder.difficulty,false,unfinished.id)});recover.textContent='恢复已购出征';
    actions.append(back,recover);body.replaceChildren(intro,actions);
    if(modal.open)modal.close();
    stoneStand.showModal();recover.focus();return;
  }
  machine='nudge';
  const blastUnlocked=bonuses().isBlastMachineUnlocked();
  const blastOffered=tree().requirementsMet('blastmachine');
  const showMachines=blastUnlocked||blastOffered;
  const machines=document.createElement('section');machines.className='prep-machines';machines.ariaLabel='选择老虎机';
  const machineHelp=document.createElement('p');machineHelp.className='machine-help';machineHelp.setAttribute('aria-live','polite');
  machineHelp.textContent=offers.length?'先选好命运石，再点击机型出征。':'点击机型出征。';
  if(!blastUnlocked)machineHelp.textContent='在永久升级中花费 60 源石解锁爆破老虎机。';
  const favorites=bonuses().getCoreFavoriteSlots()>0;
  if(!offers.length&&!favorites&&!showMachines){enterBattle(difficulty);return;}
  const grid=document.createElement('div');grid.className='fate-grid';
  let starting=false;
  const depart=stone=>{
    if(starting)return;
    let id;
    if(stone){
      try{
        id=crypto.randomUUID();
        sessionStorage.setItem(stoneOrderKey,JSON.stringify({id,key:stone.key,stage,difficulty,previous,machine}));
      }catch{intro.textContent='无法保存出征选项，请重试';return;}
    }
    starting=true;enterBattle(difficulty,false,id);
  };
  grid.className='stand-slots';
  const info=document.createElement('div');info.className='stand-info';
  let selected;
  if(showMachines){
    const picker=new OriginalRunPrepMachine({
      unlocks:()=>({blastUnlocked,blastOffered,stoneShopOwned:!!offers.length,coreFavoriteSlots:Number(favorites),demo:false}),
      // The DOM preparation panels own their input and persistent favorites.
      panels:{open(){},update(){},pointerDown:()=>false,pointerUp:()=>false,keyPressed:()=>false,
        close(){},isClosed:()=>true,result:()=>({stone:selected?.key,pickups:[]})},
      clearPendingStonePurchase(){},setPendingStonePurchase(){},setCorePickups(){},click(){},hover(){},locked(){},
      play:result=>{machine=result.machine;depart(selected)}
    });
    picker.open(stage,difficulty);
    const layout=picker.layout();
    for(const [i,entry] of picker.entries.entries()){
      const label=entry.id==='blast'?'爆破老虎机':'微调老虎机';
      const card=makeButton(label,()=>{
        const rect=layout[i],x=rect.x+rect.w/2,y=rect.y+rect.h/2;
        picker.pointerDown(x,y);picker.pointerUp(x,y);
        if(picker.phase==='picked'){
          for(const b of machines.children)b.disabled=true;
          card.setAttribute('aria-pressed','true');
          machineHelp.textContent=label+' · 出征';
          back.disabled=true;
        }
      });
      card.disabled=!!entry.locked;
      const image=document.createElement('span');image.className='prep-machine-art';
      image.dataset.machine=entry.id;image.setAttribute('aria-hidden','true');
      card.append(image,entry.locked?label+'（待解锁）':label);machines.append(card);
    }
    let previous=performance.now();
    const advance=now=>{
      if(!stoneStand.open||starting)return;
      picker.update(Math.min(.1,(now-previous)/1000));previous=now;
      if(!starting)requestAnimationFrame(advance);
    };
    requestAnimationFrame(advance);
  }
  const slots=[];
  const skip=makeButton('直接出征',()=>depart(selected));
  function refresh(){
    for(const {button,offer} of slots)button.setAttribute('aria-pressed',String(offer===selected||offer.key===carried));
    skip.textContent=selected?'携带'+selected.name+'出征':'直接出征';
    skip.setAttribute('aria-label',skip.textContent);
  }
  function inspect(offer){
    const details=stoneCard(offer),odds=details.querySelector('.fate-odds');
    const title=document.createElement('strong');title.textContent=offer.name+' · 品质分布';
    info.replaceChildren(title,odds);
  }
  for(const offer of offers){
    if(!offer){const empty=document.createElement('span');empty.className='stand-empty';grid.append(empty);continue}
    const held=offer.key===carried,blocked=status!=='open',short=offer.price>balance;
    const label=offer.name+'，'+(held?'已结转，免费携带':blocked?'售罄':offer.price+' 源石'+(short?'，源石不足':''));
    const button=makeButton(label,()=>{
      inspect(offer);
      if(blocked||short)return;
      selected=selected===offer?undefined:offer;refresh();
    });
    button.className='stand-slot';button.setAttribute('aria-disabled',String(blocked||short));
    if(blocked&&!held)button.classList.add('sold');
    if(short&&!blocked)button.classList.add('short');
    const face=document.createElement('span');face.className='stand-face';
    const image=new Image();image.src=offer.icon;image.alt='';
    const price=document.createElement('b');price.textContent=offer.price;
    const name=document.createElement('strong');name.className='offer-name';name.textContent=offer.name;
    const art=document.createElement('span');art.className='offer-art';art.append(image);
    const grade=document.createElement('small');grade.textContent=offer.grade;art.append(grade);
    const detail=document.createElement('span');detail.className='offer-desc';detail.textContent=stoneEffect(offer);
    const coin=new Image();coin.alt='源石';coin.src='ui/originite.png';price.prepend(coin);
    face.append(name,art,detail,price);button.append(face);activate(button,()=>inspect(offer));
    slots.push({button,offer});grid.append(button);
  }
  if(status==='carry')intro.textContent='源石 '+balance+'　·　已结转的命运石将免费带入本局';
  if(status==='sold')intro.textContent='源石 '+balance+'　·　命运石已售罄';
  const initial=offers.find(o=>o&&o.key===carried)??offers.find(Boolean);
  if(initial)inspect(initial);
  refresh();
  const footer=document.createElement('div');footer.className='fate-footer fate-actions';
  const back=makeButton('返回难度选择',()=>stoneStand.close());back.textContent='返回';back.className='secondary';
  footer.append(back);if(!showMachines)footer.append(skip);
  get('fate-title').textContent=favorites||showMachines?'出征准备':'命运石货架';
  const equipment=document.createElement('div');equipment.className='prep-layout';
  if(favorites)equipment.append(favoritesPanel());
  if(offers.length){
    const rack=document.createElement('section');rack.className='prep-stones';
    const title=document.createElement('h3');title.textContent='命运石';
    rack.append(title,intro,grid,info);equipment.append(rack);
  }
  if(showMachines){
    const dock=document.createElement('section');dock.className='prep-dock';
    const title=document.createElement('h3');title.textContent='选择机型出征';
    dock.append(title,machines,machineHelp);equipment.append(dock);
  }
  body.replaceChildren(equipment,footer);
  if(modal.open)modal.close();
  stoneStand.showModal();
  const firstChoice=body.querySelector('button:not(:disabled)')??back;
  firstChoice.focus({preventScroll:true});stoneStand.scrollTop=0;
}
function showDialog(title,lines,confirm){
  get('record-title').textContent=title;
  get('details').replaceChildren(...lines.map(line=>{const p=document.createElement('p');p.textContent=line;return p;}));
  const form=modal.querySelector('form');
  for(const b of form.querySelectorAll('[type=button]'))b.remove();
  if(confirm){
    const ok=document.createElement('button');ok.type='button';ok.textContent='开始新局';ok.onclick=confirm;form.append(ok);
  }
  modal.showModal();
}
function makeButton(label,click){
  const button=document.createElement('button');
  button.type='button';button.setAttribute('aria-label',label);button.onclick=click;
  return button;
}
function activate(button,action){
  button.onfocus=action;
  button.onpointerenter=e=>{if(e.pointerType==='mouse')action();};
}
function drawMaps(){
  const nextStage=names.findIndex((_,i)=>!stageInfo(i+1).unlocked);
  const unlockHint=nextStage>0?'通关「'+names[nextStage-1]+'」普通难度，解锁「'+names[nextStage]+'」。':'';
  get('notice').textContent=unlockHint;
  get('cards').replaceChildren();
  get('page').setAttribute('aria-label',page?'上一页地图':'下一页地图');
  get('page').firstElementChild.textContent=page?'上一页':'下一页';
  get('pages').textContent=(page+1)+' / 2';
  get('maps').dataset.page=page;
  for(let index=page*3;index<page*3+3;index++){
    const id=index+1,info=stageInfo(id);
    const card=makeButton(info.unlocked?names[index]:'第'+id+'关，未解锁',()=>{location.hash='stage-'+id;});
    card.className='map-card';
    card.disabled=!info.unlocked;
    if(card.disabled&&index>0){
      const requirement='通关「'+names[index-1]+'」普通难度后解锁';
      card.title=requirement;card.setAttribute('aria-label','第'+id+'关，'+requirement);
    }
    const face=document.createElement('span');
    const art=document.createElement('img');
    art.src=asset('stage'+id);art.className='scenery';art.alt='';
    const title=document.createElement('strong');title.textContent=info.unlocked?names[index]:'第'+id+'关 · 未解锁';
    const medals=document.createElement('i');medals.className='medals';
    if(info.unlocked)info.levels.forEach((l,i)=>{if(l.cleared){const badge=new Image();badge.src=asset('medal'+(i===0?1:2));badge.alt=ranks[i]+'已通关';medals.append(badge);}});
    face.append(art,title,medals);card.append(face);
    get('cards').append(card);
    if(card.disabled)continue;
    const highlight=()=>{
      selected=id;
      for(const el of get('cards').children)el.classList.toggle('chosen',el===card);
      get('notice').textContent=unlockHint;
    };
    activate(card,highlight);card.classList.toggle('chosen',id===selected);
  }
}
function drawLevels(){
  const info=stageInfo(stage);
  get('heading').textContent='第'+stage+'关';
  const machineNote=stage===1?(bonuses().isBlastMachineUnlocked()?'开始新局后可选择微调或爆破老虎机。':'爆破老虎机：通关深邃洞窟普通难度，取得「解封纹章」后，可在永久升级中用 60 源石解锁。'):'';
  get('notice').textContent=machineNote;
  get('choices').replaceChildren();
  for(const [i,data] of info.levels.entries()){
    const id=i+1;
    const button=makeButton(ranks[i],()=>{
      if(info.save)showDialog('开始新局？',['本关已有存档。新局保存后会替换原进度。'],()=>launch(id));else launch(id);
    });
    button.innerHTML='<span><i class="rank-face"><img alt="" src="atlas/item-icons/'+rankIcons[i]+'.png"></i><strong>'+ranks[i]+'</strong></span><small></small>';
    button.querySelector('small').textContent=data.unlocked?'最佳时间　'+(data.best??'暂无记录'):'通关「'+ranks[i-1]+'」解锁';
    get('choices').append(button);
    if(!data.unlocked){
      button.disabled=true;
      const hint='通关「'+ranks[i-1]+'」后解锁';
      button.title=hint;
      button.setAttribute('aria-label',ranks[i]+'，未解锁，'+hint);
      continue;
    }
    if(data.cleared){const badge=new Image();badge.className='earned';badge.alt='已通关';badge.src=asset(i===0?'medal1':'medal2');button.firstChild.append(badge);}
    button.classList.toggle('chosen',level===id);
    activate(button,()=>{level=id;for(const el of get('choices').children)el.classList.toggle('chosen',el===button);get('notice').textContent=machineNote;});
  }
  const available=stageInfo(6).levels[0].cleared;
  get('endless').onclick=()=>{
    let run=null,best=0;
    try{run=JSON.parse(localStorage.getItem('trainer.endless.'+stage+'.v1'));best=Number(localStorage.getItem('trainer.endless.best.'+stage))||0}catch{}
    const enter=(resume=false,machine='nudge')=>location.assign('battle/?stage='+stage+'&difficulty=3&mode=endless&machine='+machine+(resume?'&resume=1':''));
    showDialog(names[stage-1]+' · 无尽模式',[available?'最高守住 '+best+' 波':'通关冰冷宇宙简单难度后解锁。']);
    if(!available)return;
    const form=modal.querySelector('form');
    function action(label,fn){const b=makeButton(label,fn);b.textContent=label;form.append(b)}
    if(run&&!run.done)action('继续第 '+run.round+' 波',()=>enter(true));
    const depart=machine=>{if(run&&!run.done){modal.close();showDialog('替换无尽存档？',['本图无尽存档将由新局替代。'],()=>enter(false,machine))}else enter(false,machine)};
    action('微调机出征',()=>depart('nudge'));
    if(bonuses().isBlastMachineUnlocked())action('爆破机出征',()=>depart('blast'));
  };
  get('ranking').onclick=async()=>{
    showDialog(names[stage-1]+' · 参考版公共榜',[]);
    const {showRanking}=await import('./ranking.js?v=rank-rows-2');
    if(modal.open)showRanking(get('details'),{stage,difficulty:rankingScope==='endless'?undefined:Number(rankingScope)||level},modal);
    rankingScope=null;
  };
  const save=info.save;
  get('save').disabled=!save?.supported;
  get('save').querySelector('b').textContent=save?(save.supported?names[stage-1]+' · '+ranks[save.difficulty-1]:'此存档暂时无法读取'):'暂无存档';
  get('save').querySelector('em').textContent=save?.supported?(save.machine==='blast'?'爆破 · ':'')+'波次 '+save.wave:'';
  get('save').onclick=()=>{if(save?.supported)launch(save.difficulty,true);};
  get('records').onclick=()=>{
    showDialog(names[stage-1]+' · 关卡记录',[]);
    const list=document.createElement('dl');list.className='level-records';
    info.levels.forEach((entry,i)=>{
      const title=document.createElement('dt'),time=document.createElement('dd');
      const ball=new Image();ball.alt='';ball.src='atlas/item-icons/'+rankIcons[i]+'.png';
      title.append(ball,ranks[i]);time.textContent=entry.best??'暂无通关时间';list.append(title,time);
    });
    get('details').append(list);
  };
}
function render(){
  const match=/^#stage-([1-6])$/.exec(location.hash);
  const isLevel=!!match&&stageInfo(Number(match[1])).unlocked;
  get('maps').hidden=isLevel;get('levels').hidden=!isLevel;
  get('selector').classList.toggle('difficulty',isLevel);get('notice').textContent='';
  get('return').setAttribute('aria-label',isLevel?'返回地图选择':'返回主页');
  if(isLevel){stage=Number(match[1]);selected=stage;page=Math.floor((stage-1)/3);level=1;drawLevels();}
  else drawMaps();
  document.title=(isLevel?names[stage-1]+' · 选择难度':'选择地图')+' · 赌狗训练师';
}
get('return').onclick=()=>{if(get('maps').hidden)location.hash='maps';else location.assign('./');};
get('page').onclick=()=>{page=1-page;selected=page*3+1;get('notice').textContent='';drawMaps();};
window.addEventListener('hashchange',()=>{render();get('return').focus({preventScroll:true});});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!stoneStand.open){e.preventDefault();get('return').click();}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
render();

if(rankingScope&&/^#stage-[1-6]$/.test(location.hash)){history.replaceState(null,'',location.pathname+location.hash);get('ranking').click()}
