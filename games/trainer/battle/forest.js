import {campaignScenery} from './campaign-scenery.js';
import {campaignBossFx} from './campaign-boss-fx.js';
import {fieldGuide} from './field-guide.js';
import {endlessTableWave,endlessOnWaveEnd} from './endless-rules.js';
import {endlessContext,prepareEndlessEnemies,showEndlessDoor} from './endless.js?v=door-cards-2';
import {copiedEnemySkill} from './forest-copy-skills.js';
import {forestBlast,blastManualLabels} from './forest-blast.js';
import {playBoardChange} from './forest-board-motion.js';
import {applyBoardCore,nextWeights,withSpinWeights,queueBoardWins} from './forest-board-cores.js';
import {OriginalMercContract} from './machine-core-models.js';
import {codes} from './forest-symbols.js?v=move-category-1';
import {recordCloneSamples,createCloneLab} from './forest-mewtwo-clone.js';
import {clonePresentation} from './forest-mewtwo-clone-view.js';
import {moveDamage as cloneMoveDamage} from './forest-damage.js?v=move-category-1';
import {drawAbilityBoosts} from './forest-ability-boosts.js';
import {drawForestPoison} from './forest-poison.js';
import {preloadImprintSheets} from './imprint-sheet-events.js';
import {createDeferredScroll,animateCoreCount} from './deferred-scroll.js';
import {sleep as sleepBattleUnit} from './forest-family-advanced.js?v=move-category-1';
import {createBattleDetour} from './forest-detour.js?v=move-category-1';
import {spaceBattleUnits} from './forest-spacing.js?v=all-equipment-1';
import {groundPoint,naturalSpawn,rosterShadowOffset} from './roster-placement.js?v=recruit-formation-1';
import {advanceHowl} from './forest-howl.js?v=move-category-1';
import {tryVeteranStun,veteranBash} from './forest-veteran.js?v=move-category-1';
import {createFlyingAxes} from './forest-flying-axes.js?v=move-category-1';
import {advancedEffects,advancedAttackCast,advancedAttackEnded,beforeAdvancedImpact,performAdvancedDash,settleAdvancedCritical,statusFamilyEffects,tryHeldBerry,finishHeldBerry} from './forest-family-advanced.js?v=move-category-1';
import {legacyReelSymbols,reelFamily,recruitCandidates,rollRecruitSymbol} from './forest-symbols.js?v=initial-form-recruit-1';
import {createImprintPlayback} from './forest-imprint-playback.js?v=no-imprint-captions-1';
import {loadMask} from './sprite-alpha.js?v=mask-size-1';
import {hitCoreIcon} from './forest-core-hit.js';
import {paidSpinPrice} from './forest-price.js';
import {fieldPosition,fieldView,healSpringTick} from './forest-spring.js?v=move-category-1';
import {holdStatue} from './oath-statue.js?v=move-category-1';
import {createOwnedItemInfo} from './owned-item-info.js?v=move-category-1';
import {moneyFeedback} from './money-feedback.js';
import {absorbFeedback} from './absorb-effects.js?v=move-category-1';
import {liftRosterUnit,dropRosterUnit} from './roster-lift.js?v=landing-hit-1';
import {capacityWarning} from './forest-capacity.js?v=cabinet-impact-1';
import {stoneAura} from './forest-stone-aura.js';
import {createHealthHud,positionHealthHud,paintBattleHealth,startBasicImpact,startBleedEffect} from './forest-health.js?v=move-category-1';
import {advanceDrumFeedback,beginDrumFeedback} from './forest-drum.js?v=move-category-1';
import {healBattleUnit,advanceWards} from './forest-shields.js?v=equipment-1';
import {loadOwnedPanelColors,activateOwnedPanel,advanceOwnedPanels} from './owned-item-panel.js';
import {paintCoreCounter,ordinaryCounter} from './forest-core-counter.js';
import {coreAvailable,coreUsed} from './forest-echo.js';
import {beginHammer,runHammer} from './forest-hammer.js?v=move-category-1';
import {planStripMotion,planExtraStrips,planStoneSpin} from './forest-strips.js?v=move-category-1';
import {beginNail,nailColumn,stopNail,runNail} from './forest-nail.js?v=move-category-1';
import {generator,refreshCopyCell,resolveGold,shiftGold,nativeGold,faces,drawBase,prepareCells,buildReels,applyReelCores} from './forest-reels.js?v=move-category-1';
import {createForestLuck} from './forest-luck.js?v=move-category-1';
import {skills} from './forest-skill-area.js';
import {createFieldSkills,untargetableWindup} from './forest-field-skills.js?v=move-category-1';
import {drawSkillZone} from './forest-skill-zone-view.js?v=move-category-1';
import {hasEnteredCombat,skillTargetable} from './forest-skill-targets.js?v=equipment-1';
import {raiseSpeed} from './forest-stats.js?v=move-category-1';
import {battleMoves} from './forest-enemies.js?v=move-category-1';
import {bindRosterShape,absorbTarget} from './roster-pointer.js?v=fixed-roster-shape-1';
import {createCampaignEncounter} from './campaign-encounter.js?v=all-equipment-1';
import {campaignWave} from './campaign-wave.js';
import {waveLayout} from './forest-waves.js';
import {drawAbsorbDialog} from './absorb-dialog.js?v=recipient-summary-1';
import {absorbChoices,migrateImprints} from './forest-absorb.js?v=absorb-earned-levels-1';
import {families,speciesTypes} from './kanto/families.js';
import {branchHeal,branchModifyHit,branchAfterHit,branchPrepareWave} from './forest-branch-rules.js';
import {branchFilm} from './forest-branch-film.js';
import {recruitBranches,branchRecord,branchMove,branchCooldownSeconds} from './forest-branch-catalog.js';
import {recruitBranches as originalRecruitBranches} from './kanto/recruit-branches.js?v=branch-cards-motion-1';
import {drawRecruitBranchChoice} from './recruit-branch-view.js?v=branch-cards-motion-1';
import {imprintValue,applyBattleDamage,emit,startFamilyEffects,saveWithImprint,recoverFromEmber,familyDefenseAfterHit,familyOffenseAfterHit,sweepContactImprints,rootUnit,standingCrit,leafSpeed,standingCritBonus,scaledImprintStrike,pickupGold,isBasicHit,startFlashFire,familySkillCast,familySkillTarget,applyFamilyOnHit,afterFamilySkill,redirectFamilyHit,chargeElectric,familyHealthThresholds,weatherAt} from './forest-family-imprints.js?v=move-category-1';
import {createSlotHints} from './slot-hints.js?v=core-hover-1';
import {createBattleMeter,totalBattleDamage,healingTargets,recordItemDamage} from './battle-meter.js?v=report-key-1';
import {drawCoreScroll} from './core-scroll-view.js?v=core-choice-panel-3';
import {gradeNames,recruitableGrades,recruitGrade,recruitWinningLines,cloverCell} from './forest-recruitment.js?v=initial-form-recruit-1';
import {showDamage,advanceDamageNumbers,showHealingAura} from './damage-popups.js';
import {showWin,stopWin,prepareWinSound} from './forest-win.js?v=recruit-throw-5';
import {createPokemonInfo} from './pokemon-info.js?v=all-equipment-1';
import {createTraitPool,legacyTraitRandom,recordTraitKill,traitBase,traitValue} from './forest-traits.js?v=move-category-1';
import {createLateEquipment,explosionDamage,installMount,mountStats,rosterFighter} from './forest-late-equipment.js';
import {createEquipmentPlayback,drawEquipmentMount} from './forest-equipment-view.js';
import {createEquipmentEffects,oppositeEquipmentLanes} from './forest-equipment.js';
import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {createRewards,rockfallOpening,applyTraining,equipTenseString,prepareBattleItems,engageShieldManual,applyBattleItems,absorbBattleDamage,triggerEscapeCloak,triggerDrum,recordFirstAid,finishFirstAid,description,icon,lineSymbol,winLines,settleReelLines} from './forest-rewards.js?v=all-equipment-1';
import {showStore} from './store.js?v=shop-counter-2';
import {kantoHitHeat} from './kanto/choreography.js?v=move-category-1';
import {createChiefBrace} from './forest-chief-brace.js?v=move-category-1';
import {advancePressureView,cooldownFilm} from './forest-mewtwo-pressure-view.js';
import {pressureCastFactor} from './forest-mewtwo-pressure.js';
import {knockBackLanding,drawCampaignCast,castArchRune,advanceArchRage,finishAxeThrow,playBerserkerSpin,startSpinKnockback,advanceSpinKnockback,drawAxeWindup,playWolfSummon,fieldSpecies,idlePose,stageStrike,drawPursuit,drawEnemyWalk,stopPursuit,enemyExitPath,startEscapeMotion,retreatOneBody,advanceRetreat,moveBehind,shiftByImprint,battleShadow,faceSprite,beginDeathPose,advanceDeathPose,relocateSkillUnit,pushSkillUnit,playGaleSwing} from './forest-actors.js?v=gale-contact-1';
import {bonuses,forestStones,forestStoneStand,claimForestCarry,purchaseForestStone,saveBlastAchievements,settle} from '../upgrades.js';
import {createStoneRun,stoneOrderKey} from '../fate-stones.js?v=move-category-1';
import {stoneCandidateFace} from './stone-candidate.js?v=dragon-recruit-grade-1';
import {atlasSpeciesGrade} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';
import {drawStonePanel} from './fate-stone-panel.js?v=move-category-1';
import {enemySprites} from './forest-enemies.js?v=move-category-1';
import {forestCombatProfiles} from './forest-enemy-profiles.js';
import {campaignAttackValue,impactBounds,campaignTargetAllowed,currentBasic,detectBattleTargets,enemyBoundaryX,nearestEnemyBasicTarget,enemyBodyContact,basicDeltaX,basicPursuit,interruptFamilyCast,inBasicReach,basicBodyContact,lowerAttack,imprintStrike,flinch,inflict,nestContact,periodicDamage,triggerRetreat,partner, opponent, onBattleDebuff, queueCrossfire, nextStrike, resolveStrike, insideMagicCircle, cutWithRustyBlade, transferMushroom, transferSeed, distance, bossWave, waveName, combatPosition, recordImprintLife, captureNestDefenders, imprintReactions, applyImprintStatus, igniteImprintTarget, consumeElementalImprints, openImprintWave, psychicImprintGuard, takeFireTrail, igniteImprintHit, overgrowRecovery, mimicImprintStrike, retainGroundAim,confuse,clearNamedStatus,guardLine} from './forest-combat.js?v=all-equipment-1';
import {face,moveReels,impact} from './forest-motion.js?v=slot-win-2';
import {createPauseMenu} from './forest-pause.js?v=reference-menu-1';
import {battleHitSound,playItemExplosion,playRecruitCry,slotSound,leverPress,startStoneSound,stopStoneSound,pauseSlotAudio} from './forest-slot-audio.js';
const $ = id => document.getElementById(id);
const board=$('board'), panel=$('panel'), body=$('panel-body');
const reducedHit=matchMedia('(prefers-reduced-motion:reduce)');
const params=new URLSearchParams(location.search);
const stage=Number(params.get('stage')??1);
const endless=params.get('mode')==='endless';
const modeQuery=endless?'&mode=endless':'';
const key=endless?'trainer.endless.'+stage+'.v1':CampaignProgress.runKey(stage),medals=CampaignProgress.recordKey(stage);
const types={
 water:['水',20,7,'杰尼龟'],fire:['火',20,4,'小火龙'],grass:['草',20,1,'妙蛙种子'],
 flying:['飞行',15,16,'波波'],psychic:['超能',15,63,'凯西'],dragon:['龙',10,147,'迷你龙'],
 ditto:['百变怪',0,132,'百变怪']
};
const symbols=Object.keys(types);
const units=Object.fromEntries(symbols.map(s=>[s,types[s].slice(2)]));
const berryNames={'sitrus-berry':'文柚果','lum-berry':'木子果'};
// Older saves keep the Pokémon already recruited.
Object.assign(units,{nidoran:[29,'尼多兰'],bow:[1,'妙蛙种子'],spear:[4,'小火龙'],horse:[77,'小火马'],shield:[7,'杰尼龟'],crown:[25,'皮卡丘']});
for(const [id,family] of Object.entries(families))units['dex'+id]=[Number(id),family.name];
function rosterGrade(symbol){
 const id=units[symbol]?.[0];
 return id===132?'special':atlasSpeciesGrade(id);
}
const start=['fire','grass','flying','fire','water','psychic','water','dragon','fire'];
function pick(excluded=[]){
 if(!excluded.length)return drawBase();
 const pool=excluded.length?symbols.filter(symbol=>!excluded.includes(symbol)):symbols;
 let roll=Math.random()*pool.reduce((sum,symbol)=>sum+types[symbol][1],0);
 for(const symbol of pool){roll-=types[symbol][1];if(roll<0)return symbol}
 return pool.findLast(symbol=>types[symbol][1]>0);
}
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const saved=read(key,null);
const legacyReload=!params.has('stoneOrder')&&performance.getEntriesByType('navigation')[0]?.type==='reload'&&
 saved&&(!saved.done||saved.rewardPending);
const resumedRun=params.get('resume')==='1'||legacyReload?saved:null;
const difficulty=Number(params.get('difficulty')??resumedRun?.difficulty??1);

