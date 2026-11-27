/* The economy is independent of the canvas so purchases, migration and rewards can be verified. */
(() => {
  'use strict';
  // Endgame prices are calibrated against complete rounds of at most 180 seconds.
  const TEN_PULL_PRICE=300000,HUNDRED_PULL_PRICE=TEN_PULL_PRICE*10,ROUND_LIMIT=180;
  const FEATURES=Object.freeze({boss:false});
  const skillEnabled=id=>id!=='boss'||FEATURES.boss;
  const PACKS = [
    { name: '森林秘境', rarity: '基础', hp: 3, reward: 3, color: '#c6e58a', dark: '#354d29', label: 'FOREST ARCHIVE' },
    { name: '深海回响', rarity: '稀有', hp: 14, reward: 4, color: '#a9cce3', dark: '#294957', label: 'DEEP BLUE' },
    { name: '日曜传说', rarity: '传说', hp: 70, reward: 6, color: '#efc17d', dark: '#6c492c', label: 'SOLAR LEGEND' }
  ];
  const REGIONS = [
    { name: '林间工坊', subtitle: '从第一刀开始', threshold: 0, type: 0 },
    { name: '深海遗迹', subtitle: '更厚的封印，更丰厚的回报', threshold: 160, type: 1 },
    { name: '日曜神殿', subtitle: '向传说挥刀', threshold: 3200, type: 2 }
  ];
  const LEGACY_SKILLS = [
    { id: 'sharp', name: '开锋', description: '一切刀法的起点。提升每次划击的基础伤害。', base: 6, growth: 1.42, max: 100, icon: 'blade', row: 0, col: 1, requires: [] },
    { id: 'heavy', name: '重斩', description: '每级让刀伤再提高 18%，乘算生效。', base: 24, growth: 1.65, max: 30, icon: 'heavy', row: 1, col: 0, requires: [['sharp', 2]] },
    { id: 'focus', name: '蓄势', description: '每级减少 1 点爆发所需刀势，最多减少 8 点。', base: 18, growth: 1.7, max: 8, icon: 'focus', row: 1, col: 1, requires: [['sharp', 1]] },
    { id: 'value', name: '寻宝', description: '每级让卡包金币收益提高 20%，乘算生效。', base: 14, growth: 1.5, max: 100, icon: 'coin', row: 1, col: 2, requires: [['sharp', 1]] },
    { id: 'cleave', name: '横扫', description: '划中卡包时，对附近 140 像素内的卡包造成每级 12% 的溅射伤害。', base: 90, growth: 2, max: 5, icon: 'cleave', row: 2, col: 0, requires: [['heavy', 2]] },
    { id: 'fervor', name: '狂热', description: '每级延长刀势爆发 0.6 秒。', base: 90, growth: 1.8, max: 10, icon: 'sun', row: 2, col: 1, requires: [['focus', 2]] },
    { id: 'supply', name: '抛包术', description: '加快卡包上抛，让一刀划过更多目标。', base: 18, growth: 1.6, max: 30, icon: 'supply', row: 2, col: 2, requires: [['value', 1]] },
    { id: 'execute', name: '斩尽', description: '划击或溅射后，剩余血量低于每级 4% 时直接击破，最多 20%。', base: 420, growth: 2.2, max: 5, icon: 'blade', row: 3, col: 0, requires: [['cleave', 1]] },
    { id: 'burst', name: '破极', description: '每级增加 0.3 倍刀势爆发伤害。', base: 400, growth: 1.85, max: 10, icon: 'burst', row: 3, col: 1, requires: [['fervor', 2]] },
    { id: 'fortune', name: '连金', description: '连续击破时，每级额外获得 10% 金币。', base: 240, growth: 1.8, max: 20, icon: 'orbit', row: 3, col: 2, requires: [['supply', 2]] }
  ];
  const PREVIOUS_BALANCE={supply:{base:18,growth:1.55,max:40},range:{base:24,growth:1.6,max:20},spirit:{base:30,growth:1.65,max:30},infinite:{base:60,growth:1.7,max:20},boss:{base:150,growth:1.8,max:20}};
  const SKILLS = [
    {"id":"time","name":"游戏时间","description":"每级增加 1.5 秒，满级基础时长 150 秒；加时后每局最多 180 秒，下局生效。","base":6,"growth":1.4,"max":60,"icon":"focus","row":0,"col":0,"requires":[]},
    {"id":"capacity","name":"能量上限","description":"每级增加 20 点能量上限。","base":12,"growth":1.5,"max":20,"icon":"focus","row":0,"col":1,"requires":[["time",1]]},
    {"id":"recharge","name":"能量恢复速度","description":"每级增加每秒 5 点恢复速度。","base":18,"growth":1.55,"max":20,"icon":"focus","row":0,"col":2,"requires":[["capacity",1]]},
    {"id":"infinite","name":"无限能量持续时间","description":"每级延长无限能量 1 秒，需先解锁无限能量模式。","base":40,"growth":1.6,"max":10,"icon":"burst","row":0,"col":3,"requires":[["infiniteUnlock",1]]},
    {"id":"value","name":"卡包的价值","description":"首级金币价值提升20%，后续平缓成长，满级为3倍。","base":14,"growth":1.5,"max":100,"icon":"coin","row":0,"col":4,"requires":[["time",1]]},
    {"id":"tenPull","drawCount":10,"name":"10连抽","description":"可无限重复购买，每次必得 10 张随机卡，立即入库。品质随当前阶位、卡包天赋与幸运变化。终局金币兑换，固定价格，不随购买次数涨价。重复卡按现有合成与兑换规则处理。","base":TEN_PULL_PRICE,"growth":1,"max":1000000000000,"repeatable":true,"icon":"sun","row":5,"col":6,"requires":[["goldEvent",5]]},
    {"id":"hundredPull","drawCount":100,"name":"100连抽","description":"可无限重复购买，每次必得 100 张随机卡，立即入库并打开结算页。价格为十连抽的 10 倍，不随购买次数涨价；品质与重复卡处理沿用现有规则。","base":HUNDRED_PULL_PRICE,"growth":1,"max":1000000000000,"repeatable":true,"icon":"sun","row":6,"col":6,"requires":[["tenPull",1]]},
    {"id":"goldEvent","name":"点包成金","description":"每 8 秒判定一次，20%～60% 概率触发，持续 6 秒。场上与期间新出的卡包变为闪光金包，金币提高至 2.4～4 倍；未出精灵卡时，高额珠宝档由 3% 提升至 15%～35%。金包保留加成直到打开。","base":180,"growth":1.8,"max":5,"icon":"coin","row":4,"col":5,"requires":[["value",3]]},
    {"id":"spirit","name":"开出精灵卡概率","description":"按卡包档位计算，每级增加 15% 基础出卡率加成；基础部分上限 10%，幸运另计。新手也正常抽卡，未抽中才累计保底。","base":24,"growth":1.4,"max":12,"icon":"sun","row":1,"col":0,"requires":[["value",2]]},
    {"id":"sharp","name":"刀的伤害","description":"提高基础刀伤，收藏加成继续生效。","base":6,"growth":1.42,"max":100,"icon":"blade","row":1,"col":1,"requires":[["time",1]]},
    {"id":"range","name":"刀的范围","description":"每级增加游戏区域短边 1% 的刀口半径。","base":18,"growth":1.6,"max":10,"icon":"cleave","row":1,"col":2,"requires":[["sharp",2]]},
    {"id":"supply","name":"发卡包的速度","description":"每级额外增加每秒 0.6 次发包，首级约 0.84 秒一次，满级约 0.15 秒一次。","base":18,"growth":1.65,"max":10,"icon":"supply","row":1,"col":3,"requires":[["time",1]]},
    {"id":"packBurst","name":"多包连发","description":"每次发包独立判定，每级增加 8 个百分点，最高 80%。首级触发时连发 2 包，随等级增加，9 级起固定连发 10 包。","base":45,"growth":1.5,"max":10,"icon":"supply","row":2,"col":5,"requires":[["supply",2]]},
    {"id":"packRain","name":"卡包雨","description":"每 5 秒判定一次，首级 20% 概率触发，之后每级增加 10 个百分点，最高 60%。持续 4 秒从上方密集落包，每阵最多投放 240～400 包，受同屏空位限制。","base":150,"growth":1.8,"max":5,"icon":"supply","row":3,"col":5,"requires":[["packBurst",3]]},
    {"id":"boss","name":"出现Boss的概率","description":"每级增加 1 个百分点，上限 10%，每局最多一次。","base":60,"growth":1.65,"max":10,"icon":"heavy","row":1,"col":4,"requires":[["supply",2],["sharp",2]]},
    {"id":"pack2","name":"2级卡包出现概率","description":"每级增加 4 个百分点，上限 40%。","base":30,"growth":1.5,"max":10,"icon":"supply","row":2,"col":0,"requires":[["supply",1]]},
    {"id":"pack3","name":"3级卡包出现概率","description":"每级增加 2.5 个百分点，上限 25%。","base":90,"growth":1.6,"max":10,"icon":"supply","row":2,"col":1,"requires":[["pack2",2]]},
    {"id":"pack4","name":"4级卡包出现概率","description":"每级增加 1.5 个百分点，上限 15%。","base":240,"growth":1.7,"max":10,"icon":"sun","row":2,"col":2,"requires":[["pack3",2]]},
    {"id":"pack5","name":"5级卡包出现概率","description":"每级增加 1 个百分点，上限 10%。","base":600,"growth":1.8,"max":10,"icon":"sun","row":2,"col":3,"requires":[["pack4",2],["spirit",2]]},
    {"id":"fallSlow","name":"卡包速度减慢","description":"每级降低基础下落速度 10 个百分点，上限 60%。","base":25,"growth":1.65,"max":6,"icon":"focus","row":2,"col":4,"requires":[["supply",1]]},
    {"id":"cardGain","name":"多卡开包","description":"学习后，成功出卡时有概率开出多张。每级概率增加 5 个百分点；张数上限随等级增加，单包最多 5 张。触发时随机开出 2 张到当前上限。","base":50,"growth":1.65,"max":10,"icon":"supply","row":3,"col":0,"requires":[["value",1]]},
    {"id":"shinyUnlock","name":"出现异色精灵","description":"解锁游戏中的异色精灵，初始出现概率 1%。","base":100,"growth":1,"max":1,"icon":"sun","row":3,"col":1,"requires":[["spirit",1]]},
    {"id":"shinyChance","name":"异色精灵概率提升","description":"解锁异色后，每级增加 1 个百分点，上限 10%。","base":120,"growth":1.7,"max":9,"icon":"sun","row":3,"col":2,"requires":[["shinyUnlock",1]]},
    {"id":"luck","name":"幸运值提升","description":"每级增加 1 点幸运：出卡率增加 0.1 个百分点，并提高高品质权重。","base":80,"growth":1.6,"max":20,"icon":"orbit","row":3,"col":3,"requires":[["cardGain",1]]},
    {"id":"infiniteUnlock","name":"解锁无限能量","description":"积满 20 点刀势触发无限能量，初始持续 2 秒。","base":60,"growth":1,"max":1,"icon":"burst","row":3,"col":4,"requires":[["capacity",2],["recharge",2]]},
    {"id":"experience","name":"卡牌战斗经验提升","description":"战斗获得卡牌时，每级增加 10% 成长经验，不改变持有数量。","base":80,"growth":1.6,"max":20,"icon":"focus","row":4,"col":0,"requires":[["cardGain",1]]}
  ];
  const CARDS = [
    { name: '萌芽之刃', type: 0, effect: 'damage', step: .12, description: '刀伤', symbol: 'blade' },
    { name: '林间宝藏', type: 0, effect: 'gold', step: .08, description: '金币收益', symbol: 'coin' },
    { name: '潮汐飞刃', type: 1, effect: 'damage', step: .15, description: '刀伤', symbol: 'cleave' },
    { name: '深海秘藏', type: 1, effect: 'gold', step: .14, description: '金币收益', symbol: 'orbit' },
    { name: '日曜锋芒', type: 2, effect: 'damage', step: .25, description: '刀伤', symbol: 'sun' },
    { name: '永动之环', type: 2, effect: 'energyGain', step: .15, description: '刀势积攒', symbol: 'orbit' }
  ];
  const QUALITIES=Object.freeze([
    {name:'普通',color:'#a9b9bd',chance:.6},{name:'罕见',color:'#74caa0',chance:.25},
    {name:'稀有',color:'#83bddf',chance:.1},{name:'史诗',color:'#d09dbf',chance:.035},
    {name:'传说',color:'#edc36f',chance:.013},{name:'远古',color:'#ed9b8b',chance:.002}
  ].map(q=>Object.freeze(q)));
  function qualityRow(s,index){
    const total=integer(s.cards?.[index]),raw=s.cardQualitySchema===1?s.cardQualities?.[index]:null,row=QUALITIES.map((_,q)=>integer(raw?.[q]));
    let left=total;for(let q=0;q<row.length;q++){row[q]=Math.min(row[q],left);left-=row[q];}
    // Old cards already had a material (0..5); keep it instead of duplicating ownership.
    row[Math.min(5,index)]+=left;return row;
  }
  const SHINY_CHANCE=.01;
  function shinyRow(s,index){const row=qualityRow(s,index);return row.map((count,q)=>Math.min(count,integer(s.cardShinyCounts?.[index]?.[q])));}
  function variantRow(s,index,shiny=false){const row=qualityRow(s,index),colors=shinyRow(s,index);return shiny?colors:row.map((n,q)=>n-colors[q]);}
  function collectionEntry(s,index,shiny=false){
    const row=variantRow(s,index,shiny);let quality=0;
    for(let q=row.length-1;q>=0;q--)if(row[q]>0){quality=q;break;}
    return {quality,count:row[quality],total:integer(s.cards?.[index]),isNew:row.some((_,q)=>isCardNew(s,index,q,shiny))};
  }
  function variantKey(index,quality,shiny=false){return Number.isInteger(index)&&index>=0&&index<CARDS.length&&Number.isInteger(quality)&&quality>=0&&quality<QUALITIES.length?index+':'+quality+':'+(shiny?'1':'0'):null;}
  function isCardNew(s,index,quality,shiny=false){const key=variantKey(index,quality,shiny);return key!==null&&variantRow(s,index,shiny)[quality]>0&&s.newCards?.[key]===true;}
  function newCardEntries(s){const entries=[];for(let i=0;i<CARDS.length;i++)for(let q=0;q<QUALITIES.length;q++)for(const shiny of [false,true])if(isCardNew(s,i,q,shiny))entries.push({index:i,quality:q,shiny});return entries;}
  function markCardSeen(s,index,quality,shiny=false){if(!isCardNew(s,index,quality,shiny))return false;delete s.newCards[variantKey(index,quality,shiny)];return true;}
  function syncNewCards(s,raw){s.newCards={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return;for(let i=0;i<CARDS.length;i++)for(let q=0;q<QUALITIES.length;q++)for(const shiny of [false,true]){const key=variantKey(i,q,shiny);if(raw[key]===true&&variantRow(s,i,shiny)[q]>0)s.newCards[key]=true;}}
  function syncQualities(s){s.cardQualities=CARDS.map((_,i)=>qualityRow(s,i));s.cardQualitySchema=1;s.cardShinyCounts=CARDS.map((_,i)=>shinyRow(s,i));}
  function shinyCopies(count,random,chance=SHINY_CHANCE){if(chance<=0)return 0;if(count<=4096){let n=0;for(let k=0;k<count;k++)if(random()<chance)n++;return n;}const z=Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,random())))*Math.cos(2*Math.PI*random());return Math.max(0,Math.min(count,Math.round(count*chance+Math.sqrt(count*chance*(1-chance))*z)));}

  function sampleQuality(random=Math.random){let roll=Math.max(0,Math.min(.999999999,Number(random())||0));for(let q=0;q<QUALITIES.length;q++){roll-=QUALITIES[q].chance;if(roll<0)return q;}return 5;}
  function distributeQualities(count,random){
    const row=QUALITIES.map(()=>0);if(count<=4096){for(let n=0;n<count;n++)row[sampleQuality(random)]++;return row;}
    let left=count,probability=1;for(let q=0;q<5;q++){const chance=QUALITIES[q].chance/probability,u=Math.max(Number.EPSILON,random()),v=random(),z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);row[q]=Math.max(0,Math.min(left,Math.round(left*chance+Math.sqrt(left*chance*(1-chance))*z)));left-=row[q];probability-=QUALITIES[q].chance;}row[5]=left;return row;
  }
  const BLADE = Object.freeze({ capacity: 100, costPerUnit: 20, rechargePerSecond: 25, rechargeDelay: .65, restartAt: 30 });
  const bladeTravel = (dx, dy, width, height) =>
    [dx, dy, width, height].every(Number.isFinite) && width > 0 && height > 0 ? Math.hypot(dx / width, dy / height) : 0;
  const freshBlade = (capacity=BLADE.capacity) => ({ energy: capacity, exhausted: false, idle: 0 });
  function spendBlade(blade, distance, infinite=false) {
    if(infinite&&Number.isFinite(distance)&&distance>0)return 1;
    if (!Number.isFinite(distance) || distance <= 0) return 0;
    // Return damage strength; low energy never shortens or blocks the blade path.
    const needed = distance * BLADE.costPerUnit, strength = blade.exhausted || blade.energy + 1e-8 < needed ? .1 : 1;
    blade.energy = Math.max(0, blade.energy - needed); blade.idle = 0;
    if (blade.energy <= 1e-8) { blade.energy = 0; blade.exhausted = true; }
    return strength;
  }
  function rechargeBlade(blade, seconds, capacity=BLADE.capacity, rate=BLADE.rechargePerSecond) {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    const previous = blade.idle; blade.idle += seconds;
    const charging = Math.max(0, blade.idle - BLADE.rechargeDelay) - Math.max(0, previous - BLADE.rechargeDelay);
    blade.energy = Math.min(capacity, blade.energy + charging * rate);
    if (blade.exhausted && blade.energy >= BLADE.restartAt) blade.exhausted = false;
  }
  const SAVE_KEY = 'pack-slasher.incremental.v2', LEGACY_KEY = 'pack-slasher.collection.v1';
  const MAX_COUNT = 1e12, MAX_MONEY = 1e12, ROUND_BONUS_LIMIT=30;
  const integer = (n, fallback = 0, max = MAX_COUNT) => Number.isSafeInteger(n) && n >= 0 ? Math.min(n, max) : fallback;
  const number = (n, fallback = 0) => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_MONEY) : fallback;
  const sum = items => items.reduce((a, b) => a + b, 0);
  const emptyRunHarvest=()=>({coins:0,qualities:QUALITIES.map(()=>0),loot:[],progress:{},opened:0,hits:0,bestCombo:0,seconds:0,completed:false,presented:false,tracking:1});
  const validRunCard=id=>globalThis.PackDeckRules?PackDeckRules.CARDS.some(c=>c.id===id):/^legacy-[0-5]$/.test(id||'');
  function cleanRunHarvest(raw){
    const result={...emptyRunHarvest(),coins:number(raw?.coins),qualities:QUALITIES.map((_,q)=>integer(raw?.qualities?.[q])),opened:integer(raw?.opened),hits:integer(raw?.hits),bestCombo:integer(raw?.bestCombo),seconds:Math.min(86400,number(raw?.seconds)),completed:raw?.completed===true,presented:raw?.presented===true,tracking:raw?.tracking===1?1:0};
    const left=[...result.qualities];
    for(const row of Array.isArray(raw?.loot)?raw.loot.slice(0,528):[]){if(!validRunCard(row?.id)||!Number.isInteger(row.quality)||!QUALITIES[row.quality])continue;const count=Math.min(integer(row.count),left[row.quality]);if(!count)continue;left[row.quality]-=count;const shiny=row.shiny===true,old=result.loot.find(v=>v.id===row.id&&v.quality===row.quality&&v.shiny===shiny),flags=typeof row.newCard==='boolean'&&typeof row.evolved==='boolean'?{newCard:row.newCard,evolved:row.evolved}:{};if(old){old.count+=count;if('newCard'in flags){old.newCard=old.newCard===true||flags.newCard;old.evolved=old.evolved===true||flags.evolved;}}else result.loot.push({id:row.id,quality:row.quality,shiny,count,...flags});}
    for(const [id,v]of Object.entries(raw?.progress||{}).slice(0,44))if(validRunCard(id)&&Number.isInteger(v?.before)&&Number.isInteger(v?.after)&&v.before>=0&&v.before<=27&&v.after>=v.before&&v.after<=27)result.progress[id]={before:v.before,after:v.after};
    return result;
  }
  function cleanCardPurchase(raw){
    const skill=SKILLS.find(s=>s.repeatable&&s.id===raw?.skillId);
    if(!skill||raw.count!==skill.drawCount||!integer(raw.serial)||!number(raw.spent))return null;
    const h=cleanRunHarvest(raw);
    if(sum(h.qualities)!==raw.count||sum(h.loot.map(v=>v.count))!==raw.count)return null;
    return {...h,kind:'purchase',serial:integer(raw.serial),skillId:skill.id,count:skill.drawCount,spent:number(raw.spent),completed:true,presented:raw.presented===true,dismissed:raw.dismissed===true,tracking:0};
  }
  function recordRunGold(s,amount){if(!Number.isFinite(amount)||amount<=0)return;s.runHarvest??=emptyRunHarvest();s.runHarvest.coins=Math.min(MAX_MONEY,s.runHarvest.coins+amount);}
  function recordRunCards(s,quality,count){if(!Number.isInteger(quality)||!QUALITIES[quality]||!Number.isSafeInteger(count)||count<=0)return;s.runHarvest??=emptyRunHarvest();s.runHarvest.qualities[quality]=Math.min(MAX_COUNT,s.runHarvest.qualities[quality]+count);}
  function recordRunLoot(s,id,quality,shiny,count){
    if(!validRunCard(id)||!Number.isInteger(quality)||!QUALITIES[quality]||!Number.isSafeInteger(count)||count<=0)return;
    s.runHarvest??=emptyRunHarvest();const rows=s.runHarvest.loot??=[],old=rows.find(v=>v.id===id&&v.quality===quality&&v.shiny===!!shiny);
    if(old)old.count=Math.min(MAX_COUNT,old.count+count);else rows.push({id,quality,shiny:!!shiny,count:Math.min(MAX_COUNT,count)});
  }

  function recordRunProgress(s,id,before,after){if(!validRunCard(id)||!Number.isInteger(before)||!Number.isInteger(after)||before<0||after<before||after>27)return;s.runHarvest??=emptyRunHarvest();const rows=s.runHarvest.progress??={};if(rows[id])rows[id].after=Math.max(rows[id].after,after);else rows[id]={before,after};}
  function recordRunPresentation(s,id,quality,shiny,newCard,evolved){const row=s.runHarvest?.loot?.find(v=>v.id===id&&v.quality===quality&&v.shiny===!!shiny);if(!row)return;row.newCard=row.newCard===true||newCard===true;row.evolved=row.evolved===true||evolved===true;}
  function runRevealRows(h){
    const loot=h?.loot||[],fresh=new Map(),evolutions=new Map(),form=level=>Math.min(2,Math.max(0,PackEffects.stageOf(Math.max(1,level))-1));
    const flags=row=>{const p=h.progress?.[row.id],tracked=typeof row.newCard==='boolean';return{isNew:tracked?row.newCard:p?.before===0,evolved:tracked?row.evolved:p&&form(p.after)>form(p.before)};};
    const newVariants=new Set(loot.filter(row=>flags(row).isNew).map(row=>row.id+':'+Number(row.shiny))),better=(a,b)=>!a||b.quality>a.quality||b.quality===a.quality&&b.shiny&&!a.shiny;
    for(const row of loot){const key=row.id+':'+Number(row.shiny);if(newVariants.has(key)){if(better(fresh.get(key),row))fresh.set(key,row);}else if(flags(row).evolved&&better(evolutions.get(row.id),row))evolutions.set(row.id,row);}
    const rows=[...fresh.values()];for(const [id,row]of evolutions)if(!rows.some(v=>v.id===id))rows.push(row);return rows;
  }

  const integerFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:0}),decimalFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:1}),formatUnits=[['T',1e12],['B',1e9],['M',1e6],['K',1e3]];
  const format = n => {
    if (!Number.isFinite(n)) return '—';
    if (n >= 1e15) return n.toExponential(2).replace('e+', 'e');
    for (const [unit, divisor] of formatUnits) if (n >= divisor) return (n / divisor).toFixed(n / divisor >= 100 ? 0 : 1).replace(/\.0$/, '') + unit;
    return (n<10&&!Number.isInteger(n)?decimalFormat:integerFormat).format(Math.max(0,n));
  };
  function fresh(now = Date.now()) {
    return { version: 11, economyVersion:2, tuningRevision:1, tuningRefund:0, roundBonusTime:0, roundBaseDuration:0, runHarvest:emptyRunHarvest(), cardPurchase:null, talentSchema:1, infiniteLegacyBonus:0, cardExperience:CARDS.map(()=>0), cardNewSchema:1, newCards:{}, cardShinyCounts:CARDS.map(()=>QUALITIES.map(()=>0)), cardQualitySchema:1, cardQualities:CARDS.map(()=>QUALITIES.map(()=>0)), skillSchema: 2, balanceVersion: 2, balanceRefund: 0, roundBossSpawned: false, roundRemaining: 0, roundActive: false, respecRefund: 0, coins: 0, totalCoins: 0, skills: Object.fromEntries(SKILLS.map(skill => [skill.id, 0])), refundedCoins: 0, bosses: {}, region: 0, tier: 1, packs: [0, 0, 0], cards: [0, 0, 0, 0, 0, 0], stats: { collected: 0, opened: 0, hits: 0, bestCombo: 0, seconds: 0 }, started: false, running: false, savedAt: now };
  }
  function restore(raw, legacy, now = Date.now()) {
    const s = fresh(now);
    if ([2,3,4,5,6,7,8,9,10,11].includes(raw?.version)) {
      s.coins = number(raw.coins); s.totalCoins = Math.max(s.coins, number(raw.totalCoins));s.runHarvest=cleanRunHarvest(raw.runHarvest);s.cardPurchase=cleanCardPurchase(raw.cardPurchase);
      if(raw.skillSchema===2){
        for(const skill of SKILLS)s.skills[skill.id]=integer(raw.skills?.[skill.id],0,skill.max);
        if(raw.balanceVersion!==2){
          let excess=0;for(const [id,old]of Object.entries(PREVIOUS_BALANCE)){const owned=integer(raw.skills?.[id],0,old.max),limit=SKILLS.find(skill=>skill.id===id).max;for(let i=limit;i<owned;i++)excess+=Math.ceil(old.base*Math.pow(old.growth,i));}
          s.balanceRefund=Math.min(excess,Math.max(0,s.totalCoins-s.coins));s.coins+=s.balanceRefund;
        }
      }else{
        let spent=0;for(const skill of LEGACY_SKILLS){const level=integer((raw.version===2?raw.upgrades:raw.skills)?.[skill.id],0,skill.max);for(let i=0;i<level;i++)spent+=Math.ceil(skill.base*Math.pow(skill.growth,i));}
        s.respecRefund=Math.min(spent,Math.max(0,s.totalCoins-s.coins));s.coins+=s.respecRefund;
      }
      s.tuningRevision=Math.max(1,integer(raw.tuningRevision));
      if(raw.skillSchema===2&&integer(raw.tuningRevision)<1){
        let difference=0;const paidLevels=integer(raw.skills?.spirit,0,12);
        for(let lv=0;lv<paidLevels;lv++)difference+=Math.ceil(24*1.5**lv)-Math.ceil(24*1.4**lv);
        s.tuningRefund=Math.min(difference,Math.max(0,s.totalCoins-s.coins));s.coins+=s.tuningRefund;
      }
      s.roundBossSpawned=raw.roundBossSpawned===true;s.roundRemaining=Math.min(MAX_COUNT,number(raw.roundRemaining));s.roundActive=raw.roundActive===true&&s.roundRemaining>0;
      s.roundBaseDuration=Number.isFinite(raw.roundBaseDuration)&&raw.roundBaseDuration>0?Math.min(150,raw.roundBaseDuration):60+1.5*s.skills.time;
      const oldBonus=Math.max(0,s.roundRemaining+s.runHarvest.seconds-s.roundBaseDuration);
      s.roundBonusTime=Math.min(ROUND_BONUS_LIMIT,number(raw.roundBonusTime,oldBonus));
      if(raw.runHarvest&&raw.runHarvest.completed===undefined&&raw.started===true&&raw.running!==true&&raw.roundActive===false&&raw.roundRemaining===0)s.runHarvest.completed=true;
      if (raw.version === 2) {
        const removedLevels = integer(raw.upgrades?.auto, 0, 100);
        let spent = 0;
        for (let i = 0; i < removedLevels; i++) spent += Math.ceil(24 * Math.pow(1.65, i));
        s.refundedCoins = Math.min(spent, Math.max(0, s.totalCoins - s.coins));
        s.coins += s.refundedCoins;
        // Old upgrades had no dependencies; connect owned nodes without taking levels away.
        if (s.skills.supply > 0) s.skills.value = Math.max(1, s.skills.value);
        if (s.skills.value > 0) s.skills.sharp = Math.max(1, s.skills.sharp);
      }
      const migratedTalents=raw.talentSchema!==1||raw.version<11;
      s.infiniteLegacyBonus=migratedTalents&&s.skills.infinite>0?1:integer(raw.infiniteLegacyBonus,0,1);
      if(migratedTalents&&s.skills.infinite>0)s.skills.infiniteUnlock=1;
      // The requested display order is not topological; normalize until every owned dependency exists.
      for(let pass=0;pass<SKILLS.length;pass++){let changed=false;for(const skill of SKILLS)if(!skill.repeatable&&s.skills[skill.id]>0)for(const [id,required]of skill.requires)if(s.skills[id]<required){s.skills[id]=required;changed=true;}if(!changed)break;}
      if (Array.isArray(raw.packs)) s.packs = s.packs.map((_, i) => integer(raw.packs[i]));
      if (Array.isArray(raw.cards)) s.cards = s.cards.map((_, i) => integer(raw.cards[i]));
      s.cardExperience=CARDS.map((_,i)=>Math.max(s.cards[i],Math.min(MAX_COUNT*3,number(raw.cardExperience?.[i]))));
      s.cardQualitySchema=raw.cardQualitySchema===1?1:0;s.cardQualities=raw.cardQualities;s.cardShinyCounts=raw.cardShinyCounts;syncQualities(s);
      for (const key of Object.keys(s.stats)) s.stats[key] = number(raw.stats?.[key]);
      for (const id of ['jester','twins','king']) {
        const record=raw.bosses?.[id];
        if(record&&integer(record.wins)>0)s.bosses[id]={wins:integer(record.wins),bestRemaining:Math.min(90,number(record.bestRemaining))};
      }
      s.stats.collected = Math.max(s.stats.collected, sum(s.packs));
      s.region = integer(raw.region, 0, 2);
      if (s.totalCoins < REGIONS[s.region].threshold) s.region = 0;
      const priorTier=Math.max(1,integer(raw.tier,1,30));
      if(raw.economyVersion!==2){
        const safe=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?Math.min(n,1e80):0,oldLevel=s.skills.value,oldDuration=60+10*s.skills.time,newDuration=60+1.5*s.skills.time;
        const grades=[.1,.4,.25,.15,.1],oldGrade=grades.reduce((v,w,i)=>v+w*4**i,0),newGrade=grades.reduce((v,w,i)=>v+w*(1+.25*i),0),area=Math.max(0,Math.min(2,integer(raw.region,0,2))),oldRegion=[3,18,110][area],newRegion=PACKS[area].reward;
        const ratio=Math.min(1,(newRegion/oldRegion)*(1+.02*(priorTier-1))/2.5**(priorTier-1)*(1+.2*Math.sqrt(oldLevel))/1.25**oldLevel*(newGrade/oldGrade)*(newDuration/oldDuration));
        const convert=n=>Math.min(MAX_MONEY,n<=1e6?n:1e6+(n-1e6)*ratio),refund=number(s.balanceRefund)+number(s.tuningRefund)+number(s.refundedCoins)+number(s.respecRefund);
        s.coins=convert(safe(raw.coins)+refund);s.totalCoins=Math.min(MAX_MONEY,Math.max(s.coins,convert(safe(raw.totalCoins)),100*(priorTier-1)**2,REGIONS[area].threshold));
        s.economyVersion=2;
      }
      if(s.roundActive){const used=Math.min(ROUND_LIMIT,s.runHarvest.seconds);s.runHarvest.seconds=used;s.roundRemaining=Math.min(s.roundRemaining,Math.max(0,Math.min(ROUND_LIMIT,s.roundBaseDuration+s.roundBonusTime)-used));if(s.roundRemaining<=0){s.roundActive=false;s.runHarvest.completed=true;}}
      s.tier = Math.max(1, Math.min(integer(raw.tier, 1, 30), maxTier(s)));
      s.started = raw.started === true; s.running = s.started && raw.running === true;
      s.savedAt = Number.isFinite(raw.savedAt) && raw.savedAt > 0 ? Math.min(raw.savedAt, now) : now;
    } else if (legacy && Array.isArray(legacy.counts)) {
      s.packs = s.packs.map((_, i) => integer(legacy.counts[i]));
      s.stats.collected = sum(s.packs);
    }
    syncQualities(s);syncNewCards(s,raw?.cardNewSchema===1?raw.newCards:null);
    // Old unopened inventory is settled once, then persisted with no pending packs.
    const migrated = { count: 0, cards: [0, 0, 0, 0, 0, 0] };
    s.packs.forEach((count, type) => {
      const receipt = revealCards(s, type, count);
      migrated.count += receipt.count;
      receipt.cards.forEach((n, i) => migrated.cards[i] += n);
    });
    s.packs.fill(0);
    if(raw?.talentSchema!==1)s.stats.opened = Math.max(s.stats.opened, sum(s.cards));
    s.stats.collected = Math.max(s.stats.collected, s.stats.opened);
    Object.defineProperty(s, 'autoOpened', { value: migrated, enumerable: false });
    return s;
  }
  const cardLevel = count => Math.floor(Math.log2(Math.max(0, count) + 1));
  const cardExperience=(s,index)=>Math.max(integer(s.cards?.[index]),Math.min(MAX_COUNT*3,number(s.cardExperience?.[index])));
  const cardLevelFor=(s,index)=>cardLevel(cardExperience(s,index));
  function bonuses(s) {
    const result = { damage: 1, gold: 1, energyGain: 1 };
    CARDS.forEach((c, i) => { result[c.effect] += cardLevelFor(s,i) * c.step; });
    return result;
  }
  // Grade is the five-way visual pack class; region is a separate three-way series.
  function chanceWithLuck(s,grade,tier,luck){
    const lv=Math.max(0,(Math.max(1,Math.min(30,Number(tier)||1))-1)*2),base=[.01,.02,.02,.025,.03][Math.max(0,Math.min(4,Math.floor(Number(grade)||1)-1))];
    return Math.min(1,Math.min(.1,base*(1+.04*lv)*(1+.15*(s.skills.spirit||0)))+luck*.001);
  }
  function cardChance(s,grade=1,tier=s.tier){return chanceWithLuck(s,grade,tier,(s.skills.luck||0)+(s.loadout&&globalThis.PackDeckRules?PackDeckRules.luck(s.loadout):0));}
  function metrics(s) {
    const b=s.loadout&&globalThis.PackLoadout?PackLoadout.bonuses(s):bonuses(s),l=s.skills;
    const gradeProbabilities=[0,.04*l.pack2,.025*l.pack3,.015*l.pack4,.01*l.pack5];gradeProbabilities[0]=Math.max(0,1-sum(gradeProbabilities));
    const infiniteUnlocked=(l.infiniteUnlock||0)>0,infiniteBaseDuration=2+l.infinite+(s.infiniteLegacyBonus||0),infiniteDuration=infiniteUnlocked?infiniteBaseDuration:0;
    const shinyUnlocked=(l.shinyUnlock||0)>0,equipmentLuck=s.loadout&&globalThis.PackDeckRules?PackDeckRules.luck(s.loadout):0;
    const spiritChances=[1,2,3,4,5].map(grade=>chanceWithLuck(s,grade,s.tier,(l.luck||0)+equipmentLuck));
    return {gameDuration:60+1.5*l.time,energyCapacity:100+20*l.capacity,rechargeRate:25+5*l.recharge,infiniteDuration,infiniteBaseDuration,infiniteUnlocked,
      cardGainChance:Math.min(.5,.05*(l.cardGain||0)),cardGainMaxCount:Math.min(5,1+(l.cardGain||0)),shinyUnlocked,shinyChance:shinyUnlocked?Math.min(.1,(1+(l.shinyChance||0))/100+equipmentLuck*.0001):0,luck:(l.luck||0)+equipmentLuck,combatExperienceMultiplier:1+.1*(l.experience||0),
      packBurstChance:Math.min(.8,.08*(l.packBurst||0)),packBurstMaxCount:Math.min(10,1+(l.packBurst||0)),packCapacityBonus:Math.min(10,Math.floor(((l.supply||0)+(l.packBurst||0))/2)),
      packRainChance:(l.packRain||0)>0?Math.min(.6,.1+.1*l.packRain):0,packRainDuration:(l.packRain||0)>0?4:0,packRainBudget:(l.packRain||0)>0?200+40*l.packRain:0,packRainCheckInterval:5,
      goldEventChance:(l.goldEvent||0)>0?Math.min(.6,.1+.1*l.goldEvent):0,goldEventDuration:(l.goldEvent||0)>0?6:0,goldEventMultiplier:(l.goldEvent||0)>0?2+.4*l.goldEvent:1,goldEventCoinWeights:(l.goldEvent||0)>0?[70-5*l.goldEvent,20,10+5*l.goldEvent]:[85,12,3],goldEventCheckInterval:8,
      damage:Math.max(1,Math.floor((1+l.sharp+.04*l.sharp*l.sharp)*b.damage)),bladeRange:.01+.01*l.range,
      goldMultiplier:(1+.2*Math.sqrt(l.value))*b.gold,spiritChance:spiritChances[0],spiritMultiplier:1+.15*(l.spirit||0),spiritChances,spawnInterval:1/(1/1.7+.6*l.supply),
      bossChance:FEATURES.boss?Math.min(.1,.01*l.boss):0,fallSpeed:Math.max(.4,1-.1*(l.fallSlow||0)),gradeProbabilities,energyRequired:20,energyGain:b.energyGain,
      frenzyDuration:infiniteDuration,frenzyMultiplier:1,cleaveRatio:0,executeRatio:0,comboGold:1,bonus:b};
  }
  function sampleGrade(s,random=Math.random){let roll=Math.max(0,Math.min(.999999999,Number(random())||0));const probabilities=metrics(s).gradeProbabilities;for(let i=0;i<5;i++){roll-=probabilities[i];if(roll<0)return i+1;}return 1;}
  function samplePackCount(s,random=Math.random){
    const m=metrics(s);if(m.packBurstChance<=0||random()>=m.packBurstChance)return 1;
    return m.packBurstMaxCount;
  }
  function startRound(s){s.runHarvest=emptyRunHarvest();s.roundBossSpawned=false;s.roundBonusTime=0;s.roundBaseDuration=metrics(s).gameDuration;s.roundRemaining=s.roundBaseDuration;s.roundActive=true;return s.roundRemaining;}
  function addRoundTime(s,seconds){
    if(!s.roundActive||!Number.isFinite(seconds)||seconds<=0)return 0;
    const used=Math.min(ROUND_BONUS_LIMIT,number(s.roundBonusTime)),room=Math.max(0,ROUND_LIMIT-(s.runHarvest?.seconds||0)-s.roundRemaining),added=Math.min(seconds,ROUND_BONUS_LIMIT-used,room);
    const before=s.roundRemaining;s.roundRemaining=Math.min(MAX_COUNT,before+added);s.roundBonusTime=Math.min(ROUND_BONUS_LIMIT,used+(s.roundRemaining-before));return s.roundRemaining-before;
  }
  function tickRound(s,seconds){if(!s.roundActive||!Number.isFinite(seconds)||seconds<=0)return 0;const spent=Math.min(s.roundRemaining,seconds);s.runHarvest??=emptyRunHarvest();s.runHarvest.seconds=Math.min(86400,(s.runHarvest.seconds||0)+spent);s.roundRemaining=Math.max(0,s.roundRemaining-spent);if(s.roundRemaining<=1e-8){s.roundRemaining=0;s.roundActive=false;}return spent;}
  const maxTier = s => Math.min(30, 1 + Math.floor(Math.sqrt(s.totalCoins / 100)));
  function packSpec(s, type = s.region, tier = s.tier, grade = 1) {
    type=integer(type,0,2);tier=Math.max(1,integer(tier,1,30));grade=Math.max(1,integer(grade,1,5));
    const p = PACKS[type];
    return { type, tier, grade, hp: Math.ceil(p.hp*(1+.18*(tier-1))*(1+.6*(grade-1)+.15*(grade-1)**2)), reward: Math.max(1, Math.round(p.reward*(1+.02*(tier-1))*(1+.25*(grade-1)) * metrics(s).goldMultiplier)) };
  }
  const cost = (s, id) => { const u = SKILLS.find(u => u.id === id); return u ? (u.repeatable?u.base:Math.ceil(u.base*(1+.18*s.skills[id]+.035*s.skills[id]**2))) : Infinity; };
  function unlocked(s, id) {
    const skill = SKILLS.find(skill => skill.id === id);
    return !!skill && skillEnabled(id) && skill.requires.every(([parent, level]) => s.skills[parent] >= level);
  }
  function purchase(s, id, random = Math.random) {
    const skill = SKILLS.find(skill => skill.id === id),price=cost(s,id);
    if (!skill || !unlocked(s, id) || (!skill.repeatable&&s.skills[id] >= skill.max) || s.coins < price) return false;
    s.coins = Math.max(0, s.coins - price);
    s.skills[id]=Math.min(skill.max,(s.skills[id]||0)+1);
    if(skill.repeatable){
      if(s.loadout&&globalThis.PackLoadout){const receipt=PackLoadout.drawCards(s,skill.drawCount,random);s.cardPurchase={...receipt.harvest,kind:'purchase',serial:Math.min(MAX_COUNT,(s.cardPurchase?.serial||0)+1),skillId:id,count:skill.drawCount,spent:price,completed:true,presented:false,dismissed:false,tracking:0};}
      else{const opened=s.stats.opened;revealCards(s,s.region,skill.drawCount,random);s.stats.opened=opened;}
    }
    if(s.loadout&&globalThis.PackLoadout)PackLoadout.sync(s);
    return true;
  }
  function award(s, type, tier, count = 1, chain = false, random = Math.random, grade = 1, options = {}) {
    count = integer(count, 0, 1e6);
    if (!PACKS[type] || !Number.isInteger(tier) || tier < 1 || tier > 30 || count < 1) return 0;
    const goldMultiplier=Number.isFinite(options.goldMultiplier)?Math.max(1,Math.min(10,options.goldMultiplier)):1;
    const reward = Math.max(1, Math.round(packSpec(s, type, tier,grade).reward * (chain ? metrics(s).comboGold : 1) * goldMultiplier)) * count;
    const beforeCoins=s.coins;s.coins = Math.min(MAX_MONEY, s.coins + reward); s.totalCoins = Math.min(MAX_MONEY, s.totalCoins + reward);recordRunGold(s,s.coins-beforeCoins);
    openReward(s,type,count,random,{unitReward:reward/count,grade,tier,coinWeights:options.coinWeights}); s.stats.collected += count;
    if(s.coins>beforeCoins&&s.lastLoadoutDrop&&s.loadout&&globalThis.PackLoadout)for(const id of PackLoadout.bonusEffects(s,'gold'))if(!s.lastLoadoutDrop.effects.includes(id))s.lastLoadoutDrop.effects.push(id);
    return reward;
  }
  function openReward(s,type,count=1,random=Math.random,options={}){
    if(s.loadout)s.lastLoadoutDrop=null;
    count=integer(count);if(!Number.isInteger(type)||!PACKS[type]||!count)return {count:0,cards:CARDS.map(()=>0),spirits:0};
    s.runHarvest??=emptyRunHarvest();s.runHarvest.opened=Math.min(MAX_COUNT,(s.runHarvest.opened||0)+count);
    if(s.loadout&&globalThis.PackLoadout)return PackLoadout.openReward(s,type,count,random,options);
    const chance=cardChance(s,options.grade||1,options.tier||s.tier);let spirits=0;
    if(count<=4096){for(let i=0;i<count;i++)if(random()<chance)spirits++;}else{const z=Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,random())))*Math.cos(2*Math.PI*random());spirits=Math.max(0,Math.min(count,Math.round(count*chance+Math.sqrt(count*chance*(1-chance))*z)));}
    let extraCards=0;const m=metrics(s),extraChance=m.cardGainChance,maxExtra=m.cardGainMaxCount-1;
    if(extraChance>0){
      if(spirits<=4096){for(let i=0;i<spirits;i++)if(random()<extraChance)extraCards+=maxExtra===1?1:1+Math.floor(Math.max(0,Math.min(.999999999,Number(random())||0))*maxExtra);}
      else{
        const normal=()=>Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,random())))*Math.cos(2*Math.PI*random());
        const triggers=Math.max(0,Math.min(spirits,Math.round(spirits*extraChance+Math.sqrt(spirits*extraChance*(1-extraChance))*normal())));
        // A compound draw stays bounded for migrated inventories: binomial triggers, uniform extra count.
        extraCards=maxExtra===1?triggers:Math.max(triggers,Math.min(triggers*maxExtra,Math.round(triggers*(maxExtra+1)/2+Math.sqrt(triggers*(maxExtra*maxExtra-1)/12)*normal())));
      }
    }
    const beforeOpened=s.stats.opened,receipt=revealCards(s,type,spirits+extraCards,random,{combat:true});s.stats.opened=beforeOpened+count;
    if(s.loadout&&globalThis.PackLoadout)PackLoadout.openingGold(s,type,count,random,options.unitReward);
    return {count,cards:receipt.cards,spirits,extraCards};
  }
  function revealCards(s, type, count = 1, random = Math.random, options = {}) {
    const found = [0, 0, 0, 0, 0, 0];
    count = integer(count);
    if (!Number.isInteger(type) || !PACKS[type] || count < 1) return { count: 0, cards: found };
    if(s.loadout&&globalThis.PackLoadout)return PackLoadout.reveal(s,type,count,random,options);
    let first = 0;
    if (count <= 4096) {
      for (let k = 0; k < count; k++) if (random() < .5) first++;
    } else {
      // Bounded binomial approximation for huge legacy inventories; never loop per pack.
      const u = Math.max(Number.EPSILON, random()), v = random();
      const normal = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      first = Math.max(0, Math.min(count, Math.round(count / 2 + Math.sqrt(count) / 2 * normal)));
    }
    found[type * 2] = first; found[type * 2 + 1] = count - first;
    syncQualities(s);
    s.newCards??={};s.cardExperience??=CARDS.map((_,i)=>cardExperience(s,i));
    const m=metrics(s),experienceMultiplier=options.combat?m.combatExperienceMultiplier:1;
    found.forEach((n,i)=>{const added=Math.min(n,MAX_COUNT-s.cards[i]),experienceBefore=cardExperience(s,i),row=distributeQualities(added,random);found[i]=added;row.forEach((amount,q)=>{
      const oldShiny=s.cardShinyCounts[i][q],oldNormal=s.cardQualities[i][q]-oldShiny,shiny=shinyCopies(amount,random,m.shinyChance),normal=amount-shiny;
      s.cardQualities[i][q]+=amount;s.cardShinyCounts[i][q]+=shiny;if(options.combat){recordRunCards(s,q,amount);recordRunLoot(s,'legacy-'+i,q,false,normal);recordRunLoot(s,'legacy-'+i,q,true,shiny);}
      if(normal>0&&oldNormal===0)s.newCards[variantKey(i,q,false)]=true;
      if(shiny>0&&oldShiny===0)s.newCards[variantKey(i,q,true)]=true;
    });s.cards[i]+=added;s.cardExperience[i]=Math.min(MAX_COUNT*3,Math.round((experienceBefore+added*experienceMultiplier)*1e6)/1e6);});
    s.stats.opened += count;
    return { count, cards: found };
  }
  // Compatibility adapter for existing visual integrations; gameplay never creates pending packs.
  function openPacks(s, type = -1, limit = 100, random = Math.random) {
    const receipt = { count: 0, cards: [0, 0, 0, 0, 0, 0] };
    if (!Number.isInteger(type) || type < -1 || type > 2) return receipt;
    let left = integer(limit, 0, 100);
    for (let i = 0; i < 3 && left > 0; i++) {
      if (type !== -1 && type !== i) continue;
      const count = Math.min(integer(s.packs[i]), left), found = revealCards(s, i, count, random);
      s.packs[i] -= count; left -= count; receipt.count += count;
      found.cards.forEach((n, j) => receipt.cards[j] += n);
    }
    return receipt;
  }
  function setRegion(s, region) {
    if (!Number.isInteger(region) || !REGIONS[region] || s.totalCoins < REGIONS[region].threshold) return false;
    s.region = region; return true;
  }
  function setTier(s, tier) {
    if (!Number.isInteger(tier) || tier < 1 || tier > maxTier(s)) return false;
    s.tier = tier; return true;
  }
  globalThis.PackProgression = { TEN_PULL_PRICE, HUNDRED_PULL_PRICE, ROUND_LIMIT, MAX_MONEY, ROUND_BONUS_LIMIT, FEATURES, skillEnabled, PACKS, REGIONS, SKILLS, CARDS, QUALITIES, SHINY_CHANCE, qualityRow, shinyRow, variantRow, collectionEntry, variantKey, isCardNew, newCardEntries, markCardSeen, sampleQuality, SAVE_KEY, LEGACY_KEY, fresh, restore, BLADE, bladeTravel, freshBlade, spendBlade, rechargeBlade, bonuses, metrics, cardChance, cardLevel, cardExperience, cardLevelFor, maxTier, packSpec, cost, unlocked, purchase, award, revealCards, openReward, sampleGrade, samplePackCount, startRound, addRoundTime, tickRound, recordRunGold, recordRunCards, recordRunLoot, recordRunProgress, recordRunPresentation, runRevealRows, openPacks, setRegion, setTier, format, sum };
})();
