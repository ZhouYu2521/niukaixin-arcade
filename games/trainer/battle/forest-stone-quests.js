import {totalBattleDamage} from './battle-meter.js?v=move-category-1';
import {codes,reelFamily} from './forest-symbols.js?v=move-category-1';
import {OriginalRunEvents,OriginalStoneQuests,OriginalStoneRuntime} from './original-stone-quests.js';
import {questLabels} from './stone-quest-labels.js';

const grades=['C','B','A'];
export function forestStoneQuests(state,data,pool,finalWave,unitCap){
 const battlefield={wave:{id:state.round-1}},ui={_stoneInitialized:true,_stoneQuests:{},_stoneQuestSeen:data.seen??={}};
 const events=new OriginalRunEvents({now:()=>performance.now()/1000,questContext:()=>({battlefield,finalWave,coins:state.coins}),
  onQuestDone:id=>{(data.completed??={})[id]=state.round}});
 // Rank promotion and faction synergies have different progression systems here.
 for(const [id,q] of Object.entries(events.state.byId)){
  const c=q.conditions;
  if(q.grade==='S'||q.event?.startsWith('rank')||
   c.synergy||c.rank1||c.rank2||c.recruits)delete events.state.byId[id];
 }
 events.state.counts=data.counts??={};
 const identities=new WeakMap();
 const roster=()=>state.team.map((sym,i)=>{
  const imprints=state.imprints[i];
  if(!identities.has(imprints))identities.set(imprints,{imprints});
  return Object.assign(identities.get(imprints),{sym:codes[reelFamily(sym)],name:sym,absorbLV:state.levels[i]});
 });
 const context=()=>({wave:state.round,finalWave,endless:!!state.endless,machine:state.machine??'nudge',roster:roster(),coins:state.coins,
  essence:state.crystals,unitCap,ownedUnitCount:state.team.length});
 const quests=new OriginalStoneQuests(events,{policy:{enabled:false},countUniqueTypes:()=>({})},context);
 const random=max=>1+Math.floor(Math.random()*max);
 const byGrade=g=>pool.filter(s=>s.grade===g);
 const runtime=new OriginalStoneRuntime({get:key=>pool.find(s=>s.key===key),cardGradeOf:s=>s.grade,poolForGrade:byGrade,
  pickForGrade:g=>{const list=byGrade(g);return list[random(list.length)-1]}},quests,{ui,battlefield,random},{});
 function bind(){
  ui._stoneQuests={};
  for(const card of data.cards){
   if(!card?.quest)continue;
   // Native imprint tracking uses transient object identity. Save only its progress.
   if(card.quest.event?.startsWith('imprint'))Object.defineProperty(card.quest,'seen',{
    value:card.quest.seen instanceof WeakSet?card.quest.seen:undefined,enumerable:false,writable:true,configurable:true
   });
   events.state.byId[card.quest.id]=card.quest;
   ui._stoneQuests[card.key]=card.quest.id;
  }
  quests.bind(ui,battlefield);battlefield.rosterUnits=roster();events.refreshRoster();
 }
 bind();
 function sync(){
  data.counts=events.state.counts;
  for(const card of data.cards){
   if(card?.phase!=='quest'||!card.quest)continue;
   const q=card.quest;card.count=q.current;
   if(q.completed){card.phase='ready';card.completedWave=q.completedWave}
   else if(q.failed)card.phase='failed';
  }
 }
 function assign(indices,wave=state.round,keepOnFailure=false){
  battlefield.wave.id=state.round-1;
  const previousOwned=keepOnFailure?{...ui._ownedStones}:undefined;
  const assignedCount=runtime.assignCards(indices.map(i=>i+1),{wave});
  if(keepOnFailure&&!assignedCount){
   ui._ownedStones=previousOwned;
   bind(); // 从现有卡片恢复任务绑定，继续累计原任务进度。
   return 0;
  }
  let assigned=0;
  for(const i of indices){
   const grade=grades[i],fallback=pool.find(s=>s.grade===grade);
   if(ui._ownedStones[i+1]){
    if(!keepOnFailure)data.cards[i]={key:fallback.key,phase:'used'};
    continue;
   }
   const stone=pool.find(s=>s.grade===grade&&ui._stoneQuests[s.key]);
   const q=events.state.byId[ui._stoneQuests[stone.key]];
   data.cards[i]={key:stone.key,phase:'quest',quest:q,count:0};assigned++;
  }
  bind();return assigned;
 }
 return {assign,bind,label:card=>questLabels[card.quest.id],
  spinUsed(){battlefield.wave.id=state.round-1;events.onSpinUsed();sync()},
  result(won,nudge,symbols,blast=false){
   battlefield.wave.id=state.round-1;
   if(nudge)events.action('nudge');
   const lines=symbols.map((_,i)=>i+1);
   events.onSlotWin({won,winningLines:lines,allWinningLinesAfterNudge:nudge||blast?lines:undefined,
    symbolsByLine:Object.fromEntries(symbols.map((s,i)=>[i+1,codes[s]]))});
   sync();
  },
  action(kind){battlefield.wave.id=state.round-1;if(kind==='absorb'){events.onAbsorb();battlefield.rosterUnits=roster();events.refreshRoster()}else events.action(kind);sync()},
  begin(team,openingCoins){
   battlefield.wave.id=state.round;
   const entries=roster().map((u,i)=>Object.assign(u,{name:team[i].name,allyRef:{
    get alive(){return team[i].hp>0},get hp(){return team[i].hp},get maxhp(){return team[i].max},
    get _battleDamageDealt(){return totalBattleDamage(team[i])}
   }}));
   battlefield.rosterUnits=entries;
   quests.beginBattle(battlefield,{...context(),coins:openingCoins,roster:entries});
  },
  end(won){
   for(const u of battlefield.rosterUnits??[])if(!u.allyRef.alive)quests.onDeath(battlefield,u.allyRef);
   quests.onWaveEnd(ui,{waveId:state.round,victory:won});sync();
   for(const u of battlefield.rosterUnits??[])delete u.allyRef;
  }
 };
}
