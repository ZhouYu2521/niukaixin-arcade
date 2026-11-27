import {nearestDoor,toggleDoor} from './environment.js';
import {CombatAudio} from './combat-audio.js?v=audio-settings-1';
import {MusicAudio} from './music-audio.js?v=boss-bgm-after-entry-1';
import {createAudioSettingsUI} from './audio-settings-ui.js?v=audio-settings-1';
import {playerDeathLocked,deathDialogReady,playerDeathView} from './player-death.js?v=death-reverse3-slash-hit-slow-1';
import {loadingGame} from './meteor-slash/loading.js?v=6';
import {ActiveRunClock,recordedSeconds,formatRunTime} from './run-clock.js?v=20261023-share-2';
import {victorySummary,loadPosterAssets,drawVictoryPoster,canvasPNG} from './victory-poster.js?v=20261023-poster-redesign-3';
import {encounterActors} from './enemy-encounters.js?v=enemy-spread3-enemy-free-roam2-parry-dash2-entry-hit1-jump-energy3-parry-priority2-heavy-startup70-1-minion-poise-minus1-1-eye-cross3';
import {ACTIVE,PASSIVE,OWN,HOTKEYS,BY_ID,SCENE_ORDER} from './data.js?v=heavy-recovery-1-20261023-basic-no-slide-5-stop-basic-6-run-j-dash-10-parry-dash2-jump-energy3-parry-priority2-heavy-startup70-1-minion-poise-minus1-1-eye-cross3-jump-hover-16-basic-finish-29-skill-priority-31-dash-cd-05-37-dash-no-cd-39';
import {Progression,xpRequired,LEVEL_GROWTH} from './progression.js?v=20261023-level-attributes-1-share-2-parry-dash2-jump-energy3-dash-no-cd-39';
import {Battle} from './combat-system.js?v=hit-feedback-short-1-heavy-recovery-1-multi-target-hit-timing-1-combat-audio-1-20261023-enemy-entrance-roster-6-stop-basic-6-fixed-cadence-7-level-attributes-1-subtle-step-9-run-j-dash-10-share-2-four-hit-stop-11-startup-cache-12-player-impact17-tiequan-campaign1-enemy-spread3-enemy-free-roam2-parry-dash2-entry-hit1-jump-energy3-parry-priority2-heavy-startup70-1-minion-poise-minus1-1-eye-cross3-death-reverse3-run-coast-15-parry-feedback1-jump-hover-16-parry-impact-17-basic-projectile-1-chapter-one-world-18-slash-hit-slow-1-basic-melee-fix-20-melee-reaction-1-melee-reaction-2-all-chapters-free-1-pursuit-1-corner-hit-1-first-hand-align-25-first-hand-lower-26-first-hand-lower-26-stall-28-basic-finish-29-attack-pacing-30-skill-priority-31-hurt-screen-32-offscreen-reentry-33-basic-speed-30-34-region-trigger-34-dash-cd-05-37-turn-flicker-35-boss-poise20-38-quiet-navigation-40-dash-no-cd-39';
import {Renderer,image as preloadImage} from './renderer.js?v=heavy-recovery-1-20261023-enemy-entrance-roster-6-poise-b-1-fixed-cadence-7-subtle-step-9-four-hit-stop-11-startup-cache-12-player-impact17-tiequan-campaign1-enemy-spread3-enemy-free-roam2-parry-dash2-entry-hit1-jump-energy3-parry-priority2-heavy-startup70-1-minion-poise-minus1-1-eye-cross3-ground-scratch-13-ground-blue-14-death-reverse3-parry-feedback1-jump-hover-16-parry-impact-17-basic-projectile-1-chapter-one-world-18-melee-reaction-1-clean-hud-21-enemy-location-guide-22-task-guide-23-edge-guide-only-24-corner-hit-1-first-hand-align-25-first-hand-lower-26-first-hand-lower-26-no-zone-line-27-basic-finish-29-attack-pacing-30-hurt-screen-32-enemy-hd-1-basic-speed-30-34-region-trigger-34-boss-hd-1-original-lighting-36-boss-poise20-38-low-health-39';
import {MovementInput} from './movement-input.js?v=run-coast-15';
import {getScene} from './scene-levels.js';
const $=id=>document.getElementById(id),keys=new Set(),SAVE='neon-slash-campaign-v1',CHAPTERS=['霓虹街区','暖色重工业区','杀入内城','决战赤鬼'];
const movement=new MovementInput(keys),runClock=new ActiveRunClock();
function syncRunClock(now=performance.now()){if(battle)runClock.sync(battle.run,now,ready&&!loading&&!unhandled&&!renderer?.entry&&battle.run.mode==='playing'&&!playerDeathLocked(battle)&&!document.hidden);}
let battle,renderer,icons={},atlas={},lastLevel=1,ready=false,loading=true,last=0,hudClock=0,saveClock=0,lastMode='',lastLoadout='',lastPassive='',toastTimer,saveAvailable=true,saveReadFailed=false,fromOpening=false,unhandled=false;
const combatAudio=new CombatAudio(),musicAudio=new MusicAudio({createAudio:()=>$('bgm-player')});let soundBusy=false,audioPaused=false;
let audioStorage;try{audioStorage=localStorage;}catch{}
const audioSettings=createAudioSettingsUI({effects:combatAudio,music:musicAudio,storage:audioStorage,
 onOpen:()=>{audioPaused=!!battle&&battle.run.mode==='playing'&&!playerDeathLocked(battle);if(audioPaused)pause();clearInput();},
 onClose:()=>{if(audioPaused&&battle?.run.mode==='paused')pause();audioPaused=false;}
});
// Audio is enabled by default. Unlock on the first interaction permitted by
// the browser, including New Game / Continue, without a second sound click.
function wakeCombatAudio(event){
 if(event.target?.closest?.('#sound'))return;
 // Music uses its own player; a music error must never silence combat effects.
 if(musicAudio.enabled&&musicAudio.volume>0)musicAudio.unlock().catch(error=>{console.warn('背景音乐激活失败',error);});
 if(!combatAudio.enabled||combatAudio.volume<=0||combatAudio.ctx?.state==='running'&&combatAudio.bank.size===30)return;
 combatAudio.unlock().catch(error=>{console.warn('音频激活失败',error);});
}
window.addEventListener('pointerdown',wakeCombatAudio,{capture:true});
window.addEventListener('keydown',wakeCombatAudio,{capture:true});
const formatTime=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function clearInput(){movement.clear();if(battle)battle.stopRunning();}
function performAction(id){
 if(renderer?.entry||playerDeathLocked(battle))return false;const started=battle.trigger(id,movement.sample());if(started)movement.cancelRun();return started;
}
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400);}

