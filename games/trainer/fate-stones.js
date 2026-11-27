import {forestStoneQuests} from './battle/forest-stone-quests.js?v=move-category-1';
export const stoneOrderKey='trainer.forest.stone-order.v1';
const tasks={
 spins:{label:'拉动摇杆',targets:[3,6,9],unit:'次'},
 lines:{label:'获得中奖连线',targets:[2,4,7],unit:'条'},
 victories:{label:'赢得战斗',targets:[2,4,6],unit:'波'},
 recruits:{label:'招募宝可梦',targets:[2,4,7],unit:'只'},
 gates:{label:'赢得关口战',targets:[1,2,3],unit:'场'}
};
const grades=['C','B','A'];

export function stoneEffect(stone){
 if(stone.pick)return '从 '+stone.pick+' 只候选宝可梦中选 1 只加入队伍';
 if(stone.special)return '招募 1 只宝可梦，'+Math.round(stone.special*100)+'% 概率招募百变怪';
 if(stone.level>1)return '招募 1 只 '+stone.level+' 星宝可梦';
 return '招募 '+stone.lines+' 只宝可梦';
}

export function stoneCard(stone,root=''){
 const card=document.createElement('article');card.className='fate-card';card.dataset.grade=stone.grade;
 const top=document.createElement('div');top.className='fate-card-head';
 const image=new Image();image.alt='';image.src=root+stone.icon;
 const title=document.createElement('h3');title.textContent=stone.name;
 const grade=document.createElement('span');grade.className='fate-grade';grade.textContent=stone.grade;
 const detail=document.createElement('p');detail.textContent=stoneEffect(stone);
 const labels={normal:'普通',advanced:'高级',rare:'稀有',legendary:'传说',prism:'棱彩'};
 const odds=document.createElement('small');odds.className='fate-odds';
 odds.textContent=Object.entries(labels).filter(([key])=>stone.weights[key]>0).map(([key,label])=>label+' '+Number((stone.weights[key]*100).toFixed(2))+'%').join(' · ');
 if(stone.special)odds.title='未抽中百变怪时的品质分布';
 top.append(image,title,grade);card.append(top,detail,odds);
 return card;
}

export function createStoneRun(state,pool,rerollAllowed,finalWave=10,unitCap=6,purchased){
 const definitions=new Map(pool.map(stone=>[stone.key,stone]));
 const fresh=!state.fateStones;
 const data=state.fateStones??={cards:[],rerolled:false};
 const native=forestStoneQuests(state,data,pool,finalWave,unitCap);
 if(fresh){
  const bought=definitions.get(purchased);
  const indices=grades.map((_,i)=>i).filter(i=>grades[i]!==bought?.grade);
  if(bought)data.cards[grades.indexOf(bought.grade)]={key:bought.key,phase:'held',bought:true};
  native.assign(indices);
 }
 const read=card=>{
  const stone=definitions.get(card.key);
  const task=card.quest?{label:native.label(card),unit:''}:tasks[card.task];
  return {stone,task,target:card.quest?.target??task?.targets?.[grades.indexOf(stone?.grade)]};
 };
 function replace(card){native.assign([data.cards.indexOf(card)])}
 function detach(card){
  if(card.phase!=='used')data.activeCard=card;
  replace(card);
 }
 for(const card of [...data.cards]){
  if(!card.bought)continue;
  data.purchaseKey??=card.key;
  if(['armed','pick','used'].includes(card.phase))detach(card);
 }
 function pending(phase){
  return data.activeCard?.phase===phase?data.activeCard:data.cards.find(card=>card.phase===phase);
 }
 function track(events){
  for(const card of data.cards){
   if(card.phase!=='quest'||!events[card.task])continue;
   const {target}=read(card);
   card.count=Math.min(target,card.count+events[card.task]);
   if(card.count===target){card.phase='ready';card.completedWave=state.round}
  }
 }
 function spinUsed(){
  if(data.lastCountedSpin===state.spinsUsed)return;
  data.lastCountedSpin=state.spinsUsed;
  native.spinUsed();track({spins:1});
 }
 // Older saves postponed this event until the last reel stopped.
 if(state.pendingHammer||state.pendingCopy||state.pendingNail)spinUsed();
 return {
  cards:data.cards,read,track,pending,native,spinUsed,
  activate(card){
   if(!data.cards.includes(card)||!['held','ready'].includes(card.phase)||pending('armed')||pending('pick'))return false;
   card.phase=card.candidates?.length?'pick':'armed';
   if(card.bought||card.completedWave!=null&&card.completedWave===data.reopenWave)detach(card);
   return true;
  },
  finish(card){
   card.phase='used';
   if(card===data.activeCard)delete data.activeCard;
  },
  reopenAfterBoss(wave,victory,finalWave){
   if(!victory||wave<=0||wave%10!==0||wave>=finalWave||wave===data.reopenWave)return;
   data.reopenWave=wave;
   const indices=data.cards.flatMap((card,i)=>['used','failed'].includes(card.phase)?[i]:[]);
   if(indices.length)native.assign(indices,wave+1);
  },
  addBought(key){
   if(!definitions.has(key))throw new Error('找不到已购命运石');
   const index=grades.indexOf(definitions.get(key).grade);
   if(!data.purchaseKey){data.cards[index]={key,phase:'held',bought:true};data.purchaseKey=key;native.bind()}
  },
  rerollAvailable:()=>rerollAllowed&&!data.rerolled,
  reroll(card){
   if(!rerollAllowed||data.rerolled||card.phase!=='quest')return false;
   const index=data.cards.indexOf(card);
   if(index<0||!native.assign([index],state.round,true))return false;
   data.rerolled=true;return true;
  },
  claim(card){if(card.phase!=='ready')return false;card.phase='held';return true}
 };
}
