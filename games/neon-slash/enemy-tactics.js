// Tactic IDs are independent of the two existing animation clips.
// Overrides add gameplay preparation/effects; source animation speed is intact.
export const TACTICS={
 pipe:[
  {id:'jab',clip:'attack1',cooldown:2.1,counter:'上下错开窄直击'},
  {id:'sweep',clip:'attack2',cooldown:3.6,prep:.18,counter:'退到钢管横扫距离外'},
  {id:'step-counter',clip:'attack1',name:'收势反击',cooldown:5.5,prep:.25,damage:14,counter:'打空后及时撤步，不贪后摇'}],
 dual:[
  {id:'cut',clip:'attack1',cooldown:3.8,counter:'在侧翼切入前变换纵深'},
  {id:'follow',clip:'attack2',cooldown:2.5,prep:.24,counter:'首刀后绕背或离开追斩线'},
  {id:'retreat-cut',clip:'attack2',name:'撤步反切',cooldown:5.5,prep:.3,retreat:55,range:205,counter:'诱出撤步，等反切落空再追'}],
 shield:[
  {id:'bash',clip:'attack1',cooldown:4,counter:'骗出盾推后攻击恢复段'},
  {id:'counter',clip:'attack2',cooldown:3.5,counter:'正面压盾后准备躲反击'},
  {id:'escort',clip:'attack1',name:'护卫盾击',cooldown:6,prep:.3,counter:'绕到护卫背后切后排'}],
 charger:[
  {id:'rush',clip:'attack1',cooldown:6,prep:.6,counter:'离开固定冲撞走廊'},
  {id:'punch',clip:'attack2',cooldown:3.4,counter:'诱出重拳后绕背'},
  {id:'intercept',clip:'attack1',name:'截路冲撞',cooldown:8,prep:.75,predict:.25,move:[.1,.4,230],damage:20,counter:'看到预测终点后变向'}],
 gunner:[
  {id:'shot',clip:'attack1',cooldown:2.8,prep:.15,counter:'瞄准锁定后上下移开'},
  {id:'suppression',clip:'attack2',name:'三通道压制',cooldown:5.8,damage:9,spreadLanes:[-36,0,36],counter:'三条轨迹是压制，利用空隙接近'},
  {id:'retreat-shot',clip:'attack1',name:'撤步点射',cooldown:6.5,prep:.4,retreat:70,counter:'追近逼退，抓住随后的装填停火'}],
 drone:[
  {id:'fan',clip:'attack1',cooldown:3.8,damage:8,fanAngle:.15,counter:'躲进三条固定射线的间隙'},
  {id:'pulse',clip:'attack2',cooldown:7,prep:.2,lock:.65,counter:'实线锁定后移出脉冲线'},
  {id:'mark',clip:'attack2',name:'协同标记',kind:'mark',times:[1.13],cooldown:9,lock:.65,counter:'离开标记点，或打断标记者'}],
 hammer:[
  {id:'sweep',clip:'attack1',cooldown:3.2,counter:'重锤空挥后恢复较长'},
  {id:'slam',clip:'attack2',cooldown:6,lane:46,counter:'离开窄纵深震地区域'},
  {id:'ground-wave',clip:'attack2',name:'单向地裂波',kind:'wave',cooldown:7.5,prep:.35,times:[.47],range:430,speed:310,lane:23,damage:20,counter:'上下避线或跳过地波'}],
 bomber:[
  {id:'grenade',clip:'attack1',cooldown:4,radius:90,fuse:.55,counter:'落点锁定后离开圆圈'},
  {id:'scatter',clip:'attack2',name:'双区散布',cooldown:8,offsets:[-150,150],radius:70,fuse:.6,counter:'利用两区之间的安全缺口'},
  {id:'mine',clip:'attack2',name:'撤路感应雷',kind:'mine',cooldown:7,flight:.8,fuse:.6,radius:75,damage:18,predict:.35,counter:'绕开琥珀色雷区，触发后仍有0.55秒撤离'}],
 hook:[
  {id:'sweep',clip:'attack1',cooldown:2.8,counter:'贴身绕背避开钩刃'},
  {id:'pull',clip:'attack2',cooldown:5,prep:.15,pull:105,counter:'避开锁定钩线，钩空后可追打'},
  {id:'snare',clip:'attack2',name:'绊行链钩',cooldown:7,prep:.35,pull:0,slow:.8,damage:10,counter:'躲开橙色虚线，命中只短暂减速不拉拽'}],
 repair:[
  {id:'wrench',clip:'attack1',cooldown:2.6,counter:'诱出扳手后攻击恢复段'},
  {id:'repair',clip:'attack2',cooldown:7,heal:.04,counter:'优先打断绿线维修，不会恢复敌人韧性'},
  {id:'barrier',clip:'attack2',name:'应急护盾',kind:'barrier',times:[.65],cooldown:10,shield:.08,counter:'护盾有限且4秒消失，不恢复破韧'}],
};
export function tacticProfile(type,id,base){
 const tactic=TACTICS[type]?.find(t=>t.id===id);if(!tactic)return null;
 return {...base.attacks[Number(tactic.clip.at(-1))-1],...tactic};
}
export function tacticalState(e){
 if(e.tactical?.version!==2)e.tactical={version:2,state:'approach',cooldowns:{},last:null,repeats:0,queueAge:0,turn:0,guardDelay:.2,recover:0,shots:0,missed:false,flankSide:e.id%2?1:-1};
 return e.tactical;
}
export function tacticSnapshot(e){
 const clean=tacticalState({id:e.id}),saved=e.tactical?.cooldowns??{};
 for(const tactic of TACTICS[e.type]??[])if(Number.isFinite(saved[tactic.id]))clean.cooldowns[tactic.id]=Math.max(0,Math.min(60,saved[tactic.id]));
 return clean;
}
export function tickTacticalState(e,dt){
 const s=tacticalState(e);for(const id of Object.keys(s.cooldowns))s.cooldowns[id]=Math.max(0,(Number.isFinite(s.cooldowns[id])?s.cooldowns[id]:0)-dt);
 for(const field of ['recover','turn','guardDelay','hitMemory','reload'])s[field]=Math.max(0,(s[field]??0)-dt);
 for(const field of ['barrierTime','repairLock'])e[field]=Math.max(0,(e[field]??0)-dt);
 if(!e.barrierTime)e.barrier=0;
}
export const tacticReady=(e,id)=>(tacticalState(e).cooldowns[id]??0)<=0;
export function chooseTactic(b,e,cfg){
 const s=tacticalState(e),dx=Math.abs(b.x-e.x),dy=Math.abs(b.y-e.y),motion=b.mobDirector?.motion??{vx:0,vy:0,still:0},moving=Math.hypot(motion.vx,motion.vy)>60;
 let candidates=[];
 const add=(id,score,condition=true,target=null)=>{if(condition&&tacticReady(e,id))candidates.push({id,score,target});};
 if(e.type==='pipe'){add('jab',5,dx<176&&dy<27);add('sweep',dy>26?9:3,dx<190&&dy<48);add('step-counter',11,!!b.action&&b.action.id==='basic'&&b.action.recovering&&dx<176&&dy<28);}
 if(e.type==='dual'){add('cut',7,dx<178&&dy<25);add('retreat-cut',10,dx<115&&dy<24&&(e.hp<e.maxHP*.55||!!b.action));}
 if(e.type==='shield'){add('bash',5,dx<158&&dy<30);add('counter',10,dx<190&&dy<32&&s.hitMemory>0);add('escort',8,dx<180&&dy<30&&!!s.coverId);}
 if(e.type==='charger'){add('rush',6,dx>225&&dx<440&&dy<25);add('punch',7,dx<160&&dy<32);add('intercept',9,dx>240&&dx<420&&dy<24&&Math.abs(motion.vx)>100);}
 if(e.type==='gunner'){add('shot',moving?5:8,dx>240&&dx<640&&dy<110);add('suppression',moving?9:4,dx>290&&dx<620&&dy<80);add('retreat-shot',10,dx>160&&dx<270&&dy<75);}
 if(e.type==='drone'){add('fan',moving?9:5,dx>210&&dx<570&&dy<90);add('pulse',10,dx>260&&dx<590&&motion.still>.7&&dy<85);add('mark',8,dx>280&&dx<590&&b.living.some(a=>a.type==='gunner')&&!b.enemyMark);}
 if(e.type==='hammer'){add('sweep',7,dx<190&&dy<34);add('slam',9,dx>140&&dx<255&&dy<45);add('ground-wave',10,dx>245&&dx<440&&dy<26);}
 if(e.type==='bomber'){add('grenade',moving?5:9,dx>280&&dx<650);add('scatter',8,dx>380&&dx<640&&dy<70&&motion.still>.6);add('mine',10,dx>300&&dx<620&&moving);}
 if(e.type==='hook'){add('sweep',6,dx<185&&dy<35);add('pull',8,dx>240&&dx<410&&dy<38);add('snare',10,dx>245&&dx<410&&dy<38&&Math.abs(motion.vx)>100);}
 if(e.type==='repair'){
  add('wrench',12,dx<145&&dy<30);
  const reserved=a=>b.living.some(other=>other!==e&&other.ai?.targetId===a.id&&['repair','barrier'].includes(other.ai?.tactic));
  const allies=b.living.filter(a=>a!==e&&!a.boss&&Math.hypot(a.x-e.x,(a.y-e.y)*2)<650&&!reserved(a)&&!(a.repairLock>0));
  const injured=allies.filter(a=>a.hp<a.maxHP*.8).sort((a,z)=>a.hp/a.maxHP-z.hp/z.maxHP)[0];
  const protect=allies.filter(a=>!a.barrier&&['shield','hammer','charger'].includes(a.type)).sort((a,z)=>Math.abs(a.x-b.x)-Math.abs(z.x-b.x))[0];
  s.supportId=(injured??protect)?.id??null;
  const near=a=>a&&Math.hypot(a.x-e.x,(a.y-e.y)*2)<230;
  add('repair',injured?.hp<injured?.maxHP*.55?14:9,dx>210&&near(injured),injured);
  add('barrier',6,dx>250&&!injured&&near(protect),protect);
 }
 const alternatives=candidates.filter(c=>c.id!==s.last);if(s.repeats>=2&&alternatives.length)candidates=alternatives;
 return candidates.sort((a,z)=>z.score-a.score)[0]??null;
}
