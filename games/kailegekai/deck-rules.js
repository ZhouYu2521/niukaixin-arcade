/* Reused 44-card inventory rules; main talents/economy remain in progression.js. */
/* The economy is independent of the canvas so purchases, migration and rewards can be verified. */
(() => {
  'use strict';
  const PACKS = [
    { name: '森林秘境', rarity: '基础', hp: 3, reward: 3, color: '#c6e58a', dark: '#354d29', label: 'FOREST ARCHIVE',card:.01,odds:[100,0,0,0,0,0],up:[0,2.83,.36,0,0,0],weight:10 },
    { name: '深海回响', rarity: '稀有', hp: 12, reward: 10, color: '#a9cce3', dark: '#294957', label: 'DEEP BLUE',card:.02,odds:[50,42,8,0,0,0],up:[0,.48,.38,0,0,0],weight:5 },
    { name: '日曜传说', rarity: '传说', hp: 36, reward: 28, color: '#efc17d', dark: '#6c492c', label: 'SOLAR LEGEND',card:.02,odds:[40,35,19,6,0,0],up:[0,0,.63,.45,0,0],weight:3.5 },
    {name:'星辉秘藏',rarity:'史诗',hp:90,reward:64,color:'#f2b630',dark:'#775c29',label:'STAR RELIC',card:.025,odds:[25,30,25,15,3,0],up:[0,-.36,.48,.87,.06,0],weight:2.5},
    {name:'远古遗珍',rarity:'远古',hp:210,reward:140,color:'#ff8fd0',dark:'#783b65',label:'ANCIENT RELIC',card:.03,odds:[15,25,25,20,5,1.5],up:[0,-.47,.31,1.05,.08,.03],weight:2}
  ];
  const REGIONS = [
    { name: '林间工坊', subtitle: '从第一刀开始', threshold: 0, type: 0 },
    { name: '深海遗迹', subtitle: '更厚的封印，更丰厚的回报', threshold: 160, type: 1 },
    { name: '日曜神殿', subtitle: '向传说挥刀', threshold: 1600, type: 2 },
    {name:'星辉圣殿',subtitle:'四档卡包',threshold:6000,type:3},
    {name:'远古回廊',subtitle:'五档卡包',threshold:18000,type:4}
  ];
  const SKILLS = [
    { id: 'sharp', name: '开锋', description: '一切刀法的起点。提升每次划击的基础伤害。', base: 6, growth: 1.42, max: 100, icon: 'blade', row: 0, col: 1, requires: [] },
    { id: 'heavy', name: '重斩', description: '每级增加 2% 基础刀伤，与开锋配合成长。', base: 24, growth: 1.65, max: 30, icon: 'heavy', row: 1, col: 0, requires: [['sharp', 2]] },
    { id: 'focus', name: '蓄势', description: '每级减少 1 点爆发所需刀势，最多减少 8 点。', base: 18, growth: 1.7, max: 8, icon: 'focus', row: 1, col: 1, requires: [['sharp', 1]] },
    { id: 'value', name: '寻宝', description: '每级增加 8% 基础金币收益。', base: 14, growth: 1.5, max: 100, icon: 'coin', row: 1, col: 2, requires: [['sharp', 1]] },
    { id: 'cleave', name: '横扫', description: '划中卡包时，对附近 140 像素内的卡包造成每级 8% 的溅射伤害。', base: 90, growth: 2, max: 5, icon: 'cleave', row: 2, col: 0, requires: [['heavy', 2]] },
    { id: 'fervor', name: '狂热', description: '每级延长刀势爆发 0.3 秒。', base: 90, growth: 1.8, max: 10, icon: 'sun', row: 2, col: 1, requires: [['focus', 2]] },
    { id: 'supply', name: '抛包术', description: '加快卡包上抛，让一刀划过更多目标。', base: 18, growth: 1.6, max: 30, icon: 'supply', row: 2, col: 2, requires: [['value', 1]] },
    { id: 'execute', name: '斩尽', description: '划击或溅射后，剩余血量低于每级 3% 时直接击破，最多 15%。', base: 420, growth: 2.2, max: 5, icon: 'blade', row: 3, col: 0, requires: [['cleave', 1]] },
    { id: 'burst', name: '破极', description: '每级增加 0.05 倍刀势爆发伤害。', base: 400, growth: 1.85, max: 10, icon: 'burst', row: 3, col: 1, requires: [['fervor', 2]] },
    { id: 'fortune', name: '连金', description: '连续击破时，每级额外获得 3% 金币。', base: 240, growth: 1.8, max: 20, icon: 'orbit', row: 3, col: 2, requires: [['supply', 2]] }
  ];
  const CARDS = [
    { name: '萌芽之刃', type: 0, effect: 'damage', step: .12, description: '刀伤', symbol: 'blade' },
    { name: '林间宝藏', type: 0, effect: 'gold', step: .12, description: '金币收益', symbol: 'coin' },
    { name: '潮汐飞刃', type: 1, effect: 'damage', step: .15, description: '刀伤', symbol: 'cleave' },
    { name: '深海秘藏', type: 1, effect: 'gold', step: .14, description: '金币收益', symbol: 'orbit' },
    { name: '日曜锋芒', type: 2, effect: 'damage', step: .25, description: '刀伤', symbol: 'sun' },
    { name: '永动之环', type: 2, effect: 'energyGain', step: .15, description: '刀势积攒', symbol: 'orbit' }
  ];
  CARDS.forEach((c,i)=>{c.id='legacy-'+i;c.quality=i;});
  CARDS.push(...PackEffects.CARDS);
  const cardIndices=new Map(CARDS.map((c,i)=>[c.id,i])),bonusCards=CARDS.map((c,i)=>({c,i})).filter(({c})=>c.step);
  const DECK_LIMIT=5;
  // Conditional on receiving a card: base 0.1%, plus 0.01 percentage points per luck.
  const SHINY_RATE=.001;
  const luck=s=>[...new Set(s?.shinyEquipped||[])].filter(id=>{const i=(cardIndices.get(id)??-1);return owns(s,i)&&(s.cardSkins?.[i]&1)&&(s.cardAppearance?.[i]&1)&&(s.equipped?.includes(id)||s.weapon===id);}).length;
  const shinyChance=s=>SHINY_RATE+luck(s)*.0001;
  const variantCount=(s,i,shiny=false)=>owns(s,i)&&(!shiny||!!(s.cardSkins?.[i]&SKIN.shiny))?1:0;
  function sampleShiny(count,random=Math.random){
    if(count<=4096){let n=0;for(let i=0;i<count;i++)if(random()<SHINY_RATE)n++;return n;}
    if(count*SHINY_RATE<32){
      const u=Math.max(0,Math.min(1-Number.EPSILON,Number(random())||0));
      let mass=Math.exp(count*Math.log1p(-SHINY_RATE)),cdf=mass,k=0;
      while(u>cdf&&k<Math.min(count,200)){mass*=((count-k)/(k+1))*SHINY_RATE/(1-SHINY_RATE);k++;cdf+=mass;}
      return k;
    }
    // Same bounded large-inventory policy as the card pool; preserve exact total counts.
    const u=Math.max(Number.EPSILON,Math.min(1-Number.EPSILON,Number(random())||0));
    const normal=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*random());
    return Math.max(0,Math.min(count,Math.round(count*SHINY_RATE+Math.sqrt(count*SHINY_RATE*(1-SHINY_RATE))*normal)));
  }
  const cardDescription = (card,level=1,quality,shiny=false) => PackEffects.describe(card,level,quality)+(shiny?' 异色：装备后幸运 +1。':'');
  const cardStats=(card,level=1,quality)=>PackEffects.cardStats(card,level,quality);
  const cardQuality=card=>PackEffects.qualityOf(card);
  const EXPERIENCE=Object.freeze({perLevel:100,perQuality:Object.freeze([100,150,220,320,450,600]),max:2600});
  const SKIN=Object.freeze({shiny:1,ancient:2});
  const xpLevel=xp=>Math.min(27,1+Math.floor(Math.max(0,Number(xp)||0)/EXPERIENCE.perLevel));
  const ownedLevel=(s,id)=>{const i=typeof id==='number'?id:(cardIndices.get(id)??-1);return i<0||!s.cards[i]?0:s.cardXP?xpLevel(s.cardXP[i]):cardLevel(s.cards[i]);};
  const ownedQuality=(s,id)=>{const i=typeof id==='number'?id:(cardIndices.get(id)??-1);return i<0?0:integer(s.cardQualities?.[i],cardQuality(CARDS[i]),5);};
  const ownedStats=(s,id)=>{const i=typeof id==='number'?id:(cardIndices.get(id)??-1);return i<0?null:PackEffects.cardStats(CARDS[i],Math.max(1,ownedLevel(s,i)),ownedQuality(s,i));};
  const ownedDescription=(s,id)=>{const i=typeof id==='number'?id:(cardIndices.get(id)??-1);return i<0?'':cardDescription(CARDS[i],Math.max(1,ownedLevel(s,i)),ownedQuality(s,i),!!(s.cardAppearance?.[i]&1));};
  const xpProgress=(s,id)=>{const i=typeof id==='number'?id:(cardIndices.get(id)??-1),level=ownedLevel(s,i),total=number(s.cardXP?.[i]);return {level,total,current:level>=27?100:total%100,required:100,maxed:level>=27};};
  const pendingCount=s=>(s.pendingCards||[]).reduce((n,v)=>n+v.count,0);
  const SALE_PRICES=Object.freeze([10,20,60,180,500,1500]);
  function initializeCards(s,raw){
    const modern=raw?.version>=9;
    s.combatState=PackEffects.cleanCombatState(raw?.combatState);
    s.cardQualities=CARDS.map((c,i)=>integer(modern?raw.cardQualities?.[i]:undefined,cardQuality(c),5));
    s.cardXP=CARDS.map((_,i)=>modern?integer(raw.cardXP?.[i],Math.max(0,cardLevel(s.cards[i])-1)*100,EXPERIENCE.max):Math.max(0,cardLevel(s.cards[i])-1)*100);
    s.cardSkins=CARDS.map((c,i)=>{const known=modern?0:(s.shinyDiscovered[i]>0?SKIN.shiny:0)|(s.discovered[i]>0&&s.cardQualities[i]===5?SKIN.ancient:0);return (modern?integer(raw.cardSkins?.[i],0,3):0)|known;});
    s.cardAppearance=CARDS.map((_,i)=>{const selected=modern?integer(raw.cardAppearance?.[i],0,3):(s.shinyEquipped.includes(CARDS[i].id)?SKIN.shiny:0)|(s.cardSkins[i]&SKIN.ancient);return selected&s.cardSkins[i];});
    s.seenQualities=CARDS.map((_,i)=>{const n=modern?raw.seenQualities?.[i]:undefined;return Number.isInteger(n)&&n>=-1&&n<=5?Math.max(n,s.cards[i]?s.cardQualities[i]:-1):(s.discovered[i]>0?s.cardQualities[i]:-1);});
    s.cards=s.cards.map(n=>n>0?1:0);s.shinyCards=s.cards.map((n,i)=>n&&s.cardAppearance[i]&SKIN.shiny?1:0);
    s.pendingCards=[];s.settlementSerial=modern?integer(raw.settlementSerial):0;s.lastSettlement=modern?cleanSettlement(raw.lastSettlement):null;s.settlementSerial=Math.max(s.settlementSerial,s.lastSettlement?.id||0);
    if(modern&&Array.isArray(raw.pendingCards))for(const v of raw.pendingCards.slice(0,528))if(v&&typeof v==='object')queueCard(s,v.id,v.quality,v.shiny,v.count,false);
  }
  function cleanSettlement(raw){
    if(!raw||!Number.isSafeInteger(raw.id)||raw.id<1||!Array.isArray(raw.rows))return null;
    return {id:integer(raw.id),received:integer(raw.received,0,Number.MAX_SAFE_INTEGER),sold:integer(raw.sold,0,Number.MAX_SAFE_INTEGER),coins:number(raw.coins),experience:integer(raw.experience,0,Number.MAX_SAFE_INTEGER),merged:integer(raw.merged,0,Number.MAX_SAFE_INTEGER),upgraded:integer(raw.upgraded),newCards:integer(raw.newCards),rows:raw.rows.slice(0,CARDS.length).filter(v=>v&&Number.isInteger(v.index)&&v.index>=0&&v.index<CARDS.length).map(v=>({index:v.index,fromQuality:Number.isInteger(v.fromQuality)?Math.max(-1,Math.min(5,v.fromQuality)):-1,quality:integer(v.quality,0,5),levelBefore:integer(v.levelBefore,0,27),levelAfter:integer(v.levelAfter,1,27),experience:integer(v.experience,0,Number.MAX_SAFE_INTEGER),received:integer(v.received,0,Number.MAX_SAFE_INTEGER),sold:integer(v.sold,0,Number.MAX_SAFE_INTEGER),coins:number(v.coins),merged:integer(v.merged,0,Number.MAX_SAFE_INTEGER),newSkins:integer(v.newSkins,0,3)}))};
  }
  function queueCard(s,id,quality,shiny=false,count=1,discover=true){
    const i=typeof id==='number'?id:(cardIndices.get(id)??-1);
    if(i<0||!CARDS[i]||!Number.isInteger(quality)||quality<0||quality>5||!Number.isSafeInteger(count)||count<1)return false;
    s.pendingCards??=[];const key=CARDS[i].id,variant=shiny===true,stack=s.pendingCards.find(v=>v.id===key&&v.quality===quality&&v.shiny===variant);
    if(stack)stack.count=Math.min(MAX_COUNT,stack.count+count);else s.pendingCards.push({id:key,quality,shiny:variant,count:Math.min(MAX_COUNT,count)});
    s.seenQualities[i]=Math.max(s.seenQualities[i],quality);
    if(discover){s.discovered[i]=Math.min(MAX_COUNT,s.discovered[i]+count);s.seenQualities[i]=Math.max(s.seenQualities[i],quality);if(variant)s.shinyDiscovered[i]=Math.min(MAX_COUNT,s.shinyDiscovered[i]+count);}
    return true;
  }
  function owns(s,id,appearance){
    const i=typeof id==='number'?id:(cardIndices.get(id)??-1),count=s?.cards?.[i];
    if(!Number.isInteger(i)||!CARDS[i]||!Number.isSafeInteger(count)||count<=0)return false;
    return appearance===undefined||Number.isInteger(appearance)&&appearance>=0&&appearance<=3&&(appearance&(s.cardSkins?.[i]||0))===appearance;
  }
  function selectAppearance(s,id,appearance){
    const i=(cardIndices.get(id)??-1);if(!Number.isInteger(appearance)||!owns(s,id,appearance))return false;
    s.cardAppearance[i]=appearance;s.shinyCards[i]=appearance&SKIN.shiny?1:0;s.shinyEquipped=s.shinyEquipped.filter(v=>v!==id);
    if((appearance&SKIN.shiny)&&(s.equipped.includes(id)||s.weapon===id))s.shinyEquipped.push(id);return true;
  }
  function settleCards(s){
    if(!pendingCount(s))return s.lastSettlement||{id:0,received:0,sold:0,coins:0,experience:0,merged:0,upgraded:0,newCards:0,rows:[]};
    const result={id:s.settlementSerial+1,received:pendingCount(s),sold:0,coins:0,experience:0,merged:0,upgraded:0,newCards:0,rows:[]};
    for(let i=0;i<CARDS.length;i++){
      const loot=s.pendingCards.filter(v=>v.id===CARDS[i].id);if(!loot.length)continue;
      const had=s.cards[i]>0,fromQuality=had?ownedQuality(s,i):-1,quality=Math.max(fromQuality,...loot.map(v=>v.quality)),levelBefore=ownedLevel(s,i),oldSkins=s.cardSkins[i];
      // The first received copy unlocks Lv1. Preserve acquisition order so
      // splitting a batch across settlement pages cannot change the earned XP.
      const experience=loot.reduce((n,v)=>n+v.count*EXPERIENCE.perQuality[v.quality],0)-(had?0:EXPERIENCE.perQuality[loot[0].quality]),received=sum(loot.map(v=>v.count)),inferior=loot.filter(v=>v.quality<quality),top=sum(loot.filter(v=>v.quality===quality).map(v=>v.count));
      let sold=sum(inferior.map(v=>v.count)),coins=inferior.reduce((n,v)=>n+SALE_PRICES[v.quality]*v.count,0);
      if(had&&fromQuality<quality){sold++;coins+=SALE_PRICES[fromQuality];result.upgraded++;}
      if(!had)result.newCards++;
      const merged=Math.max(0,top-(had&&fromQuality===quality?0:1));
      s.cards[i]=1;s.cardQualities[i]=quality;s.cardXP[i]=Math.min(EXPERIENCE.max,s.cardXP[i]+experience);
      for(const v of loot){if(v.shiny)s.cardSkins[i]|=SKIN.shiny;if(v.quality===5)s.cardSkins[i]|=SKIN.ancient;}
      if(!had&&!oldSkins)s.cardAppearance[i]=loot.some(v=>v.shiny)?SKIN.shiny:0;
      if(quality===5&&!(oldSkins&SKIN.ancient))s.cardAppearance[i]|=SKIN.ancient;
      selectAppearance(s,CARDS[i].id,s.cardAppearance[i]);
      result.rows.push({index:i,fromQuality,quality,levelBefore,levelAfter:ownedLevel(s,i),experience,received,sold,coins,merged,newSkins:s.cardSkins[i]&~oldSkins});
      result.sold+=sold;result.coins+=coins;result.experience+=experience;result.merged+=merged;
    }
    // One synchronous commit: clearing the saved queue is the receipt's idempotency boundary.
    result.coins=credit(s,result.coins);s.pendingCards=[];s.settlementSerial=result.id;s.lastSettlement=result;return result;
  }
  const BLADE = Object.freeze({ capacity: 100, costPerUnit: 20, rechargePerSecond: 25, rechargeDelay: .65, restartAt: 30 });
  const bladeTravel = (dx, dy, width, height) =>
    [dx, dy, width, height].every(Number.isFinite) && width > 0 && height > 0 ? Math.hypot(dx / width, dy / height) : 0;
  const freshBlade = (capacity = BLADE.capacity) => ({ energy: capacity, exhausted: false, idle: 0 });
  function spendBlade(blade, distance, costMultiplier = 1, infinite = false) {
    if (infinite && Number.isFinite(distance) && distance > 0) return 1;
    if (!Number.isFinite(distance) || distance <= 0) return 0;
    const needed = distance * BLADE.costPerUnit * costMultiplier, strength = blade.exhausted || blade.energy + 1e-8 < needed ? .1 : 1;
    blade.energy = Math.max(0, blade.energy - needed); blade.idle = 0;
    if (blade.energy <= 1e-8) { blade.energy = 0; blade.exhausted = true; }
    return strength;
  }
  function rechargeBlade(blade, seconds, capacity = BLADE.capacity, rate = BLADE.rechargePerSecond) {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    const previous = blade.idle; blade.idle += seconds;
    const charging = Math.max(0, blade.idle - BLADE.rechargeDelay) - Math.max(0, previous - BLADE.rechargeDelay);
    blade.energy = Math.min(capacity, blade.energy + charging * rate);
    if (blade.exhausted && blade.energy >= BLADE.restartAt) blade.exhausted = false;
  }
  const SAVE_KEY = 'pack-slasher.incremental.v2', LEGACY_KEY = 'pack-slasher.collection.v1';
  const MAX_COUNT = 1e12, MAX_MONEY = 1e80;
  const integer = (n, fallback = 0, max = MAX_COUNT) => Number.isSafeInteger(n) && n >= 0 ? Math.min(n, max) : fallback;
  const number = (n, fallback = 0) => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_MONEY) : fallback;
  const sum = items => items.reduce((a, b) => a + b, 0);
  const format = n => {
    if (!Number.isFinite(n)) return '—';
    if (n >= 1e15) return n.toExponential(2).replace('e+', 'e');
    for (const [unit, divisor] of [['T', 1e12], ['B', 1e9], ['M', 1e6], ['K', 1e3]]) if (n >= divisor) return (n / divisor).toFixed(n / divisor >= 100 ? 0 : 1).replace(/\.0$/, '') + unit;
    return Math.max(0, n).toLocaleString('en-US', { maximumFractionDigits: n < 10 && !Number.isInteger(n) ? 1 : 0 });
  };
  function fresh(now = Date.now()) {
    return { version: 9, combatState:PackEffects.cleanCombatState(), balanceRevision: 3, experienceRevision: 2, cardQualities:CARDS.map(cardQuality),cardXP:CARDS.map(()=>0),cardSkins:CARDS.map(()=>0),cardAppearance:CARDS.map(()=>0),seenQualities:CARDS.map(()=>-1),pendingCards:[],settlementSerial:0,lastSettlement:null,pity: initialPity(), shinyCards: CARDS.map(()=>0), shinyDiscovered: CARDS.map(()=>0), shinyEquipped: [], equipped: [], discovered: CARDS.map(()=>0), weapon: 'normal', coins: 0, totalCoins: 0, skills: Object.fromEntries(SKILLS.map(skill => [skill.id, 0])), refundedCoins: 0, bosses: {}, region: 0, tier: 1, packs: PACKS.map(()=>0), cards: CARDS.map(() => 0), stats: { collected: 0, opened: 0, hits: 0, bestCombo: 0, seconds: 0 }, started: false, running: false, savedAt: now };
  }
  function restore(raw, legacy, now = Date.now()) {
    const s = fresh(now);
    if (raw?.version === 2 || raw?.version === 3 || raw?.version === 4 || raw?.version === 5 || raw?.version === 6 || raw?.version === 7 || raw?.version === 8 || raw?.version === 9) {
      s.coins = number(raw.coins); s.totalCoins = Math.max(s.coins, number(raw.totalCoins));
      for (const skill of SKILLS) s.skills[skill.id] = integer(raw.version >= 3 ? raw.skills?.[skill.id] : raw.upgrades?.[skill.id], 0, skill.max);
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
      // Normalize the tree from the deepest nodes back to the root.
      for (const skill of [...SKILLS].reverse()) if (s.skills[skill.id] > 0) for (const [id, level] of skill.requires) s.skills[id] = Math.max(level, s.skills[id]);
      if (Array.isArray(raw.packs)) s.packs = s.packs.map((_, i) => integer(raw.packs[i]));
      if (Array.isArray(raw.cards)) s.cards = s.cards.map((_, i) => integer(raw.cards[i]));
      if (raw.version >= 5 && CARDS.some(c => c.kind === 'weapon' && c.id === raw.weapon && s.cards[CARDS.indexOf(c)] > 0)) s.weapon = raw.weapon;
      s.discovered=s.cards.map((n,i)=>Math.max(n,integer(raw.discovered?.[i])));
      // Old inventories stay ordinary; loading a save never rolls or grants new shiny cards.
      if(raw.version>=7){
        s.shinyCards=s.cards.map((n,i)=>Math.min(n,integer(raw.shinyCards?.[i])));
        s.shinyDiscovered=s.discovered.map((n,i)=>Math.min(n,Math.max(s.shinyCards[i],integer(raw.shinyDiscovered?.[i]))));
        s.shinyEquipped=Array.isArray(raw.shinyEquipped)?[...new Set(raw.shinyEquipped)].filter(id=>{const i=(cardIndices.get(id)??-1);return i>=0&&s.shinyCards[i]>0;}):[];
      }
      if(raw.version>=6&&Array.isArray(raw.equipped))s.equipped=[...new Set(raw.equipped)].filter(id=>CARDS.some((c,i)=>c.id===id&&c.kind!=='weapon'&&s.cards[i]>0)).slice(0,DECK_LIMIT);
      for (const key of Object.keys(s.stats)) s.stats[key] = number(raw.stats?.[key]);
      for (const id of ['jester','twins','king']) {
        const record=raw.bosses?.[id];
        if(record&&integer(record.wins)>0)s.bosses[id]={wins:integer(record.wins),bestRemaining:Math.min(120,number(record.bestRemaining))};
      }
      s.stats.collected = Math.max(s.stats.collected, sum(s.packs));
      s.region = integer(raw.region, 0, REGIONS.length-1);
      if (s.totalCoins < REGIONS[s.region].threshold) s.region = 0;
      s.tier = Math.max(1, Math.min(integer(raw.tier, 1, 30), maxTier(s)));
      s.started = raw.started === true; s.running = s.started && raw.running === true;
      s.savedAt = Number.isFinite(raw.savedAt) && raw.savedAt > 0 ? Math.min(raw.savedAt, now) : now;
    } else if (legacy && Array.isArray(legacy.counts)) {
      s.packs = s.packs.map((_, i) => integer(legacy.counts[i]));
      s.stats.collected = sum(s.packs);
    }
    if(raw?.version>=8){const old=raw.pity||{};s.pity={step:integer(old.step,0,1e12),count:integer(old.count,0,69),hiFirst:old.hiFirst===true,hiWait:integer(old.hiWait,0,2),ancCount:integer(old.ancCount,0,60),ancDone:old.ancDone===true,ancDup:integer(old.ancDup,0,5)};}
    else if(sum(s.discovered)>0)s.pity.step=DROP_RULES.newbie.length;
    if(raw?.version>=9)initializeCards(s,raw);
    // Old unopened inventory is settled once, then persisted with no pending packs.
    const migrated = { count: 0, cards: CARDS.map(() => 0) };
    s.packs.forEach((count, type) => {
      const receipt = revealCards(s, type, count, Math.random, !(raw?.version>=8));
      migrated.count += receipt.count;
      receipt.cards.forEach((n, i) => migrated.cards[i] += n);
    });
    s.packs.fill(0);
    s.discovered=s.cards.map((n,i)=>Math.max(n,s.discovered[i]||0));
    if(!raw||raw.version<6)s.equipped=CARDS.filter((c,i)=>c.kind!=='weapon'&&s.cards[i]>0).slice(0,DECK_LIMIT).map(c=>c.id);
    s.shinyEquipped=s.shinyEquipped.filter(id=>s.weapon===id||s.equipped.includes(id));

    s.stats.opened = Math.max(s.stats.opened,raw?.version>=8?migrated.count:sum(s.discovered));
    s.stats.collected = Math.max(s.stats.collected, s.stats.opened);
    if(!(raw?.version>=9)){const deferred=s.pendingCards;initializeCards(s,raw);for(const v of deferred)queueCard(s,v.id,v.quality,v.shiny,v.count,false);}
    Object.defineProperty(s, 'autoOpened', { value: migrated, enumerable: false });
    return s;
  }
  const cardLevel = count => Math.min(PackEffects.GROWTH.maxLevel,Math.max(0,Math.floor(Number(count)||0)));
  function bonuses(s) {
    const result = { damage: 1, gold: 1, energyGain: 1 };
    for(const {c,i} of bonusCards)if(owns(s,i)&&s.equipped.includes(c.id))result[c.effect]+=ownedStats(s,i).bonus;
    return result;
  }
  function metrics(s) {
    const b = bonuses(s), levels = s.skills;
    const damage = Math.max(1,(1+levels.sharp)*b.damage*(1+.02*levels.heavy));
    const spawnInterval = 1.7-1.25*levels.supply/30;
    const goldMultiplier = (1+.08*levels.value)*b.gold;
    return { damage, spawnInterval, goldMultiplier, energyRequired: 20 - levels.focus, energyGain: b.energyGain,
      frenzyDuration: 6 + levels.fervor * .3, frenzyMultiplier: 1.5 + levels.burst * .05,
      cleaveRatio: levels.cleave * .08, executeRatio: levels.execute * .03, comboGold: 1 + levels.fortune * .03, luck:luck(s), bonus: b };
  }
  const maxTier = s => Math.min(30, 1 + Math.floor(Math.sqrt(s.totalCoins/100)));
  function packSpec(s, type = s.region, tier = s.tier) {
    const p = PACKS[type];
    return { type, tier, hp: p.hp * (1+.10*(tier-1)+.003*(tier-1)**2), reward: Math.max(1, Math.round(100*p.reward * (1+.14*(tier-1)+.004*(tier-1)**2) * metrics(s).goldMultiplier)/100) };
  }
  const cost = (s, id) => { const u = SKILLS.find(u => u.id === id); return u ? Math.ceil(u.base*(1+.22*s.skills[id]+.035*s.skills[id]**2)) : Infinity; };
  function unlocked(s, id) {
    const skill = SKILLS.find(skill => skill.id === id);
    return !!skill && skill.requires.every(([parent, level]) => s.skills[parent] >= level);
  }
  function purchase(s, id) {
    const skill = SKILLS.find(skill => skill.id === id);
    if (!skill || !unlocked(s, id) || s.skills[id] >= skill.max || s.coins < cost(s, id)) return false;
    s.coins = Math.max(0, s.coins - cost(s, id)); s.skills[id]++; return true;
  }
  function award(s, type, tier, count = 1, chain = false, random = Math.random) {
    count = integer(count, 0, 1e6);
    if (!PACKS[type] || !Number.isInteger(tier) || tier < 1 || tier > 30 || count < 1) return 0;
    const before = s.coins;
    const reward = Math.max(1, Math.round(100*packSpec(s, type, tier).reward * (chain ? metrics(s).comboGold : 1))/100) * count;
    const receipt=revealCards(s,type,count,random,false,tier);Object.defineProperty(s,'lastDrop',{value:receipt,writable:true,configurable:true,enumerable:false});
    s.coins = Math.min(MAX_MONEY, s.coins + reward); s.totalCoins = Math.min(MAX_MONEY, s.totalCoins + reward);s.stats.collected += count;
    return s.coins - before;
  }
  function credit(s, amount) {
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    const before = s.coins;
    s.coins = Math.min(MAX_MONEY, s.coins + amount); s.totalCoins = Math.min(MAX_MONEY, s.totalCoins + amount);
    return s.coins - before;
  }
  function legacyRevealCards(s, type, count = 1, random = Math.random, legacy = false, tier = 1, shinyRandom = random) {
    const found = CARDS.map(() => 0),shinyFound=CARDS.map(()=>0);
    count = integer(count);
    if (!Number.isInteger(type) || !PACKS[type] || count < 1) return { count: 0, cards: found, shinyCards: shinyFound, bonusGold: 0 };
    const weights = CARDS.map(()=>0);weights[type*2]=.5;weights[type*2+1]=.5;
    // Common first card, mechanics, common second card: retain deterministic legacy endpoints.
    const order = [type*2,...CARDS.map((_,i)=>i).filter(i=>i>=6),type*2+1];
    if (count <= 4096) {
      for (let k = 0; k < count; k++) {
        let roll=Math.max(0,Math.min(.999999999,Number(random())||0)),selected=order.at(-1);
        for(const i of order){roll-=weights[i];if(roll<0){selected=i;break;}}
        found[selected]++;
      }
    } else {
      // Bounded sequential binomial approximation; card counts remain exactly conserved.
      let remaining=count, mass=1;
      order.forEach((i,k)=>{
        if(k===order.length-1){found[i]=remaining;return;}
        const probability=Math.min(1,Math.max(0,weights[i]/Math.max(Number.EPSILON,mass)));
        const normal=Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,random())))*Math.cos(2*Math.PI*random());
        const n=Math.max(0,Math.min(remaining,Math.round(remaining*probability+Math.sqrt(remaining*probability*(1-probability))*normal)));
        found[i]=n;remaining-=n;mass-=weights[i];
      });
    }
    const goldEnabled=!legacy&&PackEffects.activeLevel(s,'openingGold')>0;
    const bonusCount=goldEnabled?(count<=4096?Array.from({length:count},()=>random()<.3?1:0).reduce((a,b)=>a+b,0):Math.round(count*.3)):0;
    const bonusGold=credit(s,bonusCount*packSpec(s,type,tier).reward*.5);
    s.shinyCards??=CARDS.map(()=>0);s.shinyDiscovered??=CARDS.map(()=>0);
    // Roll after the complete ordinary card/gold draw, so variant RNG cannot change this receipt's card pool.
    found.forEach((n,i)=>{if(!legacy&&n)shinyFound[i]=sampleShiny(n,shinyRandom);});
    found.forEach((n, i) => {
      s.cards[i] = Math.min(MAX_COUNT, (s.cards[i]||0) + n);s.discovered[i]=Math.min(MAX_COUNT,(s.discovered[i]||0)+n);
      s.shinyCards[i]=Math.min(s.cards[i],(s.shinyCards[i]||0)+shinyFound[i]);
      s.shinyDiscovered[i]=Math.min(s.discovered[i],(s.shinyDiscovered[i]||0)+shinyFound[i]);
    });
    s.stats.opened += count;
    return { count, cards: found, shinyCards: shinyFound, bonusGold };
  }
  // Original v38666 db/run/pity scripts were byte-verified against the downloaded public PCK.
  const DROP_RULES=Object.freeze({cardCap:.1,cardLevel:.04,packLevelStep:2,newbie:Object.freeze([6,12,18,30,40,50,60,70]),ancientAt:60,ancientDuplicateLimit:5,coinWeights:Object.freeze([85,12,3]),coinAdd:Object.freeze([0,.5,1.5])});
  const packLevel=(s,tier=s.tier)=>Math.max(0,(tier-1)*DROP_RULES.packLevelStep);
  function qualityWeights(type,lv=0){
    const p=PACKS[type];if(!p)return [];
    const total=sum(p.odds),w=[0];let rest=0;
    for(let r=1;r<6;r++){const v=p.odds[r]>0||p.up[r]>0?Math.max(0,100*p.odds[r]/total+p.up[r]*Math.max(0,lv)):0;w.push(v);rest+=v;}
    w[0]=Math.max(0,100-rest);return w;
  }
  function packOdds(s,type=s.region,tier=s.tier){
    if(!PACKS[type])return null;
    const lv=packLevel(s,tier),weights=qualityWeights(type,lv),total=sum(weights);
    return {cardChance:Math.min(DROP_RULES.cardCap,PACKS[type].card*(1+DROP_RULES.cardLevel*lv))+luck(s)*.001,quality:weights.map(n=>n/total),level:lv,shinyChance:shinyChance(s),coin: DROP_RULES.coinWeights.map(n=>n/100)};
  }
  const rng=random=>Math.max(0,Math.min(1-Number.EPSILON,Number(random())||0));
  function weightedIndex(weights,random){let x=rng(random)*sum(weights);for(let i=0;i<weights.length;i++){x-=weights[i];if(x<0)return i;}return weights.length-1;}
  function dropQualityWeights(s,type,tier=s.tier){const odds=packOdds(s,type,tier);if(!odds)return [];const rare=PackEffects.activeLevel(s,'rare')>0?PackEffects.parameters(s,'rare').weight:1,w=odds.quality.map((n,q)=>n*(q>=2?rare:1)*(1+.02*luck(s)*q)),total=sum(w);return w.map(n=>n/total);}
  function dropWeights(s,type,legacy=false,tier=s.tier){
    if(legacy){const w=CARDS.map(()=>0);if(type<3){w[type*2]=.5;w[type*2+1]=.5;}return w;}
    if(!packOdds(s,type,tier))return CARDS.map(()=>0);
    const pokemon=PackEffects.activeLevel(s,'pokemon')>0?PackEffects.parameters(s,'pokemon').weight:1,loadout=[...s.equipped,...(s.weapon==='normal'?[]:[s.weapon])],main=CARDS.find(c=>c.id===loadout[0])?.type,top=Math.max(...CARDS.map((c,i)=>ownedLevel(s,i)));
    const weights=CARDS.map((c,i)=>{let w=s.discovered[i]===0?(c.type===main?3:2):loadout.includes(c.id)?(top<3&&c.id===loadout[0]?6:2):1;return w*(c.kind==='pokemon'?pokemon:1);}),total=sum(weights);return weights.map(w=>w/total);
  }
  function initialPity(){return {step:0,count:0,hiFirst:false,hiWait:0,ancCount:0,ancDone:false,ancDup:0};}
  function pickCard(s,type,tier,random,qualityWeightsOverride=null,guided=true){
    const weights=dropWeights(s,type,false,tier);let quality=weightedIndex(qualityWeightsOverride||dropQualityWeights(s,type,tier),random),special=null;
    if(guided&&s.pity.step===1){const types=new Set(CARDS.filter((_,i)=>s.discovered[i]>0).map(c=>c.type));special=CARDS.map((c,i)=>i).filter(i=>!types.has(CARDS[i].type));}
    else if(guided&&s.pity.step===2){const main=CARDS.find(c=>c.id===s.equipped[0])?.type;special=CARDS.map((c,i)=>i).filter(i=>!s.discovered[i]&&CARDS[i].type===main);if(special.length)quality=0;}
    return {index:special?.length?special[Math.floor(rng(random)*special.length)]:weightedIndex(weights,random),quality,qualityWeighted:!(guided&&s.pity.step===2&&special?.length),cardWeighted:!special?.length};
  }
  function protectCard(s,card,type,tier,random){
    const p=s.pity;let {index,quality}=card;
    if(type>0&&!p.hiFirst){if(quality>=1)p.hiFirst=true;else if(!s.discovered[index]){quality=1;p.hiFirst=true;}}
    if(sum(s.discovered)===0){index=0;quality=0;}
    if(quality===5){const missing=CARDS.map((c,i)=>i).filter(i=>s.seenQualities[i]<5);if(s.seenQualities[index]<5)p.ancDup=0;else if(missing.length){if(p.ancDup>=DROP_RULES.ancientDuplicateLimit){index=missing[Math.floor(rng(random)*missing.length)];p.ancDup=0;}else p.ancDup++;}}
    return {index,quality,qualityWeighted:card.qualityWeighted&&quality===card.quality,cardWeighted:card.cardWeighted&&index===card.index};
  }
  function binomial(n,p,random){
    if(p<=0||n<=0)return 0;if(p>=1)return n;
    if(n<=4096){let k=0;for(let i=0;i<n;i++)if(rng(random)<p)k++;return k;}
    if(n*p<32){const u=rng(random);let mass=Math.exp(n*Math.log1p(-p)),cdf=mass,k=0;while(u>cdf&&k<Math.min(n,200)){mass*=((n-k)/(k+1))*p/(1-p);k++;cdf+=mass;}return k;}
    const z=Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,rng(random))))*Math.cos(2*Math.PI*rng(random));return Math.max(0,Math.min(n,Math.round(n*p+Math.sqrt(n*p*(1-p))*z)));
  }
  function multinomial(n,weights,random){let left=n,mass=sum(weights);const out=weights.map(()=>0);weights.forEach((w,i)=>{if(i===weights.length-1)out[i]=left;else{const k=binomial(left,w/Math.max(Number.EPSILON,mass),random);out[i]=k;left-=k;mass-=w;}});return out;}
  function revealCards(s,type,count=1,random=Math.random,legacy=false,tier=s.tier||1,shinyRandom=random,options={}){
    if(legacy)return legacyRevealCards(s,type,count,random,true,tier);
    const out={count:0,cardCount:0,cards:CARDS.map(()=>0),shinyCards:CARDS.map(()=>0),loot:[],coinTiers:[0,0,0],bonusGold:0,openingGoldBonus:0,forced:0,spirits:0,extraCards:0,successfulPacks:0,effectTriggers:[]};
    count=integer(count);if(!Number.isInteger(type)||!PACKS[type]||!Number.isInteger(tier)||tier<1||tier>30||count<1)return out;
    s.pity??=initialPity();s.pendingCards??=[];s.seenQualities??=CARDS.map((c,i)=>s.discovered[i]>0?ownedQuality(s,i):-1);
    const p=s.pity,odds=options.odds||packOdds(s,type,tier),base=options.unitReward??packSpec(s,type,tier).reward,uncoloured=new Map();
    const coinWeights=Array.isArray(options.coinWeights)&&options.coinWeights.length===3&&options.coinWeights.every(n=>Number.isFinite(n)&&n>=0)&&sum(options.coinWeights)>0?options.coinWeights:DROP_RULES.coinWeights;
    const quality=options.quality||dropQualityWeights(s,type,tier),multiChance=Math.max(0,Math.min(1,options.multiChance||0)),maxCards=Math.max(1,Math.min(5,options.maxCards||1));
    const trigger=id=>{if(!out.effectTriggers.includes(id))out.effectTriggers.push(id);};
    const grant=({index:i,quality,qualityWeighted=false,cardWeighted=false},n=1)=>{if(!n)return;
      if(qualityWeighted&&quality>=2&&PackEffects.activeLevel(s,'rare')>0)trigger('rare');
      if(cardWeighted&&CARDS[i].kind==='pokemon'&&PackEffects.activeLevel(s,'pokemon')>0)trigger('pokemon');const key=i+':'+quality;uncoloured.set(key,{index:i,quality,count:(uncoloured.get(key)?.count||0)+n});out.cards[i]+=n;out.cardCount+=n;s.discovered[i]=Math.min(MAX_COUNT,s.discovered[i]+n);s.seenQualities[i]=Math.max(s.seenQualities[i],quality);};
    const exact=Math.min(count,options.exactLimit??4096);
    for(let k=0;k<exact;k++){
      const before=out.cardCount,roll=rng(random),newbie=p.step<DROP_RULES.newbie.length,due=newbie&&p.count+1>=DROP_RULES.newbie[p.step],hold=type===0&&(options.totalCoins??s.totalCoins)>=REGIONS[1].threshold&&!p.hiFirst&&p.hiWait<2;
      let got=roll<odds.cardChance,forced=false;
      if(!got&&due){if(hold)p.hiWait++;else{got=true;forced=true;}}
      if(got){grant(protectCard(s,pickCard(s,type,tier,random,quality),type,tier,random));p.step++;p.count=0;if(forced)out.forced++;}else if(newbie)p.count=Math.min(DROP_RULES.newbie[p.step]-1,p.count+1);
      if(type===4&&!p.ancDone){if(s.seenQualities.some(q=>q===5))p.ancDone=true;else if(++p.ancCount>=DROP_RULES.ancientAt){const weights=dropWeights(s,type,false,tier);grant({index:weightedIndex(weights,random),quality:5,cardWeighted:true});p.ancDone=true;if(!got){p.step++;p.count=0;}}}
      const baseCards=out.cardCount-before;out.spirits+=baseCards;if(baseCards)out.successfulPacks++;
      if(baseCards&&maxCards>1&&multiChance>0&&rng(random)<multiChance){const target=2+Math.floor(rng(random)*(maxCards-1)),extra=Math.max(0,target-baseCards);for(let j=0;j<extra;j++)grant(protectCard(s,pickCard(s,type,tier,random,quality,false),type,tier,random));out.extraCards+=extra;}
      const jackpot=got?0:weightedIndex(coinWeights,random);out.coinTiers[jackpot]++;
    }
    const rest=count-exact;
    if(rest){
      const cards=binomial(rest,odds.cardChance,random);out.spirits+=cards;out.successfulPacks+=cards;
      const triggers=multiChance>0&&maxCards>1?binomial(cards,multiChance,random):0,extra=triggers?sum(multinomial(triggers,Array(maxCards-1).fill(1),random).map((n,i)=>n*(i+1))):0;out.extraCards+=extra;
      const qualities=multinomial(cards+extra,quality,random);
      qualities.forEach((n,quality)=>{if(n)multinomial(n,dropWeights(s,type,false,tier),random).forEach((amount,index)=>grant({index,quality,qualityWeighted:true,cardWeighted:true},amount));});p.step+=cards;
      const coins=multinomial(rest-cards,coinWeights,random);coins[0]+=cards;coins.forEach((n,i)=>out.coinTiers[i]+=n);
    }
    for(const {index:i,quality,count:n}of uncoloured.values()){
      const shiny=binomial(n,options.shinyChance??shinyChance(s),shinyRandom);out.shinyCards[i]+=shiny;s.shinyDiscovered[i]=Math.min(MAX_COUNT,s.shinyDiscovered[i]+shiny);
      for(const [variant,amount]of [[false,n-shiny],[true,shiny]])if(amount){const loot={id:CARDS[i].id,quality,shiny:variant,count:amount};out.loot.push(loot);queueCard(s,loot.id,quality,variant,amount,false);}
    }
    const naturalGold=sum(out.coinTiers.map((n,i)=>n*DROP_RULES.coinAdd[i]))*base;let extra=naturalGold;
    if(PackEffects.activeLevel(s,'openingGold')>0){const g=PackEffects.parameters(s,'openingGold');out.openingGoldBonus=binomial(count,g.chance,random)*base*g.goldShare;extra+=out.openingGoldBonus;}
    out.bonusGold=options.credit===false?extra:credit(s,extra);out.openingGoldBonus=Math.min(out.openingGoldBonus,Math.max(0,out.bonusGold-naturalGold));out.count=count;s.stats.opened+=count;return out;
  }
  function choosePackType(s,random=Math.random){return weightedIndex(PACKS.map((p,i)=>i<=s.region?p.weight:0),random);}
  function equip(s,id,shiny=null){
    if(id==='normal'){s.shinyEquipped=s.shinyEquipped.filter(v=>v!==s.weapon);s.weapon='normal';return true;}
    const i=(cardIndices.get(id)??-1);if(!owns(s,id))return false;
    const weapon=CARDS[i].kind==='weapon';if(!weapon&&!s.equipped.includes(id)&&s.equipped.length>=DECK_LIMIT)return false;
    if(shiny===true&&!(s.cardSkins[i]&SKIN.shiny))return false;
    const appearance=shiny===null?s.cardAppearance[i]:shiny?(s.cardAppearance[i]|SKIN.shiny):(s.cardAppearance[i]&~SKIN.shiny);
    if(!Number.isInteger(appearance)||!owns(s,id,appearance))return false;
    if(weapon){s.shinyEquipped=s.shinyEquipped.filter(v=>v!==s.weapon);s.weapon=id;}else if(!s.equipped.includes(id))s.equipped.push(id);
    return selectAppearance(s,id,appearance);
  }
  function unequip(s,id){s.shinyEquipped=s.shinyEquipped.filter(v=>v!==id);if(s.weapon===id){s.weapon='normal';return true;}if(!s.equipped.includes(id))return false;s.equipped=s.equipped.filter(v=>v!==id);return true;}
  const sellPrice=(id,quality)=>{const c=CARDS.find(c=>c.id===id);return c?SALE_PRICES[quality==null?cardQuality(c):integer(quality,0,5)]:0;};
  function sell(s,id,count=1){const i=(cardIndices.get(id)??-1);if(count!==1||!owns(s,id))return null;const quality=ownedQuality(s,i),coins=credit(s,sellPrice(id,quality));s.cards[i]=0;s.shinyCards[i]=0;s.cardXP[i]=0;unequip(s,id);return{id,count:1,quality,coins};}
  // Compatibility adapter for existing visual integrations; gameplay never creates pending packs.
  function openPacks(s, type = -1, limit = 100, random = Math.random) {
    const receipt = { count: 0, cards: CARDS.map(() => 0), shinyCards: CARDS.map(() => 0),loot:[] };
    if (!Number.isInteger(type) || type < -1 || type >= PACKS.length) return receipt;
    let left = integer(limit, 0, 100);
    for (let i = 0; i < PACKS.length && left > 0; i++) {
      if (type !== -1 && type !== i) continue;
      const count = Math.min(integer(s.packs[i]), left), found = revealCards(s, i, count, random);
      s.packs[i] -= count;left-=count;receipt.count+=count;receipt.loot.push(...found.loot);
      found.cards.forEach((n, j) => {receipt.cards[j] += n;receipt.shinyCards[j]+=found.shinyCards[j];});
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
  globalThis.PackDeckRules = { PACKS, REGIONS, SKILLS, CARDS, SAVE_KEY, LEGACY_KEY, fresh, restore, BLADE, bladeTravel, freshBlade, spendBlade, rechargeBlade, bonuses, metrics, cardLevel, maxTier, packSpec, cost, unlocked, purchase, award, revealCards, openPacks, setRegion, setTier, format, sum, credit, dropWeights, dropQualityWeights, owns, equip, unequip, sell, sellPrice, DECK_LIMIT, cardDescription, cardStats, cardQuality, DROP_RULES, packLevel, qualityWeights, packOdds, choosePackType, EXPERIENCE, SKIN, xpLevel, ownedLevel, ownedQuality, ownedStats, ownedDescription, xpProgress, pendingCount, queueCard, settleCards, selectAppearance, SHINY_RATE, shinyChance, luck, variantCount };
})();