function readSave(){saveReadFailed=false;try{const data=localStorage.getItem(SAVE);if(!data)return null;const saved=Battle.restore(JSON.parse(data),atlas);saveReadFailed=!saved;return saved;}catch{saveReadFailed=true;return null;}}
function save(){syncRunClock();if(!ready||loading||battle.run.mode==='title')return;try{localStorage.setItem(SAVE,JSON.stringify(battle.save()));$('save-status').textContent='已自动保存 · '+formatRunTime(recordedSeconds(battle.run));}catch{saveAvailable=false;$('save-status').textContent='浏览器存储不可用，当前仅保留本页进度';}}
const chapterActors=()=>encounterActors(battle.stageIndex,battle.enemies.map(e=>e.type));
async function loadStage({entrance=false,initial=false}={}){
 loading=true;combatAudio.stopAll();syncRunClock();clearInput();if(!initial)loadingGame.begin();
 let sceneProgress=0,actorProgress=0;const base=initial ? .28 : 0,report=()=>loadingGame.setProgress(base+(1-base)*.98*(sceneProgress*.5+actorProgress*.5));
 try{await Promise.all([renderer.loadScene(battle.run.scene,(a,b)=>{sceneProgress=b?a/b:1;report();}),renderer.loadActors(chapterActors(),(a,b)=>{actorProgress=b?a/b:1;report();})]);if(entrance)renderer.startEntry(battle);$('game').classList.toggle('is-entering',!!renderer.entry);ready=true;loading=false;lastLevel=battle.run.level;loadingGame.finish();last=performance.now();lastMode='';lastLoadout='';lastPassive='';updateHUD(true);renderer.draw(battle);}
 catch(e){console.error(e);loadingGame.fail(()=>loadStage({entrance}));}
}

