import {description,icon,richDescription} from './forest-rewards.js?v=core-scroll-layout-1';

export function drawCoreScroll(root,selection,labels,actions){
  const state=selection.state,detail=state.mode==='detail';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=document.createElement('div');stage.className='core-stage';root.append(stage);
  root.closest('dialog').querySelector('#panel-title').textContent=detail?'核心详情':'核心三选一';
  const choices=document.createElement('div');choices.className='core-offers';
  if(detail)choices.classList.add('detail');
  stage.append(choices);
  const feedback=document.createElement('div');feedback.className='core-feedback';feedback.setAttribute('role','status');
  stage.append(feedback);
  const cards=state.offers.map((def,index)=>{
    if(!def)return;
    const card=document.createElement(detail?'div':'button');card.className='core-card';
    if(!detail)card.type='button';
    card.setAttribute('aria-label',def.zhName+'，'+description(def.zhDesc));
    const face=document.createElement('span');face.className='core-paper';card.append(face);
    const label=(cls,value)=>{const el=document.createElement('span');el.className=cls;el.append(value);face.append(el);return el};
    label('core-name',def.zhName);
    const img=document.createElement('img');img.src=icon(def);img.alt='';label('core-icon',img);
    label('core-rarity',({C:'普通',U:'高级',R:'稀有',L:'传说'})[def.rarity]);
    face.dataset.rarity=def.rarity;
    const desc=label('core-desc',richDescription(def.zhDesc,true));
    card.addEventListener('keydown',event=>{
      if(!['PageUp','PageDown'].includes(event.key)||desc.scrollHeight<=desc.clientHeight)return;
      event.preventDefault();
      desc.scrollTop+=(event.key==='PageUp'?-1:1)*desc.clientHeight*.8;
    });
    if(detail){desc.tabIndex=0;desc.setAttribute('role','region');desc.setAttribute('aria-label','核心说明')}
    if(def.manualUse&&labels.core_manual_use_hint){
      label('core-manual',richDescription(labels.core_manual_use_hint));
      const trigger=labels['core.trigger.'+def.key];
      if(trigger)label('core-trigger',labels.core_trigger_label.replace(/:\s*$/,' · ')+trigger);
    }else label('core-duration',def.duration?labels.duration_waves_fmt.replace('%d',def.duration):labels.duration_permanent);
    if(!detail)card.onclick=()=>{
      actions.choose(index+1,def);
      if(selection.full&&selection.state===state){
        feedback.textContent='核心位已满，可返回丢弃已装备的核心，或跳过本次选择。';
        if(!reduced.matches)face.animate([{translate:'-3px 0'},{translate:'3px 0'},{translate:'0 0'}],160);
      }
    };
    if(!detail)actions.activateOnPress(card);
    choices.append(card);return card;
  });
  const buttons=document.createElement('div');buttons.className='core-actions';stage.append(buttons);
  function actionButton(label,run,disabled=false){
    const button=document.createElement('button');button.type='button';
    const face=document.createElement('span');face.textContent=label;
    button.append(face);button.disabled=disabled;button.onclick=run;
    actions.activateOnPress(button);return button;
  }
  for(const action of detail?['back','discard']:selection.full?['back','reroll','skip']:['back','reroll']){
    const confirming=action==='discard'&&state._discardConfirm;
    const label=labels['btn_'+(confirming?'confirm':action)];
    const button=actionButton(label+(action==='reroll'?' '+state.rerollCost:''),()=>{
      const current=selection.host.essence();
      actions[action]();
      if(action==='reroll'&&current<state.rerollCost&&buttons.isConnected){
        feedback.textContent='水晶不足，重掷需要 '+state.rerollCost+' 水晶。';
      }
    });
    if(action==='reroll')button.title='消耗 '+state.rerollCost+' 水晶';
    button.dataset.action=action;
    button.classList.toggle('confirm-discard',!!confirming);
    buttons.append(button);
  }
  const key=detail&&({CycleBell:'cycle',HammerOfFate:'hammer',X2:'x2'})[state.offers[1]?.key];
  if(detail&&actions.manual)buttons.prepend(actionButton(actions.manual.label,actions.manual.use,actions.manual.disabled));
  if(key)buttons.prepend(actionButton(actions[key+'Label'],actions[key],actions[key+'Used']));
  function frame(){
    if(!stage.isConnected||selection.state!==state||!selection.active)return;
    selection.updateAnimation();
    const poses=[state.left,state.mid,state.right],ready=reduced.matches||(detail?state.mid?.done:state.right?.done);
    cards.forEach((card,i)=>{
      if(!card)return;
      const pose=poses[i],done=reduced.matches||pose?.done;
      card.style.visibility=reduced.matches||pose?.started!==undefined?'visible':'hidden';
      card.firstChild.style.setProperty('--reveal',done?'0%':(6-(pose?.frame??1))*8+'%');
      card.classList.toggle('unfurled',!!done);if(!detail)card.disabled=!ready;
    });
    if(!ready)requestAnimationFrame(frame);
  }
  if(!detail){
    const wallet=document.createElement('span');wallet.className='core-wallet';
    const crystal=new Image();crystal.alt='';crystal.src='../original/src/sprites/icons/tooltip/essence.png';
    wallet.append(crystal,'水晶 '+selection.host.essence());buttons.before(wallet);
  }
  frame();
}