if(Array.isArray(saved?.grid)) saved.grid=saved.grid.map(s=>Object.hasOwn(legacyReelSymbols,s)?legacyReelSymbols[s]:s);
const orderId=params.get('stoneOrder');
let order;
try{if(orderId)order=JSON.parse(sessionStorage.getItem(stoneOrderKey))}catch{}
const purchaseValid=order?.id===orderId&&(order.stage??1)===stage&&order.difficulty===difficulty;
const resume=params.get('resume')==='1'||Boolean(legacyReload&&saved.stage===stage&&saved.difficulty===difficulty)||Boolean(purchaseValid&&saved?.runId===orderId);
const valid=Number.isInteger(stage)&&stage>=1&&stage<=6&&[1,2,3].includes(difficulty);
const route=valid?CampaignProgress.stageInfo(stage):null;
const allowedLevel=endless?valid&&difficulty===3&&CampaignProgress.stageInfo(6).levels[0].cleared:route?.unlocked&&route.levels[difficulty-1].unlocked;
const restorable=saved?.stage===stage&&saved?.difficulty===difficulty&&Array.isArray(saved.grid)&&saved.grid.length===9&&saved.grid.every(s=>symbols.includes(s))&&Array.isArray(saved.team)&&(!saved.done||saved.rewardPending||saved.surrendered&&params.get('result')===saved.runId);
const upgrades=bonuses();
const teamCap=6+upgrades.getMaxUnitBonus(), itemCap=upgrades.itemInventoryCapacity();
const fresh={runId:purchaseValid?orderId:crypto.randomUUID(),stage,difficulty,grid:[...start],coins:450+upgrades.getStartGoldBonus(),hp:6+upgrades.getBaseHPBonus(),crystals:upgrades.getStartEssenceBonus(),spins:6,turns:5,price:100,round:1,team:[],items:0,restocks:2,speed:1,damage:0,spinsUsed:0,battles:0,time:0};
fresh.challenge={deaths:0,baseHit:false,bought:false,assist:false,maxUnits:0,judgeDeaths:0,firstMembers:[]};
if(endless)fresh.endless={seed:crypto.getRandomValues(new Uint32Array(1))[0]%2147483646+1};
fresh.machine=params.get('machine')==='blast'&&upgrades.isBlastMachineUnlocked()?'blast':'nudge';
const state=resume&&restorable?saved:fresh;
state.machine??='nudge';
board.dataset.machine=state.machine;
if(valid&&stage>1){
 const name=['','开阔森林','深邃洞窟','荒原','失落遗迹','猩红地狱','冰冷宇宙'][stage];
 document.title='赌狗训练师 · '+name;$('viewport').setAttribute('aria-label',name+'战场');
 $('arena').style.setProperty('--arena-image','url("campaign/stage'+stage+'.png")');
}
let blast;
// Original campaign speed is capped at 2×. Older forest saves could select 3×.
const speedPreferenceKey='dugou.battleSpeed';
const preferredSpeed=read(speedPreferenceKey,null);
state.speed=(preferredSpeed===1||preferredSpeed===2)?preferredSpeed:(saved?.speed>=2?2:1);
state.bag ??= Array.from({length:state.items||0},()=> 'scroll');
state.levels=state.team.map((_,i)=>{
 const level=Number(state.levels?.[i]);
 return Number.isSafeInteger(level)&&level>0?level:1;
});
state.grades=state.team.map(rosterGrade);
state.imprints=state.team.map((_,i)=>migrateImprints(state.imprints?.[i]??{}));
state.evolutions=state.team.map((_,i)=>state.evolutions?.[i]??null);
state.heldBerries=state.team.map((_,i)=>{const id=state.heldBerries?.[i];return Object.hasOwn(berryNames,id)?id:null});
state.killRecords=state.team.map((_,i)=>{
 const record=state.killRecords?.[i]??{count:0,partial:state.battles>0||state.round>1};
 record.memberId??=crypto.randomUUID();
 return record;
});
state.recruitBranches??={};
state.branchSpecies??={};
function syncBranch(slot){
 const memberId=state.killRecords[slot].memberId,id=spawnSpecies(slot),routes=recruitBranches[id];
 if(!branchRecord({id})){
   if(state.branchSpecies[memberId]!==undefined){delete state.recruitBranches[memberId];delete state.branchSpecies[memberId]}
   return;
 }
 const savedIndex=state.recruitBranches[memberId],previous=state.branchSpecies[memberId];
 if(!routes){delete state.recruitBranches[memberId];delete state.branchSpecies[memberId];return}
 if(previous===id&&Number.isInteger(savedIndex)&&routes[savedIndex])return;
 if(previous===id&&savedIndex===null)return;
 const oldRoute=previous===undefined&&Number.isInteger(savedIndex)
   ?originalRecruitBranches[units[state.team[slot]][0]]?.[savedIndex]:undefined;
 const matching=oldRoute?routes.findIndex(route=>route.name===oldRoute.name):-1;
 state.recruitBranches[memberId]=matching>=0?matching:null;
 state.branchSpecies[memberId]=id;
}
const pendingRecruitBranch=()=>state.team.findIndex((_,i)=>{
 syncBranch(i);
 return state.recruitBranches[state.killRecords[i].memberId]===null&&recruitBranches[spawnSpecies(i)];
});
state.team.forEach((_,i)=>syncBranch(i));
state.absorbLocks=state.team.map((_,i)=>Boolean(state.absorbLocks?.[i]));
const overCapacity=()=>state.team.length>teamCap;
state.recruitWeights??=upgrades.recruitmentProbabilities();
// Positions use the bottom centre of each sprite, in unscaled arena pixels.
const ground={left:58,right:906,back:407,front:574};
function settleRosterPosition(slot,point){
 const previous=state.positions[slot];
 let changed=point.x!==previous.x||point.y!==previous.y;
 state.positions[slot]=point;
 if(absorbMode)return changed;
 const gap=Math.round(64*.15)*2.5,reach=Math.round(64*.4)*2.5;
 for(const [j,other] of state.positions.entries()){
   if(slot===j||Math.abs(point.x-other.x)>reach)continue;
   const diff=other.y-point.y;
   if(Math.abs(diff)>=gap)continue;
   const push=(gap-Math.abs(diff))*.5*(diff>=0?1:-1);
   Object.assign(point,groundPoint(point.x,point.y-push));
   state.positions[j]=groundPoint(other.x,other.y+push);
   changed=true;
 }
 return changed;
}
const evolutionRanks=new Map();
function rankOfSpecies(id){
 if(!evolutionRanks.size){
   function index(species,rank){
     if((evolutionRanks.get(species)??0)>=rank)return;
     evolutionRanks.set(species,rank);
     for(const next of families[species]?.next?.slice(1)??[])index(next,rank+1);
   }
   for(const id of Object.keys(families))index(Number(id),1);
 }
 return evolutionRanks.get(id)??1;
}
function spawnSpecies(slot){
 return partner(units[state.team[slot]][0],state.levels[slot],state.evolutions[slot]).id;
}
function spawnPoint(slot){
 const id=spawnSpecies(slot),memberId=state.killRecords[slot].memberId;
 const mode=currentBasic({id,recruitBranch:state.recruitBranches[memberId]}).rangeMode;
 const formation=mode==='projectile'?'rear':['body','dash','reach'].includes(mode)?'front':undefined;
 return naturalSpawn(id,state.positions,spawnSpecies,formation);
}
const oldPositions=state.positions||[];
const placedSlots=[];
state.positions=state.team.map((_,i)=>{
 const p=oldPositions[i];
 if(!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return null;
 const bounded=groundPoint(p.x,p.y);
 if(bounded.x!==p.x||bounded.y!==p.y)return null;
 placedSlots.push(i);return bounded;
});
for(let i=0;i<state.positions.length;i++)if(!state.positions[i]){
 state.positions[i]=naturalSpawn(spawnSpecies(i),placedSlots.map(slot=>state.positions[slot]),j=>spawnSpecies(placedSlots[j]));
 placedSlots.push(i);
}
if(state.batteryPending){state.nudgeBonus=(state.nudgeBonus||0)+1;state.batteryWave=coreUsed(state,'SpareBattery');delete state.batteryPending}
state.waveSpins ??= Math.max(0,6-state.spins);
// Manual activation is transient across save/restore in the original core codec.
delete state.cycleArmed;
let cycleArmed=false,hammerArmed=false,x2Armed=false,hammerControls;
let duel=null;
state.runId??=crypto.randomUUID();
function spinPrice(){
 if(state.free||state.goldFree)return 0;
 return paidSpinPrice(state,upgrades.getLastSpinDiscount());
}
function remainingSpinsText(){return state.spins>0?String(state.spins):'-'}
function leverQuote(){
 const cost=spinPrice()+(x2Armed?200:0);
 return !cost&&(state.free||state.goldFree)?'免费':cost;
}
// A legacy run already beyond its new clear wave can still finish its original route.
const total=endless?Infinity:state.round>difficulty*10?30:difficulty*10;
let wasOverCapacity=overCapacity(),absorbMode=wasOverCapacity;
let spinningStone,stoneFading=false;
let rolling=false,fighting=false,noticeTimer,clock=performance.now();
let blocked=!valid||(resume?!restorable:!allowedLevel);
let previousRunToReplace=!blocked&&!resume&&saved?.runId?saved:null;
const awaitingSettlement=()=>Boolean(state.rewardPending||previousRunToReplace);
const stonePool=upgrades.isOwned('fatestone')?forestStones(upgrades):[];
const stoneRun=stonePool.length?createStoneRun(state,stonePool,upgrades.getQuestRerollEnabled(),total,teamCap,purchaseValid?order.key:undefined):null;
async function loadData(name){
 const response=await fetch('../data/'+name+'.json');
 if(!response.ok)throw new Error(name+' 数据加载失败');
 return response.json();
}
const [catalogData,tooltipData,traitData,blastCatalog]=await Promise.all([
 loadData('shop-core'),loadData('unit-tooltip'),loadData('random-options'),
 loadData('collection-catalog')
]);
const rollTrait=createTraitPool(traitData.catalog,upgrades),traitDefinitions=tooltipData.options;
state.traits=state.team.map((_,i)=>{
 const trait=state.traits?.[i];
 return traitDefinitions[trait?.id]?.variants[trait.variant]?{...trait,id:String(trait.id)}:rollTrait(state.grades[i],legacyTraitRandom(state.runId,i));
});
function toggleAbsorbProtection(slot){
 if(slot<0||slot>=state.team.length||blocked||state.done)return;
 state.absorbLocks[slot]=!state.absorbLocks[slot];
 if(fighting&&battleCheckpoint)battleCheckpoint.absorbLocks=[...state.absorbLocks];
 store();
}
const infoPanel=createPokemonInfo(board,{...tooltipData,absorbEnabled:()=>absorbMode,battleClock:()=>duel?.clock??0,
 onRosterHover(){
   if(!cancelDeploymentDrag&&!pause.active()&&navigator.userActivation.hasBeenActive){
     prepareWinSound(['unitHover']);slotSound('unitHover');
   }
 },
 protection:unit=>state.absorbLocks[state.imprints.indexOf(unit.imprints)],
 toggleProtection:unit=>toggleAbsorbProtection(state.imprints.indexOf(unit.imprints))
});
const mercHost={};
if(state===fresh&&upgrades.getStartingMercContractCount())state.cores=["MercContract"];
const rewards=createRewards(catalogData,state,upgrades,()=>!blocked&&!state.done&&!awaitingSettlement()&&!rolling&&!fighting,event=>{
 if(event.kind==='selected'||event.kind==='skipped'){
   fields.turns.hidden=false;
   animateCoreCount(fields.turns,state.turns,true,reducedHit);
 }
 if(event.kind==='shop-used'){if(state.challenge)state.challenge.bought=true;stoneRun?.native.action('shop')}
 if(event.kind==='purchased'&&event.item?.id)(state.seenShopItems??={})[event.item.id]=true;
 if(event.kind==='sync-essence')syncEssence(event.value);
 if(event.kind==='essence-popup')money('essence',event.delta);
},mercHost);
const selection=rewards.selection,market=rewards.shop;
const spring=fieldView($('healing-spring'),()=>pause.active());
const circle=fieldView($('magic-circle'),()=>pause.active(),'circle',()=>duel?.team.some(u=>insideMagicCircle(u,duel.circle)));
const merc=new OriginalMercContract({
 active:()=>rewards.echo.host.active(),runtime:()=>rewards.echo.host.active(),
 echo:rewards.echo,random:generator.random,pulse(){},
 remove:inst=>selection.host.remove(inst.def),
 options:()=>({extraUses:()=>upgrades.getMercContractExtraUses(),
   rollOptionExcluding:excluded=>rollTrait('normal',Math.random,excluded)})
});
Object.assign(mercHost,{release:()=>merc.release(),state:w=>merc.state(w)});
const hasCore=key=>state.cores.includes(key);
const luck=createForestLuck(state);
if(state.noteCount===undefined&&hasCore('TornNote'))state.noteCount=state.coreSpinIndex||0;
if(state.copyWave){(state.reelCoreWaves??={}).Copycap??=state.copyWave;delete state.copyWave}
let battleCheckpoint,leavingForResult=false,sackDeposit=0;
const store=()=>{
 if(blocked||leavingForResult)return false;
 if(fighting&&battleCheckpoint)return write(key,battleCheckpoint);
 if(state.pendingBlastAchievements?.length&&blastCatalog&&saveBlastAchievements(blastCatalog,state.pendingBlastAchievements)){
   delete state.pendingBlastAchievements;
 }
 for(let i=0;i<state.team.length;i++){
   const id=spawnSpecies(i);(state.seenSpecies??={})[id]=true;
   const rank=rankOfSpecies(id);
   if(rank>=2&&state.challenge)state.challenge.evolved=true;
   if(rank>=3)markAchievements('ACH_RANK3');
 }
 if(state.coins>=10000)markAchievements('ACH_GOLD_10000');
 if(state.grades.includes('legendary'))markAchievements('ACH_LEGENDARY');
 if(state.grades.includes('prism'))markAchievements('ACH_PRISM');
 if(state.team.filter(s=>units[s]?.[0]===132).length>=2)markAchievements('ACH_JOKERS_2');
 rewards.save();return write(key,state);
};
function markAchievements(...ids){
 const fresh=ids.filter(id=>!state.earnedAchievements?.includes(id));
 if(fresh.length&&saveBlastAchievements(blastCatalog,fresh))(state.earnedAchievements??=[]).push(...fresh);
}
function coreScroll(){
 if(fighting||rolling||blocked||state.done||awaitingSettlement())return;
 if(showRecruitBranches())return;
 if(selection.deferred&&!selection.active)selection.resume();
 else if(!state.turns&&!selection.active)selection.open({fromCountdown:true});
 if(!selection.active)return;
 store();
 dialog('核心三选一',()=>drawCoreScroll(body,selection,catalogData.text,{
   activateOnPress,
   manual:extraManual.has(selection.state.offers[1]?.key)?{label:manualLabels[selection.state.offers[1].key],disabled:!manualAvailable(selection.state.offers[1].key),use:()=>{const key=selection.state.offers[1].key;selection.back();panel.close();startManualCore(key)}}:null,
   choose:(i,def)=>{if(selection.choose(i)){panel.close();commit();notice('获得核心 · '+def.zhName)}},
   x2Used:!canArmForNextSpin(),
   x2Label:x2Armed?'取消追加金币':'追加 200 金币',
   x2:()=>{x2Armed=!x2Armed;selection.back();panel.close();commit()},
   hammerLabel:!coreAvailable(state,'HammerOfFate',state.hammerWave,true)?'本波已用':hammerArmed?'取消手动停轴':'启用手动停轴',
   hammerUsed:!hammerUsable(),
   hammer:()=>{hammerArmed=!hammerArmed;selection.back();panel.close();commit()},
   cycleLabel:!coreAvailable(state,'CycleBell',state.cycleWave)?'本波已用':cycleArmed?'取消循环':'启用循环',
   cycleUsed:!cycleUsable(),
   cycle:()=>{cycleArmed=!cycleArmed;selection.back();panel.close();commit()},
   back:()=>{selection.back();panel.close();commit()},
   reroll:()=>{if(selection.reroll()){commit();coreScroll()}},
   skip:()=>{if(selection.skip()){panel.close();commit()}},
   discard:()=>{if(selection.discard()){commit();if(selection.active)coreScroll();else panel.close()}}
 }));
}
const fieldViewButton=$('field-view');
function focusField(on){
 board.classList.toggle('field-view',on);
 fieldViewButton.setAttribute('aria-pressed',String(on));fieldViewButton.textContent=on?'返回全景':'放大战场';
}
fieldViewButton.onclick=()=>focusField(!board.classList.contains('field-view'));
function fit(){
 const viewport=$('viewport').getBoundingClientRect();
 const scale=Math.min(viewport.width/1584,viewport.height/993);
 const fieldScale=Math.min(viewport.width/1080,viewport.height*.53/830);
 board.style.setProperty('--field-fit',fieldScale);
 board.style.setProperty('--field-inverse',1/fieldScale);
 document.documentElement.style.setProperty('--fit',scale);
 document.documentElement.style.setProperty('--inverse-fit',1/scale);
 board.style.visibility='visible';positionRecruitBranches();
}
function positionRecruitBranches(){
 if(!panel.open||!panel.classList.contains('recruit-branch'))return;
 const field=$('arena').getBoundingClientRect();
 const viewport=document.documentElement.clientWidth;
 const edge=panel.offsetWidth/2+8;
 const center=Math.max(edge,Math.min(viewport-edge,field.left+field.width/2));
 panel.style.setProperty('--recruit-branch-offset',center-viewport/2+'px');
 const height=document.documentElement.clientHeight;
 const verticalEdge=panel.offsetHeight/2+12;
 const middle=Math.max(verticalEdge,Math.min(height-verticalEdge,field.top+field.height*.55));
 panel.style.setProperty('--recruit-branch-y',middle-height/2+'px');
}
new ResizeObserver(fit).observe($('viewport'));fit();
function pos(el,x,y,w,h){Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})}
function node(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el}
function notice(msg){$('notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',2400)}
function dialog(title,setup){infoPanel.dismiss();slotHints.hide();ownedItemInfo.hide(true);bagHint.hidden=true;panel.classList.remove('stone-pick');panel.classList.toggle('recruit-branch',['选择战斗流派','选择进化分支'].includes(title));panel.classList.toggle('absorb-dialog',title==='确认吞噬');panel.classList.toggle('core-select',title==='核心三选一');panel.classList.toggle('store',title==='补给商店');panel.classList.toggle('side-entry',title==='战斗统计');panel.classList.toggle('fate-panel',title==='命运石');$('panel-title').textContent=title;body.replaceChildren();setup();if(!panel.open)panel.showModal()}
function choice(label,action,disabled=false){const b=node('button',label);b.type='button';b.className='battle-choice';b.disabled=disabled;b.onclick=action;body.append(b);return b}
function line(label,value){const row=node('div');row.className='line';row.append(node('span',label),node('b',value));body.append(row)}
function addRecruit(symbol,grade,level=1,trait=rollTrait(grade)){
 const slot=state.team.length;luck.recruit();
 if(state.challenge)state.challenge.maxUnits=Math.max(state.challenge.maxUnits,slot+1);
 const memberId=crypto.randomUUID();
 state.imprints.push({});state.absorbLocks.push(false);
 state.evolutions.push(null);state.heldBerries.push(null);state.killRecords.push({count:0,memberId});
 state.team.push(symbol);state.grades.push(grade);state.levels.push(level);
 if(!branchRecord({id:spawnSpecies(slot)})&&originalRecruitBranches[units[symbol][0]])state.recruitBranches[memberId]=null;
 syncBranch(slot);
 state.positions.push(spawnPoint(slot));state.traits.push(trait);
 return {slot,grade,symbol,id:spawnSpecies(slot)};
}
function recruitFromReel(family,grade,level){
 return addRecruit(rollRecruitSymbol(family,grade),grade,level);
}
function showRecruitBranches(){
 const slot=pendingRecruitBranch();
 if(slot<0)return false;
 const unit=member(slot),id=unit.killRecord.memberId;
 const routes=recruitBranches[unit.id];
 dialog(branchRecord(unit)?'选择战斗流派':'选择进化分支',()=>drawRecruitBranchChoice(body,unit,gradeNames[unit.grade],routes,index=>{
   if(state.recruitBranches[id]!==null)return false;
   state.recruitBranches[id]=index;
   if(!store()){
     state.recruitBranches[id]=null;
     return false;
   }
   render();
   notice(unit.name+'选择了「'+routes[index].name+'」');
   if(!showRecruitBranches()){
     panel.close();
     if(selection.active||!state.turns&&!selection.deferred)coreScroll();
   }
   return true;
 }));
 positionRecruitBranches();
 body.querySelector('.recruit-branch-heading').focus({preventScroll:true});
 return true;
}
function stonePanel(){
 if(pendingStonePick()){openStonePick(pendingStonePick());return}
 if(!stoneRun||armedStone()||blocked||fighting||rolling||state.done||awaitingSettlement())return;
 if(market.active)market.close();
 const room=teamCap-state.team.length;
 const change=action=>{if(action){commit();stonePanel();$('close').focus()}};
 dialog('命运石',()=>{drawStonePanel(body,stoneRun,{
   wave:state.round,room,teamCap,units,reroll:card=>change(stoneRun.reroll(card)),
   use:card=>{
     if(!stoneRun.activate(card))return;
     markAchievements('ACH_STONE');
     if(card.phase==='pick'){commit();openStonePick(card);return}
     panel.close();commit();prepareWinSound();playStoneLoop(card);
     notice(stoneRun.read(card).stone.name+'已激活 · 拉杆免费旋转');
   }

 });appendSectionTabs('stone')});
}
function armedStone(){return stoneRun?.pending('armed')}
function pendingStonePick(){return stoneRun?.pending('pick')}
function stoneLoop(key){return ['Blessing','Breeze','Eclipse','Galaxy','Gambit','Mastery','Omen','Rift','Sanctum','Special','Twin','Zenith'].some(name=>key===name+'Stone')?'stoneloop_'+key.slice(0,-5).toLowerCase():'stoneslotmod'}
function playStoneLoop(card){startStoneSound(stoneLoop(card.key))}
function openStonePick(card){
 // 已打开的旧候选也必须符合当前的初始形态招募池。
 let corrected=false;
 for(const unit of card.candidates){
   const family=reelFamily(unit.symbol);
   if(recruitCandidates(family).includes(unit.symbol)){
     const grade=rosterGrade(unit.symbol);
     if(unit.grade!==grade){unit.grade=grade;corrected=true}
     continue;
   }
   unit.symbol=rollRecruitSymbol(family,unit.grade);
   corrected=true;
 }
 if(corrected)store();
 dialog(stoneRun.read(card).stone.name,()=>{
   panel.classList.add('stone-pick');
   let confirming=false;
   card.candidates.forEach((unit,index)=>{
     const button=choice('',()=>{
       if(confirming||card.phase!=='pick')return;
       confirming=true;button.classList.add('confirming');
       prepareWinSound(['unitEntering']);
       setTimeout(()=>{
         if(card.phase!=='pick')return;
         playRecruitCry(addRecruit(unit.symbol,unit.grade,1,unit.trait));card.results=[unit];
         stoneRun.finish(card);delete card.candidates;stoneRun.track({recruits:1});
         slotSound('unitEntering');panel.close();commit();showRecruitBranches();
       },160);
     },!reducedHit.matches);
     const preview=recruitStats(unit.symbol,1,unit.grade,unit.trait,{});
     stoneCandidateFace(button,preview,gradeNames[unit.grade],traitDefinitions[unit.trait?.id],index);
     activateOnPress(button);
     if(button.disabled)setTimeout(()=>{button.disabled=false},1350);
   });
 });
}
async function spinStone(card){
 const stone=stoneRun.read(card).stone,before=state.grid;
 spinningStone=stone;rolling=true;stopWin(true,'leversound');prepareWinSound(['stamp','unitEntering']);playStoneLoop(card);impact(board);
 const {grid,motion,gradeForLine}=planStoneSpin(state,stone);
 const {wins}=settleReelLines(state,grid);state.grid=grid;state.stoneBoard=state.round;
 delete state.goldCell;delete state.nudgePreview;
 const awards=wins.map(line=>{
   const symbol=lineSymbol(grid,line);
   if(stone.pick){
     const seen=new Set(),traits=new Set();
     card.candidates=Array.from({length:stone.pick},(_,i)=>{
       const sym=i?pick([...seen]):symbol;seen.add(sym);
       const grade=recruitGrade(sym,stone.weights,false);
       const trait=rollTrait(grade,Math.random,traits);if(trait)traits.add(trait.id);
       return {symbol:rollRecruitSymbol(sym,grade),grade,trait};
     });
     return [];
   }
   const grade=gradeForLine(winLines.indexOf(line)+1);
   const sym=grade==='special'?'ditto':symbol==='ditto'?pick():symbol;
   const unit=recruitFromReel(sym,grade,grade==='special'?1:stone.level);
   (card.results??=[]).push({symbol:unit.symbol,grade});
   return [unit];
 });
 if(stone.pick)card.phase='pick';else stoneRun.finish(card);
 stoneRun.track({recruits:awards.flat().length,lines:wins.length});
 const onArrival=prepareRosterArrival(awards);
 store();render();
 const waiting=awards.flat().map(unit=>board.querySelector('#actors [data-slot="'+unit.slot+'"]'));
 for(const actor of waiting)if(actor)actor.style.visibility='hidden';
 keys.handle.classList.add('pulling');
 await playReels(before,grid,[],undefined,false,motion);
 stoneFading=true;paintStoneMachine();
 const fadeEnd=pause.now()+400;
 for(const actor of waiting)if(actor)actor.style.removeProperty('visibility');
 const duration=showWin(cellImages,wins,grid,awards,pause,false,()=>{},onArrival)??0;
 const until=pause.now()+duration;
 while(pause.now()<fadeEnd||pause.active())await sleep(16);
 spinningStone=undefined;stoneFading=false;stopStoneSound();paintStoneMachine();slotHints.refresh();
 while(pause.now()<until||pause.active())await sleep(16);
 rolling=false;render();if(card.phase==='pick')openStonePick(card);else showRecruitBranches();
}
$('close').onclick=()=>panel.close();
function exit(){location.assign('../selection.html#stage-'+stage)}
const fields={};
let pendingRosterCount;
function field(id,x,y,w,h,size,cls=''){const el=node('span');el.className=cls;el.style.fontSize=size+'px';pos(el,x,y,w,h);$('readouts').append(el);fields[id]=el}
field('turns',412,44,74,69,40,'gray');field('coins',605,49,90,60,34);field('hp',757,49,50,60,34);
field('roster',865,49,83,60,34);field('crystals',1001,49,48,60,34);field('wave',1112,49,97,60,34);field('phase',1289,49,147,60,32,'phase');
field('spins',102,300,27,37,32);field('price',173,303,82,39,31,'gold');field('waveNow',964,157,69,80,75,'bigwave');field('next',1031,179,47,49,34,'nextwave');field('later',1085,179,45,49,34,'nextwave');
field('stack',116,836,69,54,33,'gray');field('capacity',428,878,67,58,33,'gray');
fields.price.classList.add('machine-number');fields.spins.classList.add('machine-number');
function prepareRosterArrival(groups){
 const recruit=groups[0]?.[0];
 if(groups.length!==1||groups[0].length!==1||!['normal','advanced'].includes(recruit.grade)||recruit.grinRolls||recruit.cloverBeat!=null)return;
 if(!reducedHit.matches)pendingRosterCount=state.team.length-1;
 return ()=>{
     pendingRosterCount=undefined;
     fields.roster.textContent=state.team.length+'/'+teamCap;
     if(!reducedHit.matches)fields.roster.animate([
       {scale:1,color:'#fff'},{scale:1.22,color:'#ffe18a',offset:.38},{scale:1,color:'#fff'}
     ],{duration:320,easing:'ease-out'});
 };
}
const {add:money,hasGold:goldPopupActive,balance,sync:syncMoney,syncEssence,holdCrystals}=moneyFeedback(state,fields,()=>pause.now());
const cellImages=[];
for(let r=0;r<3;r++)for(let c=0;c<3;c++){
 const cell=node('div');cell.className='cell';cell.tabIndex=0;
 const img=node('img');cell.append(img);$('reels').append(cell);cellImages.push(img);
}
const keys={};
function keyFace(id,label,x,y,w,h,action,asset=id){const b=node('button');b.id=id;b.type='button';b.setAttribute('aria-label',label);b.title=label;pos(b,x,y,w,h);if(asset){const img=node('img');img.src='forest/'+asset+'.webp'+(['portal','ready'].includes(asset)?'?v=cutout-1':'');img.alt='';b.append(img)}b.onclick=action;$('keys').append(b);keys[id]=b;return b}
function atlas(event,opener=event?.currentTarget??keys.dex){
 if(armedStone()||pendingStonePick()||spinningStone)return;
 if(event?.type==='pointerdown')event.preventDefault();
 pause.openAtlas(opener);
}
function damageRows(rows){
 const sorted=rows.map((unit,index)=>({...unit,index,total:totalBattleDamage(unit)})).sort((a,b)=>b.total-a.total);
 for(const row of sorted){
   line((row.index+1)+'号 · '+row.name,row.total+' 伤害');
   const bar=node('meter');bar.min=0;bar.max=Math.max(1,sorted[0].total);bar.value=row.total;bar.setAttribute('aria-label',row.name+'伤害');body.append(bar);
   body.append(node('small',`普攻 ${row.normal}　技能 ${row.special}　道具 ${row.item}　刻印 ${row.imprintDamage??0}`));
 }
}
const goods={
 scroll:{name:'抽取卷轴',cost:100,image:'item.webp',text:'增加一次免费抽取。'},
 tonic:{name:'力量强化',cost:140,image:'x-attack.png',text:'本波每次命中额外造成 2 点道具伤害，同波限用一次。'},
 potion:{name:'伤药',cost:120,image:'potion.png',text:'恢复 1 点训练师生命，上限 6 点。'}
};
function restockWaves(){
 const remaining=state.round%2===1?2:1;
 return !state.done&&state.round+remaining<=total?remaining:0;
}
function fieldGlyph(id){
 const items={battle:'poke-ball',dex:'pal-pad',stone:'key-stone'};
 if(items[id]){
   const image=node('img');image.alt='';image.src='../atlas/item-icons/'+items[id]+'.png';return image;
 }
 const glyph=node('i');glyph.className='field-glyph glyph-'+id;glyph.setAttribute('aria-hidden','true');return glyph;
}
function fieldFace(id,label){
 const face=node('span');face.className='side-key-face';face.append(fieldGlyph(id),node('span',label));return face;
}
function appendSectionTabs(active){
 const nav=node('nav');nav.className='section-tabs';nav.setAttribute('aria-label','战场分区');
 const tabs=[['battlefield','返回战场'],['shop','补给商店'],['stone','命运石']];
 if(active==='stone')tabs.push(['codex','进化图鉴']);
 for(const [id,label] of tabs){
   if(id==='stone'&&!stoneRun)continue;
   const button=node('button');button.type='button';button.setAttribute('aria-label',label);button.title=label;
   const selected=active===id;
   if(selected)button.setAttribute('aria-current','page');
   const face=fieldFace(({codex:'dex',battlefield:'ready'})[id]||id,({battlefield:'战场',shop:'商店',stone:'命运石',codex:'图鉴'})[id]);
   if(id==='shop'&&restockWaves())face.append(node('small',String(restockWaves())));
   button.append(face);
   button.onclick=id==='codex'?atlas:e=>{if(!selected&&(id==='battlefield'||!pointerDuringGold(e)))switchSection(id)};
   activateOnPress(button);nav.append(button);
 }
 (active==='shop'?body.querySelector('.shop-scene'):body).append(nav);
}
function pointerDuringGold(event){
 return (event.type==='pointerdown'||event.detail>0)&&goldPopupActive();
}
function switchSection(id){
 if(pause.active()||blocked||state.done||awaitingSettlement()||rolling||fighting||armedStone()||pendingStonePick())return;
 if(id==='battlefield'){
   if(market.active)market.close();
   panel.close();return;
 }
 if(id==='stone')stonePanel();else shop();
}
let shopDenyAnimation;
function shop(){
 if(readyFading)return;
 if(fighting){
   shopDenyAnimation?.cancel();
   if(reducedHit.matches){notice('战斗结束后可进入商店');return}
   // 原版分区按钮高 32 像素，抖动按原画像素取整，仅作用于图面。
   const frames=Array.from({length:25},(_,i)=>{
     const t=i/24,dy=Math.round(2*(1-t)*Math.sin(4*Math.PI*t));
     return {translate:'0 '+(dy/32*100)+'%',easing:'steps(1,end)'};
   });
   shopDenyAnimation=keys.shop.firstElementChild.animate(frames,200);
   return;
 }
 if(armedStone()||pendingStonePick()||!market.open())return;store();
 dialog('补给商店',()=>{
   showStore(body,{state,balance,shop:market,teamCap,total,phase:fields.phase.textContent,atlas,item,activateOnPress,
    close:()=>switchSection('battlefield'),commit});
   appendSectionTabs('shop');
 });
}
function item(index){
 if(index>=state.bag.length)return;
 const id=state.bag[index],g=goods[id];if(!g)return;
 dialog(g.name,()=>{body.append(node('p',g.text));choice('使用'+g.name,()=>{
   let message=g.name+'已使用';
   if(id==='scroll'){state.spins++;state.free=(state.free||0)+1;message='获得一次免费抽取'}
   if(id==='tonic'){state.boost=true;message='力量强化生效 · 持续本波'}
   if(id==='potion'){state.hp=Math.min(6+upgrades.getBaseHPBonus(),state.hp+1);message='训练师生命 +1'}
   state.bag.splice(index,1);panel.close();commit();notice(message)
 },(id==='tonic'&&state.boost)||(id==='potion'&&state.hp>=6+upgrades.getBaseHPBonus()))})
}
function recruitStats(symbol,level,grade,trait,imprints,evolution){
 const unit={...partner(units[symbol][0],level,evolution),reelFamily:reelFamily(symbol),grade,trait,imprints};
 traitBase(unit,traitDefinitions);
 applyTraining(unit,rewards);
 equipTenseString(unit,rewards);
 const hpRatio=rewards.value('BurningHeart','maxHpRatio');
 if(hpRatio){unit.max=Math.max(1,Math.round(unit.max*hpRatio));unit.hp=unit.max}
 return unit;
}
function member(i){syncBranch(i);return {...recruitStats(state.team[i],state.levels[i],state.grades[i],state.traits[i],state.imprints[i],state.evolutions[i]),killRecord:state.killRecords[i],heldBerry:state.heldBerries[i],recruitBranch:state.recruitBranches[state.killRecords[i].memberId]};}
function swap(a,b){
 for(const list of [state.team,state.imprints,state.absorbLocks,state.evolutions,state.heldBerries,state.killRecords])[list[a],list[b]]=[list[b],list[a]];
 [state.grades[a],state.grades[b]]=[state.grades[b],state.grades[a]];
 [state.traits[a],state.traits[b]]=[state.traits[b],state.traits[a]];
 [state.levels[a],state.levels[b]]=[state.levels[b],state.levels[a]];commit()
}
let rosterSlot=0;
function rosterEntry(i){
 const u=member(i),row=node('div');row.className='roster-entry';
 const branchName=recruitBranches[u.id]?.[u.recruitBranch]?.name;
 const showDetails=()=>{panel.close();const fighter=$('actors').querySelector('[data-slot="'+i+'"]');if(fighter)infoPanel.pin(u,fighter)};
 const identity=choice(`${i+1}号　${u.name}　${gradeNames[u.grade]}　Lv.${u.level}${branchName?'　· '+branchName:''}`,()=>{
   if(!matchMedia('(max-width:650px) and (orientation:portrait)').matches){showDetails();return}
   rosterSlot=i;
   for(const entry of body.querySelectorAll('.roster-entry')){
     const active=entry===row;entry.classList.toggle('active-member',active);
     entry.querySelector('.roster-member').setAttribute('aria-expanded',String(active));
   }
 });
 const portrait=new Image();portrait.alt='';portrait.src='../atlas/sprites/'+u.id+'.png';
 identity.className='roster-member';identity.prepend(portrait);row.append(identity);
 row.classList.toggle('active-member',rosterSlot===i);
 if(matchMedia('(max-width:650px) and (orientation:portrait)').matches)identity.setAttribute('aria-expanded',String(rosterSlot===i));
 const details=choice('查看资料',showDetails);details.classList.add('roster-details');row.append(details);
 if(i>0)row.append(choice('向前换位',()=>{swap(i,i-1);rosterSlot=i-1;roster()}));
 if(i+1<state.team.length)row.append(choice('向后换位',()=>{swap(i,i+1);rosterSlot=i+1;roster()}));
 const targets=families[u.id]?.next?.slice(1)??[];
 if(targets.length>1){
   const selected=targets.includes(state.evolutions[i])?state.evolutions[i]:targets[0];
   for(const next of targets){
     const name=families[next].name;
     row.append(choice((selected===next?'已选方向 · ':'选择方向 · ')+name,()=>{
       state.evolutions[i]=next;commit();roster();
     },selected===next));
   }
 }
 row.append(choice(u.heldBerry?'携带 · '+berryNames[u.heldBerry]:'携带树果',()=>dialog(u.name+' · 携带树果',()=>{
   if(u.heldBerry)body.append(node('p','当前携带'+berryNames[u.heldBerry]+'。消耗后才可装备新的树果。'));
   else{
     body.append(node('p','文柚果在生命降至 35% 或以下时回复最大生命的 20%。木子果可解除刚受到的中毒、灼伤、麻痹、睡眠或混乱。'));
     for(const [id,name] of Object.entries(berryNames)){
       const buy=choice('购买并携带'+name+' · 100 金币',()=>{
         if(state.coins<100||state.heldBerries[i])return;
         state.coins-=100;state.heldBerries[i]=id;commit();roster();
       },state.coins<100);
       const image=new Image();image.alt='';image.src='../atlas/item-icons/'+id+'.png';buy.prepend(image);
     }
   }
   choice('返回队伍',roster);
 })));
 row.append(choice(state.absorbLocks[i]?'解除吞噬保护':'保护此队员',()=>{
   toggleAbsorbProtection(i);roster();
 }));
 const other=state.team.findIndex((s,j)=>j!==i&&!state.absorbLocks[j]&&member(j).id===u.id);
 if(absorbMode && state.team.length>1){
   row.append(choice('选择吞噬对象',()=>dialog(u.name+' · 选择吞噬对象',()=>{
     state.team.forEach((_,j)=>{
       if(j!==i)choice(`位置 ${j+1} · ${member(j).name} Lv.${state.levels[j]}`,()=>confirmAbsorb(i,j,roster),state.absorbLocks[j]);
     });
     choice('返回队伍',roster);
   })));
 }else if(other>=0)row.append(choice('吸收同种队员',()=>confirmAbsorb(i,other,roster)));
 body.append(row)
}
function confirmAbsorb(target,source,finish){
 const recipient=member(target),offering=member(source);
 const trait=state.traits[source],value=traitValue(trait,traitDefinitions);
 if(state.absorbLocks[source]){notice(offering.name+'已受吞噬保护');return}
 const crystals=trait?.id==='13'?value:0,coins=trait?.id==='18'?value:0;
 const options=absorbChoices(recipient,offering,trait?.id==='12'?value:0);
 prepareWinSound(['absorb']);
 dialog('确认吞噬',()=>{
   drawAbsorbDialog(body,recipient,offering,state.absorbLocks[target],options,tooltipData.imprints,
     crystals?'水晶 +'+crystals:coins?'金币 +'+coins:'',option=>{
       if(state.absorbLocks[source]){notice(offering.name+'已受吞噬保护');return}
       const level=option.levelAfter,next=partner(units[state.team[target]][0],level,state.evolutions[target]);
       if(hasCore('NutrientLeaf')&&state.leafWave!==state.round){
         state.leafWave=state.round;state.leafDiscount=true;
       }
       const symbol=offering.reelFamily;
       const absorbed=state.killRecords[target].absorbedFamilies??={};
       if(['water','fire','grass','psychic','flying','dragon'].includes(symbol))absorbed[symbol]=true;
       if(Object.keys(absorbed).length===6)markAchievements('ACH_ABSORB_SIX');
       if(hasCore('BloodlineSeal')&&symbol!=='ditto'&&state.sealWave!==state.round){
         state.sealWave=state.round;state.sealSymbol=symbol;
       }
       const from=state.positions[source],to=state.positions[target],receiver=state.imprints[target];
       state.levels[target]=level;
       Object.assign(state.imprints[target],option.slots);
       state.crystals+=crystals;state.coins+=coins;money('gold',coins);money('essence',crystals);
       delete state.branchSpecies[state.killRecords[source].memberId];
       delete state.recruitBranches[state.killRecords[source].memberId];
       for(const list of [state.team,state.levels,state.grades,state.positions,state.traits,state.imprints,state.absorbLocks,state.evolutions,state.heldBerries,state.killRecords])list.splice(source,1);
       markAchievements('ACH_ABSORB',...(Object.values(receiver).some(Boolean)?['ACH_IMPRINT']:[]),...(level>=100?['ACH_ABSORB_LV100']:[]));
       slotSound('absorb');stoneRun?.native.action('absorb');commit();
       if(!showRecruitBranches())finish();
       const actors=$('actors');
       const findReceiver=()=>fighting?null:actors.querySelector('[data-slot="'+state.imprints.indexOf(receiver)+'"]');
       if(!panel.open)infoPanel.notifyAbsorb(member(state.imprints.indexOf(receiver)),findReceiver(),option.slot);
       absorbFeedback(actors,offering,from,to,findReceiver,()=>pause.now());
       notice(next.name+' Lv.'+level+' · '+option.label);
     },finish);
 });
}
function roster(){if(showRecruitBranches())return;dialog('出战队伍',()=>{
 if(!state.team.length)body.append(node('p','队伍暂时为空。先拉动摇杆，三个相同符号连线即可招募。'));
 else body.append(node('p',matchMedia('(pointer:coarse)').matches?'点队员查看操作，选择「查看资料」可打开详情。':'按住宝可梦拖动到草地上摆放。右键锁定资料，左键点击资料外收起。'));
 rosterSlot=Math.min(rosterSlot,Math.max(0,state.team.length-1));
 state.team.forEach((_,i)=>rosterEntry(i));
 for(const def of rewards.cores.filter(c=>hasCore(c.key))){
   choice('已装备 · '+def.zhName,()=>{if(selection.openDetail(def))coreScroll()});
 }
 choice('开始战斗',()=>{panel.close();requestBattle()}).classList.add('primary-choice')
})}
const scrollKey=keyFace('coreScroll','核心选择',406,38,86,76,event=>{
 const returning=!!selection.deferred;
 if(returning&&isPointerActivation(event)&&!deferredScroll.hit(event))return;
 coreScroll();
},null);
activateOnPress(scrollKey);
keyFace('book','招募稀有度',293,293,78,50,null);const lever=keyFace('handle','拉动摇杆',396,332,74,264,()=>{
 leverPress();return spin();
},null);
// Mouse controls fire on the press edge. Keyboard, touch and assistive
// activations retain the button's normal click action.
function activateOnPress(button){
 const action=button.onclick;
 button.onpointerdown=e=>{
   if(e.pointerType==='mouse'&&e.button===0&&!button.disabled)action(e);
 };
 button.onclick=e=>{if(e.pointerType!=='mouse'||e.detail===0)action(e)};
}
activateOnPress(lever);
const leverFace=node('span');leverFace.className='lever-face';lever.append(leverFace);
for(const [part,asset] of [['shaft','lever-shaft'],['socket','lever-socket'],['knob','handle']]){
 const img=node('img');img.className=part;img.src='forest/'+asset+'.webp';img.alt='';leverFace.append(img);
}
for(let c=0;c<3;c++){
 const key=keyFace('brake'+c,'微调第'+(c+1)+'列',[54,161,271][c],631,[105,109,103][c],64,e=>{
   const rect=key.getBoundingClientRect();
   spin(c,hasCore('ReverseAxis')&&(e.type==='pointerdown'||e.detail!==0)&&e.clientY<rect.top+rect.height/2);
 });
 activateOnPress(key);
 key.onkeydown=e=>{
   if(hasCore('ReverseAxis')&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();spin(c,e.key==='ArrowUp')}
 };
}
const meter=createBattleMeter(board,keyFace('chart','战斗统计',1507,209,60,55,null,null),()=>({current:!!duel,team:duel?.team.filter(unit=>!unit.equipmentDecoy&&!unit.equipmentGolem)||state.lastBattle?.team||[]}),infoPanel.syncHover,infoPanel.pinMember);activateOnPress(keys.chart);
function sideKey(id,label,shortLabel,y,action){
 const button=keyFace(id,label,1493,y,86,80,action,null);
 const face=fieldFace(id,shortLabel);button.append(face);
 return face;
}
sideKey('dex','进化图鉴','图鉴',528,atlas);
const shopKeyFace=sideKey('shop','补给商店','商店',622,e=>{if(!pointerDuringGold(e))shop()});
const restockCount=node('small');shopKeyFace.append(restockCount);
sideKey('battle','出战队伍','队伍',717,roster);
let nextAbsorbToggle=0;
const portal=keyFace('portal','激活吞噬',552,201,110,117,e=>{
 if((isPointerActivation(e)&&!portalPixelHit(e))||pointerDuringGold(e)||pause.now()<nextAbsorbToggle)return;
 nextAbsorbToggle=pause.now()+500;absorbMode=!absorbMode;
 render();
 notice(absorbMode?'吞噬已激活：将要消耗的宝可梦拖到接收者身上':'吞噬已关闭');
});
const portalPixelHit=buttonPixelHit(portal,.01);
const portalEyes=node('span');portalEyes.className='portal-eyes';portalEyes.setAttribute('aria-hidden','true');portal.append(portalEyes);
let portalActive=false,portalMotion;
function paintPortal(active){
 if(portalActive===active)return;
 portalActive=active;portalMotion?.cancel();
 const still=()=>{portalEyes.hidden=!active;portalEyes.style.backgroundPosition='0 '+(active?'66.6667%':'0')};
 if(reducedHit.matches){still();return}
 portalEyes.hidden=false;
 if(read('dugou.shake',true)){
   const offsets=Array.from({length:31},(_,i)=>{
     const phase=i/30;
     const offset=Math.round(2*(1-phase)*Math.sin(2*Math.PI*18*phase*.5));
     return {translate:(offset*2.5)+'px 0',easing:'steps(1,end)'};
   });
   for(const face of portal.children)face.animate(offsets,500);
 }
 const frames=(row,count)=>Array.from({length:count+1},(_,i)=>({
   backgroundPosition:(i%count*25)+'% '+row+'%',easing:'steps(1,end)'
 }));
 // The switch enters idle when the fifth source cel is reached.
 portalMotion=portalEyes.animate(frames(active?100/3:100,4),400);
 portalMotion.onfinish=()=>{
   still();
   if(active)portalMotion=portalEyes.animate(frames(200/3,5),{duration:600,iterations:Infinity});
 };
}
portalEyes.hidden=true;
activateOnPress(portal);
let readyFading=false;
const readyKey=keyFace('ready','开始下一波',1352,633,111,81,requestBattle,null);
readyKey.append(fieldFace('ready','出战'));
const deferredScroll=createDeferredScroll(scrollKey,readyKey.firstElementChild,()=>pause.now(),reducedHit);
for(const [id,label] of Object.entries({ready:'出战',battle:'队伍',shop:'商店',chart:'战报'}))keys[id].dataset.shortLabel=label;
activateOnPress(readyKey);
const speedKey=keyFace('speed','切换战斗速度',1347,202,103,84,()=>{
 state.speed=state.speed===1?2:1;
 write(speedPreferenceKey,state.speed);
 if(battleCheckpoint)battleCheckpoint.speed=state.speed;
 if(!rolling)store();
 showSpeed();
 notice('战斗速度 ×'+state.speed);
},null);
const speedFace=node('span');
speedFace.className='speed-face';speedFace.setAttribute('aria-hidden','true');
speedKey.append(speedFace);
function isPointerActivation(event){return event.type==='pointerdown'||event.detail>0}
function buttonPixelHit(button,threshold=.05){
 let mask;
 loadMask(button.firstElementChild.src).then(value=>{mask=value}).catch(()=>{});
 return event=>{
   if(!mask)return false;
   const rect=button.getBoundingClientRect(),{alpha,width}=mask;
   const height=alpha.length/width;
   const x=Math.floor((event.clientX-rect.left)*width/rect.width);
   const y=Math.floor((event.clientY-rect.top)*height/rect.height);
   return x>=0&&y>=0&&x<width&&y<height&&alpha[y*width+x]>255*threshold;
 };
}
activateOnPress(speedKey);
const fateKey=keyFace('fateStone','命运石',1495,419,76,76,e=>{if(!pointerDuringGold(e))stonePanel()},null);
activateOnPress(keys.dex);activateOnPress(keys.shop);activateOnPress(fateKey);
fateKey.hidden=!stoneRun;
const fateFace=node('span');fateFace.className='fate-key-face';
const fateIcon=node('img');fateIcon.alt='';fateIcon.src='../atlas/item-icons/key-stone.png';
const fateBadge=node('b');fateBadge.hidden=true;
fateFace.append(fateIcon,node('span','命运石'),fateBadge);fateKey.append(fateFace);
let targetCore;
let choosingEcho=false,echoPress=false;
const manualLabels={...blastManualLabels,OldCrown:'选择加权符号',BanStamp:'选择禁用符号',CrookedFang:'与中心交换',TricksterCube:'选择旋转区域',MercContract:'招募 · 200 金币'};
const extraManual=new Set(Object.keys(manualLabels));
function manualHint(key){
 if((key==='HotChili'||key==='UpdraftFeather')&&blast?.armed(key))return '已启用 · 右键取消';
 if(key==='OldCrown'&&state.crownSymbol)return '已选'+types[state.crownSymbol][0]+' · 右键重选';
 if(key==='BanStamp'&&state.banSymbol&&state.banWave===state.round)return '下次禁用'+types[state.banSymbol][0];
 return manualLabels[key]?'右键'+manualLabels[key]:null;
}
function manualAvailable(key){
 if(!hasCore(key)||readyFading||rolling||fighting||blocked||state.done||awaitingSettlement()||pause.active()||armedStone()||pendingStonePick())return false;
 if(key in blastManualLabels)return !!blast?.manualReady(key);
 if(key==='OldCrown')return state.spins>0;
 if(key==='BanStamp')return state.spins>0&&coreAvailable(state,key,state.banWave,true);
 if(key==='MercContract'){
   const offer=merc.state(state.round);
   return offer?.available&&(offer.candidates||state.coins>=offer.cost);
 }
 if(!state.waveSpins||state.stoneBoard===state.round||new Set(state.grid.filter(s=>s!=='ditto')).size<=1)return false;
 if(key==='CrookedFang'){
   const pending=state.fangPendingSpin===undefined?!winLines.some(line=>lineSymbol(state.grid,line)):state.fangPendingSpin===state.spinsUsed;
   return pending&&coreAvailable(state,key,state.fangWave);
 }
 return key==='TricksterCube'&&coreAvailable(state,key,state.cubeWave);
}
function openMerc(){
 if(!manualAvailable('MercContract'))return;
 const offer=merc.begin(state.round);
 if(!offer.candidates)return;
 if(offer.fresh){state.coins-=200;money('gold',-200)}
 for(const c of offer.candidates)c.symbol??=rollRecruitSymbol(faces[c.sym],'normal');
 commit();
 dialog('佣兵契约书',()=>{
   panel.classList.add('stone-pick');
   for(const [i,c] of offer.candidates.entries()){
     const trait=c.randomOption,symbol=c.symbol,preview=recruitStats(symbol,1,'normal',trait,{});
     const button=choice('',()=>{
       if(!merc.canComplete(state.round,undefined,c))return;
       prepareWinSound(['unitEntering']);
       playRecruitCry(addRecruit(symbol,'normal',1,trait));merc.complete(state.round,undefined,c);
       stoneRun?.track({recruits:1});panel.close();commit();slotSound('unitEntering');showRecruitBranches();
     });
     stoneCandidateFace(button,preview,gradeNames.normal,traitDefinitions[trait.id],i);
     activateOnPress(button);
   }
 });
}
function cancelCoreTarget(){
 if(!targetCore)return;
 targetCore=undefined;reels.querySelector('.core-target-grid')?.remove();render();
}
function startManualCore(key){
 if(!manualAvailable(key))return;
 cancelCoreTarget();
 if(key in blastManualLabels){blast.manual(key);return}
 if(key==='MercContract'){openMerc();return}
 targetCore=key;choosingEcho=false;slotHints.hide();
 const overlay=node('div');overlay.className='core-target-grid';
 const cube=key==='TricksterCube';
 overlay.dataset.cube=String(cube);
 for(let i=0;i<(cube?4:9);i++){
   const b=node('button');b.type='button';
   const symbol=state.grid[i],selectSymbol=key==='OldCrown'||key==='BanStamp';
   b.disabled=selectSymbol?symbol==='ditto':key==='CrookedFang'&&i===4;
   b.setAttribute('aria-label',manualLabels[key]+' · '+(i+1)+(cube?' 区':' 格 '+types[symbol][0]));
   const select=()=>{
     if(targetCore!==key||b.disabled||!manualAvailable(key))return;
     cancelCoreTarget();
     if(key==='OldCrown')state.crownSymbol=symbol;
     else if(key==='BanStamp'){state.banWave=coreUsed(state,key,true);state.banSymbol=symbol;prepareWinSound(['stamp']);slotSound('stamp')}
     else{state.boardQueue=[{key,index:i}];resumeBoardQueue();return}
     commit();notice(manualHint(key));
   };
   b.onclick=select;b.oncontextmenu=e=>{e.preventDefault();select()};overlay.append(b);
 }
 reels.append(overlay);overlay.querySelector('button:enabled')?.focus({preventScroll:true});render();
}
document.addEventListener('pointerdown',event=>{
 if(targetCore&&!event.target.closest('.core-target-grid')){
   event.preventDefault();event.stopImmediatePropagation();cancelCoreTarget();
   const suppress=e=>{e.preventDefault();e.stopImmediatePropagation()};
   const type=event.button===2?'contextmenu':'click';
   document.addEventListener(type,suppress,{once:true,capture:true});
   document.addEventListener('pointerup',()=>setTimeout(()=>document.removeEventListener(type,suppress,true),0),{once:true,capture:true});
 }
},true);
document.addEventListener('keydown',e=>{
 if(!targetCore)return;
 if(e.key==='Tab'){
   const buttons=Array.from(reels.querySelectorAll('.core-target-grid button:enabled'));
   if(buttons.length){
     const next=(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length;
     buttons[next].focus({preventScroll:true});
   }
   e.preventDefault();e.stopImmediatePropagation();return;
 }
 if(['Enter',' '].includes(e.key)&&e.target.closest('.core-target-grid'))return;
 e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')cancelCoreTarget();
},true);

async function resumeBoardQueue(){
 rolling=true;commit();
 try{await drainBoardQueue()}finally{rolling=false;commit()}
 if(!showRecruitBranches()&&!state.turns&&!selection.deferred)coreScroll();
}
async function drainBoardQueue(){
 while(state.boardQueue?.length){
   const {key,index,lines}=state.boardQueue.shift();
   const before=[...state.grid],oldGold=state.goldCell;
   const result=applyBoardCore(state,key,index,jokerChance(),lines);
   if(!result){store();continue}
   if(key==='CrookedFang'||result.wins.length)state.fangPendingSpin=null;
   const wins=result.wins.map(id=>winLines[id-1]);
   queueBoardWins(state,result.wins,result.jackpot);
   const jackpot=result.jackpot&&wins.length>0;
   if(jackpot){state.crystals+=2;money('essence',2);state.reelTokens.jackpotKey=state.reelTokens.ids.join(',')}
   const recruits=recruitWinningLines(state,state.grid,wins,lineSymbol,jackpot,recruitFromReel);
   if(wins.length){
     if(key==='CrookedFang'||key==='TricksterCube'){
       luck.visible(true,true);settlePaidSpin(true,'core');
     }
     if(hasCore('ChaliceGreed')&&state.chaliceSpinWon!==true){
       state.chaliceSpinWon=true;state.chalice=Math.min(300,(state.chalice||0)+100);
     }
     if(hasCore('GoldTooth')&&state.goldSpinWave===state.round&&!state.goldClaimed){state.goldFree=state.spins>0;state.goldClaimed=true}
     stoneRun?.native.result(true,false,wins.map(line=>lineSymbol(state.grid,line)));
     stoneRun?.track({lines:wins.length,recruits:recruits.flat().length});
   }else if(key==='CrookedFang'&&!canNudge()&&!blast?.allowed('normal',true))settlePaidSpin(false);
   store();
   if(key==='WitchTorch'||key==='DoubleLedger')await playReelCoreIcon(key);
   await playBoardChange(key,index,before,state.grid,result,cellImages,oldGold,pause,reducedHit);
   const arrival=prepareRosterArrival(recruits);
   render();
   const end=pause.now()+(showWin(cellImages,wins,state.grid,recruits,pause,jackpot,()=>{},arrival)??0);
   while(pause.now()<end||pause.active())await sleep(16);
 }
}

function canArmForNextSpin(){
 return state.spins>0&&!rolling&&!fighting&&!blocked&&!state.done&&!awaitingSettlement()&&!armedStone()&&!pendingStonePick()&&!pause.active();
}
function hammerUsable(){
 return canArmForNextSpin()&&coreAvailable(state,'HammerOfFate',state.hammerWave,true);
}
function canChooseEcho(){
 return hasCore('EchoShell')&&!state.waveSpins&&canArmForNextSpin()&&!!rewards.echo.state(state.round)?.canChange;
}
function chooseEchoTarget(button){
 const key=button?.dataset.core;
 if(key&&canChooseEcho())rewards.echo.selectTarget(key,state.round,{waveSpins:state.waveSpins});
 choosingEcho=false;commit();
}
document.addEventListener('pointerdown',e=>{
 echoPress=false;
 if(!choosingEcho||![0,2].includes(e.button))return;
 echoPress=true;e.preventDefault();e.stopImmediatePropagation();
 const button=e.target.closest('[data-core]');
 chooseEchoTarget(hitCoreIcon(button,e)?button:null);
},true);
for(const type of ['click','contextmenu'])document.addEventListener(type,e=>{
 if(echoPress){e.preventDefault();e.stopImmediatePropagation();echoPress=false}
 else if(choosingEcho&&type==='click'&&e.detail===0){e.preventDefault();e.stopImmediatePropagation();chooseEchoTarget(e.target.closest('[data-core]'))}
},true);
const coreSlots=Array.from({length:selection.capacity},(_,i)=>{
 const b=keyFace('coreSlot'+i,'已装备核心',44+(i%4)*86,798+Math.floor(i/4)*65,76,62,e=>{
   if(readyFading||e.detail&&!hitCoreIcon(b,e))return;
   const def=rewards.cores.find(c=>c.key===state.cores[i]);
   if(def&&selection.openDetail(def))coreScroll();
 },null);
 function manualPress(){
   if(b.disabled||readyFading||pause.active()||selection.active)return;
   if(extraManual.has(state.cores[i])){startManualCore(state.cores[i]);return}
   if(state.cores[i]==='EchoShell'&&canChooseEcho()){choosingEcho=true;render();return}
   if(state.cores[i]==='X2'&&canArmForNextSpin()){x2Armed=!x2Armed;commit();return}
   if(state.cores[i]==='HammerOfFate'&&hammerUsable()){hammerArmed=!hammerArmed;commit();return}
   if(state.cores[i]!=='CycleBell'||!cycleUsable())return;
   cycleArmed=!cycleArmed;commit();
 }
 b.onpointerdown=e=>{
   if(e.button!==2)return;
   e.preventDefault();b.focus({preventScroll:true});
   if(hitCoreIcon(b,e))manualPress();
 };
 b.oncontextmenu=e=>{
   e.preventDefault();
   if(e.button!==2)manualPress();
 };
 b.onkeydown=e=>{
   if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){
     e.preventDefault();if(e.repeat)return;
     if(choosingEcho)chooseEchoTarget(b);else manualPress();
   }
 };
 b.append(node('img'));return b;
});
loadOwnedPanelColors().catch(error=>console.warn('装备底板调色失败',error));
const bagKeys=Array.from({length:Math.max(itemCap,state.bag.length+market.inventory.length)+2},(_,i)=>
 {
 const button=keyFace('bag'+i,'道具',536+i*81,811,76,62,()=>item(i),null);
 const face=node('span');face.className='bag-face';
 const image=node('img');image.alt='';const level=node('b');level.className='owned-level';
 face.append(image,level);button.append(face);return button;
});
function hintArea(label,x,y,w,h){
 const el=node('span');el.className='hint-area';el.tabIndex=0;el.setAttribute('aria-label',label);el.setAttribute('role','group');
 pos(el,x,y,w,h);$('keys').append(el);return el;
}
const jokerChance=()=>(hasCore('JokerSeed')?.015:0)+(hasCore('Wildcard')?.02:0);
const reels=$('reels');reels.style.pointerEvents='auto';
if(state.machine==='blast'){
 const button=keyFace('blast','爆破',147,623,136,78,null,null);
 const assembly=node('span');assembly.className='blast-controls';button.append(assembly);
 const skin=node('span');skin.className='blast-button-face';assembly.append(skin);
 const label=node('span','爆破');label.className='blast-label';skin.append(label);
 const count=node('b');count.className='blast-charge';assembly.append(count);
 blast=forestBlast(state,{chance:jokerChance,save:store,refresh:commit,button,reels,labels:types,
  blocked:()=>rolling||fighting||blocked||readyFading||state.done||awaitingSettlement()||overCapacity()||pause.active(),
  assistLocked:()=>armedStone()||pendingStonePick()||state.stoneBoard===state.round||rewards.echo.assistLocked(state.round),
  resolve:async outcome=>{
   rolling=true;stoneRun?.native.action('blast');
   if(outcome.achievements.length)state.pendingBlastAchievements=[...new Set([...(state.pendingBlastAchievements??[]),...outcome.achievements])];
   if(outcome.gold){state.coins+=outcome.gold;money('gold',outcome.gold)}
   await finishReelResult(state.grid,{nudge:true,blastResult:outcome,frames:[],played:true});
  }});
}
const slotHints=createSlotHints(board,{book:keys.book,scroll:keys.coreScroll,reels,coreSlots,
 spins:hintArea('剩余旋转',48,293,94,49),emblem:hintArea('符号概率',104,139,214,145),state,types,jokerChance,symbolWeight:key=>(nextWeights(state,blast)[codes[key]]??0)*100,
 stoneOdds:()=>spinningStone||(armedStone()?stoneRun.read(armedStone()).stone:undefined),
 recruitNames:(symbol,weights)=>recruitableGrades(symbol,weights)
   .flatMap(grade=>recruitCandidates(symbol,grade)).map(candidate=>units[candidate][1]),
 canInspectSymbol:()=>!rolling&&!blocked});