function pause(){if(!ready||loading)return;if(battle.run.mode==='playing'){if(playerDeathLocked(battle))return;battle.run.mode='paused';combatAudio.stopAll();clearInput();save();}else if(battle.run.mode==='paused'){battle.run.mode='playing';$('canvas').focus({preventScroll:true});}updateHUD(true);}
function resetRun(){$('save-warning').hidden=true;battle=new Battle(new Progression(),atlas);battle.run.mode='playing';combatAudio.stopAll();loadStage({entrance:true}).then(()=>{save();$('canvas').focus({preventScroll:true});});}
function startNew(){if(!ready||loading)return;resetRun();}
async function continueRun(){const saved=readSave();if(!saved){toast('存档不可读取，请开始新战役');$('continue-game').hidden=true;return;}battle=saved;await loadStage();if(battle.run.mode==='paused')battle.run.mode='playing';updateHUD(true);$('canvas').focus({preventScroll:true});}
function watchOpening(startAfter=false){fromOpening=startAfter;combatAudio.stopAll();clearInput();$('opening-screen').hidden=false;$('opening-frame').src='opening/index.html';if(battle.run.mode==='playing'){battle.run.mode='paused';save();}}
function closeOpening(){const start=fromOpening;fromOpening=false;$('opening-screen').hidden=true;$('opening-frame').src='about:blank';if(start)startNew();else updateHUD(true);}
function icon(name){return icons[name]??icons['飞翔斩']??'';}
function skillButton(def,key,level,own=false){const b=document.createElement('button');b.className='skill-button';b.dataset.action=def.id;b.title=`${def.name}${level?' · '+level+'级':''}：${def.description}`;b.setAttribute('aria-label',`${def.name}，${key}键${level?'，'+level+'级':''}`);b.innerHTML=`<img src="${icon(def.name)}" alt=""><span class="skill-info"><b>${def.name}</b><small>${own?'自有技能':['I','II','III'][level-1]+' / '+(level===3?'MAX':'III')}</small></span><kbd>${key.toUpperCase()}</kbd><span class="cooldown-mask" hidden></span><span class="cooldown-number" hidden></span>`;
 const trigger=()=>{if(performAction(def.id)){updateHUD(true);}$('canvas').focus({preventScroll:true});};
 if(def.id==='chargedSlash'){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);trigger();};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>battle.releaseCharge();}else b.onclick=trigger;
 return b;
}
function loadout(){const r=battle.run,signature=JSON.stringify(r.actives);if(signature!==lastLoadout){lastLoadout=signature;$('own-skills').replaceChildren(...OWN.map(d=>skillButton(d,d.key,null,true)));$('active-skills').replaceChildren();$('in-game-actives').replaceChildren();const entries=Object.entries(r.actives);if(!entries.length)$('active-skills').innerHTML='<div class="empty-loadout"><span>＋</span> 暂无额外主动技能</div>';entries.forEach(([id,n],i)=>{$('active-skills').append(skillButton(BY_ID[id],HOTKEYS[i],n));$('in-game-actives').append(skillButton(BY_ID[id],HOTKEYS[i],n));});$('active-count').textContent=entries.length+' / 11';}
 for(const button of document.querySelectorAll('.skill-button')){const id=button.dataset.action,cd=r.cooldowns[id]??0,def=BY_ID[id],max=def?.cooldown??ACTIVE.find(x=>x.id===id)?.cooldown??4;button.classList.toggle('cooling',cd>.05);button.querySelector('.cooldown-mask').hidden=cd<=.05;button.querySelector('.cooldown-mask').style.height=Math.min(100,cd/max*100)+'%';button.querySelector('.cooldown-number').hidden=cd<=.05;button.querySelector('.cooldown-number').textContent=cd.toFixed(1);button.disabled=r.mode!=='playing'||playerDeathLocked(battle)||!!battle.reaction||!!renderer.entry;}
 const passiveSignature=JSON.stringify(r.passives);if(passiveSignature!==lastPassive){lastPassive=passiveSignature;const entries=Object.entries(r.passives);$('passives').replaceChildren();if(!entries.length)$('passives').innerHTML='<p class="empty">尚未安装模块<br><span>升级自动增加基础属性。</span></p>';for(const [id,n]of entries){const d=BY_ID[id],div=document.createElement('div');div.className='passive';div.title=d.description;div.innerHTML=`<img src="${icon(d.name)}" alt=""><div><b>${d.name}</b><small>${id==='health'?'最大生命 +'+(100*n):id==='power'?'攻击力 +'+(20*n):id==='warrior'?'正面减伤 '+Math.min(80,n*20)+'%':'效果叠加生效'}</small></div><span>×${n}</span>`;$('passives').append(div);}$('passive-total').textContent=entries.reduce((a,[,n])=>a+n,0)+' 层';}
}
function results(){const r=battle.run;return `<div><b>${r.level}</b><span>等级</span></div><div><b>${r.kills}</b><span>击杀</span></div><div><b>${r.bestCombo}</b><span>最高连击</span></div><div><b>${formatRunTime(recordedSeconds(r))}</b><span>作战时间</span></div>`;}
function updateHUD(force=false){if(!battle)return;syncRunClock();const r=battle.run,s=r.stats(),scene=getScene(r.scene),stage=battle.stageIndex;
 if(r.level>lastLevel&&!loading){const gained=r.level-lastLevel;toast(`LV. ${r.level} · 攻击 +${gained*LEVEL_GROWTH.attack} · 生命上限 +${gained*LEVEL_GROWTH.maxHP}`);combatAudio.play('level',{force:true});save();}lastLevel=r.level;
 $('chapter-name').textContent=scene.chapter+' · '+scene.district;$('chapter-label').textContent=`CHAPTER ${String(Math.floor(stage/4)+1).padStart(2,'0')} / SECTOR ${String(stage%4+1).padStart(2,'0')}`;$('scene-name').replaceChildren(document.createTextNode(scene.name+' '));const sub=document.createElement('small');sub.textContent=scene.heading;$('scene-name').append(sub);document.title='霓虹斩击 · '+scene.name;
 const energy=Math.max(0,Math.min(100,r.energy??100));$('energy-text').textContent=Math.floor(energy)+' / 100';$('energy-bar').style.width=energy+'%';$('energy-track').setAttribute('aria-valuenow',String(Math.floor(energy)));$('energy-track').classList.toggle('low',energy<20);$('touch-jump').classList.toggle('low-energy',energy<20);$('touch-jump').title=energy<20?'能量不足 · 起跳需要20点':'喷气跳跃 · 消耗20能量';
 $('hp-text').textContent=Math.ceil(r.hp)+' / '+s.maxHP;$('hp-bar').style.width=Math.max(0,r.hp/s.maxHP*100)+'%';$('level-hud').textContent='LV. '+String(r.level).padStart(2,'0');$('xp-level').textContent='LV. '+String(r.level).padStart(2,'0');$('xp-caption').textContent='经验 '+r.xp+' / '+xpRequired(r.level);$('xp-bar').style.width=r.xp/xpRequired(r.level)*100+'%';$('timer').textContent=formatRunTime(recordedSeconds(r));$('revival-hud').textContent='复活机会 '+(r.revives?'○ 0':'● 1');$('revival-panel').textContent=r.revives?'复活已使用 · 再次失败重置游戏':'全战役共用 1 次复活';
 $('combo').hidden=r.combo<2;$('combo-count').textContent=r.combo;$('combo-bonus').textContent=r.stacks('combo')?'攻击 +'+r.combo*r.stacks('combo'):'';$('status').textContent={title:'等待出击',playing:'战斗中',paused:'已暂停',dead:r.revives?'战役结束':'等待复活',won:'战役完成'}[r.mode]??'接入中';$('panel-level').innerHTML=String(r.level).padStart(2,'0')+'<small>LEVEL</small>';$('pilot-state').textContent=battle.reaction?'受击硬直 / 动作已中断':battle.action?.id==='dash'?'机体在线 / 冲刺攻击中':battle.running?'机体在线 / 跑步中':r.buff>0?'核心暴气 '+r.buff.toFixed(1)+'s':r.charged?'核心充能已就绪':r.mode==='playing'?'机体在线 / 作战中':'成长数据已同步';

 if(renderer.entry)$('status').textContent='入场中 · '+(renderer.entryView?.label??'聚焦入口');
 const stats=[['生命值',Math.ceil(r.hp)+'<small>/ '+s.maxHP+'</small>'],['攻击力',Math.round(s.attack*s.buffAttack)],['敌军击破',r.kills],['累计伤害',Math.round(r.damageDealt).toLocaleString()],['移动速度',Math.round(s.speed*(battle.running?1.7:1))+'<small>px/s</small>'],['动画速度',s.animation.toFixed(1)+'<small>×</small>'],['正面减伤',Math.round(s.frontReduction*100)+'<small>%</small>'],['最高连击',r.bestCombo]];$('stats').innerHTML=stats.map(([name,value])=>`<div class="stat"><span>${name}</span><b>${value}</b></div>`).join('');
 $('wave-route').innerHTML=Array.from({length:6},(_,i)=>`<span class="wave-segment ${battle.regionEncounters?(battle.regionEncounters.cleared[i]?'done':battle.regionEncounters.activated[i]?'active':''):(i<r.wave?'done':i===r.wave?'active':'')}"></span>`).join('');$('stage-progress').textContent=(battle.regionEncounters?battle.regionEncounters.cleared.filter(Boolean).length:r.wave)+' / 6';$('campaign-progress').textContent=String(stage+1).padStart(2,'0')+' / 16';$('chapters').innerHTML=CHAPTERS.map((name,i)=>`<div class="chapter-item ${Math.floor(stage/4)===i?'current':Math.floor(stage/4)>i?'complete':''}"><i>${Math.floor(stage/4)>i?'✓':i+1}</i><span>${name}</span><b>${i===Math.floor(stage/4)?(stage%4+1)+'/4':i<Math.floor(stage/4)?'4/4':'锁定'}</b></div>`).join('');
 if(battle.eventLog.length)$('event-log').innerHTML=battle.eventLog.slice(-3).reverse().map(e=>`<p><time>${formatTime(e.time)}</time>${e.text}</p>`).join('');loadout();
 if(r.mode!==lastMode||force){lastMode=r.mode;for(const [id,mode]of [['title-screen','title'],['pause-screen','paused'],['death-screen','dead'],['victory-screen','won']])$(id).hidden=r.mode!==mode||(mode==='dead'&&!deathDialogReady(battle));
  $('pause-button').setAttribute('aria-label',r.mode==='paused'?'继续游戏':'暂停游戏');$('pause-button').textContent=r.mode==='paused'?'▷':'Ⅱ';
  if(r.mode==='dead'){clearInput();const canRevive=r.revives<1;$('revive').hidden=!canRevive;$('death-title').textContent=canRevive?'信号，尚未熄灭。':'这一次，刀锋已尽。';$('death-note').textContent=canRevive?'本局还有一次满血复活机会。':'唯一复活机会已使用。本局结束，需要重置游戏。';$('death-rule').textContent=canRevive?'复活时倒放起身、逐渐恢复色彩；起身后恢复操作并获得 3 秒保护。':'重置后回到第一关，仅保留初始自有技能。';$('death-stats').innerHTML=results();save();}
  if(r.mode==='won'){$('victory-stats').innerHTML=results();save();ensureVictoryPoster();}
 }
 $('canvas').dataset.entry=String(!!renderer.entry);$('canvas').dataset.entryTime=renderer.entry?.elapsed.toFixed(3)??'';$('canvas').dataset.entryPhase=renderer.entryView?.label??'';
 $('death-screen').hidden=!deathDialogReady(battle);const life=playerDeathView(battle);$('canvas').dataset.lifePhase=life.phase;$('canvas').dataset.grayscale=life.grayscale.toFixed(3);if(life.phase==='falling'){$('status').textContent='机体倒地中';$('pilot-state').textContent='机体失联 / 正在倒地';}else if(life.phase==='rising'){$('status').textContent='机体重启中';$('pilot-state').textContent='机体重启 / 正在起身';}
 $('canvas').dataset.action=battle.action?.id??'';$('canvas').dataset.running=String(!!battle.running);$('canvas').dataset.reaction=battle.reaction?.id??'';$('canvas').dataset.mode=r.mode;$('canvas').dataset.level=r.level;$('canvas').dataset.xp=r.xp;$('canvas').dataset.hp=r.hp.toFixed(1);$('canvas').dataset.kills=r.kills;$('canvas').dataset.wave=r.wave;$('canvas').dataset.scene=r.scene;$('canvas').dataset.playerX=battle.x.toFixed(1);$('canvas').dataset.revives=r.revives;
}
async function nextScene(){if(loading)return;syncRunClock();const next=battle.nextScene();if(!next)return;clearInput();if(next==='won'){updateHUD(true);return;}await loadStage();save();}
function interactScenery(){
 if(battle.action||battle.reaction||battle.jump>5||renderer.entry)return;
 if(battle.interactScenery()){save();updateHUD(true);return;}
 const door=nearestDoor(battle.x,155,renderer.env.doors);
 if(door&&Math.abs(battle.y-(door.y+door.h))<145&&!renderer.entranceDoorState?.has(door.id)){
  const to=toggleDoor(renderer.env,door);if(battle.chapterWorld)battle.chapterWorld.doorTargets[door.id]=to;
  toast(door.label+(to?' · 正在打开':' · 正在关闭'));save();return;
 }
 if(battle.clear&&battle.x>=11700)nextScene();
}
const ownKeys={j:'basic',k:'heavyStrike',l:'dash',i:'shieldParry'};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea,select'))return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(audioSettings.open){if(key==='Escape'){e.preventDefault();audioSettings.close();}return;}
 if($('help-dialog').open){if(key==='Escape'){e.preventDefault();closeHelp();}return;}
 if(!ready||loading||!$('opening-screen').hidden)return;
 if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Shift',' ','e','j','k','l','i','p','Escape',...HOTKEYS].includes(key))e.preventDefault();
 if((key==='p'||key==='Escape')&&!e.repeat){pause();return;}
 if(battle.run.mode!=='playing'||playerDeathLocked(battle))return;if(renderer.entry){clearInput();return;}if(!battle.action&&!battle.reaction)movement.press(key,performance.now(),e.repeat);else movement.cancelRun();keys.add(key);
 if(key==='e'&&!e.repeat)interactScenery();
 if(ownKeys[key]&&(!e.repeat||key==='j'&&battle.action?.id==='flyingSlash')){const action=ownKeys[key];performAction(action);}
 if(HOTKEYS.includes(key)&&!e.repeat){const id=Object.keys(battle.run.actives)[HOTKEYS.indexOf(key)];if(id){if(!performAction(id)&&battle.run.cooldowns[id]>0)toast(BY_ID[id].name+' · 冷却 '+battle.run.cooldowns[id].toFixed(1)+'s');}}
});
window.addEventListener('keyup',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;movement.release(key);const id=Object.keys(battle?.run.actives??{})[HOTKEYS.indexOf(key)];if(id==='chargedSlash')battle.releaseCharge();});
window.addEventListener('blur',()=>{clearInput();if(battle?.run.mode==='playing')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicAudio.setActive(false);clearInput();if(document.hidden&&battle?.run.mode==='playing')pause();});
window.addEventListener('pagehide',()=>{musicAudio.setActive(false);save();});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===$('opening-frame').contentWindow&&e.data?.type==='neon-start')closeOpening();});
document.querySelectorAll('[data-move]').forEach(button=>{button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(battle?.run.mode==='playing'&&!battle.action&&!battle.reaction)movement.press(button.dataset.move);else movement.cancelRun();keys.add(button.dataset.move);};button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>movement.release(button.dataset.move);});
document.querySelectorAll('.touch-attacks [data-action]').forEach(button=>{button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(battle)performAction(button.dataset.action);if(button.dataset.action==='basic')keys.add('j');};button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>keys.delete('j');});
$('touch-interact').onpointerdown=e=>{e.preventDefault();if(battle?.run.mode==='playing')interactScenery();};
$('touch-jump').onpointerdown=e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);keys.add(' ');};$('touch-jump').onpointerup=$('touch-jump').onpointercancel=$('touch-jump').onlostpointercapture=()=>keys.delete(' ');
$('new-game').onclick=()=>watchOpening(true);$('continue-game').onclick=continueRun;$('watch-opening').onclick=()=>watchOpening(false);$('skip-opening').onclick=closeOpening;$('resume').onclick=pause;$('pause-button').onclick=pause;
$('to-title').onclick=()=>{combatAudio.stopAll();save();battle.run.mode='title';$('continue-game').hidden=!readSave();updateHUD(true);};
$('revive').onclick=()=>{if(battle.revive()){clearInput();save();updateHUD(true);$('canvas').focus({preventScroll:true});}};
$('restart').onclick=$('play-again').onclick=startNew;
let helpPaused=false;
$('help').onclick=()=>{helpPaused=battle?.run.mode==='playing';if(helpPaused)pause();$('help-dialog').showModal();};
function closeHelp(){$('help-dialog').close();if(helpPaused&&battle.run.mode==='paused')pause();helpPaused=false;}
$('close-help').onclick=$('close-help-bottom').onclick=closeHelp;$('help-dialog').addEventListener('cancel',e=>{e.preventDefault();closeHelp();});
$('sound').onclick=async()=>{
 if(soundBusy)return;soundBusy=true;
 try{audioSettings.toggleMute();if(!audioSettings.settings.muted){if(battle){battle.audioEvents=[];battle.parryAudioEvents=[];}wakeCombatAudio({});}}
 finally{soundBusy=false;}
};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen();}catch{toast('当前浏览器不支持全屏，可使用浏览器全屏功能');}};
function frame(now){musicAudio.setBattle(battle,{entryPlaying:!!renderer?.entry});musicAudio.setActive(ready&&!loading&&!document.hidden&&$('opening-screen').hidden&&(battle?.run.mode==='playing'||audioSettings.open));syncRunClock(now);const dt=Math.max(0,Math.min((now-last)/1000||0,1/20));last=now;
 if(ready&&!loading&&!unhandled){
  try{if(battle.run.mode==='dead'&&!document.hidden&&!$('help-dialog').open)battle.step(dt);if(battle.run.mode==='playing'){
   movement.tick(dt);const input={...movement.sample(),jump:keys.has(' ')};
   const lifeLocked=playerDeathLocked(battle);if(lifeLocked)clearInput();if(renderer.entry){clearInput();renderer.stepEntry(dt);}else if(!lifeLocked||!document.hidden&&!$('help-dialog').open)battle.step(dt,input);if(lifeLocked)clearInput();syncRunClock(now);if(battle.action||battle.reaction||battle.run.mode!=='playing')movement.cancelRun();renderer.update(dt*(battle.worldTimeScale??1));
  }
  combatAudio.update(battle,{active:battle.run.mode==='playing'&&!playerDeathLocked(battle)&&!renderer.entry&&!document.hidden});$('game').classList.toggle('is-entering',!!renderer.entry);renderer.draw(battle);hudClock+=dt;saveClock+=dt;if(hudClock>.1||battle.run.mode!==lastMode){hudClock=0;updateHUD();}if(saveClock>2){saveClock=0;save();}if(battle.notify.length)toast(battle.notify.splice(0).at(-1));
  }catch(e){unhandled=true;combatAudio.stopAll();console.error(e);battle.run.mode='paused';save();loadingGame.fail(()=>location.reload());}
 }
 requestAnimationFrame(frame);
}

