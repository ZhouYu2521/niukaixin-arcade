export function fieldGuide(board,state){
  const key='dugou.fieldGuide.v1';
  const completed=new Set(JSON.parse(localStorage.getItem(key)||'[]'));
  const steps=[
    ['#handle','拉动摇杆。三枚同系符号连线即可招募一只宝可梦。'],
    ['#brake0,#brake1,#brake2','点击亮起的列键免费微调，移动一列再检查中奖线。'],
    ['#battle','打开队伍查看宝可梦的招式与等级，确认谁适合站在前排。'],
    ['#coreScroll','核心倒数结束后，点击卷轴，从三个核心中选择一个改变机身规则。'],
    ['#ready','拖动队员调整站位，点击出战开始本波。'],
    ['#shop','打开补给商店，用水晶购买装备。'],
    ['#chart','打开战斗统计，查看上波的输出、治疗与承伤。'],
    ['#portal','激活吞噬，再将素材拖给要培养的队员。'],
  ];
  const guide=document.createElement('aside'),message=document.createElement('span'),dismiss=document.createElement('button');
  guide.className='field-guide';guide.ariaLabel='新手引导';dismiss.type='button';dismiss.textContent='收起引导';
  guide.append(message,dismiss);board.after(guide);
  function save(){localStorage.setItem(key,JSON.stringify([...completed]))}
  function available(selector){
    if(selector==='#battle'||selector==='#ready')return state.team.length>0;
    if(selector==='#coreScroll')return state.turns===0;
    if(selector==='#shop'||selector==='#chart')return state.battles>0;
    if(selector==='#portal')return state.team.length>1;
    return true;
  }
  function refresh(){
    if(state.spinsUsed>0&&!completed.has('#handle')){completed.add('#handle');save()}
    const next=steps.find(([selector])=>!completed.has(selector)&&[...board.querySelectorAll(selector)].some(el=>!el.disabled&&!el.hidden&&el.getClientRects().length)&&available(selector));
    guide.hidden=!next||completed.has('closed')||state.done||document.querySelector('dialog[open]')!=null;
    if(next)message.textContent=next[1];
    else if(!state.team.length&&!completed.has('closed')&&!state.done&&!document.querySelector('dialog[open]')){
      guide.hidden=false;message.textContent='继续拉杆寻找连线，招募到队员后即可出战。';
    }
  }
  dismiss.onclick=()=>{completed.add('closed');save();refresh()};
  board.addEventListener('click',event=>{
    const step=steps.find(([selector])=>event.target.closest(selector));
    if(step&&!completed.has(step[0])){completed.add(step[0]);save()}
    refresh();
  },true);
  const observer=new MutationObserver(refresh);
  observer.observe(board,{subtree:true,attributes:true,attributeFilter:['disabled','hidden']});
  for(const dialog of document.querySelectorAll('dialog'))observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  refresh();
}