const bagHint=node('aside');bagHint.className='bag-hint';bagHint.hidden=true;bagHint.setAttribute('role','tooltip');board.append(bagHint);
const ownedItemInfo=createOwnedItemInfo(board);
for(const [i,b] of bagKeys.entries()){
 const show=()=>{
   const def=rewards.battleInventory[i-state.bag.length],legacy=goods[state.bag[i]];
   if(panel.open||b.disabled)return;
   if(def){bagHint.hidden=true;ownedItemInfo.show(b,def);return}
   if(!legacy)return;
   ownedItemInfo.hide(true);
   bagHint.replaceChildren(node('b',legacy.name),node('span',legacy.text));
   bagHint.style.left=b.style.left;bagHint.style.bottom=(993-b.offsetTop+6)+'px';bagHint.hidden=false;
 };
 b.addEventListener('pointerenter',show);b.addEventListener('focus',show);
 for(const event of ['pointerleave','blur','click'])b.addEventListener(event,()=>{if(event!=='click'||state.bag[i]){bagHint.hidden=true;ownedItemInfo.hide()}});
}

function showSpeed(){
 if(speedKey.dataset.speed===String(state.speed))return;
 speedKey.dataset.speed=state.speed;
 speedKey.title='当前 '+state.speed+' 倍速，切换为 '+(state.speed===1?2:1)+' 倍速（F）';
 speedKey.setAttribute('aria-label',speedKey.title);
}
let cancelDeploymentDrag;
$('actors').addEventListener('pointerdown',event=>{
 if(event.pointerType!=='mouse'||event.button!==0||!event.isPrimary)return;
 const top=event.target.closest('button.fighter');
 if(!top||top.classList.contains('equipment-golem-preview'))return;
 const picked=infoPanel.rosterAt(event);
 if(picked===top)return;
 event.preventDefault();event.stopPropagation();
 if(picked){picked.focus({preventScroll:true});picked.onpointerdown?.(event)}
},true);
function placeFighter(el,point){
 el.style.left=(point.x-56)+'px';el.style.top=(point.y-111)+'px';el.style.zIndex=Math.round(point.y);
}
const mountItems={tower:['WoodenWatchtower','rangeBonus'],camel:['WastelandCamel','camelHpRatio']};
const mountKeys=Object.keys(mountItems);
const hasMount=kind=>Boolean(rewards.value(...mountItems[kind]));
const canMount=(unit,kind)=>rosterFighter(unit)&&(kind!=='tower'||currentBasic(unit).rangeMode==='projectile');
function mountPoint(kind){
 const saved=state.camelPosition;
 return kind==='tower'?groundPoint($('actors').clientWidth*.2,ground.back+30):
   groundPoint(saved?.x??ground.right-45,saved?.y??(ground.back+ground.front)/2);
}
function mountedKind(unit){
 return mountKeys.find(kind=>hasMount(kind)&&state.equipmentSeats?.[kind]===unit.killRecord?.memberId&&canMount(unit,kind));
}
function setMount(unit,kind){
 state.equipmentSeats??={};
 for(const key of mountKeys)if(state.equipmentSeats[key]===unit.killRecord.memberId)delete state.equipmentSeats[key];
 if(kind)state.equipmentSeats[kind]=unit.killRecord.memberId;
}
function findMount(unit,point){
 return mountKeys.find(kind=>{
   const p=mountPoint(kind),owner=state.equipmentSeats?.[kind];
   return hasMount(kind)&&canMount(unit,kind)&&(!owner||owner===unit.killRecord.memberId||
     !state.killRecords.some(record=>record.memberId===owner))&&
     Math.abs(point.x-p.x)<=45&&Math.abs(point.y-p.y)<=32;
 });
}
function drawPreparedMounts(root,team){
 for(const kind of mountKeys){
   if(!hasMount(kind))continue;
   const point=mountPoint(kind);
   const index=team.findIndex(unit=>mountedKind(unit)===kind);
   const {lift}=drawEquipmentMount(root,kind,point,null);
   if(index<0)continue;
   const el=root.querySelector(`[data-slot="${index}"]`);
   placeFighter(el,point);
   el.classList.add('equipment-seated');
   el.style.zIndex=Math.round(point.y);
   el.style.setProperty('--mount-lift',lift+'px');
 }
}
function drawBattleMounts(clock){
 for(const mount of duel.mounts){
   const {kind,owner}=mount;
   if(mount.brokenAt!==undefined&&clock>=mount.brokenAt+(kind==='tower'?4:7.6)){
     mount.views?.back.el.remove();mount.views?.front?.el.remove();continue;
   }
   if(owner&&owner.hp<=0&&mount.brokenAt===undefined)mount.brokenAt=clock;
   const alive=owner?.equipmentMount&&mount.brokenAt===undefined;
   if(alive&&kind==='tower'){
     const p=combatPosition(owner);
     if(p.x!==mount.point.x||p.y!==mount.point.y)relocateSkillUnit(owner,mount.point,clock);
   }else if(alive)mount.point=combatPosition(owner);
   const draw=drawEquipmentMount($('actors'),kind,mount.point,
     mount.brokenAt!==undefined?{equipmentMount:mount,view:owner?.view}:owner,clock,mount.views);
   mount.views=draw.views;
   const opacity=kind==='tower'&&mount.brokenAt!==undefined?1-(clock-mount.brokenAt)/4:1;
   for(const part of Object.values(mount.views)){
     part.el.style.opacity=String(opacity);
     part.el.style.filter=clock<(mount.hitUntil??0)?'brightness(1.55)':'';
   }
   if(owner?.view){
     owner.view.el.classList.toggle('equipment-seated',Boolean(alive));
     owner.mountLift=alive?draw.lift:0;owner.view.el.style.setProperty('--mount-lift',owner.mountLift+'px');
   }
 }
}
function placeRoster(root,slot,point){
 if(settleRosterPosition(slot,point)){
   for(const el of root.querySelectorAll('[data-slot]')){
     if(el.classList.contains('equipment-seated'))continue;
     placeFighter(el,state.positions[Number(el.dataset.slot)]);
   }
   store();
 }
}
const placementBlocked=()=>readyFading||cancelDeploymentDrag||armedStone()||pendingStonePick()||goldPopupActive();
function paintTeam(arrivals){
 const root=$('actors');
 if(!arrivals){cancelDeploymentDrag?.();infoPanel.detach();root.replaceChildren()}
 let healthLayer;
 if(duel){
   healthLayer=root.querySelector('.battle-health-layer');
   if(!healthLayer){healthLayer=node('div');healthLayer.className='battle-health-layer';root.append(healthLayer)}
 }
 const team=duel?.team||state.team.map((_,i)=>member(i));
 if(!duel)for(const unit of team){
   const kind=mountedKind(unit);
   if(kind)unit.previewMount=mountStats(kind,unit,rewards.value);
 }
 const units=arrivals??[...team,...(duel?.foes??[])];
 const offset=arrivals?team.length+duel.foes.length-arrivals.length:0;
 for(const [index,u] of units.entries()){
   const i=offset+index;
   const enemy=Boolean(u.enemy);
   const el=node(duel?'div':'button');el.className='fighter';el.dataset.slot=i;
   placeFighter(el,u.equipmentMount?.point??(enemy||u.summonOwner||u.equipmentDecoy||u.equipmentGolem?u.position:state.positions[i]));
   const plate=node('span');plate.className='fighter-face';
   const stage=node('span');stage.className='sprite-stage';
   if(!enemy)stage.dataset.grade=u.grade;
   const pic=node('i');pic.className='pokemon-sprite';
   if(u.lowerTwin)pic.dataset.lowerTwin='true';
   if(!enemy)pic.dataset.absorbSpecies=fieldSpecies(u);
   pic.style.setProperty('--type',u.color);stage.append(pic);idlePose(pic,fieldSpecies(u),enemy?-1:1);
   const shadow=battleShadow(fieldSpecies(u));
   if(duel)plate.append(shadow);
   else{
     shadow.classList.add('roster-shadow');
     shadow.style.setProperty('--roster-foot-x',rosterShadowOffset(fieldSpecies(u))+'px');
     el.append(shadow);
   }
   plate.append(node('b',u.name),stage);el.append(plate);root.append(el);
   if(!u.equipmentDecoy&&!u.equipmentGolem)infoPanel.bind(el,u);
   if(duel){
     const bar=node('progress');bar.max=u.max;bar.value=u.hp;bar.setAttribute('aria-label','生命');
     const hud=createHealthHud(u,bar,healthLayer);
     if(enemy)hud.classList.add('enemy-health');
     if(enemy&&u.boss&&duel.wave%10===0)hud.classList.add('boss-head');
     u.view={el,pic,bar,hud,facing:enemy?-1:1};positionHealthHud(u.view);continue;
   }
   bindRosterShape(el,pic,fieldSpecies(u));
   el.type='button';el.disabled=rolling||blocked||state.done||awaitingSettlement();
   el.setAttribute('aria-label',`位置 ${i+1} ${u.name}，拖动或用方向键摆放，右键锁定资料`);
   el.onclick=e=>{if(e.pointerType!=='mouse'||e.detail===0)infoPanel.pin(u,el)};
   let drag=null,aim,tip,releaseLift,hoverTime=0,awayTime=0,previewActive=false;
   function changeAim(next){
     aim?.classList.remove('absorb-target');tip?.remove();tip=null;
     aim=next;aim?.classList.add('absorb-target');hoverTime=0;
   }
   function clearAim(){
     changeAim(null);awayTime=0;previewActive=false;infoPanel.release();
   }
   function updateAim(e,dt){
     const next=absorbMode&&!state.absorbLocks[i]?absorbTarget(el,root.children,e.clientX,e.clientY,aim):null;
     if(next!==aim)changeAim(next);
     if(!aim){
       awayTime+=dt;
       if(awayTime>=.1)previewActive=false;
       infoPanel.preview(u,el,previewActive);
       return;
     }
     awayTime=0;hoverTime+=dt;
     if(hoverTime>=.2)previewActive=true;
     if(previewActive)infoPanel.preview(team[Number(aim.dataset.slot)],aim,true);
     if(previewActive&&!tip){
       const receiver=team[Number(aim.dataset.slot)];
       const options=absorbChoices(receiver,u,u.trait?.id==='12'?traitValue(u.trait,traitDefinitions):0);
       const first=options[0],last=options.at(-1);
       const level=first.levelAfter===last.levelAfter?first.levelAfter:first.levelAfter+'–'+last.levelAfter;
       tip=node('span',receiver.name+'　Lv.'+receiver.level+' → '+level);
       tip.className='absorb-preview';el.append(tip);
     }
   }
   const candidate=e=>{
     const rect=root.getBoundingClientRect();
     return groundPoint(drag.start.x+(e.clientX-drag.x)*root.offsetWidth/rect.width,
       drag.start.y+(e.clientY-drag.y)*root.offsetHeight/rect.height);
   };
   if(mountKeys.some(kind=>hasMount(kind)&&canMount(u,kind)))el.setAttribute('aria-keyshortcuts','M');
   el.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||placementBlocked())return;
     el.classList.add('placing');
     drag={start:mountedKind(u)?mountPoint(mountedKind(u)):state.positions[i],x:e.clientX,y:e.clientY,id:e.pointerId,pointer:e};el.setPointerCapture(e.pointerId);
     prepareWinSound(['unitLift']);slotSound('unitLift');
     if(absorbMode)infoPanel.hold(u,el);
     releaseLift=liftRosterUnit(stage,pause.now,dt=>{if(absorbMode&&drag)updateAim(drag.pointer,dt)});
     cancelDeploymentDrag=()=>{
       const id=drag?.id;
       el.onpointercancel();
       if(id!==undefined&&el.hasPointerCapture(id))el.releasePointerCapture(id);
     };
   };
   el.onpointermove=e=>{
     if(drag?.id!==e.pointerId)return;
     drag.pointer=e;placeFighter(el,candidate(e));
   };
   el.onlostpointercapture=el.onpointercancel=()=>{
     if(!drag)return;
     const height=releaseLift();clearAim();cancelDeploymentDrag=undefined;
     placeFighter(el,drag.start);drag=null;
     el.classList.remove('placing');dropRosterUnit(stage,height,pause.now);infoPanel.position();
   };
   el.onpointerup=e=>{
     if(drag?.id!==e.pointerId)return;
     const point=candidate(e),dragOrigin=drag.start;
     placeFighter(el,point);
     const dest=absorbMode&&!state.absorbLocks[i]?absorbTarget(el,root.children,e.clientX,e.clientY,aim):null;
     cancelDeploymentDrag=undefined;drag=null;
     const height=releaseLift();slotSound('unitLift',.78);
     clearAim();el.classList.remove('placing');
     const prior=mountedKind(u),mount=!absorbMode&&findMount(u,point);
     if(!absorbMode&&(prior||mount)){
       setMount(u,mount);
       if(prior==='camel'&&!mount)state.camelPosition=dragOrigin;
       if(!mount)settleRosterPosition(i,point);
       commit();return;
     }
     placeRoster(root,i,point);
     dropRosterUnit(stage,height,pause.now);infoPanel.position();
     if(absorbMode&&dest)confirmAbsorb(Number(dest.dataset.slot),i,()=>panel.close());
   };
   el.onkeydown=e=>{
     if(e.code==='KeyM'&&!placementBlocked()&&!absorbMode){
       const prior=mountedKind(u);
       const kind=!prior&&mountKeys.find(key=>hasMount(key)&&canMount(u,key)&&
         !team.some(other=>mountedKind(other)===key));
       if(prior||kind){e.preventDefault();setMount(u,kind);commit();root.querySelector(`[data-slot="${i}"]`)?.focus();return}
     }
     if(e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){
       e.preventDefault();infoPanel.pin(u,el);return;
     }
     const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
     if(!delta||placementBlocked())return;
     e.preventDefault();
     const {x,y}=state.positions[i];
     placeRoster(root,i,groundPoint(x+delta[0],y+delta[1]));
     infoPanel.position();
   };
 }
 if(!duel){drawPreparedMounts(root,team);if(rewards.value('GuardianGolem','healShare'))paintGolemPlacement(root)}
 infoPanel.finishBinding();
}
function golemPoint(){
 const current=state.golemPosition??{x:ground.right,y:(ground.back+ground.front)*.5};
 return groundPoint(current.x,current.y);
}
function paintGolemPlacement(root){
 const unit=node('button'),plate=node('span'),sprite=node('i');
 unit.type='button';unit.className='fighter equipment-golem-preview';
 unit.setAttribute('aria-label','守护魔像，拖动或用方向键摆放');
 plate.className='fighter-face';sprite.className='pokemon-sprite';
 plate.append(sprite);unit.append(plate);root.append(unit);
 idlePose(sprite,'GuardianGolem',1);placeFighter(unit,golemPoint());
 let drag;
 function move(point){state.golemPosition=point;placeFighter(unit,point)}
 unit.onpointerdown=event=>{
   if(!event.isPrimary||event.button!==0||placementBlocked()||absorbMode)return;
   const initial=golemPoint();
   drag={id:event.pointerId,x:event.clientX,y:event.clientY,initial};
   unit.setPointerCapture(event.pointerId);
   cancelDeploymentDrag=()=>{
     if(!drag)return;
     const {id,initial}=drag;drag=null;cancelDeploymentDrag=undefined;
     move(initial);
     if(unit.hasPointerCapture(id))unit.releasePointerCapture(id);
   };
 };
 unit.onpointermove=event=>{
   if(drag?.id!==event.pointerId)return;
   const rect=root.getBoundingClientRect();
   move(groundPoint(drag.initial.x+(event.clientX-drag.x)*root.offsetWidth/rect.width,
     drag.initial.y+(event.clientY-drag.y)*root.offsetHeight/rect.height));
 };
 unit.onpointerup=event=>{
   if(drag?.id!==event.pointerId)return;
   unit.onpointermove(event);drag=null;cancelDeploymentDrag=undefined;store();
 };
 unit.onpointercancel=unit.onlostpointercapture=()=>{if(drag)cancelDeploymentDrag?.()};
 unit.onkeydown=event=>{
   const offset={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[event.key];
   if(!offset||placementBlocked()||absorbMode)return;
   event.preventDefault();
   const point=golemPoint();move(groundPoint(point.x+offset[0],point.y+offset[1]));store();
 };
}
const updateCapacityWarning=capacityWarning(board,()=>pause.active());
const setStoneAura=stoneAura(board,()=>pause.now());
function paintStoneMachine(){
 const armed=armedStone(),shownStone=spinningStone||(armed&&stoneRun.read(armed).stone);fateIcon.src=shownStone?'../'+shownStone.icon:'../atlas/item-icons/key-stone.png';
 updateCapacityWarning(overCapacity(),Boolean(shownStone));
 setStoneAura(shownStone?.key,stoneFading,shownStone?.grade);
 keys.book.classList.toggle('stone-lit',!!shownStone&&!stoneFading);
 fields.price.textContent=shownStone?'免费':leverQuote();
 fateKey.classList.toggle('stone-armed',!!shownStone);
}
function render(){
 board.classList.toggle('reels-turning',rolling);
 const springItem=market.inventory.find(i=>i.key==='HealingSpring');
 const width=$('actors').offsetWidth;
 const layer=$('field-effects');
 let totem=layer.querySelector('.guardian-totem');
 if(rewards.value('GuardianTotem','atkRatio')){
   if(!totem){
     totem=node('img');totem.className='guardian-totem';totem.alt='';
     totem.src='../original/src/sprites/units/Summons/GuardianTotem.png';
     Object.assign(totem.style,{position:'absolute',left:'55px',top:((ground.back+ground.front)/2-80)+'px',
       width:'80px',height:'80px',translate:'-50% 0',imageRendering:'pixelated',pointerEvents:'none'});
     layer.append(totem);
   }
 }else totem?.remove();
 spring.sync(fieldPosition(state,springItem,width,ground,'spring'));
 circle.sync(fieldPosition(state,market.inventory.find(i=>i.key==='MagicCircle'),width,ground,'circle'));
 if(!hasCore('X2'))x2Armed=false;
 if(!hasCore('HammerOfFate'))hammerArmed=false;if(!hasCore('CycleBell'))cycleArmed=false;meter.refresh();syncMoney();const vals={...state,spins:remainingSpinsText(),coins:balance('gold'),crystals:balance('essence'),roster:(pendingRosterCount??state.team.length)+'/'+teamCap,wave:state.round+'/'+(endless?'∞':total),waveNow:state.round,next:state.round<total?state.round+1:'',later:state.round+2<=total?state.round+2:'',stack:'',capacity:state.cores.length+'/'+selection.capacity,price:leverQuote()};
 for(const id in fields)if(id!=='phase')fields[id].textContent=vals[id];
 const nextGate=state.round+5-state.round%5;
 fields.phase.textContent=bossWave(state.round)?waveName(state.round)+'波次':waveName(nextGate)+' '+(nextGate-state.round)+' 波后';
 const clover=armedStone()||state.stoneBoard===state.round?undefined:cloverCell(state);
 state.grid.forEach((s,i)=>{cellImages[i].parentElement.classList.toggle('clover-cell',clover===i);
   cellImages[i].parentElement.classList.toggle('ban-selected',hasCore('BanStamp')&&state.banWave===state.round&&state.banSymbol===s&&!armedStone());
   cellImages[i].src=face(s);cellImages[i].classList.toggle('gold-symbol',state.goldCell===i);
   if(state.goldCell===i)cellImages[i].parentElement.style.setProperty('--gold-mask','url("'+face(s)+'")');
   cellImages[i].alt=(state.goldCell===i?'金色':'')+types[s][0]+'符号'+(clover===i?' · 四叶草':'')});
 const echoTarget=hasCore('EchoShell')?rewards.echo.state(state.round)?.target:undefined;
 if(choosingEcho&&(!canChooseEcho()||armedStone()))choosingEcho=false;
 coreSlots.forEach((b,i)=>{
   const def=rewards.cores.find(c=>c.key===state.cores[i]);
   b.style.setProperty('--crown-symbol',def?.key==='OldCrown'&&state.crownSymbol?'url("'+face(state.crownSymbol)+'")':'none');
   b.classList.toggle('crown-selected',def?.key==='OldCrown'&&!!state.crownSymbol);
   b.hidden=!def;b.dataset.core=def?.key??'';b.dataset.rarity=def?.rarity??'';
   b.classList.toggle('echo-candidate',!!(choosingEcho&&def&&rewards.echo.eligible(def)));
   const counter=echoTarget?.key&&echoTarget.key===def?.key&&!choosingEcho?parseInt(rewards.echo.counter(echoTarget,state.round)):0;
   const savings=def?.key==='CoinSack'?(state.coinSack||0)+sackDeposit:def?.key==='ChaliceGreed'?(state.chaliceSpinWon===false?0:state.chalice||0):undefined;
   paintCoreCounter(b,'savings',savings);
   paintCoreCounter(b,'echo',counter||undefined);
   paintCoreCounter(b,'ordinary',def?.key==='MercContract'?merc.state(state.round)?.remainingUses:def?ordinaryCounter(def.key,state):undefined);
   const ready=def?.key==='HammerOfFate'?hammerUsable()&&!hammerArmed:
     def?.key==='CycleBell'?cycleUsable()&&!cycleArmed:
     def?.key==='X2'?canArmForNextSpin()&&!x2Armed:
     def?.key==='EchoShell'&&canChooseEcho();
   b.classList.toggle('manual-ready',!!(ready||extraManual.has(def?.key)&&manualAvailable(def.key)&&targetCore!==def.key&&!(def.key==='OldCrown'&&state.crownSymbol))&&!choosingEcho);
   if(counter)b.dataset.echoCount=String(counter);else delete b.dataset.echoCount;
   if(def?.key==='EchoShell')b.setAttribute('aria-pressed',String(choosingEcho));
   else if(def?.key==='X2')b.setAttribute('aria-pressed',String(x2Armed));
   else if(def?.key==='CycleBell')b.setAttribute('aria-pressed',String(!!cycleArmed));
   else if(def?.key==='HammerOfFate')b.setAttribute('aria-pressed',String(hammerArmed||!!state.pendingHammer));
   else if(def?.key==='HotChili'||def?.key==='UpdraftFeather')b.setAttribute('aria-pressed',String(!!blast?.armed(def.key)));
   else if(extraManual.has(def?.key))b.setAttribute('aria-pressed',String(targetCore===def.key));
   else b.removeAttribute('aria-pressed');
   if(def){
     b.firstChild.src=icon(def);b.firstChild.alt='';b.ariaLabel=def.zhName;
     b.dataset.coreEffect=description(def.zhDesc);
     b.dataset.coreNote=[
       {X2:'右键切换追加 200 金币',CycleBell:'右键切换循环',HammerOfFate:'右键切换手动停轴',EchoShell:'首转前右键选择核心'}[def.key],
       manualHint(def.key),
       counter?'剩余 '+counter+' 次':null,
       savings!==undefined?'已积存 '+savings+' 金币':null
     ].filter(Boolean).join(' · ');
   }
 });
 const inventory=rewards.battleInventory;
 bagKeys.forEach((b,i)=>{const def=inventory[i-state.bag.length],g=goods[state.bag[i]];b.hidden=!g&&!def;
   if(g||def){const face=b.firstElementChild;
     face.classList.toggle('owned-face',!!def);face.classList.toggle('equipment-loan',!!def?.loaned);face.dataset.rarity=def?.rarity??'';
     face.lastChild.hidden=!def;face.lastChild.textContent=def?.level??'';
     face.firstChild.src=g?'forest/'+g.image:icon(def);b.removeAttribute('title');b.ariaLabel=g?g.name+' · '+g.text:def.zhName+(def.loaned?' · 本波借用':'')+' Lv.'+def.level+' · '+description(def.zhEffects[def.level-1])}});
 deferredScroll.show(!!selection.deferred);
 fields.turns.hidden=!!selection.deferred;
 scrollKey.setAttribute('aria-label',selection.deferred?'继续核心三选一':'核心选择');
 fields.turns.textContent=state.turns||'领取';
 restockCount.hidden=!restockWaves();
 restockCount.textContent=restockWaves();
 keys.shop.title=fighting?'战斗结束后可进入商店':restockWaves()?'补给商店 · '+restockWaves()+' 波后补货':'补给商店';
 showSpeed();
 for(const [id,b] of Object.entries(keys))b.disabled=blocked||state.done||awaitingSettlement()||(rolling&&id!=='dex'&&id!=='speed')||(fighting&&id!=='speed'&&id!=='chart'&&id!=='dex'&&id!=='shop');
 if(readyFading)for(const button of coreSlots)button.disabled=true;
 readyKey.hidden=fighting||state.done;
 const over=overCapacity();
 if(over&&!wasOverCapacity)absorbMode=true;
 wasOverCapacity=over;
 if(over){
   keys.handle.disabled=true;
   for(let c=0;c<3;c++)keys['brake'+c].disabled=true;
 }
 fields.roster.classList.toggle('over-capacity',overCapacity());
 if(armedStone()||pendingStonePick()){
   for(const id of ['portal','battle','ready','dex','shop','coreScroll',...coreSlots.map(b=>b.id)])keys[id].disabled=true;
   keys.handle.disabled=rolling||blocked||state.done||awaitingSettlement();
 }
 keys.dex.disabled ||= !!spinningStone;
 paintStoneMachine();fateKey.disabled ||= !!armedStone();
 paintPortal(absorbMode);
 keys.portal.classList.toggle('over-capacity',overCapacity());
 keys.portal.setAttribute('aria-pressed',String(absorbMode));
 keys.portal.title=keys.portal.ariaLabel=absorbMode?'关闭吞噬':'激活吞噬';
 const readyStones=stoneRun?.cards.filter(card=>card.phase==='ready'||card.phase==='held').length??0;
 fateBadge.textContent=readyStones;fateBadge.hidden=!readyStones;
 fateKey.setAttribute('aria-label',readyStones?'命运石，'+readyStones+' 颗可领取或使用':'命运石');
 for(let c=0;c<3;c++){
   const b=keys['brake'+c];b.hidden=!!blast&&!hammerControls&&(!nailInput||c!==nailColumn(state.pendingNail));b.disabled ||= !canNudge(c);
   if(copyInput)b.disabled=overCapacity()||!canNudge(c);
   const predicted=state.nudgePreview?.column===c&&hasCore('ResonoscopeChain')?state.nudgePreview.symbol:null;
   let hint=b.querySelector('.nudge-preview');
   if(predicted&&!fighting&&!rolling){
     if(!hint){hint=node('span');hint.className='nudge-preview';hint.append(node('img'));b.append(hint)}
     hint.firstChild.src=face(predicted);hint.firstChild.alt='';
   }else hint?.remove();
   const reverse=hasCore('ReverseAxis');b.classList.toggle('reverse-axis',reverse);
   b.title=b.ariaLabel=b.disabled?'第'+(c+1)+'列当前不可微调':reverse?'上半向上、下半向下微调第'+(c+1)+'列':'免费微调第'+(c+1)+'列';
   if(predicted)b.title=b.ariaLabel=b.title+' · 预计进入'+types[predicted][0]+'符号';
   if(hammerControls){
     b.disabled=!hammerControls.canStop(c);b.classList.remove('reverse-axis');
     b.title=b.ariaLabel='命运之锤 · '+(b.disabled?'已停止第':'停止第')+(c+1)+'列';
   }
   if(state.pendingNail&&nailInput){
     b.disabled=c!==nailColumn(state.pendingNail);b.classList.remove('reverse-axis');
     if(!b.disabled)b.title=b.ariaLabel='幸运钉 · 停止第'+(c+1)+'列';
   }
 }
 for(const [i,b] of bagKeys.entries())if(fighting&&i>=state.bag.length&&!blocked&&!state.done)b.disabled=false;
 if(blast){keys.blast.hidden=!!hammerControls||nailInput;blast.render()}
 slotHints.refresh();
 if(!fighting||!duel?.team.some(u=>u.view)&&!duel?.foes.some(u=>u.view))paintTeam()}
function commit(){render();return store()}

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function canNudge(column){
 if(state.machine==='blast')return false;
 if(armedStone()||pendingStonePick()||state.stoneBoard===state.round)return false;
 if(state.nailResolvedSpin===state.spinsUsed||rewards.echo.assistLocked(state.round))return false;
 if(!state.waveSpins||new Set(state.grid.filter(s=>s!=='ditto')).size<=1)return false;
 if(state.reboundCol!=null)return column===undefined||state.reboundCol===column;
 return (!state.nudged||state.nudgeBonus>0)&&state.nudgeSpin!==state.spinsUsed;
}
function cycleUsable(){
 if(armedStone()||pendingStonePick()||state.stoneBoard===state.round)return false;
 return coreAvailable(state,'CycleBell',state.cycleWave)&&new Set(state.grid.filter(s=>s!=='ditto')).size>1&&(!state.waveSpins||canNudge());
}
function settlePaidSpin(won,kind){
 if(!state.pendingPaidLoss)return;
 delete state.pendingPaidLoss;luck.finalize(won,kind);
 if(!won&&hasCore('RewindClock'))state.rewindDiscount=25;
}
function closeChaliceSpin(){
 if(state.chaliceSpinWon===false)state.chalice=0;
 delete state.chaliceSpinWon;
}
let nailInput=false,copyInput=false,copyNudging=false;
async function spin(column,up=false){
 if(hammerControls){
   if(!pause.active()&&column!==undefined&&hammerControls.stop(column)){keys['brake'+column].disabled=true;store()}
   return;
 }
 if(nailInput){
   if(!pause.active()&&column===nailColumn(state.pendingNail)&&stopNail(state.pendingNail)){
     nailInput=false;keys['brake'+column].disabled=true;store();
   }
   return;
 }
 const copyNudge=copyInput&&column!==undefined;
 if(overCapacity()&&!armedStone()&&!pendingStonePick()||pause.active()||rolling&&!copyNudge||fighting||blocked||state.done||awaitingSettlement())return;
 if(!rolling&&showRecruitBranches())return;
 if(pendingStonePick()){openStonePick(pendingStonePick());return}
 if(armedStone()){if(column===undefined)return spinStone(armedStone());return}
 const cost=spinPrice()+(x2Armed?200:0);
 const nudge=column!==undefined;
 if(nudge&&!canNudge(column))return;
 if(copyNudge){copyInput=false;copyNudging=true}
 if(!nudge&&(state.spins<1||state.coins<cost)){notice(state.spins<1?'本波抽取次数已用完':'金币不足');return}
 const paid=!nudge&&!state.free&&!state.goldFree;
 if(!nudge){
   state.doubleBaseRecruit=x2Armed;x2Armed=false;
   settlePaidSpin(false);closeChaliceSpin();
   if(paid){state.leafDiscount=false;state.rewindDiscount=0}
   if(hasCore('GoldTooth'))state.goldSpinWave=state.round;
   if(hasCore('ChaliceGreed'))state.chaliceSpinWon=null; // Reel outcome is still pending.
 }
 stopWin(true,'leversound');prepareWinSound(hasCore('MagicLamp')?['unitEntering','magiclamprise','magiclampsnap']:['unitEntering']);rolling=true;absorbMode=false;render();
 const next=[...state.grid];
 const oldGold=state.goldCell,frames=[];let winKind='natural';
 const followup=nudge&&state.reboundCol===column;
 const cycle=nudge&&cycleArmed&&hasCore('CycleBell')&&coreAvailable(state,'CycleBell',state.cycleWave);
 if(column===undefined){
   if(hasCore('EchoShell')){
     const shell=rewards.echo;
     shell.beginSpin({waveId:state.round});
     const t=shell.state(state.round)?.target;
     if(t?.key==='FourLeafClover'&&state.clover?.wave===state.round&&t._echoCloverBloomWave===state.round)state.clover.cell=t._cloverIndex-1;
   }
   delete state.stoneBoard;
   const weights=nextWeights(state,blast),ban=hasCore('BanStamp')&&state.banWave===state.round?state.banSymbol:null;
   blast?.begin();delete state.banSymbol;
   const forced=prepareCells(state);
   const early=state.spinsUsed===2&&!state.earlySpinWon;
   const special=early||!!state._comebackGuaranteedSpinPending;
   const guarantee=luck.guarantee(paid,cost,special,upgrades.getLastSpinDiscount())||special;
   luck.begin(paid,guarantee,early&&state.round===1);
   if(guarantee)winKind='special';
   state.spinWeights=weights;
   if(hammerArmed&&hasCore('HammerOfFate')&&coreAvailable(state,'HammerOfFate',state.hammerWave)){
     state.pendingHammer=withSpinWeights(weights,()=>beginHammer(state,forced,jokerChance(),paid,guarantee,codes[ban]));
     state.hammerWave=coreUsed(state,'HammerOfFate');hammerArmed=false;
   }else{
     withSpinWeights(weights,()=>{
       next.splice(0,9,...buildReels(guarantee,jokerChance(),forced));
       if(ban)for(let i=0;i<9;i++)if(next[i]===ban)next[i]=drawBase();
       resolveGold(state,next,true);
       delete state.reboundCol;
       state.candleCol=hasCore('JesterCandle')?Math.floor(Math.random()*3):-1;
       const won=()=>winLines.some(line=>lineSymbol(next,line));
       if(!won())frames.push(...applyReelCores(state,next,jokerChance(),forced));
       if(frames.length)winKind='core';
       if(!frames.at(-1)?.candidates&&!won()&&luck.correct(next,forced))winKind='correction';
       resolveGold(state,next,true);
     });
   }
   if(state.pendingHammer){delete state.reboundCol;state.candleCol=hasCore('JesterCandle')?Math.floor(Math.random()*3):-1}
   state._comebackGuaranteedSpinPending=false;
   keys.handle.classList.add('pulling');impact(board);
 }else{
   const outgoing=next[column+(up?0:6)];
   const candle=!up&&!cycle&&state.candleCol===column&&hasCore('JesterCandle');
   const preview=hasCore('ResonoscopeChain')&&state.nudgePreview?.column===column?state.nudgePreview.symbol:null;
   const input=cycle?outgoing:candle?'ditto':preview&&!(up&&preview==='ditto')?preview:pick();
   delete state.nudgePreview;
   if(cycle){cycleArmed=false;state.cycleWave=coreUsed(state,'CycleBell')}
   else if(candle)state.candleCol=-1;
   [next[column],next[column+3],next[column+6]]=up?[next[column+3],next[column+6],input]:[input,next[column],next[column+3]];
   shiftGold(state,column,up,cycle);
   if(!cycle&&outgoing!=='ditto'&&hasCore('GreedyPearl')&&(state.pearlGold||0)<100){
     state.coins+=50;money('gold',50);state.pearlGold=(state.pearlGold||0)+50;
   }
   if(followup)delete state.reboundCol;
   else if(hasCore('ReboundAxis')&&coreAvailable(state,'ReboundAxis',state.reboundWave)){
     state.reboundWave=coreUsed(state,'ReboundAxis');state.reboundCol=column;
   }
 }
 if(nudge){
   if(!followup){
     if(state.nudged)state.nudgeBonus=Math.max(0,(state.nudgeBonus||0)-1);
     state.nudged=true;state.nudgeSpin=state.spinsUsed;
   }
 }else{
   state.coins-=cost;money('gold',-cost);
   if(state.goldFree)state.goldFree=false;
   else if(state.free)state.free--;
   else{state.price+=50;state.nudgeDiscount=false}

   delete state.nudgePreview;
   state.spins--;state.spinsUsed++;state.waveSpins++;
   if(state.turns>0){
     state.turns--;animateCoreCount(fields.turns,state.turns,false,reducedHit);
   }
   stoneRun?.spinUsed();
   slotHints.refresh();fields.spins.textContent=remainingSpinsText();fields.price.textContent=leverQuote();
 }
 if(state.pendingHammer){store();return resumeHammer()}
 const baseMotion=nudge?{}:withSpinWeights(state.spinWeights,()=>planStripMotion(state,next,frames,jokerChance()));
 baseMotion.goldBefore=oldGold;baseMotion.goldAfter=frames.length?frames[0].goldBefore:state.goldCell;
 return resolveSpinFrames(next,{column,up,nudge,followup,cycle,paid,frames,winKind,copyNudge,baseMotion});
}
async function resumeHammer(){
 const pending=state.pendingHammer;rolling=true;
 hammerControls=runHammer(pending,cellImages,pause);render();notice('命运之锤 · 点击各列下方按钮停轴');
 const next=await hammerControls.done;
 hammerControls=null;delete state.pendingHammer;
 const gold=pending._coreSpinMods.goldenCell;
 state.goldCell=gold?(gold.row-1)*3+gold.col-1:undefined;
 state.stripBank={reelStrips:pending.reelStrips,reelStripPos:pending.reelStripPos};
 const frames=winLines.some(line=>lineSymbol(next,line))?[]:withSpinWeights(state.spinWeights??generator.config.symbolWeights,()=>applyReelCores(state,next,jokerChance(),new Map(pending.forced),state.waveSpins));
 if(frames.length){
   planExtraStrips({...state.stripBank,generator,rows:3,cols:3,reels:pending.reels,spin:{active:false},result:{},_coreSpinMods:pending._coreSpinMods},frames,next);
 }
 return resolveSpinFrames(next,{paid:pending.paid,frames,winKind:frames.length?'core':pending.winKind??'natural',baseMotion:{skip:true}});
}
async function resolveSpinFrames(next,{column,up,nudge,followup,cycle,paid,frames,winKind,copyNudge,baseMotion}){
 const nailFrame=frames.at(-1);
 if(nailFrame?.key==='Copycap'){
   const before=state.grid;
   state.pendingCopy={cell:nailFrame.cell,symbol:next[nailFrame.cell],paid,remaining:800,awarded:{}};
   state.grid=nailFrame.grid;settleReelLines(state,state.grid);store();
   await playReels(before,state.grid,frames.slice(0,-1),column,up,baseMotion);
   return resumeCopy();
 }
 if(nailFrame?.candidates){
   state.pendingNail=withSpinWeights(state.spinWeights??generator.config.symbolWeights,()=>beginNail(next,nailFrame.candidates,jokerChance(),paid,state.stripBank,nativeGold(state.goldCell)));
   if(!state.pendingNail.slot._coreSpinMods.goldenCell)delete state.goldCell;
   store();
   await playReels(state.grid,next,frames.slice(0,-1),column,up,baseMotion);
   return resumeNail();
 }
 if(copyNudge){
   try{await finishReelResult(next,{column,up,nudge,followup,cycle,paid,frames,winKind,copyNudge,baseMotion})}
   finally{copyNudging=false}
   return;
 }
 return finishReelResult(next,{column,up,nudge,followup,cycle,paid,frames,winKind,baseMotion});
}
function reelCoreIcon(key){
 const slot=coreSlots[state.cores.indexOf(key)],icon=slot.firstElementChild;
 const ghost=icon.cloneNode();ghost.className='copycap-activation';ghost.alt='';board.append(ghost);
 const w=slot.offsetWidth,h=slot.offsetHeight,x=slot.offsetLeft,y=slot.offsetTop;
 pos(ghost,x,y,w,h);icon.style.visibility='hidden';
 const dx=reels.offsetLeft+reels.offsetWidth/2-x-w/2;
 const dy=reels.offsetTop+reels.offsetHeight-42-y-h/2;
 return {
   draw(ms){
     const progress=ms<250?1-(1-ms/250)**3:ms<550?1:Math.max(0,1-(ms-550)/250)**3;
     const shaking=ms>=250&&ms<550,angle=ms*.018*Math.PI;
     const sx=shaking?Math.round(2*Math.sin(angle)):0,sy=shaking?Math.round(2*Math.cos(angle)):0;
     ghost.style.transform='translate('+Math.round(dx*progress+sx)+'px,'+Math.round(dy*progress+sy)+'px)';
   },
   remove(){ghost.remove();icon.style.removeProperty('visibility')}
 };
}
async function playReelCoreIcon(key){
 if(reducedHit.matches)return;
 const icon=reelCoreIcon(key);
 let elapsed=0,last=pause.now();
 try{
   while(elapsed<800&&!reducedHit.matches){
     await new Promise(requestAnimationFrame);
     const now=pause.now();
     if(!document.hidden)elapsed+=Math.min(65,now-last);
     last=now;icon.draw(elapsed);
   }
 }finally{icon.remove()}
}
async function resumeCopy(){
 const pending=state.pendingCopy;
 rolling=true;copyInput=pending.remaining>0;render();
 const icon=reducedHit.matches?null:reelCoreIcon('Copycap');
 if(copyInput)notice('复制帽 · 变形前可微调');
 let last=pause.now();
 while(pending.remaining>0){
   await sleep(12);
   const now=pause.now();
   if(!document.hidden)pending.remaining=Math.max(0,pending.remaining-(now-last));
   last=now;
   icon?.draw(800-pending.remaining);
   if(!copyNudging&&!copyInput&&pending.remaining>0){copyInput=true;render()}
 }
 icon?.remove();copyInput=false;while(copyNudging)await sleep(16);
 render();
 if(!Object.hasOwn(pending,'target')){pending.target=refreshCopyCell(state,pending)??null;store()}
 const cell=pending.target,next=[...state.grid];
 if(cell!==null){
   next[cell]=next[cell-3];
   await moveReels(cellImages,state.grid,next,undefined,pick,pause,false,{cell});
 }
 delete state.pendingCopy;
 return finishReelResult(next,{paid:pending.paid,frames:[],winKind:'core',played:true,copy:{cell,paid:pending.awarded}});
}
async function resumeNail(){
 const pending=state.pendingNail,col=nailColumn(pending);
 rolling=true;nailInput=pending.slot._luckyNail.phase==='spinning';render();
 pending.slot.grid.flat().forEach((code,i)=>cellImages[i].src=face(faces[code]));
 notice('幸运钉 · 按第 '+(col+1)+' 列停轴');
 const next=await runNail(pending,cellImages,pause);
 resolveGold(state,next,false);
 nailInput=false;delete state.pendingNail;state.nailResolvedSpin=state.spinsUsed;
 return finishReelResult(next,{paid:pending.paid,frames:[],winKind:'core',played:true});
}
async function finishReelResult(next,{column,up,nudge,followup,cycle,paid,frames,winKind,played,copyNudge,copy,baseMotion,blastResult}){
 const previous=state.grid;
 const {wins,fresh}=blastResult?{wins:blastResult.wins.map(id=>id===0?[]:winLines[id-1]),fresh:false}:settleReelLines(state,next,column,up,cycle,copy);
 const match=blastResult?.berry?()=>blastResult.berry:lineSymbol;
 if(copyNudge)for(const line of wins)state.pendingCopy.awarded[winLines.indexOf(line)]=lineSymbol(next,line);
 if(hasCore('CrookedFang')){
   const eligible=!wins.length&&new Set(next.filter(symbol=>symbol!=='ditto')).size>1&&coreAvailable(state,'CrookedFang',state.fangWave);
   state.fangPendingSpin=eligible?state.spinsUsed:null;
 }
 if((nudge||blastResult)&&state.challenge)state.challenge.assist=true;
 const won=wins.length>0||!!copy&&Object.keys(copy.paid).length>0;
 state.grid=next;
 if(nudge&&!followup&&fresh&&hasCore('GoldenCrest')&&state.crestWave!==state.round){
   state.nudgeBonus=(state.nudgeBonus||0)+1;delete state.nudgeSpin;state.crestWave=state.round;
 }
 if(nudge&&!blastResult&&wins.length)for(const trait of state.traits)if(trait?.id==='23')trait.adjustments=(trait.adjustments??0)+1;
 if(wins.length>=4)markAchievements('ACH_FOUR_LINES');
 if(nudge&&!blastResult&&wins.length>=3)markAchievements('ACH_NUDGE_3LINES');
 if(wins.length&&state.spinsUsed<=3)state.earlySpinWon=true;
 if(nudge&&!followup)state.nudgeDiscount=upgrades.assistDiscountPending(state.nudgeDiscount,{won:wins.length>0,isBlast:!!blastResult});
 if(nudge&&!wins.length&&hasCore('SpareBattery')&&coreAvailable(state,'SpareBattery',state.batteryWave)){
   state.batteryWave=coreUsed(state,'SpareBattery');state.nudgeBonus=(state.nudgeBonus||0)+1;
 }
 luck.visible(won,nudge);
 if(!nudge){
   if(won&&paid)luck.finalize(true,winKind);
   if(!won){
     if(paid)state.pendingPaidLoss=true;
     else if(hasCore('RewindClock'))state.rewindDiscount=25;
   }
   if(!won&&hasCore('MultiEchoMirror')&&coreAvailable(state,'MultiEchoMirror',state.mirrorWave)&&symbols.some(s=>s!=='ditto'&&next.filter(v=>v===s).length>=4)){
     state.crystals++;money('essence',1);state.mirrorWave=coreUsed(state,'MultiEchoMirror');
   }
   if(!won&&hasCore('ResonoscopeChain')){
     const column=Math.floor(Math.random()*3);
     state.nudgePreview={column,symbol:state.candleCol===column&&hasCore('JesterCandle')?'ditto':pick()};
   }
 }else if(wins.length||!hasCore('CrookedFang')||state.fangPendingSpin!==state.spinsUsed){
   settlePaidSpin(wins.length>0,'nudge');
 }
 if(hasCore('ChaliceGreed')&&state.chaliceSpinWon!==undefined&&state.chaliceSpinWon!==true){
   state.chaliceSpinWon=won;
   if(won)state.chalice=Math.min(300,(state.chalice||0)+100);
 }
 if(wins.length&&state.goldSpinWave===state.round&&hasCore('GoldTooth')&&!state.goldClaimed){state.goldFree=state.spins>0;state.goldClaimed=true}
 const tokens=state.reelTokens,claim=tokens.ids.join(',');
 const jackpot=blastResult?blastResult.jackpot:wins.some(line=>winLines.indexOf(line)<5)&&tokens.jackpotKey!==claim&&
   next.every(symbol=>symbol==='ditto'||symbol===(next.find(v=>v!=='ditto')||'ditto'));
 if(!blastResult?.berry)queueBoardWins(state,wins.map(line=>1+winLines.indexOf(line)),jackpot);
 if(jackpot){markAchievements('ACH_JACKPOT');tokens.jackpotKey=claim;holdCrystals(2);state.crystals+=2}
 const recruits=recruitWinningLines(state,next,wins,match,jackpot,recruitFromReel,Math.random,blastResult?.berry?2:1);
 stoneRun?.native.result(won,!!nudge&&!blastResult,wins.map(line=>match(next,line)),!!blastResult);
 stoneRun?.track({lines:wins.length,recruits:recruits.reduce((sum,units)=>sum+units.length,0)});
 // Save the charge and its complete outcome together before the cosmetic reel motion.
 store();
 if(blastResult){
   await playBoardChange('Blast',0,blastResult.before,next,{motion:blastResult.event.dropMap,removed:blastResult.event.targetCells,event:blastResult.event},cellImages,null,pause,reducedHit);
 }else if(!played)await playReels(previous,next,frames,column,up,baseMotion);
 if(recruits.flat().length>=8)markAchievements('ACH_EIGHT_SUMMONS');
 const onArrival=prepareRosterArrival(recruits);
 notice(wins.length?'':won?'微调已中奖':'本次未连线');
 if(overCapacity())notice('队伍 '+state.team.length+'/'+teamCap+' · 可以出战，吞噬降至上限后可继续拉杆');
 function playWin(){
   // The reward is already saved. Reveal the counter at the banner's native step.
   return showWin(cellImages,wins,state.grid,recruits,pause,jackpot,()=>{holdCrystals(-2);money('essence',2)},onArrival);
 }
 if(copyNudge){
   render();
   const duration=playWin()??0,until=pause.now()+duration;
   while(pause.now()<until||pause.active())await sleep(16);
   return;
 }
 const openScroll=!state.turns&&!selection.deferred;
 rolling=openScroll||wins.length>0||!!state.boardQueue?.length;commit();
 const duration=playWin();
 if(rolling){
   const until=pause.now()+(duration??0);
   while(pause.now()<until||pause.active())await sleep(16);
   if(state.boardQueue?.length)await drainBoardQueue();
   rolling=false;render();if(!showRecruitBranches()&&openScroll)coreScroll();
 }
}
async function playReels(previous,next,frames,column,up,baseMotion){
 try{
   if(!baseMotion?.skip)await moveReels(cellImages,previous,frames[0]?.grid??next,column,pick,pause,up,undefined,baseMotion);
   for(const [i,frame] of frames.entries()){
     if(frame.activate!==false)notice(rewards.cores.find(c=>c.key===frame.key).zhName);
     if(frame.activate)await playReelCoreIcon(frame.key);
     if(frame.lamp)frame.core=coreSlots[state.cores.indexOf(frame.key)];
     await moveReels(cellImages,frame.grid,frames[i+1]?.grid??next,frame.lamp?frame.columns[0]:undefined,pick,pause,frame.up,frame);
   }
 }
 finally{keys.handle.classList.remove('pulling')}
}
function constrainEnemyPosition(unit){
 const x=combatPosition(unit).x,bounded=enemyBoundaryX(unit,x);
 if(bounded<x){
   unit.view.el.style.left=(bounded-56)+'px';
   unit.walkRemainderX=Math.min(0,unit.walkRemainderX??0);
 }
}
function advanceEnemyEntries(delta){
 for(const unit of duel.foes){
   if(!unit.entering||unit.hp<=0||unit.summoning)continue;
   if(unit.rootedUntil>duel.clock||unit.stunUntil>duel.clock||unit.sleepUntil>duel.clock||unit.flinchUntil>duel.clock){
     stopPursuit(unit,delta,duel.clock,false);continue;
   }
   const step=enemyExitPath(unit,duel.clock);
   drawPursuit(step,delta);
   constrainEnemyPosition(unit);
 }
}
function faceTarget(unit,dx){
 if(Math.abs(dx)<=.05*2.5)return;
 const facing=Math.sign(dx);
 if(unit.view.facing!==facing){
   unit.view.facing=facing;
   faceSprite(unit.view.pic,unit.id,facing);
 }
}
function advanceBattleWalk(delta){
 const {team,foes,clock=0,banner}=duel;
 const allies=team.filter(u=>u.hp>0),enemies=foes.filter(u=>u.hp>0&&hasEnteredCombat(u));
 const width=$('actors').clientWidth;
 // Visible bosses can be approached during entry. Damage still uses the normal targetability check.
 const enteringBosses=foes.filter(u=>u.boss&&u.hp>0&&u.entering&&u.view&&impactBounds(u).left<width);
 function advanceSide(units,opponents,signal,approaching){
   const steps=new Map(basicPursuit(units,opponents,clock,signal,faceTarget,approaching).map(step=>[step.unit,step]));
   for(const unit of units){
     const step=steps.get(unit);
     if(step){
       drawPursuit(step,delta);
     }else{
       stopPursuit(unit,delta,clock,unit.enemy||skillTargetable(unit.detectedTarget));
     }
   }
 }
 detectBattleTargets(duel,allies,enemies,width);
 advanceSide(allies,enemies,banner,enteringBosses);
 if(allies.some(skillTargetable))advanceSide(enemies.filter(u=>!u.entering&&!u.passThrough),allies);
}
function advanceBattleEffects(delta,rate=state.speed){
 if(!duel)return;
 for(const unit of [...duel.team,...duel.foes]){
   const el=unit.view?.el;if(!el)continue;
   if(unit.pressureTarget||unit.pressureMarker)advancePressureView(unit,duel.clock);
   const active=unit.hp>0&&unit.featherWindUntil>duel.clock;
   if(!active){if(unit.featherWindNode){unit.featherWindNode.remove();delete unit.featherWindNode;}continue;}
   if(!unit.featherWindNode){
     unit.featherWindNode=document.createElement('span');
     unit.featherWindNode.className='feather-wind';el.append(unit.featherWindNode);
   }
   const frame=Math.floor(((35+duel.clock-unit.featherWindUntil)*100%850)/850*25);
   unit.featherWindNode.style.backgroundPosition=(-frame%5*80)+'px '+(-Math.floor(frame/5)*64)+'px';
 }
 for(const action of duel.branchFilms??[]){
   action.age+=delta;action.player.draw(Math.min(1,action.age/520));
   if(action.age>=520){action.player.remove();duel.branchFilms.delete(action)}
 }
 if(duel.rockfall){
   duel.rockfall.remaining-=delta;
   if(duel.rockfall.remaining<=0){
     const {pending}=duel.rockfall;
     delete duel.rockfall;
     for(const foe of pending)foe.spawnClock=foe.next=duel.clock||0;
     duel.foes.push(...pending);paintTeam(pending);
   }
 }
 for(const unit of [...duel.team,...duel.foes]){if(unit.statue)advanceStatue(unit,delta);else advanceRetreat(unit,delta)}
 const rain=$('field-rain');
 const field=$('actors'),weather=weatherAt(duel.team[0]??duel.foes[0],duel.clock??0)??'';
 if(field.dataset.weather!==weather)field.dataset.weather=weather;
 const seconds=(duel.clock??0)/10;
 if(weather==='sun'&&duel.sunStarted===undefined)duel.sunStarted=seconds;
 if(duel.sunStarted!==undefined){
   if(weather==='sun')delete duel.sunEnded;
   else duel.sunEnded??=seconds;
   const age=seconds-duel.sunStarted,tail=duel.sunEnded===undefined?0:seconds-duel.sunEnded;
   const level=sunlightLevel(age,tail);
   $('arena').style.setProperty('--sunlight',level.toFixed(3));
   if(tail>=.60){delete duel.sunStarted;delete duel.sunEnded;}
 }
 const precipitation=weather==='rain'||weather==='snow';
 const refresh=rain.hidden||rain.dataset.kind!==weather;
 rain.hidden=!precipitation;
 if(precipitation&&(!reducedHit.matches||refresh)){
   const weatherLayer=duel.weatherLayer??=imprintSheets.mount(rain);
   duel.rainTime=(duel.rainTime??0)+delta/1000;
   const w=rain.clientWidth,h=rain.clientHeight;
   weatherLayer.begin();
   if(weather==='rain')placeFieldRain(weatherLayer,w,h,duel.rainTime,true,reducedHit.matches);
   else{
     for(let row=0;row<2;row++)for(let col=0;col<3;col++){
       weatherLayer.draw('144-snow',(col+.48)*w/3,(row+.5)*h/2,
         reducedHit.matches ? .5 : duel.rainTime+col*.43+row*.6,{loop:true,scale:1.08*w/320});
     }
   }
   weatherLayer.end();rain.dataset.kind=weather;
 }
 if(duel.bashes)for(const fx of duel.bashes)if(!fx.advance(delta))duel.bashes.delete(fx);
 duel.imprintPlayback.advance(delta);duel.brace.advance(delta);
 advanceWards(duel.team,delta);advanceDrumFeedback(duel.team,delta);advanceOwnedPanels(delta);
 paintBattleHealth(duel,$('actors'),$('boss-health'),delta,delta/rate);infoPanel.position();
}
async function combatWait(ms,onTick){
 let elapsed=0,last=performance.now();
 while(elapsed<ms){
   await sleep(16);const now=performance.now();
   if(!panel.open&&!pause.active()&&!document.hidden){
     const delta=Math.min(ms-elapsed,Math.min(65,now-last)*state.speed);
     elapsed+=delta;advanceDamageNumbers(delta);
     onTick?.(elapsed);
     advanceBattleEffects(delta);
   }
   last=now;
 }
}
function protectWithHelm(unit){
 if(unit.enemy||unit.hp>0||!duel.oathDuration)return;
 unit.hp=1;
 unit.statue={time:0,duration:duel.oathDuration,pose:holdStatue(unit)};
 duel.oathDuration=0;
 delete unit.retreatMotion;delete unit.escapeMotion;delete unit.counter;delete unit.guarding;
 unit.view.el.style.removeProperty('translate');
 pulseEquipment('OathHelm');
}
function advanceStatue(unit,delta){
 const statue=unit.statue;statue.time+=delta;
 statue.pose.draw(reducedHit.matches?1:Math.min(1,statue.time/180));
 if(statue.time<statue.duration)return;
 statue.pose.release();delete unit.statue;
 healBattleUnit(unit,Math.max(1,Math.round(unit.max*duel.oathHeal)),duel.clock,unit,'誓约头盔');
 unit.next=Math.max(unit.next,duel.clock||0);
 idlePose(unit.view.pic,fieldSpecies(unit),unit.view.facing);
 showHealingAura(unit.view);meter.refresh();infoPanel.refresh();
}
const nativeExplosionDamage={Imp:30,'Ember Imp':34,'Rascal Imp':38,'Clawed Demon':65,'Hell Enforcer':110,Succubus:55};
function onBattleDeath(target,clock,hit){
 duel.endlessCombat?.death(target);
 if(stage===5&&target.enemy&&nativeExplosionDamage[target.id]&&!target.queuedNativeExplosion){
   target.queuedNativeExplosion=true;
   duel.equipmentPlayback.explosion(target,clock,nativeExplosionDamage[target.id]);
 }
 let feedback;
 if(hit&&!hit.sacrifice){
   feedback=target.enemy&&hit.conditionTick&&hit.condition==='poison'?'poison':'impact';
 }
 beginDeathPose(target,feedback);
 duel.fieldSkills?.onDeath(target,clock);
 const explosion=imprintValue(target,100);
 if(explosion&&!target.exploded&&hit?.imprintId!==100){
   target.exploded=true;
   const foes=target.enemy?duel.team:duel.foes;
   const targets=foes.filter(unit=>unit.hp>0&&!unit.statue&&distance(unit,target)<=60)
     .sort((a,b)=>distance(a,target)-distance(b,target)).slice(0,3);
   const move={name:'诱爆',type:'一般',category:'伤害',power:'—'};
   for(const unit of targets)queueImprintStrike(scaledImprintStrike(100,target,unit,move,target.max*explosion/100,clock),target);
 }

 transferSeed(target,target.enemy?duel.foes:duel.team,clock);
 if(target.enemy){
   activateDrum(clock);
   if(transferMushroom(target,duel,clock))pulseEquipment('CursedMushroom');
 }
}
function landEquipmentDamage(actor,target,amount,clock,label){
 const previous=target.hp;
 const hit={actor,target,clock,amount,allied:true,skill:false,itemEffect:true,bonus:0,move:{category:'伤害'}};
 const power=absorbBattleDamage(hit,duel,amount);
 const factor=duel.encounter?.before(hit)??1;
 const damage=Math.max(0,Math.round(power*factor));
 if(!damage)return false;
 if(target.hp>0)battleHitSound();
 applyBattleDamage(target,Math.min(target.hp,damage),clock);
 if(actor)recordItemDamage(actor,label,Math.round((hit.outgoingDamage??damage)*factor));
 showDamage(target.view,damage,true,false);
 if(previous>0&&target.hp===0){
   onBattleDeath(target,clock,hit);
   if(actor)creditDefeat(actor,clock);
 }
 target.view.el.classList.toggle('down',target.hp===0);
 meter.refresh();infoPanel.refresh();
 return true;
}
function launchEquipmentStone(actor,from,target,amount,clock){
 const start=combatPosition(from),end=combatPosition(target);
 const duration=Math.max(1.8,Math.hypot((end.x-start.x)/2.5,end.y-start.y)/20);
 const layer=artLayer($('actors'),'item-ricochet',{inset:'0',zIndex:'640'});
 (duel.equipmentStones??=[]).push({actor,target,amount,clock,start,end,layer,duration});
}
function advanceEquipmentStones(clock){
 if(!duel.equipmentStones?.length)return;
 duel.equipmentStones=duel.equipmentStones.filter(shot=>{
   const {actor,target,start,amount,layer,duration}=shot;
   if(skillTargetable(target)&&!shot.landed)shot.end=combatPosition(target);
   const end=shot.end;
   const t=Math.min(1,(clock-shot.clock)/duration);
   if(!shot.landed&&t>=1){
     shot.landed=clock;
     if(skillTargetable(target)&&campaignTargetAllowed(actor,target)){
       landEquipmentDamage(actor,target,amount,clock,'跳弹石');
     }
   }
   const rest=clock-(shot.landed??clock);
   if(rest>=4.5){layer.remove();return false}
   const x=start.x+(end.x-start.x)*t,y=start.y+(end.y-start.y)*t-28-42*t*(1-t);
   artFrame(layer,p=>phaseSprite(p,'74-rock',x,y,shot.landed ? .32+.68*rest/4.5 : .32,.84));
   return true;
 });
}
function landStrike(hit){
 if(hit.target.equipmentDecoy&&skillTargetable(hit.target)){
   const target=hit.target;
   const amount=Math.min(target.hp,Math.max(0,hit.amount));
   if(!amount)return false;
   battleHitSound();
   applyBattleDamage(target,amount,hit.clock);
   hit.damageDealt=amount;duel.detectUnlocked=true;
   showDamage(target.view,amount,false,hit.skill);
   if(target.hp===0){beginDeathPose(target,'impact');target.view.el.classList.add('down')}
   return true;
 }
 if(!skillTargetable(hit.target)){hit.base=hit.item=hit.amount=0;return false}
 const branchBasic=!hit.skill&&!hit.imprint&&!hit.selfHit&&!hit.missed&&hit.move?.key;
 if(branchBasic&&hit.move.key==='p113-b-basic'&&Boolean(hit.actor.enemy)===Boolean(hit.target.enemy)){
   duel.fieldSkills?.branchBasicImpact(hit,hit.clock);
   return true;
 }
 const defenders=hit.target.enemy?duel.foes:duel.team;
 if(!hit.skill&&!hit.imprint&&!hit.selfHit){
   const cover=defenders.find(unit=>skillTargetable(unit)&&unit.skillCover?.target===hit.target&&unit.skillCover.until>hit.clock);
   if(cover){delete cover.skillCover;hit.target=cover}
   if(hit.move.rangeMode==='projectile'&&blockWithSkillWall(hit,defenders))return false;
 }
 redirectFamilyHit(hit,defenders,distance);
 const {actor,target,skill}=hit,dst=target.view;
 if(!skillTargetable(target)||actor?.entering){hit.base=hit.item=hit.amount=0;return false}
 if(tryVeteranStun(actor,target,hit.clock)){
   (duel.bashes??=new Set()).add(veteranBash($('actors'),target));
   idlePose(dst.pic,target.form??target.id,dst.facing);
 }
 captureNestDefenders(hit,target.enemy?duel.foes:duel.team);
 if(!hit.fixedDamage&&hit.moveDamage>0&&target.condition==='poison'&&!hit.selfHit&&hit.move.category!=='变化'){
   const point=combatPosition(target);
   const zones=duel.imprintZones.filter(zone=>zone.kind==='poison'&&zone.until>hit.clock&&
     Boolean(zone.actor.enemy)===Boolean(actor.enemy)&&Math.hypot((zone.position.x-point.x)/2.5,zone.position.y-point.y)<=55);
   const zone=zones.sort((a,b)=>imprintValue(b.actor,72)-imprintValue(a.actor,72))[0];
   if(zone){
     hit.moveDamage=Math.round(hit.moveDamage*(1+imprintValue(zone.actor,72)/100));
     hit.amount=hit.moveDamage+(hit.bonus??0);
     (hit.advancedBoosts??=[]).push({id:72,owner:zone.actor});
   }
 }
 standingCrit(hit);
 settleAdvancedCritical(hit);
 beforeAdvancedImpact(hit);
 applyBattleItems(hit,duel);
 if(hit.dustBlocked){target.blockHint=400;target.healthHint=Math.max(target.healthHint||0,600);pulseEquipment('DustCloak')}
 if(hit.transferredWard)pulseEquipment('BrokenShield');
 const previousHp=target.hp;
 if(!hit.branchSecondary||hit.pressureContinuation){
   const before=hit.amount;
   branchModifyHit(hit,duel.team,duel.foes,combatPosition);
   if(before>0&&hit.amount!==before){
     const effective=Math.min(target.hp,hit.amount);
     hit.item=Math.min(effective,Math.round(hit.item*hit.amount/before));
     hit.base=effective-hit.item;
   }
 }
 if(duel.encounter){
   const factor=hit.amount>0?duel.encounter.before(hit):1;
   if(factor===0){hit.base=hit.item=hit.amount=0;return false}
   if(factor!==1){
     hit.amount=Math.max(1,Math.round(hit.amount*factor));
     hit.item=Math.min(target.hp,Math.round(hit.item*factor));
     hit.base=Math.min(target.hp-hit.item,Math.round(hit.base*factor));
   }
 }
 if(duel.endlessCombat&&hit.amount>0&&!!actor.enemy!==!!target.enemy){
   const prior=hit.amount;
   hit.amount=duel.endlessCombat.incoming(hit);
   const factor=hit.amount/prior;
   hit.item=Math.min(target.hp,Math.round(hit.item*factor));
   hit.base=Math.min(target.hp-hit.item,Math.round(hit.base*factor));
 }
 const damage=hit.damageDealt=resolveStrike(hit);
 if(damage>0)battleHitSound();
 duel.encounter?.after(hit,damage);
 if(!hit.branchSecondary)branchAfterHit(hit,Math.max(0,previousHp-target.hp),duel.team,duel.foes,combatPosition);
 if(branchBasic&&!hit.immune&&!hit.dustBlocked&&!hit.branchBlocked){
   duel.fieldSkills?.branchBasicImpact(hit,hit.clock);
   if(hit.move.key==='p150-b-basic')duel.cloneLab?.basicLanded(hit);
 }
 if(damage>0){
   for(const id of hit.family?.triggers??[])emit(id,id===98?hit.family.shell.owner:actor,target,'boost',actor);

 }
 saveWithImprint(hit,previousHp);
 familyHealthThresholds(target,previousHp,defenders,hit.clock,distance,actor);
 familyDefenseAfterHit(hit,previousHp,defenders,distance);
 familyOffenseAfterHit(hit,damage,previousHp);
 const allies=actor.enemy?duel.foes:duel.team,foes=actor.enemy?duel.team:duel.foes;
 applyFamilyOnHit(hit,damage,allies,foes,queueImprintStrike,imprintStrike,distance,combatPosition,flinch,inflict,inBasicReach);
 advancedEffects(hit,damage,allies,foes,{distance,positions:combatPosition,inReach:inBasicReach,queue:queueImprintStrike,
   createStrike:imprintStrike,inflict,contact:!hit.immune&&nestContact(hit),shift:shiftByImprint,lowerAttack,interrupt:interruptFamilyCast,addZone:addImprintZone});
 tryHeldBerry(target,defenders,hit.clock,distance);

 if(damage>0&&target.condition==='burn')startFlashFire(actor,actor.enemy?duel.foes:duel.team,hit.clock,distance,target);
 sweepContactImprints(hit,!hit.immune&&nestContact(hit),rootUnit);
 if(imprintValue(actor,115)&&actor.parentHits===0&&isBasicHit(hit)&&damage>0&&target.hp>0&&hit.imprintBaseDamage>0){
   const followup=scaledImprintStrike(115,actor,target,{...hit.move,name:'亲子连携'},hit.imprintBaseDamage*imprintValue(actor,115)/100,hit.clock);
   queueImprintStrike(followup,target);
 }

 if(hit.redirected)target.view.el.classList.toggle('down',target.hp===0);
 if(damage>0&&hit.surgeId)duel.imprintPlayback.emit(hit.surgeId,actor,target,actor,'boost');
 if(hit.imprint&&applyImprintStatus(hit)){
   duel.imprintPlayback.emit(hit.imprintId,actor,target,hit.imprintTrigger??target,hit.status);
 }
 duel.equipment?.basicHit(hit,damage,previousHp,duel.foes);
 if(!hit.imprint&&cutWithRustyBlade(hit,duel.bleedRatio)){startBleedEffect(target,true);pulseEquipment('RustyBlade')}
 protectWithHelm(target);
 recordImprintLife(target,hit.clock);
 recordFirstAid(duel,target,previousHp);
 if(previousHp>0&&target.hp===0)onBattleDeath(target,hit.clock,hit);
 if(!hit.allied&&!target.enemy){
   target.taken+=damage;target.absorbed+=hit.absorbed||0;
   if(target.survivesUntil===hit.clock+10)notice(target.name+' · 不屈');
 }else if(hit.allied&&target.hp===0&&damage>0){
   if(!hit.imprint&&hit.base>=previousHp)queueCrossfire(duel.flare,hit);
   creditDefeat(actor,hit.clock);
   if(skill&&!hit.retaliation&&!hit.bloomHit&&hit.base>=previousHp&&duel.refundRatio&&skills[hit.id]&&hit.clock>=(actor.hourglassReady??0)){
     actor.skillReady=Math.max(hit.clock,actor.skillReady-skills[hit.id].cooldownSeconds*10*duel.refundRatio);
     actor.hourglassReady=hit.clock+80;
     actor.healthHint=Math.max(actor.healthHint||0,1200);
     pulseEquipment('ReapersHourglass');
   }

 }
 
 if(hit.waterfall&&!hit.immune&&!hit.dustBlocked&&!hit.redirected)shiftByImprint(target,actor,-30,hit.clock,{direction:hit.waterfall});
 applyRetreat(hit,previousHp);
 if(!skill&&!hit.selfHit&&!hit.imprint&&damage>0&&target.hp>0)startBasicImpact(target,hit.move.type==='火'&&hit.move.category!=='变化');
 if(hit.amount>0){positionHealthHud(dst);showDamage(dst,hit.amount,hit.allied,skill)}
 const healed=overgrowRecovery(hit,actor.enemy?duel.foes:duel.team,healBattleUnit);
 if(healed){duel.imprintPlayback.emit(1,actor,healed,target,'heal');showHealingAura(healed.view);notice(actor.name+' · 茂盛')}
 for(const reaction of hit.immune||hit.fixedDamage?[]:imprintReactions(hit,target.enemy?duel.foes:duel.team,previousHp)){
   queueImprintStrike(reaction,target);
 }
 return !hit.dustBlocked;
}
function queueImprintStrike(hit,trigger){
 const {actor,target}=hit;
 if(target.hp<=0)return;
 const id=hit.imprintId;
 hit.imprintTrigger=trigger;
 notice(actor.name+' · '+hit.move.name);
 if(id===29)duel.imprintPlayback.emit(id,actor,target,trigger,'contact');
 duel.imprintPlayback.emit(id,actor,target,trigger,'hit',()=>{
   if(target.hp<=0||target.statue)return;
   landStrike(hit);
   hit.target.view.el.classList.toggle('down',hit.target.hp===0);
   settleFirstAid();meter.refresh();infoPanel.refresh();
 });
}
function addImprintZone(zone){
 const x=zone.position.x-(zone.power?zone.facing*100:0);
 duel.imprintPlayback.emit(zone.power?77:zone.kind==='poison'?72:4,zone.actor,{x,y:zone.position.y},zone.actor,'zone');duel.imprintZones.push(zone);
}
function updateImprintZones(clock){
 for(const zone of duel.imprintZones){
   if(clock>=zone.until)continue
   for(const unit of zone.actor.enemy?duel.team:duel.foes){
     if(zone.kind!=='poison'&&zone.seen.size>=3)break;
     if(unit.hp<=0||unit.statue||unit.meltUntil)continue;
     const point=combatPosition(unit),dx=(zone.position.x-point.x)/2.5,dy=zone.position.y-point.y;
     if(zone.kind==='poison'){
       if(Math.hypot(dx,dy)>55)continue;
       if(zone.seen.size<3&&!zone.seen.has(unit)&&inflict(zone.actor,unit,'poison',clock,false,true,false,72)){
         zone.seen.add(unit);emit(72,zone.actor,unit,'poison');
       }else if(!zone.seen.has(unit)&&zone.seen.size<3){zone.seen.add(unit)}
       continue;
     }
     if(zone.seen.has(unit))continue;
     if(zone.power?(dx*zone.facing<0||dx*zone.facing>80||Math.abs(dy)>16):Math.hypot(dx,dy)>18)continue;
     zone.seen.add(unit);
     if(zone.power){
       duel.imprintPlayback.emit(77,zone.actor,unit,unit,'hit');
       landStrike(igniteImprintHit(zone.actor,unit,zone.power,clock));unit.view.el.classList.toggle('down',unit.hp===0);
     }else if(igniteImprintTarget(zone.actor,unit,clock))duel.imprintPlayback.emit(4,zone.actor,unit,unit,'burn');
   }
 }
 duel.imprintZones=duel.imprintZones.filter(zone=>clock<zone.until);
}
function applyRetreat(hit,previousHp){
 const unit=hit.target;
 if(unit.statue)return;
 if(triggerRetreat(unit,previousHp,hit.clock)){
   unit.stationarySince=hit.clock;
   retreatOneBody(unit,imprintValue(unit,19)?40:undefined);
   notice(unit.name+' · 逃跑');
 }
 if(triggerEscapeCloak(duel,hit,previousHp)){
   startEscapeMotion(unit,duel.escapeCloak);
   pulseEquipment('EscapeCloak');
 }
}
function recordKill(actor){
 actor.kills++;
 if(actor.killRecord)actor.killRecord.count++;
}
function creditDefeat(actor,clock){
 recordKill(actor);
 if(actor.hp<=0)return;
   const reward=recordTraitKill(actor,clock,traitDefinitions);
   if(reward.healed){notice(actor.name+' · 击杀回复 +'+Math.round(reward.healed))}
   if(reward.coins){state.coins+=reward.coins;money('gold',reward.coins);notice(actor.name+' · 赏金 +'+reward.coins)}
}
function activateDrum(clock){
 if(!triggerDrum(duel,clock))return;
 beginDrumFeedback(duel.team);
 pulseEquipment('VanguardDrum');
 slotSound('vanguardDrum',1,false,.8);
}
function pulseEquipment(key){
 const index=rewards.battleInventory.findIndex(item=>item.key===key);
 if(index>=0)activateOwnedPanel(bagKeys[state.bag.length+index]?.firstElementChild);
}
function settleFirstAid(){
 const result=finishFirstAid(duel);
 if(!result)return;
 const {unit,amount}=result;
 showHealingAura(unit.view);pulseEquipment('FirstAid');
 notice('急救包 · '+unit.name+' 恢复 '+Math.round(amount)+' 生命');
}
function blockWithSkillWall(hit,defenders){
 const source=combatPosition(hit.actor),end=combatPosition(hit.target);
 for(const unit of defenders){
   const wall=unit.skillWall;
   if(!wall||wall.until<=hit.clock)continue;
   const {point,direction}=wall;
   const ax=(source.x-point.x)/2.5,ay=source.y-point.y,bx=(end.x-point.x)/2.5,by=end.y-point.y;
   const from=ax*direction.x+ay*direction.y,to=bx*direction.x+by*direction.y;
   if(from===to||from*to>0)continue;
   const fraction=from/(from-to),x=ax+(bx-ax)*fraction,y=ay+(by-ay)*fraction;
   if(Math.abs(x*direction.y-y*direction.x)>45)continue;
   delete unit.skillWall;
   wall.view?.remove();
   hit.absorbed=hit.amount;hit.base=hit.item=hit.amount=0;hit.dustBlocked=true;
   return true;
 }
 return false;
}
function payDemonPact(actor){
 const amount=duel.lateEquipment.castCost(actor);
 if(amount>0)showDamage(actor.view,amount,false,false);
}
async function playAtlasSkill(hit,wait){
 const {actor,target,move,fieldCast:cast}=hit;
 const frame={id:cast.skillId,released:false,cancelled:false,retaliation:hit.retaliation};
 actor.activeSkill=frame;
 if(!cast.branchMove&&untargetableWindup(cast.skillId))actor.skillHidden=true;
 actor.view.facing=Math.sign(cast.direction.x)||actor.view.facing;
 hit.fastSolar=!cast.branchMove&&cast.skillId===3&&weatherAt(actor,hit.clock)==='sun';
 hit.visualTargets=duel.fieldSkills.preview(hit,hit.clock);
 const stage=stageStrike(hit,[...duel.team,...duel.foes]);
 const releaseAt=stage.duration*stage.contact;
 const side=actor.enemy?duel.foes:duel.team,other=actor.enemy?duel.team:duel.foes;
 if(target!==actor&&Boolean(target.enemy)!==Boolean(actor.enemy)){
   const guard=psychicImprintGuard(hit,other);
   if(guard){
     if(guard.ally){moveBehind(guard.target,guard.ally);guard.target.stationarySince=hit.clock}
     for(const unit of [guard.target,guard.ally].filter(Boolean))duel.imprintPlayback.emit(63,guard.target,unit,actor,'shield');
   }
 }
 let index=0,dashFinished=false;
 notice(actor.name+' · '+move.name+(!cast.branchMove&&cast.skillId!==hit.id?' → '+battleMoves(cast.skillId)[1].name:''));
 actor.view.pic.classList.add('casting');
 actor.view.el.classList.add('imprint-preparing');
 const refresh=()=>{settleFirstAid();meter.refresh();infoPanel.refresh()};
 try{
   stage.draw(0);
   await wait(stage.duration,elapsed=>{
     const clock=duel.clock;
     if(actor.hp<=0||actor.statue)return true;
     if(!frame.released&&(frame.cancelled||actor.sleepUntil>clock||actor.flinchUntil>clock||actor.stunUntil>clock)){
       if(!frame.cancelled)interruptFamilyCast(actor,clock);
       return true;
     }
     if(!frame.released&&elapsed>=releaseAt-1e-7){
       frame.released=hit.skillReleased=true;
       delete actor.skillHidden;
       actor.view.el.classList.remove('imprint-preparing');
       actor.lastReleasedSkill={id:hit.id,clock};
       if(cast.branchMove&&!cast.replayed&&cast.branchMove.speciesId!==151){
         for(const observer of other)if(observer.hp>0&&branchMove(observer,'trait')?.name==='拓印'&&distance(observer,actor)<=150)observer.branchMemory=cast.branchMove;
       }
       actor.lastSkillAt=clock;
       if(!hit.retaliation)actor.skillReady=clock+cast.spec.cooldownSeconds*10*pressureFactor(actor);
       payDemonPact(actor);
       hit.clock=clock;
       advancedAttackCast(hit,side,distance);
       familySkillCast(hit);
       duel.equipment.onCast(actor,clock,duel.foes,duel.marshPools);
       duel.fieldSkills.release(hit,clock);
       if(!hit.fieldDash)finishImpact(clock);
       refresh();
     }
     if(actor.hp<=0||actor.statue)return true;
     const progress=stage.draw(elapsed/stage.duration);
     if(hit.fieldDash&&frame.released&&!dashFinished&&progress>=0){
       const reached=hit.sweepSkillDash(other,progress);
       for(const unit of reached){
         if(index>=(cast.castSpec.maxAffectedEnemies??Infinity))break;
         duel.fieldSkills.dashImpact(hit,unit,clock,index++);
       }
       if(progress>=1){
         dashFinished=true;
         duel.fieldSkills.finishDash(hit,clock);
         finishImpact(clock);
       }
       if(reached.length||dashFinished)refresh();
     }
   });
 }finally{
   delete actor.skillHidden;
   delete actor.activeSkill;
   actor.view.el.classList.remove('imprint-preparing');
   actor.view.pic.classList.remove('casting');
   stage.finish();
 }
 if(frame.released&&actor.hp>0&&!actor.statue)
   afterFamilySkill(hit,side,other,queueImprintStrike,imprintStrike,distance);

 function finishImpact(clock){
   const {blaze,torrent}=consumeElementalImprints(hit,hit.areaHits??[]);
   if(blaze){
     addImprintZone(blaze);
     updateImprintZones(clock);
     notice(actor.name+' · 猛火');
   }
   const trail=takeFireTrail(hit);
   if(trail){addImprintZone(trail);updateImprintZones(clock);notice(actor.name+' · 踏焰')}
   if(torrent?.length){
     for(const unit of torrent)if(!unit.boss){shiftByImprint(unit,actor,-35,clock);duel.imprintPlayback.emit(7,actor,unit,unit,'hit')}
     notice(actor.name+' · 激流');
   }
 }
}
function rememberEnemyAction(actor){
 if(!actor.enemy)return;
 actor.lastSkillAt=duel.clock;
 for(const observer of duel.team)if(observer.hp>0&&branchMove(observer,'trait')?.name==='拓印'&&distance(observer,actor)<=150){
   const move=copiedEnemySkill(actor.id,branchMove(observer,'skill'));
   if(move)observer.branchMemory=move;
 }
}
function pressureFactor(actor){
 const allies=actor.enemy?duel.foes:duel.team,opponents=actor.enemy?duel.team:duel.foes;
 return pressureCastFactor(actor,allies,opponents,combatPosition);
}
async function playStrike(hit,wait){
 if(hit.fieldCast)return playAtlasSkill(hit,wait);
 const {actor,skill}=hit;
 let target=hit.target;
 const side=actor.enemy?duel.foes:duel.team,other=actor.enemy?duel.team:duel.foes;
 if(!skill)faceTarget(actor,basicDeltaX(actor,target));
 if(!skill&&(actor.id==='Orc Berserker'||actor.id==='Orc Axe Raider'||actor.id==='Orc Arch Shaman')){
   if(actor.id==='Orc Arch Shaman'&&actor.archRuneMs+1e-7>=(actor.archRageMs>0?4000:6000)){
     await castArchRune(actor,wait,()=>{
       rememberEnemyAction(actor);
       actor.archRuneMs-=(actor.archRageMs>0?4000:6000)*(pressureFactor(actor)-1);
       duel.axes.rune(actor,other,recipient=>{
       const part=hit.retargetEnemyBasic(recipient,duel.clock,1.4);
       part.skill=true;part.basicAttack=false;part.areaAttack=true;part.move={...part.move,name:'落地符文'};
       if(!part.missed){landStrike(part);settleFirstAid();meter.refresh();infoPanel.refresh()}
       });
     });
     return;
   }
   let releaseAt,chosen,melee=false,emptyThrow=false;
   const throwInterrupted=()=>actor.archCasting||actor.hp<=0||actor.statue||
     actor.stunUntil>duel.clock||actor.sleepUntil>duel.clock||actor.flinchUntil>duel.clock;
   function windup(elapsed){
     if(throwInterrupted())return true;
     const candidate=target.hp>0?target:nearestEnemyBasicTarget(actor,other);
     melee=actor.id==='Orc Berserker'&&skillTargetable(candidate)&&target.deathElapsed===undefined&&enemyBodyContact(actor,candidate);
     if(!melee){
       releaseAt=drawAxeWindup(actor,elapsed);
       if(elapsed<releaseAt)return false;
       emptyThrow=!candidate;
     }
     chosen=candidate;
     return true;
   }
   if(!windup(0))await wait(releaseAt,windup);
   if(emptyThrow){await finishAxeThrow(actor,releaseAt,wait,throwInterrupted);return}
   if(!chosen){if(actor.hp>0&&!actor.statue&&!actor.archCasting)idlePose(actor.view.pic,actor.id,actor.view.facing);return}
   if(chosen!==target){hit=hit.retargetEnemyBasic(chosen,duel.clock);target=chosen}
   if(melee){
     hit.move={...hit.move,name:'近身挥斧',rangeMode:'body'};
     hit.enemyClip='attack';
   }else{
     const directScale=actor.archRageMs>0?1.1:actor.id==='Orc Berserker'?.6:1;
     duel.axes.launch(actor,target,(recipient,bounds)=>{
       const part=hit.retargetEnemyBasic(recipient,duel.clock,directScale);
       part.basicAttack=actor.id!=='Orc Berserker';
       if(!part.missed){
         landStrike(part);
         part.target.view.el.classList.toggle('down',part.target.hp===0);
         settleFirstAid();meter.refresh();infoPanel.refresh();
       }
       if(actor.id==='Orc Arch Shaman'){
         const splashScale=actor.archRageMs>0?.65:.5;
         duel.axes.splash(recipient,bounds,unit=>{
           const splash=hit.retargetEnemyBasic(unit,duel.clock,splashScale);
           splash.basicAttack=true;splash.areaAttack=true;
           if(!splash.missed){landStrike(splash);settleFirstAid();meter.refresh();infoPanel.refresh()}
         });
       }
     });
     await finishAxeThrow(actor,releaseAt,wait,throwInterrupted);
     return;
   }
 }
 advancedAttackCast(hit,side,distance);
 if(hit.punchInterrupt&&hit.areaHits?.[0])hit.areaHits[0].punchInterrupt=true;
 performAdvancedDash(hit,shiftByImprint);
 if(!hit.waterfall)familySkillTarget(hit);
 familySkillCast(hit);
 const guard=psychicImprintGuard(hit,target.enemy?duel.foes:duel.team);
 if(guard){
   if(guard.ally){moveBehind(guard.target,guard.ally);guard.target.stationarySince=hit.clock;retainGroundAim(hit)}
   for(const unit of [guard.target,guard.ally].filter(Boolean))duel.imprintPlayback.emit(63,guard.target,unit,hit.actor,'shield');
   notice(guard.target.name+' · 精神预知');
 }
 if(skill)actor.view.facing=actor.view.el.offsetLeft<=target.view.el.offsetLeft?1:-1;
 let dst=target.view;
 const stage=stageStrike(hit,[...duel.team,...duel.foes]);
 actor.view.pic.dataset.pose=skill?'Skill':'Attack';
 actor.view.pic.classList.toggle('casting',skill);
 actor.view.pic.style.setProperty('--effect',actor.color);
 if(skill||hit.transform)notice(actor.name+' · '+hit.move.name);
 let landed=false,released=false,cancelled=false;
 const skillFrame=hit.waterfall?{id:130,released:false,cancelled:false,retaliation:hit.retaliation}:null;
 if(skillFrame)actor.activeSkill=skillFrame;
 let primary=hit.areaHits?.[0]??hit;
 const impactAt=stage.duration*stage.contact;
 const waterfallParts=[];
 const chief=actor.id==='Orc War Chief'&&!skill;
 if(chief)duel.brace.begin(actor);
 const fireHit=hit.move.type==='火' && hit.move.category!=='变化';
 const heatScore={id:hit.id,slot:skill?'skill':'basic'};
 try{
   stage.draw(0);
   await wait(stage.duration,t=>{
     const clock=duel.clock;
     if(skillFrame&&(actor.hp<=0||actor.statue))return true;
     if(!released&&!skillFrame?.released&&(actor.summoning||actor.howling||actor.stunUntil>clock||
        skillFrame?.cancelled||actor.hp<=0||actor.statue||actor.sleepUntil>clock&&!(hit.move.key==='p143-a-basic'&&actor.sleepUntil===actor.branchRestUntil)||actor.flinchUntil>clock)){
       if(skillFrame&&!skillFrame.cancelled)interruptFamilyCast(actor,clock);
       cancelled=true;
       return true;
     }
     if(skillFrame&&!skillFrame.released&&t>=stage.castReadyAt){
       skillFrame.released=true;
       actor.lastReleasedSkill={id:130,clock};
       actor.lastSkillAt=clock;
       if(!hit.retaliation)actor.skillReady=clock+skills[130].cooldownSeconds*10*pressureFactor(actor);
       payDemonPact(actor);
       duel.equipment.onCast(actor,clock,duel.foes,duel.marshPools);
     }
     if(!released&&t>=stage.releaseAt){
       released=true;
       if(!actor.enemy)actor.projectileInFlight=true;
       duel.lateEquipment.basicLaunched(hit,clock);
     }
     if(released&&!landed&&stage.releaseAt<impactAt){
       const fraction=Math.min(.999,(t-stage.releaseAt)/(impactAt-stage.releaseAt));
       const replacement=duel.equipment?.retarget(hit,duel.foes,fraction);
       if(replacement){target=replacement;dst=target.view}
     }
     const progress=t/stage.duration,waterfallProgress=stage.draw(progress);

     if(hit.waterfall&&waterfallProgress>0&&!landed){
       const reached=hit.sweepWaterfall(other,waterfallProgress,duel.clock);
       for(const part of reached){
         if(part.missed)continue;
         familySkillTarget(part);
         stage.splash(part.target);
         if(landStrike(part)){
           waterfallParts.push(part);
           if(part.amount>0&&part.target.hp>0){
             const brightness=reducedHit.matches?1.22:2;
             part.target.view.pic.animate([{filter:'brightness('+brightness+')'},{filter:'brightness(1)'}],150);
           }
         }
         part.target.view.el.classList.toggle('down',part.target.hp===0);
       }
       if(reached.length){settleFirstAid();meter.refresh();infoPanel.refresh()}
     }

     if(!skill&&t>=stage.windupAt){
       engageShieldManual(actor,duel,hit.clock);
       if(actor.rapidBonus&&!duel.rapidShown){duel.rapidShown=true;pulseEquipment('RapidFireManual')}
     }
     if(!landed&&(hit.waterfall?waterfallProgress>=1:t>=impactAt)){
       landed=true;
       delete actor.projectileInFlight;
       if(hit.move.rangeMode==='direct'&&(!skillTargetable(target)||!inBasicReach(actor,target)||basicDeltaX(actor,target)*actor.view.facing < -5)){cancelled=true;return}
       // Native pending melee retains its target throughout the death clip.
       if(target.hp<=0&&target.deathElapsed===undefined&&hit.move.rangeMode==='body'&&hit.retargetEnemyBasic){
         const nearest=nearestEnemyBasicTarget(actor,other);
         if(!nearest){cancelled=true;return}
         const replacement=hit.retargetEnemyBasic(nearest,duel.clock);
         replacement.move=hit.move;replacement.enemyClip=hit.enemyClip;
         hit=primary=replacement;
         target=hit.target;dst=target.view;
       }
       hit.clock=duel.clock;
       const crossed=duel.equipment.crossedEnemy(hit,duel.foes);
       if(crossed)landEquipmentDamage(null,crossed.target,crossed.amount,hit.clock,'混乱之眼');
       if(hit.lensTarget)hit.target=hit.lensTarget;
       for(const part of hit.areaHits??[])part.clock=hit.clock;
       const landedParts=hit.waterfall?waterfallParts:[];
       for(const ally of stage.companions)ally.agilityUntil=hit.clock+20;
       for(const roll of (hit.waterfall?[]:hit.areaHits??[hit])){
         if(roll.missed||(roll.intercepted&&!roll.guardHit))continue;
         const part=roll.guardHit??roll;
         if(stage.sampleFollowMs)part.sampleFollowMs=stage.sampleFollowMs;
         if(!skill&&!actor.enemy&&hit.move.rangeMode==='dash'&&!basicBodyContact(actor,part.target))continue;
         if((actor.hp>0||released)&&landStrike(part))landedParts.push(part);
         if(part.target!==target){
           const view=part.target.view;
           if(skill&&part.amount>0&&part.target.hp>0)view.pic.animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],150);
           view.el.classList.toggle('down',part.target.hp===0);
         }
       }
       if(chief&&hit.enemyClip==='attack2')duel.brace.release(actor,actor.hp>0&&!hit.missed?target:null);
       const {blaze,torrent}=consumeElementalImprints(hit,landedParts);
       const mimic=mimicImprintStrike(hit);
       if(mimic)queueImprintStrike(mimic,target);
       if(blaze){
         addImprintZone(blaze);
         updateImprintZones(hit.clock);notice(actor.name+' · 猛火');
       }
       const trail=takeFireTrail(hit);
       if(trail){addImprintZone(trail);updateImprintZones(hit.clock);notice(actor.name+' · 踏焰')}
       if(torrent?.length){
         for(const unit of torrent)if(!unit.boss){shiftByImprint(unit,actor,-35,hit.clock);duel.imprintPlayback.emit(7,actor,unit,unit,'hit')}
         notice(actor.name+' · 激流');
       }
       settleFirstAid();
       meter.refresh();infoPanel.refresh();
     }
     if(hit.waterfall)return;
     if(landed&&primary.dustBlocked){
       const alpha=Math.max(0,1-(t-impactAt)/120);
       dst.pic.classList.toggle('dust-block',alpha>0);
       dst.pic.style.setProperty('--block-flash',String(alpha*(reducedHit.matches ? .22 : 1)));
     }else if(skill&&landed&&!primary.missed&&!primary.intercepted&&primary.amount>0){
       const age=t-impactAt;
       if(fireHit){
         dst.pic.classList.add('fire-hit');
         const heat=kantoHitHeat(heatScore,hit.move,t/stage.duration,stage.contact,stage.duration);
         dst.pic.style.setProperty('--hit-heat',String(heat*(reducedHit.matches ? .76 : .96)));
       }else{
         dst.pic.style.setProperty('--hit-white',String((reducedHit.matches ? .22 : .85)*Math.max(0,1-age/160)));
       }
       const amp=hit.allied&&!reducedHit.matches?Math.round(4*Math.max(0,1-age/180)):0;
       dst.pic.style.setProperty('--hit-shake',(Math.floor(age*.06)%2?amp:-amp)+'px');
     }
   });
 }finally{
   if(skillFrame)delete actor.activeSkill;
   delete actor.projectileInFlight;
   if(primary.dustBlocked){dst.pic.classList.remove('dust-block');dst.pic.style.removeProperty('--block-flash')}
   if(skill){
     dst.pic.classList.remove('fire-hit');dst.pic.style.removeProperty('--hit-heat');
     dst.pic.style.removeProperty('--hit-shake');dst.pic.style.removeProperty('--hit-white');
   }
   actor.view.pic.classList.remove('casting');stage.finish();
 }
 dst.el.classList.toggle('down',target.hp===0);
 if(cancelled||actor.hp<=0||actor.statue)return;
 if(hit.waterfall)hit.areaHits=waterfallParts;
 if(skill)afterFamilySkill(hit,side,other,queueImprintStrike,imprintStrike,distance);
 else advancedAttackEnded(hit,side,other,distance,inBasicReach);
}
function readyBlocked(){
 return armedStone()||pendingStonePick()||pause.active()||panel.open||fighting||
   rolling||blocked||state.done||awaitingSettlement()||cancelDeploymentDrag||goldPopupActive();
}
function requestBattle(){
 if(endless&&state.endless.doorDepth){endlessDoor();return}
 if(readyFading||readyBlocked())return;
 if(showRecruitBranches())return;
 if(selection.pending){
   notice('先处理待领取的核心三选一');
   deferredScroll.deny();
   return;
 }
 readyFading=true;
 for(const button of coreSlots)button.disabled=true;
 let elapsed=0,last=pause.now();
 function fade(){
   const now=pause.now(),delta=Math.min(65,Math.max(0,now-last));last=now;
   if(state.done||blocked||leavingForResult){readyFading=false;readyKey.style.removeProperty('opacity');return}
   if(!document.hidden&&!panel.open&&!pause.active()&&!selection.pending&&!goldPopupActive()){
     elapsed=Math.min(600,elapsed+delta);
     readyKey.style.opacity=String(1-elapsed/600);
     if(elapsed>=600&&!readyBlocked()){
       readyFading=false;readyKey.style.removeProperty('opacity');battle();return;
     }
   }
   requestAnimationFrame(fade);
 }
 requestAnimationFrame(fade);
}
async function battle(){
 meter.close();
 settlePaidSpin(false);closeChaliceSpin();
 stopWin();absorbMode=false;fighting=true;focusField(true);
 prepareWinSound(['battleHit','battleStart','battleVictory','battleDefeat']);slotSound('battleStart');document.dispatchEvent(new CustomEvent('trainer-music',{detail:bossWave(state.round)?'boss.ogg':'battle.ogg'}));

 const openingCoins=state.coins;
 sackDeposit=hasCore('CoinSack')?20*state.spins:0;
 // Runs saved before difficulty-specific endings can still reach wave 30.
 const tableWave=endless?endlessTableWave(endlessContext(state),state.round):state.round;
 const layoutDifficulty=endless?3:Math.max(difficulty,Math.ceil(tableWave/10));
 if(!state.waveLayout?.length){
   const pack=stage===1?{enemies:waveLayout(tableWave,layoutDifficulty)}:campaignWave(stage,layoutDifficulty,tableWave);
   state.waveLayout=pack.enemies;state.waveLanes=pack.lanes;
 }
 const layout=state.waveLayout;
 const loaned=rewards.drawLoans();
 if(rewards.value('VanguardDrum','basicAttackBonus'))prepareWinSound(['vanguardDrum']);
 if(layout.includes('Cosmic Sovereign'))prepareWinSound(['cosmicPressure']);
 if(stage===5)prepareWinSound(['itemExplosion']);
 if(hasMount('tower'))prepareWinSound(['towerBreak']);
 rewards.echo.battleStart(state.round);state.waveLayout=layout;rewards.save();battleCheckpoint=structuredClone(state);store();
 const interest=upgrades.interestGold(openingCoins);state.coins+=interest;money('gold',interest);
 cycleArmed=false;hammerArmed=false;x2Armed=false;delete state.doubleBaseRecruit;
 if(state.chalice&&hasCore('ChaliceGreed')){state.coins+=state.chalice;money('gold',state.chalice);state.chalice=0}
 const foes=layout.map((kind,index)=>{
   const u=opponent(kind,tableWave,stage);
   const lane=state.waveLanes?.[index];
   u.lowerTwin=kind==='Twin Star Lords'&&lane==='lower';
   if(stage===6)u.riftBank=lane??'center';
   const laneDepth={upper:.2,center:.5,lower:.8}[lane];
   const y=ground.back+Math.floor((laneDepth??Math.random())*(ground.front-ground.back+1));
   const model=enemySprites[kind],right=$('actors').clientWidth;
   const overhang=Math.max(...[...model.clips.walk.frames,...model.clips.idle.frames].map(cel=>cel[5]))*model.scale;
   const offset=Math.max(30+Math.floor(Math.random()*25),overhang+1);
   u.position={x:right+offset*2.5,y};
   u.entering=true;
   return u;
 });
 for(const u of [...foes].sort((a,b)=>a.position.x-b.position.x).slice(4))u.backRow=true;
 duel={wave:state.round,pulseEquipment,team:state.team.map((_,i)=>member(i)),foes:[],imprintZones:[]};
 if(endless)duel.endlessCombat=prepareEndlessEnemies(state,foes,{
   range:u=>u.enemy?(u.noBasicAttack?0:30):currentBasic(u).castRange,position:combatPosition,
   damage(target,amount,source,meta){
     if(!target.view||!skillTargetable(target))return 0;
     const hp=target.hp,clock=duel.clock,move={name:'无尽精英',category:'伤害',type:'一般'};
     landStrike({actor:source,target,id:source.id,allied:!source.enemy,clock,move,skill:true,amount,base:amount,item:0,bonus:0,fixedDamage:true,indirect:true,conditionTick:!!meta.dot});
     return hp-target.hp;
   },
   spawn(source,count,fraction){
     const p=combatPosition(source);
     for(let i=0;i<count;i++){
       const child=opponent(source.id,tableWave,stage);child.max=child.hp=Math.max(1,Math.round(source.max*fraction));
       Object.assign(child,{attack:source.attack,riftBank:source.riftBank,spawnClock:duel.clock,next:duel.clock,position:{x:p.x+8*i,y:p.y}});
       attachStatusHooks(child);duel.foes.push(child);paintTeam([child]);
     }
   },
   slow(target,fraction,seconds){
     target.endlessSlow??={speed:target.speed};
     target.endlessSlow.until=duel.clock+seconds*10;target.speed=target.endlessSlow.speed*(1-fraction);
   }
 });

 duel.equipmentPlayback=createEquipmentPlayback($('actors'),{
   position:combatPosition,bounds:impactBounds,targetable:skillTargetable,allowed:campaignTargetAllowed,
   damage:landEquipmentDamage,sound:playItemExplosion,
   explosionHit(actor,target,amount,clock){
     const move={category:'伤害',name:'自爆',type:'无属性',power:'40'};
     const offense=campaignAttackValue(duel.wave,amount);
     const base=cloneMoveDamage(move,{...actor,attack:offense},target);
     const damage=explosionDamage(rewards.value,target,base);
     if(rewards.value('BlastShield','allyCut'))pulseEquipment('BlastShield');
     if(damage<=0)return;
     if(target.enemy){landEquipmentDamage(null,target,damage,clock,'自爆');return}
     const hit={actor,target,move,amount:damage,moveDamage:damage,bonus:0,base:Math.min(target.hp,damage),
       item:0,clock,skill:true,allied:false,itemEffect:true,branchSecondary:true,campaignMove:true,noSecondary:true};
     landStrike(hit);settleFirstAid();meter.refresh();
   }
 });
 const melee=unit=>['body','dash','reach'].includes(currentBasic(unit).rangeMode)&&currentBasic(unit).castRange<100;
 const activeSkill=unit=>branchRecord(unit)?Boolean(branchMove(unit,'skill')):
   (unit.form??unit.id)!==95&&Boolean(skills[unit.form??unit.id]);
 duel.lateEquipment=createLateEquipment(rewards.value,{
   distance,targetable:skillTargetable,allowed:campaignTargetAllowed,inReach:inBasicReach,
   melee,activeSkill,launch:duel.equipmentPlayback.launch,damage:landEquipmentDamage,
   bladeView:duel.equipmentPlayback.bladeView,pulse:pulseEquipment
 });
 if(stage===5)for(const unit of duel.team){
   if(!activeSkill(unit))continue;
   const route=branchMove(unit,'skill');
   const seconds=route?branchCooldownSeconds(route):skills[unit.id].cooldownSeconds;
   unit.skillReady=seconds*10+Math.random()*20;
 }
 duel.mounts=[];
 for(const kind of mountKeys){
   if(!hasMount(kind))continue;
   const owner=duel.team.find(unit=>mountedKind(unit)===kind);
   const mount=owner?installMount(owner,kind,rewards.value):{kind};
   mount.owner=owner;mount.point=mountPoint(kind);duel.mounts.push(mount);
   if(owner)owner.onMountHit=(active,clock)=>{
     battleHitSound();
     active.hitUntil=clock+1.8;
     pulseEquipment(mountItems[kind][0]);
     if(!active.hp){active.brokenAt=clock;if(kind==='tower')slotSound('towerBreak')}
   };
 }
 duel.equipment=createEquipmentEffects(rewards,{
   position:combatPosition,distance,targetable:skillTargetable,allowed:campaignTargetAllowed,pulse:pulseEquipment,
   push(unit,amount,clock){
     if(!unit.view)return;
     pushSkillUnit(unit,unit,amount,combatPosition(unit),clock,{x:1,y:0});
     unit.stunUntil=Math.max(unit.stunUntil??0,clock+3);
   },
   stone:launchEquipmentStone,bounds:impactBounds,
   melee,
   hide(unit,hidden){
     unit.view.pic.style.visibility=hidden?'hidden':'';
     unit.view.el.classList.toggle('imprint-melt',hidden);
     unit.view.hud.hidden=hidden;
   },
   relocate:relocateSkillUnit,
   totemHit:(owner,target,amount,clock)=>landEquipmentDamage(owner,target,amount,clock,'守护图腾'),
   clearPoison:(u,clock)=>clearNamedStatus(u,clock,'poison')
 });
 duel.equipment.prepare(duel.team);
 const marsh=stage===4?(await import('./campaign-ground.js')).installCampaignMarsh($('field-effects'),state.runId):null;
 duel.marshPools=marsh?.pools??[];
 if(stage===6)for(const [i,u] of duel.team.entries()){
   const y=u.equipmentMount?.point.y??state.positions[i]?.y??spawnPoint(i).y;
   u.riftBank=y<505?'upper':'lower';
   u.riftFlying=speciesTypes[u.id]?.includes('飞行');
 }
 if(stage>1){
   duel.bossFx=campaignBossFx($('actors'),combatPosition);
   duel.encounter=createCampaignEncounter(foes,duel.team,{bossFx:duel.bossFx,
     throwFlight(owner,target,clock){duel.bossFx.swallow(owner,target,knockBackLanding(target,owner,65),clock)},
     distance,position:combatPosition,upper:u=>combatPosition(u).y<505,
     allowed:(u,v)=>skillTargetable(v)&&campaignTargetAllowed(u,v),
     nativeDamage:(u,v,power)=>cloneMoveDamage(currentBasic(u),{attack:campaignAttackValue(duel.wave,power)},v),
     pressureImpact:()=>slotSound('cosmicPressure'),
     explosionStarted(u,clock){
       duel.equipmentPlayback.explosion(u,clock,0,0);
     },
     explosionContact(u,v){
       const origin=impactBounds(u),box=impactBounds(v),x=(origin.left+origin.right)/2,y=(origin.top+origin.bottom)/2;
       return Math.hypot(Math.max(box.left-x,x-box.right,0)/2.5,Math.max(box.top-y,y-box.bottom,0)/2.5)<=50;
     },
     attackDuration:(u,key='attack')=>{const c=enemySprites[u.id].clips[key];return c.ms*c.frames.length/100},
     hammerContact(v,x,y){
       const box=impactBounds(v);
       // Opaque part of the original hammer's falling frame (8 by 11 pixels).
       return x+10>=box.left&&x-10<=box.right&&y+5>=box.top&&y-22.5<=box.bottom;
     },
     hammerPoint:bank=>{
       const lower=bank===1,top=lower?528:ground.back,bottom=lower?ground.front:493;
       return {x:30+Math.random()*($('actors').clientWidth-60),y:top+Math.random()*(bottom-top)};
     },
     blackout:active=>$('arena').classList.toggle('campaign-blackout',active),
     sprite(f,kind,x,y,frame){
       if(!f.el){
         const el=document.createElement('i'),fire=kind==='fire';
         const path=fire?'Lizard/FirebreatherFire.png':'Star Wanderers/10Star PriestessProjectile.png';
         el.style.cssText='position:absolute;width:80px;height:80px;pointer-events:none;image-rendering:pixelated;background-size:560px 80px';
         el.style.backgroundImage='url("../original/src/sprites/enemy/'+path+'")';
         if(fire)el.style.scale=f.face+' 1';
         $('actors').append(el);f.el=el;
       }
       Object.assign(f.el.style,{left:x-40+'px',top:y-40+'px',zIndex:String(Math.round(f.point.y)+1),backgroundPosition:-80*frame+'px 0'});
     },
     reach:u=>currentBasic(u).castRange,
     approach:(u,v)=>relocateSkillUnit(u,combatPosition(v),duel.clock),
     relocate(u,p,bank){if(bank)u.riftBank=bank;relocateSkillUnit(u,p,duel.clock)},
     spawn(kind,point,owner){
       const child=opponent(kind,duel.wave,stage);
       Object.assign(child,{position:{...point},riftBank:owner.riftBank,next:duel.clock,spawnClock:duel.clock});
       attachStatusHooks(child);duel.foes.push(child);paintTeam([child]);return child;
     },
     enemyPower(u){
       const p=forestCombatProfiles[u.id];
       return p?Math.sqrt(p.hp*p.damage/(p.interval+.08)):0;
     },
     nearestMarsh(u,range=100){
       const field=$('field-effects'),p=combatPosition(u);
       return (marsh?.pools??[]).map(m=>({x:m.cx*field.clientWidth/190,y:m.rows[Math.floor(m.rows.length/2)].y*field.clientHeight/130}))
         .map(q=>({...q,d:Math.hypot((p.x-q.x)/2.5,p.y-q.y)})).filter(q=>q.d<=range).sort((a,b)=>a.d-b.d)[0];
     },
     unmask(u){u.id='Deceiver Form2';if(u.view)idlePose(u.view.pic,u.id,u.view.facing)},
     impContact:(u,v)=>distance(u,v)<=24,
     bats(owner){
       const p=combatPosition(owner);
       const bats=[5,-20].map(offset=>{
         const bat=opponent('Eye Bat',duel.wave,stage);
         Object.assign(bat,{spawnClock:duel.clock,next:duel.clock,position:{x:p.x+offset*2.5,y:p.y-2}});
         attachStatusHooks(bat);return bat;
       });
       duel.foes.push(...bats);paintTeam(bats);return bats;
     },
     marshes:targets=>[...(marsh?.pools??[])].sort((a,b)=>targets.filter(t=>b.contains(combatPosition(t))).length-targets.filter(t=>a.contains(combatPosition(t))).length),
     enemySkill:(unit,clock)=>duel.lateEquipment.enemySkill(unit,duel.team,clock),
     signal(unit,label,chosenClip){
       notice(unit.name+' · '+label);
       const clip=chosenClip??(unit.id==='Twin Star Lords'?'shield':label==='吞噬投掷'?'attack3':'attack2');
       if(unit.enemy&&enemySprites[unit.id].clips[clip])unit.campaignPose={clip,start:duel.clock};
     },
     blockControl:unit=>duel.equipment.protectsFromControl(unit),
     cleanse:(unit,clock,kind)=>duel.equipment.cleanse(unit,clock,kind),
     heal:(unit,amount,clock)=>healBattleUnit(unit,amount,clock,unit,'首领恢复'),
     push:(unit,source,amount)=>pushSkillUnit(unit,source,amount,combatPosition(source),duel.clock),
     damage(actor,target,multiplier,label,clock,fixed){
       if(!target.view||!actor.view)return 0;
       const move={...currentBasic(actor),name:label};
       let amount=fixed??cloneMoveDamage(move,actor,target,multiplier);
       if(label==='守卫自爆'){
         amount=explosionDamage(rewards.value,target,amount);
         if(rewards.value('BlastShield','allyCut'))pulseEquipment('BlastShield');
       }
       const part={actor,target,id:actor.id,move,clock,skill:true,allied:!actor.enemy,base:Math.min(target.hp,amount),
         amount,moveDamage:amount,item:0,bonus:0,noSecondary:true,branchSecondary:true,campaignMove:true};
       landStrike(part);
       target.view.el.classList.toggle('down',target.hp===0);
       return part.damageDealt??0;
     }
   });
 }
 recordCloneSamples(duel.team,foes);
 if(duel.team.some(u=>u.mewtwoSample)){
   duel.cloneLab=createCloneLab(duel,{position:combatPosition,...clonePresentation($('actors'),placeFighter,combatPosition),
     land(clone,target,clock){
       const damage=cloneMoveDamage(clone.move,clone,target);
       const hit={actor:clone,target,id:clone.id,move:clone.move,clock,allied:true,skill:false,base:Math.min(target.hp,damage),
         amount:damage,moveDamage:damage,item:0,bonus:0,noSecondary:true,branchSecondary:true};
       const previous=clone.normal,kills=clone.kills;
       const landed=landStrike(hit);
       clone.owner.normal+=clone.normal-previous;clone.owner.kills+=clone.kills-kills;
       hit.target.view.el.classList.toggle('down',hit.target.hp===0);
       return landed&&hit.damageDealt>0?hit.target:undefined;
     }
   });
 }
 if(state.circle)duel.circle={...state.circle,cut:rewards.value('MagicCircle','cooldownCut')};
 if(state.spring)duel.spring={next:10,ratio:rewards.value('HealingSpring','healPerSecond')};
 prepareBattleItems(duel,state.positions,rewards);
 duel.brace=createChiefBrace($('actors'),reducedHit);
 preloadImprintSheets(duel.team.flatMap(u=>Object.values(u.imprints??{}).map(item=>Number(item?.id?.split(':')[1]))));
 duel.imprintPlayback=createImprintPlayback($('actors'),reducedHit);
 for(const unit of duel.team)unit.onImprintFx=duel.imprintPlayback.emit;
 duel.branchFilms=new Set();
 function attachStatusHooks(unit){
   unit.onEquipmentDebuff=(clock,kind)=>duel.equipment.cleanse(unit,clock,kind);
   if(branchMove(unit,'trait')?.key==='p150-a-trait')unit.onPressureCooldown=target=>{
     if(!target.view)return;
     const player=cooldownFilm(target);player.draw(0);duel.branchFilms.add({player,age:0});
   };
   unit.onBranchFx=unit.onBranchEffect=(owner,recipient,slot='trait')=>{
     if(!owner.view||!recipient.view)return;
     const player=branchFilm(owner,recipient,branchMove(owner,slot));
     if(player){player.draw(0);duel.branchFilms.add({player,age:0})}
   };
   unit.onBranchGold=(owner,coins)=>{state.coins+=coins;money('gold',coins);notice(owner.name+' · 拾财 +'+coins)};
   unit.onBranchHeal=(source,target,amount,clock,label)=>{
     const healed=healBattleUnit(target,amount,clock,source,label??'流派治疗');
     if(healed&&target.view)showHealingAura(target.view);
     return healed;
   };
   unit.onBranchStrike=(source,target,amount,clock)=>{
     if(!target.view||!target.hp||source===target||Boolean(source.enemy)===Boolean(target.enemy))return 0;
     const move=branchMove(source,'trait')??{name:'追加攻击',type:'一般',category:'伤害'};
     const part=scaledImprintStrike(undefined,source,target,move,amount,clock);
     Object.assign(part,{branchSecondary:true,fixedDamage:true,noSecondary:true,skill:true});
     const was=target.hp;
     landStrike(part);target.view.el.classList.toggle('down',target.hp===0);
     return Math.max(0,was-target.hp);
   };
   unit.onBerryStatus=(kind,clock)=>tryHeldBerry(unit,unit.enemy?duel.foes:duel.team,clock,distance,kind);
   unit.onFamilyStatus=(actor,target,kind,clock)=>{
     const team=actor.enemy?duel.foes:duel.team,opposing=actor.enemy?duel.team:duel.foes;
     statusFamilyEffects(actor,target,kind,clock,team,opposing,distance,queueImprintStrike,imprintStrike,chargeElectric);
   };
 }
 for(const unit of [...duel.team,...foes])attachStatusHooks(unit);
 stoneRun?.native.begin(duel.team,openingCoins);
 render();
 if(loaned.length)pulseEquipment('PeddlersPack');
 duel.lateEquipment.begin(duel.team);
 openImprintWave(duel.team);
 if(duel.team.some(unit=>unit.oathShield>0))pulseEquipment('SolitaryOath');
 notice('第 '+state.round+' 波 · '+(waveName(state.round)||'敌人来袭'));
 await Promise.all([combatWait(state.round%10===5?2500:1000),
   foes.some(u=>u.id==='Orc Berserker'||u.id==='Orc Axe Raider'||u.id==='Orc Arch Shaman')?
     createFlyingAxes($('actors'),[...duel.team,...foes]).then(axes=>{duel.axes=axes}):null]);
 duel.rockfall=rockfallOpening(foes,rewards);
 duel.foes=duel.rockfall?foes.filter(unit=>!duel.rockfall.pending.includes(unit)):foes;
 const golemStats=duel.equipment.golemStats(duel.team);
 if(golemStats){
   const golem=opponent('GuardianGolem',duel.wave,stage),point=golemPoint();
   Object.assign(golem,{enemy:false,equipmentGolem:true,grade:'common',imprints:{},max:golemStats.hp,hp:golemStats.hp,
     attack:golemStats.attack,position:point,riftBank:stage===6?(point.y<505?'upper':'lower'):undefined,
     taken:0,absorbed:0,heal:0,kills:0});
   for(const unit of duel.team)unit.onEquipmentHeal=amount=>{
     if(!golem.view||golem.hp<=0||oppositeEquipmentLanes(unit,golem,combatPosition))return;
     const restored=Math.min(golem.max-golem.hp,amount*golemStats.healShare);
     if(restored<=0)return;
     golem.hp+=restored;showHealingAura(golem.view);pulseEquipment('GuardianGolem');
   };
   duel.team.push(golem);
 }
 const dummyHp=duel.equipment.decoyHealth(duel.team);
 if(dummyHp){
   const dummy=opponent('DecoyDummy',duel.wave,stage);
   Object.assign(dummy,{enemy:false,equipmentDecoy:true,grade:'common',imprints:{},hp:dummyHp,max:dummyHp,
     next:Infinity,position:{x:Math.min(groundPoint(ground.right,ground.back).x+110,$('actors').clientWidth-40),
       y:groundPoint(ground.right,ground.back+Math.random()*(ground.front-ground.back)).y}});
   duel.team.push(dummy);
   pulseEquipment('DecoyDummy');
 }
 paintTeam();
 drawBattleMounts(0);
 duel.equipment.open(duel.team);
 duel.cloneLab?.open();
 branchPrepareWave(duel.team,duel.foes,duel.wave,0,combatPosition);
 for(const unit of duel.team)if(unit.branchCopy)idlePose(unit.view.pic,fieldSpecies(unit),unit.view.facing);
 startFamilyEffects(duel.team,duel.foes,distance,lowerAttack);
 $('actors').dataset.weather=weatherAt(duel.team[0]??duel.foes[0],0)??'';
 if(duel.rockfall)pulseEquipment('Rockfall');
 notice('第 '+state.round+' 波 · '+foes.length+' 只敌方怪物');

 const actions=new Set(),animations=new Set(),waveEnded=Symbol();
 let actionError;
 duel.fieldSkills=createFieldSkills(duel,{
   summonWolves(owner,clock){
     const wolves=[-1,1].map(side=>{
       const wolf=opponent('Wolf',duel.wave,stage);
       Object.assign(wolf,{enemy:false,summonOwner:owner,next:clock,imprints:{},level:owner.level,grade:owner.grade,
         taken:0,absorbed:0,heal:0,kills:0,position:{x:combatPosition(owner).x+25,y:Math.max(ground.back,Math.min(ground.front,combatPosition(owner).y+side*20))}});
       attachStatusHooks(wolf);return wolf;
     });
     duel.team.push(...wolves);paintTeam(wolves);
   },
   position:combatPosition,shift:shiftByImprint,relocate:relocateSkillUnit,pushAt:pushSkillUnit,
   heal(unit,amount,clock,source,label){
     const healed=healBattleUnit(unit,Math.round(amount),clock,source,label);
     if(healed>0)showHealingAura(unit.view);
     return healed;
   },
   tick:dispatch,periodicDamage,inflict,sleep:sleepBattleUnit,confuse,clearStatus:clearNamedStatus,
   contact:nestContact,notifyStage:onBattleDebuff,interrupt:interruptFamilyCast,raiseSpeed,guardLine,
   drawZone:zone=>drawSkillZone($('actors'),zone),
   land(part){
     familySkillTarget(part);
     const result=landStrike(part);
     if(part.damageDealt>0&&part.target.hp>0){
       const pic=part.target.view.pic;
       pic.animate([{filter:reducedHit.matches?'brightness(1.22)':'brightness(2)'},{filter:'brightness(1)'}],150);
     }
     part.target.view.el.classList.toggle('down',part.target.hp===0);
     return result;
   },
   extraBasic(cast,target,clock){
     const part=cast.makeSkillPart(target,clock,{move:battleMoves(123)[0],accuracy:100,basic:true});
     if(!part.missed&&!part.immune){
       advancedAttackCast(part,duel.team,distance);
       landStrike(part);
       advancedAttackEnded(part,duel.team,duel.foes,distance,inBasicReach);
     }
   }
 });
 function wait(unit,ms,draw){
   return new Promise((resolve,reject)=>animations.add({unit,remaining:ms,ms,draw,resolve,reject}));
 }
 function startAction(unit,run){
   const owner=Symbol();
   if(unit)unit.performingAction=owner;
   const task=run((ms,draw)=>wait(unit,ms,draw)).catch(error=>{if(error!==waveEnded)actionError=error}).finally(()=>{
     if(unit?.performingAction===owner)unit.performingAction=false;
     actions.delete(task);
   });
   actions.add(task);
 }
 function dispatch(hit){
   if((hit.fieldCast||hit.skill&&!hit.campaignMove)&&hit.actor&&!hit.conditionTick&&!hit.seedTick)delete hit.actor.doomBurn;
   if(duel.banner?.triggered){pulseEquipment('CommandBanner');duel.banner.triggered=false}


   if((hit.target?.hp===0&&!hit.waterfall&&!hit.fieldCast)||(hit.actor?.hp===0&&!hit.conditionTick&&!hit.seedTick))return;

   for(const unit of duel.team){
     if(hit.clock>=unit.shieldUntil)unit.shield=0;
     if(hit.clock>=unit.brokenUntil)unit.brokenShield=0;
     if(hit.clock>=unit.flexibleUntil)unit.flexibleShield=0;
     if(hit.clock>=unit.clearUntil)unit.clearShield=0;
     if(hit.clock>=unit.foresightUntil)unit.foresightShield=0;
   }
   if(hit.spinHits){
     rememberEnemyAction(hit.actor);
     const actor=hit.actor;
     startAction(actor,wait=>playBerserkerSpin(actor,wait,
       ()=>actor.hp<=0||actor.statue||actor.stunUntil>duel.clock||actor.flinchUntil>duel.clock||actor.sleepUntil>duel.clock,
       ()=>{
         actor.nextSpin+=50*(pressureFactor(actor)-1);
         for(const part of hit.spinHits(duel.team,duel.clock)){
           if(!part.missed){
             landStrike(part);
             part.target.view.el.classList.toggle('down',part.target.hp===0);
           }
           // The spin applies its impulse after the separate damage attempt.
           if(part.target.hp>0&&!part.target.statue)startSpinKnockback(part.target,actor);
         }
         settleFirstAid();meter.refresh();infoPanel.refresh();
       }));
     return;
   }
   if(hit.summoner){
     const master=hit.summoner;rememberEnemyAction(master);
     master.summoning=true;
     startAction(master,wait=>playWolfSummon(master,wait,
       ()=>master.hp<=0||master.statue||master.stunUntil>duel.clock||master.flinchUntil>duel.clock||master.sleepUntil>duel.clock,()=>{
       master.summonRemaining+=50*(pressureFactor(master)-1);
       const origin=combatPosition(master),size=64,pixel=2.5;
       const jitter=Math.floor((Math.random()-.5)*(size/2)*.6)*pixel;
       const wolves=[1,2].map(n=>{
         const wolf=opponent('Wolf',duel.wave,stage);
         wolf.spawnClock=wolf.next=duel.clock;
         wolf.noBaseDamage=true;
         wolf.entering=true;
         wolf.position={x:origin.x+n*size*.8*pixel,
           y:Math.max(ground.back,Math.min(ground.front,origin.y+(n===1?jitter:-jitter)))};
         attachStatusHooks(wolf);
         return wolf;
       });
       duel.foes.push(...wolves);
       paintTeam(wolves);
       for(const wolf of wolves){
         drawEnemyWalk(wolf,0,-1);
         constrainEnemyPosition(wolf);
       }
     }).finally(()=>{master.summoning=false}));
     return;
   }
   if(hit.spring){
     const total=healSpringTick(duel,state.spring,hit.clock,duel.spring.ratio,unit=>showHealingAura(unit.view));
     if(total){
       spring.pulse();
       if(!duel.spring.triggered){duel.spring.triggered=true;pulseEquipment('HealingSpring')}
       meter.refresh();infoPanel.refresh();
     }
     return;
   }
   if(hit.cleansed){
     const names={burn:'灼伤',poison:'中毒',paralysis:'麻痹',confusion:'混乱',flinch:'畏缩'};
     notice(hit.unit.name+' · 蜕皮解除了'+names[hit.cleansed]);
   }
   if(hit.wait){
     hit.preparing?.view.el.classList.add('imprint-preparing');
     infoPanel.refresh();return;
   }
   if(hit.crossfire&&!hit.conditionTick)pulseEquipment('CrossfireFlare');
   if(hit.selfHit){
     landStrike(hit);settleFirstAid();
     const {el,pic}=hit.actor.view;
     el.classList.toggle('down',hit.actor.hp===0);
     meter.refresh();infoPanel.refresh();
     startAction(hit.actor,wait=>wait(180,t=>pic.style.setProperty('--hit-white',String(hit.base>0?(reducedHit.matches ? .22 : .85)*Math.max(0,1-t/160):0))).finally(()=>pic.style.removeProperty('--hit-white')));
     return;
   }
   if(hit.seedTick||hit.conditionTick){
     const {actor,target}=hit;
     const power=hit.conditionTick?hit.amount:periodicDamage(target,.03);
     const impact=hit.sacrifice?target.hp:target.statue||target.survivesUntil?0:
       hit.skillRecoil?power:absorbBattleDamage(hit,duel,power);
     const damage=Math.min(target.hp,impact);
     if(damage>0&&!hit.skillRecoil&&!hit.sacrifice)battleHitSound();
     if(hit.transferredWard)pulseEquipment('BrokenShield');
     const previousHp=target.hp;applyBattleDamage(target,damage,hit.clock);recoverFromEmber(target,hit.clock);familyHealthThresholds(target,previousHp,target.enemy?duel.foes:duel.team,hit.clock,distance);tryHeldBerry(target,target.enemy?duel.foes:duel.team,hit.clock,distance);if(!hit.sacrifice)protectWithHelm(target);
     recordImprintLife(target,hit.clock);
     applyRetreat(hit,previousHp);
     recordFirstAid(duel,target,previousHp);
     if(hit.bleedOwner){
       recordItemDamage(hit.bleedOwner,'锈蚀之刃',hit.outgoingDamage??impact);
       startBleedEffect(target,false);
     }
     if(hit.bleedOwner||hit.mushroom==='bleed'){target.bleedFlash=320;target.healthHint=2000}
     if(damage>0&&(hit.mushroom==='poison'||hit.condition==='poison')){
       target.poisonTickAt=hit.clock*100;
     }
     if(hit.allied&&actor)actor[hit.imprint?'imprintDamage':hit.seedTick||hit.skill?'special':'normal']+=damage;
     else if(!hit.allied){target.taken+=damage;target.absorbed+=hit.absorbed||0}
     if(hit.seedTick&&actor.hp>0&&!actor.statue){
       healBattleUnit(actor,damage,hit.clock,actor,'寄生种子');
       if(branchMove(actor,'trait')?.name==='传根'){
         const allies=actor.enemy?duel.foes:duel.team;
         const hurt=allies.filter(u=>u!==actor&&u.hp>0&&u.hp<u.max&&distance(actor,u)<=60).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
         if(hurt)branchHeal(actor,hurt,damage*.5,allies,hit.clock,combatPosition);
       }
     }
     settleFirstAid();if(impact>0){positionHealthHud(target.view);showDamage(target.view,impact,hit.allied,hit.seedTick||hit.skill)}
     if(target.hp===0){
       onBattleDeath(target,hit.clock,hit);
       if(hit.bleedOwner)recordKill(hit.bleedOwner);
       if(hit.allied&&actor){if(!hit.imprint)queueCrossfire(duel.flare,hit);creditDefeat(actor,hit.clock)}
       target.view.el.classList.add('down');
     }
     meter.refresh();infoPanel.refresh();return;
   }
   if(hit.expired){
     const u=hit.expired;u.hp=0;protectWithHelm(u);
     if(u.statue)delete u.survivesUntil;else{onBattleDeath(u,hit.clock);u.view.el.classList.add('down')}
     meter.refresh();infoPanel.refresh();return;
   }
   startAction(hit.actor,wait=>playStrike(hit,wait));
 }
 // All combatants and active actions share the original 60 Hz battle cadence.
 const stepMs=1000/60;
 const detour=createBattleDetour(duel,ground,$('actors').clientWidth);
 let last=performance.now(),carry=0;
 duel.clock=0;
 // Finish all action continuations before starting another simulation tick,
 // including ticks sharing one browser frame in fast-forward.
 const tickBoundary=new MessageChannel();
 function finishTick(){
   return new Promise(resolve=>{
     tickBoundary.port1.onmessage=resolve;
     tickBoundary.port2.postMessage(0);
   });
 }
 const suddenDeath=bossWave(state.round);
 const breach={...state,baseHP:state.hp,wave:{id:state.round},suddenDeathWave:suddenDeath,baseDamageBuffer:0,baseDamageTimer:0};
 let breached=false,damageBuffered=0,wipeMs=0,clearMs=0,clearVictory=false;
 let rushEligible=false,rushHeldMs=0;
 const fps=parseInt(localStorage.getItem('dugou.fps'),10);
 const frameInterval=[30,60,120].includes(fps)?1000/fps:0;
 battleClock: while(true){
   const now=await new Promise(requestAnimationFrame);
   if(now-last+.5<frameInterval)continue;
   if(document.hidden||panel.open||pause.active()){last=now;continue}
   const wallMs=Math.min(65,now-last);last=now;
   rushHeldMs=rushEligible?rushHeldMs+wallMs:0;
   const ramp=Math.min(1,Math.max(0,(rushHeldMs-1000)/500));
   const rate=clearMs>0?1:state.speed+(4-state.speed)*ramp*ramp*(3-2*ramp);
   carry+=wallMs*rate;
   while(carry>=stepMs){
     carry-=stepMs;
     let cursor=duel.clock;
     const deadline=cursor+stepMs/100;
     duel.clock=deadline;detour.begin();
     if(duel.endlessCombat){
       duel.endlessCombat.tick(stepMs/1000,duel.team,duel.foes);
       for(const u of duel.team)if(u.endlessSlow?.until<=deadline){u.speed=u.endlessSlow.speed;delete u.endlessSlow}
     }
     duel.equipment.movement(deadline,duel.team,duel.foes);
     duel.equipment.tick(deadline,duel.team,duel.foes,marsh?.pools??[],$('actors').clientWidth);
     advanceEquipmentStones(deadline);
     duel.equipmentPlayback.tick(deadline,duel.team,duel.foes);
     duel.lateEquipment.tick(duel.team,duel.foes,deadline,(unit,target,callbacks)=>{
       startAction(unit,wait=>playGaleSwing(unit,target,wait,callbacks,()=>duel));
     });
     if(marsh){
       marsh.draw(deadline);
       for(const unit of [...duel.team,...duel.foes]){
         if(unit.hp<=0||!unit.view)continue;
         unit.inMarsh=marsh.pools.some(p=>p.contains(combatPosition(unit)));
         unit.campaignMarsh=unit.id!=='Lizard Guard'&&marsh.pools.some(p=>
           p.contains(combatPosition(unit))&&(!duel.equipment.poolHardened(p,deadline)||unit.enemy));
       }
     }
     duel.encounter?.tick(deadline);duel.bossFx?.tick(deadline);
     breach.baseHP=state.hp;
     for(const foe of duel.foes)if(foe.id==='Orc Arch Shaman')advanceArchRage(foe,stepMs,deadline);
     for(const foe of duel.foes)if(foe.id==='Howl Orc')advanceHowl(foe,duel.team,stepMs,deadline,hit=>{
       rememberEnemyAction(foe);
       landStrike(hit);settleFirstAid();meter.refresh();infoPanel.refresh();
     },pressureFactor);
     for(const unit of duel.team)if(unit.hp>0&&unit.spinKnockback)advanceSpinKnockback(unit,stepMs,deadline);
     if(duel.team.some(u=>u.hp>0))advanceBattleWalk(stepMs);
     {
       let crossings=0;
       for(const unit of duel.foes){
         if(!unit.passThrough&&duel.team.some(a=>skillTargetable(a)&&campaignTargetAllowed(unit,a)))continue;
         if(unit.campaignCasting||unit.hp<=0||unit.entering||unit.performingAction||unit.summoning||unit.archCasting||unit.howling||unit.stunUntil>deadline||unit.sleepUntil>deadline||unit.flinchUntil>deadline||
            unit.rootedUntil>deadline||unit.escapeMotion||unit.retreatMotion||unit.meltUntil||unit.statue)continue;
         const step=enemyExitPath(unit,deadline);
         drawPursuit(step,stepMs);

         if(step.duration<=stepMs){
           unit.hp=0;unit.view.el.hidden=true;
           if(!unit.noBaseDamage)crossings++;
         }
       }
       if(crossings){
         breached=true;
         damageBuffered+=upgrades.applyBaseBreaches(breach,crossings).damageBuffered;
       }
     }
     advanceEnemyEntries(stepMs);
     if(breach.baseDamageTimer>0){
       breach.baseDamageTimer=Math.max(0,breach.baseDamageTimer-stepMs/1000);
       if(!breach.baseDamageTimer){
         breach.baseHP=Math.max(0,breach.baseHP-breach.baseDamageBuffer);
         breach.baseDamageBuffer=0;
       }
     }
     if(breach.baseHP!==state.hp){state.hp=breach.baseHP;fields.hp.textContent=state.hp}
     for(const unit of duel.team)advanceDeathPose(unit,stepMs);
     for(const unit of duel.foes)advanceDeathPose(unit,stepMs);
     advanceDamageNumbers(stepMs);
     advanceBattleEffects(stepMs,rate);
     while(true){
       const hit=nextStrike(duel.team,duel.foes,state.boost,duel.wave,traitDefinitions,duel.banner,duel.flare,cursor,duel.spring,duel.circle,shiftByImprint,deadline);
       if(!hit||hit.advance)break;
       cursor=hit.clock;
       dispatch(hit);
     }
     const frameAnimations=[...animations];
     for(const enemyPhase of [false,true]){
       if(enemyPhase){
         detour.beforeSpacing();
         spaceBattleUnits(duel.team,duel.foes,stepMs,deadline,ground,$('actors').clientWidth);
         detour.afterSpacing(stepMs);
       }
       let completedAnimation=false;
       for(const animation of frameAnimations){
         if(Boolean(animation.unit.enemy)!==enemyPhase)continue;
         animation.remaining=Math.max(0,animation.remaining-stepMs);
         if(animation.draw?.(animation.ms-animation.remaining)===true)animation.remaining=0;
         if(!animation.remaining){completedAnimation=true;animations.delete(animation);animation.resolve()}
       }
       if(completedAnimation)await finishTick();
     }
     for(const unit of [...duel.team,...duel.foes])if(unit.view){
       if(unit.enemy&&unit.campaignPose)drawCampaignCast(unit,deadline);
       drawForestPoison(unit,deadline);
       drawAbilityBoosts(unit,deadline);
     }
     drawBattleMounts(deadline);
     detour.present(stepMs);
     for(const unit of duel.foes)if(unit.hp>0&&!unit.entering)constrainEnemyPosition(unit);
     duel.axes?.advance(stepMs,duel.team);
     if(actionError)throw actionError;
     if(duel.imprintZones.length)updateImprintZones(deadline);
     branchPrepareWave(duel.team,duel.foes,duel.wave,deadline,combatPosition);
     duel.fieldSkills.advance(deadline);
     duel.cloneLab?.advance(deadline);
     for(const unit of duel.team)unit.view.pic.classList.toggle('leek-stance',standingCritBonus(unit,deadline)>0);
     duel.imprintPlayback.paintStates([...duel.team,...duel.foes],duel.imprintZones,deadline,leafSpeed,standingCritBonus,imprintValue);
     for(const unit of [...duel.team,...duel.foes])if(unit.view)positionHealthHud(unit.view);
     const enemiesCleared=!duel.rockfall&&!duel.equipmentPlayback.pending()&&!duel.encounter?.pending()&&!duel.imprintPlayback.pendingImpact()&&
       duel.foes.every(unit=>unit.hp<=0&&unit.deathElapsed===undefined);
     if(enemiesCleared&&!clearMs){
       clearVictory=breach.baseHP>breach.baseDamageBuffer&&(duel.team.some(u=>u.hp>0)||!breached);
     }
     clearMs=enemiesCleared?clearMs+stepMs:0;
     const alliesAlive=duel.team.some(unit=>unit.hp>0);
     rushEligible=!alliesAlive&&!suddenDeath&&!enemiesCleared&&
       !duel.equipmentPlayback.pending()&&!duel.equipmentStones?.length&&!duel.team.some(unit=>unit.projectileInFlight)&&!duel.imprintPlayback.pendingImpact(true);
     if(!rushEligible)rushHeldMs=0;
     const wipe=suddenDeath&&!enemiesCleared&&!alliesAlive;
     if(wipe&&!wipeMs)notice('全队倒下');
     wipeMs=wipe?wipeMs+stepMs:0;
     if(wipeMs+1e-7>=2500)breach.baseHP=0;
     if(clearMs+1e-7>=200||breach.baseHP<=0){
       duel.axes?.clear();
       for(const animation of animations)animation.reject(waveEnded);
       animations.clear();
       await Promise.all(actions);
       if(actionError)throw actionError;
       break battleClock;
     }
   }
 }
 duel.equipmentPlayback.clear();
 rewards.clearLoans();
 for(const shot of duel.equipmentStones??[])shot.layer.remove();
 duel.cloneLab?.clear();
 tickBoundary.port1.close();tickBoundary.port2.close();
 for(const wolf of duel.team.filter(u=>u.summonOwner))wolf.summonOwner.special+=wolf.normal+wolf.special;
 duel.team=duel.team.filter(u=>!u.summonOwner&&!u.equipmentDecoy&&!u.equipmentGolem);
 for(const [i,unit] of duel.team.entries()){
   finishHeldBerry(unit,duel.clock);
   state.heldBerries[i]=unit.heldBerry??null;
 }
 while(duel.imprintPlayback.active())await combatWait(32);
 for(const unit of duel.team){
   if(unit.statue){unit.statue.pose.release();delete unit.statue}
 }
 if(duel.bashes)for(const fx of duel.bashes)fx.element.remove();
 for(const foe of duel.foes)foe.howlFx?.element.remove();
 duel.brace.clear();
 state.hp=Math.max(0,breach.baseHP-breach.baseDamageBuffer);
 for(const flag of ['_earlyBaseShieldUsed','_comebackGuaranteedSpinUsed','_comebackGuaranteedSpinPending'])if(breach[flag])state[flag]=true;
 const won=state.hp>0&&clearVictory;
 state.coins+=duel.endlessCombat?.gold()??0;
 const battleSeconds=duel.clock/10;
 if(won){
   const extraGold=pickupGold(duel.team);
   if(extraGold){
     state.coins+=extraGold;money('gold',extraGold);
     while(duel.imprintPlayback.active())await combatWait(32);
   }
 }
 duel.imprintPlayback.clear();duel.weatherLayer?.clear();
 document.dispatchEvent(new CustomEvent('trainer-music',{detail:'stage'+stage+'.mp3'}));
 slotSound(won?'battleVictory':'battleDefeat');
 stoneRun?.native.end(won);
 if(won)stoneRun?.track({victories:1,gates:Number(bossWave(state.round))});
 state.lastBattle={wave:state.round,won,team:duel.team.map(battleReportRow)};
 state.damage+=state.lastBattle.team.reduce((sum,u)=>sum+totalBattleDamage(u),0);
 state.battles++;
 if(state.challenge){
   const log=state.challenge,deaths=duel.team.filter(u=>u.hp<=0).length;
   log.deaths+=deaths;if(state.round%10===5)log.judgeDeaths+=deaths;
   if(breach.baseDamageBuffer>0)log.baseHit=true;
   if(state.round===1)log.firstMembers=state.killRecords.map(r=>r.memberId);
 }
 for(const foe of duel.foes)(state.encounteredKinds??={})[foe.id]=true;
 let result;
 if(won){
   if(hasCore('CoinSack')){const saved=(state.coinSack||0)+sackDeposit;const payout=300*Math.floor(saved/300);state.coins+=payout;money('gold',payout);state.coinSack=saved%300}

   if(bossWave(state.round)&&upgrades.getGateRecoveryEnabled())state.hp=Math.min(6+upgrades.getBaseHPBonus(),state.hp+1);
   result='本波胜利';
 }else{
   result=suddenDeath?'全队倒下 · 基地失守':damageBuffered?'敌人突破 · 生命 −'+damageBuffered:'护盾抵挡了突破伤害';
 }
 sackDeposit=0;delete $('actors').dataset.weather;$('arena').style.removeProperty('--sunlight');$('field-rain').hidden=true;render();
 const losses=duel.team.filter(u=>u.hp<=0).length;
 const wavePay=won?100+Math.round(20-Math.min(20,battleSeconds))+Math.round(10*(1-Math.min(1,losses/3))):10;
 const crystals=1+(won?(state.round%10===0?5:state.round%5===0?3:0):0);
 state.crystals+=crystals;state.coins+=400+wavePay;
 const waveBonus=upgrades.waveGoldBonus({victory:won,gameOver:state.hp<1,battlefieldPresent:true});
 state.coins+=waveBonus;money('gold',400+wavePay+waveBonus);money('essence',crystals);
 result+=' · 金币 +'+(state.coins-openingCoins)+' · 水晶 +'+crystals;
 fields.hp.textContent=state.hp;
 duel.encounter?.close();duel.bossFx?.clear();
 marsh?.close();
 duel.fieldSkills.clear();
 notice(result);await combatWait(950);duel=null;$('arena').style.removeProperty('--sunlight');$('boss-health').hidden=true;
 state.done=state.hp<1||state.round===total;fighting=false;focusField(false);
 rewards.echo.battleEnd(state.round);battleCheckpoint=null;state.rewardPending={victory:won,result};store();finishWave()
}
function surrender(){
 if(leavingForResult)return;
 if(read(key,null)?.runId!==state.runId)return '当前存档已切换，请重新进入。';
 rewards.save();
 const end={...state,done:true,surrendered:true,rewardPending:{surrendered:true}};
 if(duel)end.lastBattle={wave:state.round,won:false,team:duel.team.filter(unit=>!unit.equipmentDecoy&&!unit.equipmentGolem).map(battleReportRow)};
 if(!write(key,end))return '结算保存失败，要重试投降吗？';
 leavingForResult=true;
 location.replace('./?stage='+stage+modeQuery+'&resume=1&result='+encodeURIComponent(state.runId));
}
function battleReportRow(unit){
 const {id,name,grade,normal,special,item,imprintDamage,taken,absorbed,heal,kills,healSources}=unit;
 return {id,name,grade,normal,special,item,imprintDamage,taken,absorbed,heal,kills,healSources,healTargets:healingTargets(unit),itemDamageBy:unit.itemDamageBy,killRecord:{...unit.killRecord}};
}
function finishSurrender(){
 if(params.get('result')!==state.runId){
   params.set('resume','1');params.set('result',state.runId);
   history.replaceState(null,'','?'+params);
 }
 if(state.rewardPending){
   try{
     const reward=settle(state,'surrender',blastCatalog);
     const final={...state,originite:(state.originite||0)+reward.amount};
     delete final.rewardPending;
     if(!write(key,final))throw Error();
     state.originite=final.originite;delete state.rewardPending;
   }catch{dialog('结算未保存',()=>choice('重试保存',finishSurrender));return}
   slotSound('battleDefeat');
 }
 dialog('已投降',()=>{
   line('投降波次',state.round);line('完成波次',state.battles);
   line('本局获得源石',state.originite||0);groupResultTotals();
   if(state.lastBattle){body.append(node('h3','第 '+state.lastBattle.wave+' 波伤害'));damageRows(state.lastBattle.team)}
   resultsActions();
 });
}
function groupResultTotals(){
 const totals=node('section');totals.className='result-totals';
 totals.setAttribute('aria-label','本局结算');
 totals.append(...body.querySelectorAll(':scope > .line'));
 body.append(totals);
}
function resultsActions(){
 const footer=node('div');footer.className='results-actions';
 choice('参考版公共榜',()=>location.assign('../selection.html?board='+(endless?'endless':difficulty)+'#stage-'+stage));
 choice('再来一局',()=>location.assign('./?stage='+stage+'&difficulty='+difficulty+'&machine='+state.machine+modeQuery)).classList.add('primary-choice');
 choice('永久升级',()=>location.assign('../upgrade.html'));
 choice('返回主页',()=>location.assign('../'));
 choice('返回关卡选择',exit);
 footer.append(...body.querySelectorAll(':scope > .battle-choice'));body.append(footer);
}
function endlessDoor(){
 showEndlessDoor(state,{dialog,choice,store,render,close:()=>panel.close(),core:coreScroll});
 if(state.endless.doorDepth){
   $('close').hidden=true;
   panel.addEventListener('close',()=>{$('close').hidden=false},{once:true});
 }
}
function finishWave(){
 const {result,victory}=state.rewardPending;
 let reward;
 try{reward=settle(state,victory,blastCatalog)}
 catch{dialog('结算未保存',()=>{choice('重试保存',()=>{finishWave()})});return}
 if(victory){
   const ids=[];
   if(state.hp===1)ids.push('ACH_CLOSE_CALL');
   if(state.team.filter((_,i)=>rankOfSpecies(spawnSpecies(i))>=3).length>=5)ids.push('ACH_FIVE_RANK3');
   if(state.team.length===1&&state.round>=5)ids.push('ACH_SOLO_WIN');
   if(state.round%10===0&&state.team.length&&state.grades.every(g=>g==='normal')){
     ids.push('ACH_NORMAL_ONLY_BOSS');if(state.team.length===1)ids.push('ACH_DAVID');
   }
   if(!endless&&state.done){
     const log=state.challenge;
     if(state.hp===1)ids.push('ACH_LAST_HEART');
     if(log){
       if(log.firstMembers.some(id=>state.killRecords.some(r=>r.memberId===id)))ids.push('ACH_LOYAL');
       if(difficulty>=2){
         if(!log.baseHit)ids.push('ACH_NO_BASE_DAMAGE');
         if(!log.deaths)ids.push('ACH_NO_DEATHS');
         if(!log.judgeDeaths)ids.push('ACH_JUDGE_CLEAN');
         if(!log.bought)ids.push('ACH_NO_SHOP');
         if(!log.assist)ids.push('ACH_NO_ASSIST');
         if(!log.evolved)ids.push('ACH_NO_RANK2');
       }
       if(difficulty===3&&state.team.length>=2){
         const kinds=new Set(state.team.map(reelFamily));
         if(kinds.size===1)ids.push('ACH_PURE_FACTION');
         if(kinds.size===state.team.length)ids.push('ACH_BABYLON');
       }
       if(difficulty===3&&log.maxUnits>0&&log.maxUnits<=3)ids.push('ACH_THREE_UNITS');
     }
   }
   if(ids.length)markAchievements(...ids);
 }else if(state.round===5)markAchievements('ACH_FIRST_JUDGEMENT_LOSS');
 if(endless&&victory){
   const bestKey='trainer.endless.best.'+stage;write(bestKey,Math.max(read(bestKey,0),state.round));
   endlessOnWaveEnd(endlessContext(state),state.round,true);

 }
 if(!endless&&state.done&&state.hp>0&&victory){
   const latest=read(medals,{});
   latest[difficulty]=Math.min(latest[difficulty]||Infinity,state.time||1);
   if(!write(medals,latest)){dialog('通关记录未保存',()=>choice('重试保存',finishWave));return}
 }
 state.gateWins=reward.gateWins;
 state.originite=(state.originite||0)+reward.amount;
 delete state.rewardPending;
 if(panel.open)panel.close();
 if(state.done){
   const cleared=state.hp>0&&victory;
   commit();dialog(cleared?'战斗胜利':'战斗结束',()=>{
     body.append(node('p',result));line('完成波次',state.battles);line('本局获得源石',state.originite);groupResultTotals();
     damageRows(state.lastBattle.team);resultsActions();
   });return;
 }
 stoneRun?.reopenAfterBoss(state.round,victory,total);
 luck.nextWave();
 delete state.waveLayout;delete state.waveLanes;delete state.nudgePreview;state.nudgeBonus=0;delete state.candleCol;delete state.reboundCol;delete state.sealSymbol;state.leafDiscount=false;state.pearlGold=0;state.round++;state.boost=false;state.waveSpins=0;state.nudged=false;if(!matchMedia('(prefers-reduced-motion:reduce)').matches)fields.waveNow.animate([{translate:'48px 0',scale:.55},{translate:'0 0',scale:1}],{duration:300,easing:'ease-out'});state.price=100;state.spins=6;state.goldClaimed=false;state.goldFree=false;state.restocks=2;commit();if(endless&&state.endless.doorDepth)endlessDoor();notice(result+'　／　第 '+state.round+' 波准备中'+(reward.amount?' · 待结算源石 +'+reward.amount:''))
}
function failedDeparture(error){
 blocked=true;render();
 dialog('无法进入战斗',()=>{
   body.append(node('p',error));
   if(error.includes('重试'))choice('重试出征',()=>location.reload());
   choice('返回关卡选择',exit);
 });
}
function saveNewRun(){
 if(orderId&&(!purchaseValid||!stoneRun||!stonePool.some(stone=>stone.key===order.key)||
   (read(key,null)?.runId??'')!==(resume?orderId:order.previous))){
   failedDeparture('出征选项已失效，请返回关卡选择');return;
 }
 if(previousRunToReplace){
   try{
     const prior=previousRunToReplace;
     if(prior.rewardPending)settle(prior,prior.surrendered?'surrender':prior.rewardPending.victory,blastCatalog);
     settle(prior,'replace',blastCatalog);
   }catch{
     dialog('旧存档结算未保存',()=>{choice('重试保存',saveNewRun);choice('返回关卡选择',exit)});
     return;
   }
   previousRunToReplace=null;
   if(panel.open)panel.close();
 }
 if(!endless&&!orderId&&stoneRun&&(!resume||state.pendingCarry)){
   const carried=state.pendingCarry??forestStoneStand(difficulty).carried;
   if(carried){
     state.pendingCarry=carried;
     if(!store()){failedDeparture('出征进度未保存，请重试');return}
     params.set('resume','1');history.replaceState(null,'','?'+params);
     if(!claimForestCarry(state.runId,carried)){failedDeparture('结转命运石未保存，请重试');return}
     stoneRun.addBought(carried);delete state.pendingCarry;
     if(!store()){failedDeparture('出征进度未保存，请重试');return}
   }
 }
 if(orderId){
   let error=purchaseForestStone(order.id,order.key,difficulty);
   if(!error){
     stoneRun.addBought(order.key);
     try{rewards.save();localStorage.setItem(key,JSON.stringify(state));}
     catch{error='出征进度未保存，请重试';}
   }
   if(error){failedDeparture(error);return}
   params.delete('stoneOrder');params.set('resume','1');history.replaceState(null,'','?'+params);
   try{sessionStorage.removeItem(stoneOrderKey)}catch{}
 }
 if(!commit()){failedDeparture('出征进度未保存，请重试');return}
 if(params.get('resume')!=='1'){
   params.set('resume','1');
   history.replaceState(history.state,'','?'+params+location.hash);
 }
 if(endless&&state.endless.doorDepth){endlessDoor();return}
 if(merc.state(state.round)?.candidates)openMerc();else if(pendingStonePick())openStonePick(pendingStonePick());else if(state.pendingHammer)resumeHammer();else if(state.pendingCopy)resumeCopy();else if(state.pendingNail)resumeNail();else if(state.boardQueue?.length)resumeBoardQueue();else if(!showRecruitBranches()&&(selection.active||!state.turns&&!selection.deferred))coreScroll();
}
function updateClock(){
 const now=performance.now();
 if(!document.hidden&&!panel.open&&!pause.active()&&!state.done&&!blocked)state.time+=(now-clock)/1000;
 clock=now;
}
let pausedAnimations=[];
const pause=createPauseMenu({
 settled:value=>board.classList.toggle('pause-paper-settled',value),
 elapsed:()=>{updateClock();return state.time||0},
 battleActive:()=>fighting,
 change(value){
   clock=performance.now();pauseSlotAudio(value);
   if(value){
     cancelDeploymentDrag?.();infoPanel.dismiss();slotHints.hide();bagHint.hidden=true;ownedItemInfo.hide(true);
     pausedAnimations=board.getAnimations({subtree:true}).filter(animation=>animation.playState==='running');
     for(const animation of pausedAnimations)animation.pause();
   }else{
     for(const animation of pausedAnimations)if(animation.playState==='paused')animation.play();
     pausedAnimations=[];
   }
 },
 surrender,
 restart(){
   location.replace('./?stage='+stage+'&difficulty='+difficulty+'&machine='+state.machine+modeQuery);
 },
 toMenu(){
   if(!store())return '进度未保存，请重试。';
   location.assign('../');
 }
});
window.addEventListener('pagehide',()=>{if(state.pendingHammer||state.pendingCopy||state.pendingNail)store()});
window.addEventListener('blur',()=>cancelDeploymentDrag?.());
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'){
   if(event.repeat){event.preventDefault();return}
   if(panel.open&&panel.matches('.stone-pick,.recruit-branch')){event.preventDefault();return}
   if(choosingEcho){event.preventDefault();choosingEcho=false;render();return}
   if(pause.active()){event.preventDefault();pause.escape();return}
   if(blocked||state.done||awaitingSettlement())return;
   event.preventDefault();
   if(panel.open&&$('panel-title').textContent==='确认吞噬'){panel.close();return}
   if(panel.open&&selection.active){selection.back();panel.close();commit();return}
   meter.close();pause.open();return;
 }
 if(event.defaultPrevented||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
    event.target.closest?.('input,textarea,select,[contenteditable="true"]')||pause.active()||blocked||state.done||awaitingSettlement())return;
 const inShop=panel.open&&panel.classList.contains('store'),inStone=panel.open&&panel.classList.contains('fate-panel');
 if(panel.open&&!inShop&&!inStone)return;
 if(panel.open&&event.code==='KeyC'){
   event.preventDefault();
   if(!event.repeat)atlas(event,panel.contains(document.activeElement)?document.activeElement:$('close'));
   return;
 }
 if(event.code==='Tab'||event.code==='KeyQ'){
   if(rolling||fighting||armedStone()||pendingStonePick()||event.code==='KeyQ'&&!stoneRun)return;
   if(choosingEcho){event.preventDefault();chooseEchoTarget(null);return}
   event.preventDefault();if(event.repeat)return;
   const section=event.code==='Tab'?(inShop?'battlefield':'shop'):(inStone?'battlefield':'stone');
   switchSection(section);return;
 }
 if(inShop&&event.code==='KeyR'){
   event.preventDefault();if(!event.repeat)body.querySelector('[data-shop-reroll]')?.click();return;
 }
 if(panel.open||event.repeat)return;
 if(['Space','Enter'].includes(event.code)&&event.target.closest?.('button,a,[tabindex]'))return;
 const id={Space:'handle',KeyS:'handle',KeyA:'portal',Enter:'ready',KeyD:'chart',KeyF:'speed',
   Digit1:'brake0',Digit2:blast&&!keys.blast.hidden?'blast':'brake1',Digit3:'brake2',KeyC:'dex'}[event.code];
 if(id&&!(armedStone()&&id!=='handle')&&!keys[id].disabled&&!keys[id].hidden){event.preventDefault();if(id==='chart')keys.chart.focus({preventScroll:true});keys[id].click()}
});
setInterval(updateClock,1000);
panel.addEventListener('contextmenu',event=>{
 if(panel.classList.contains('core-select'))event.preventDefault();
});
panel.addEventListener('cancel',event=>{
 if(panel.matches('.recruit-branch,.stone-pick')||state.endless?.doorDepth)event.preventDefault();
});
panel.addEventListener('close',()=>{
 if(panel.open)return;
 if(blocked){exit();return}
 if(previousRunToReplace){saveNewRun();return}
 if(state.rewardPending){if(state.surrendered)finishSurrender();else finishWave();return}
 if(selection.active){selection.back();store()}
 if(market.active)market.close();
 if(state.done)exit();
});
render();
if(blocked)dialog('无法进入战斗',()=>{body.append(node('p',resume?'这份关卡存档暂时无法读取。':'此关卡暂未开放。'));choice('返回关卡选择',exit)});
else if(state.surrendered)finishSurrender();else if(state.rewardPending)finishWave();else saveNewRun();

if(!blocked&&!state.done&&stage===1&&!endless)fieldGuide(board,state);

if(!blocked&&stage>1)campaignScenery($('arena'),stage,()=>({paused:pause.active()||panel.open,judgement:state.round%10===5}));