let posterRun=null,posterTask=null,posterURL=null;
async function ensureVictoryPoster(){
 const run=battle.run;if(run.mode!=='won')return false;
 if(posterRun===run&&posterTask)return posterTask;
 posterRun=run;const summary=victorySummary(run);
 if(posterURL){URL.revokeObjectURL(posterURL);posterURL=null;}
 $('victory-poster').hidden=true;$('download-poster').disabled=true;$('poster-status').textContent='正在制作高清通关海报…';
 posterTask=(async()=>{try{
  const assets=await loadPosterAssets(summary,icons),canvas=document.createElement('canvas');drawVictoryPoster(canvas.getContext('2d'),summary,assets);const blob=await canvasPNG(canvas);
  if(battle.run!==run)return false;
  posterURL=URL.createObjectURL(blob);$('victory-poster').src=posterURL;$('poster-full').src=posterURL;$('victory-poster').hidden=false;$('download-poster').disabled=false;$('poster-status').textContent=canvas.width+' × '+canvas.height+' · 高清 PNG · 暂停时间已排除';return true;
 }catch(error){if(battle.run===run){$('poster-status').textContent='海报生成失败，点击放大预览重试';posterTask=null;}console.warn(error.message);return false;}})();return posterTask;
}
async function viewVictoryPoster(){if(await ensureVictoryPoster())$('poster-dialog').showModal();}
$('view-poster').onclick=$('victory-poster').onclick=viewVictoryPoster;
$('close-poster').onclick=()=>$('poster-dialog').close();
$('download-poster').onclick=async()=>{if(!await ensureVictoryPoster())return;const link=document.createElement('a');link.href=posterURL;link.download='霓虹斩击-通关-'+formatRunTime(recordedSeconds(battle.run)).replaceAll(':','-')+'.png';link.click();};

async function initialize(){try{
 await loadingGame.ready;
 let metadataDone=0;
 [atlas,icons]=await Promise.all(['enemy-atlas.json?v=tiequan-campaign1-enemy-spread3-enemy-free-roam2','icons.json'].map(p=>fetch(p).then(r=>{if(!r.ok)throw Error('数据加载失败');return r.json();}).then(data=>{loadingGame.setProgress(++metadataDone*.02);return data;})));
 // Restore before loading stage assets or updating the HUD. A refresh must never
 // replace the campaign with the temporary title-screen battle.
 const saved=readSave();battle=saved??new Battle(new Progression(),atlas);
 if(saved&&battle.run.mode==='playing')battle.run.mode='paused';
 $('continue-game').hidden=!saved||saved.run.mode==='dead'&&saved.run.revives>=1;
 $('save-warning').hidden=!saveReadFailed;
 if(saveReadFailed)$('save-warning').textContent='存档暂时无法读取，原存档已保留。可刷新重试，或开始新的战役。';
 renderer=new Renderer($('canvas'),atlas);
 let heroDone=0,heroTotal=31,iconDone=0;
 const iconPaths=[...new Set(Object.values(icons))],reportHero=()=>loadingGame.setProgress(.04+.24*(heroDone+iconDone)/(heroTotal+iconPaths.length));
 await Promise.all([renderer.loadHero((a,b)=>{heroDone=a;heroTotal=b;reportHero();}),Promise.all(iconPaths.map(async p=>{await preloadImage(p);iconDone++;reportHero();}))]);
 await loadStage({initial:true});
 const entryURL = new URL(location.href);
 const fromArcade = entryURL.searchParams.get('intro') === '1';
 if (fromArcade) {
   entryURL.searchParams.delete('intro');
   history.replaceState(history.state, '', entryURL);
 }
 if (ready && ((!saved && !saveReadFailed) || fromArcade)) watchOpening(!saved && !saveReadFailed);
 requestAnimationFrame(frame);
 }catch(e){console.error(e);loadingGame.fail(()=>location.reload());}}
initialize();
