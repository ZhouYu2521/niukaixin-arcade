/* 44-card equipment shares the current save, economy and 21 talents. */
(() => {
  'use strict';
  const P=PackProgression,R=PackDeckRules,E=PackEffects,limit=1e12;
  const credit=(s,n,combat=true)=>{n=Math.max(0,Math.min(P.MAX_MONEY,Number(n)||0));const before=s.coins;s.coins=Math.min(P.MAX_MONEY,s.coins+n);s.totalCoins=Math.min(P.MAX_MONEY,s.totalCoins+n);if(combat)P.recordRunGold(s,s.coins-before);return s.coins-before;};
  function seedCollection(s,d){
    for(let i=0;i<6;i++){
      if(!s.cards[i])continue;
      const row=P.qualityRow(s,i),q=row.findLastIndex(n=>n>0),shiny=P.shinyRow(s,i).some(n=>n>0);
      d.cards[i]=1;d.discovered[i]=s.cards[i];d.cardQualities[i]=Math.max(0,q);d.seenQualities[i]=q;
      d.cardXP[i]=Math.min(2600,Math.max(0,P.cardLevelFor(s,i)-1)*100);
      d.cardSkins[i]=(shiny?1:0)|(q===5?2:0);d.cardAppearance[i]=q===5?2:0;
    }
    // Import actual inventory only. Choosing equipment remains a player action.
  }
  function attach(s,raw){
    if(raw?.loadout?.version===9)dRestore();
    else if(raw?.cards?.length>6&&raw?.skillSchema!==2)s.loadout=R.restore(raw);
    else{s.loadout=R.fresh();seedCollection(s,s.loadout);}
    function dRestore(){s.loadout=R.restore(raw.loadout);}
    if(R.pendingCount(s.loadout)>0){const receipt=R.settleCards(s.loadout);credit(s,receipt.coins,false);}
    if(raw?.cards?.length>6&&raw?.skillSchema!==2){
      for(let i=0;i<6;i++){
        const d=s.loadout,count=d.discovered[i],q=Math.max(0,d.seenQualities[i]);
        s.cards[i]=count;s.cardQualities[i]=Array(6).fill(0);s.cardQualities[i][q]=count;
        s.cardShinyCounts[i]=Array(6).fill(0);s.cardShinyCounts[i][q]=Math.min(count,d.shinyDiscovered[i]);
        s.cardExperience[i]=Math.max(count,2**R.ownedLevel(d,i)-1);
      }
    }
    const rawNew=raw?.loadout?.collectionNew||raw?.collectionNew;s.loadout.collectionNew={};
    for(const c of R.CARDS)for(const shiny of [false,true])if(rawNew?.[c.id+':'+Number(shiny)]===true)s.loadout.collectionNew[c.id+':'+Number(shiny)]=true;
    if(!rawNew)for(const entry of P.newCardEntries(s))s.loadout.collectionNew['legacy-'+entry.index+':'+Number(entry.shiny)]=true;
    // The former adapter never advanced pity. Import progress without granting historical loot.
    if(raw?.loadout?.dropRuleRevision!==1&&!(raw?.cards?.length>6&&raw?.skillSchema!==2)){
      const d=s.loadout,n=R.sum(d.discovered);d.pity.step=Math.max(d.pity.step,Math.min(8,n));
      d.pity.hiFirst ||= d.seenQualities.some(q=>q>=1);d.pity.ancDone ||= d.seenQualities.some(q=>q===5);
    }
    s.loadout.dropRuleRevision=1;s.loadoutSchema=1;sync(s);return s.loadout;
  }
  function sync(s){const d=s.loadout;if(!d)return;d.baseCapacity=100+20*s.skills.capacity;d.baseRecharge=25+5*s.skills.recharge;}
  const restore=P.restore;
  P.restore=(raw,legacy,now)=>{const base=raw?.cards?.length>6&&raw?.skillSchema!==2?{...raw,packs:[0,0,0]}:raw;const s=restore(base,legacy,now);attach(s,raw);return s;};
  function bonuses(s){return R.bonuses(s.loadout);}
  function bonusEffects(s,attribute){return R.CARDS.filter(c=>c.step&&c.effect===attribute&&s.loadout.equipped.includes(c.id)&&R.owns(s.loadout,c.id)).map(c=>c.id);}
  const roll=(weights,random)=>{let n=Math.max(0,Math.min(1-Number.EPSILON,Number(random())||0))*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i;}return weights.length-1;};
  function qualityWeights(s,grade=1,tier=s.tier){const m=P.metrics(s),d=s.loadout,rare=E.activeLevel(d,'rare')?E.parameters(d,'rare').weight:1,weights=R.qualityWeights(grade-1,R.packLevel(d,tier)).map((w,i)=>w*(i>=2?rare:1)*(1+.02*m.luck*i)),total=R.sum(weights);return weights.map(w=>w/total);}
  function packOdds(s,grade=1,tier=s.tier){return {grade,tier,cardChance:P.cardChance(s,grade,tier),quality:qualityWeights(s,grade,tier),shinyChance:P.metrics(s).shinyChance};}
  function openReward(s,type,count,random,options={}){
    const d=s.loadout,m=P.metrics(s),grade=Math.max(1,Math.min(5,Math.floor(options.grade||1))),tier=Math.max(1,Math.min(30,Math.floor(options.tier||s.tier))),odds=packOdds(s,grade,tier);
    const levelsBefore=new Map(R.CARDS.map((c,i)=>[i,R.owns(d,i)?R.ownedLevel(d,i):0]));
    const beforePresentation=new Map(R.CARDS.map((c,i)=>[i,{normal:d.discovered[i]-d.shinyDiscovered[i],shiny:d.shinyDiscovered[i],level:d.discovered[i]>0?R.xpLevel(d.cardXP[i]):0}]));
    const result=R.revealCards(d,grade-1,count,random,false,tier,random,{odds,quality:odds.quality,shinyChance:odds.shinyChance,unitReward:options.unitReward??P.packSpec(s,type,tier,grade).reward,totalCoins:s.totalCoins,credit:false,multiChance:m.cardGainChance,maxCards:m.cardGainMaxCount,coinWeights:options.coinWeights,exactLimit:512});
    const receipt=reveal(s,type,result.cardCount,random,{combat:true,loot:result.loot,queued:true,levelsBefore,beforePresentation,triggeredEffects:result.effectTriggers||[]});
    s.stats.opened+=count;const extra=credit(s,result.bonusGold);s.lastLoadoutDrop.coins+=extra;s.lastLoadoutDrop.grade=grade;s.lastLoadoutDrop.tier=tier;s.lastLoadoutDrop.odds=odds;
    s.lastLoadoutDrop.coinTiers=[...result.coinTiers];
    if(result.openingGoldBonus>0&&extra>result.bonusGold-result.openingGoldBonus)s.lastLoadoutDrop.effects.push('openingGold');
    return {count,cards:receipt.cards,spirits:result.spirits,extraCards:result.extraCards,successfulPacks:result.successfulPacks,forced:result.forced,coinTiers:result.coinTiers,bonusGold:extra,loot:result.loot,odds};
  }
  function collectionEntry(s,index,shiny=false){const d=s.loadout,count=shiny?d.shinyDiscovered[index]:d.discovered[index];return {quality:Math.max(0,d.seenQualities[index]),count,total:d.discovered[index],experience:d.cardXP[index],isNew:count>0&&d.collectionNew?.[R.CARDS[index].id+':'+Number(shiny)]===true};}
  function newEntries(s){return R.CARDS.flatMap((_,index)=>[false,true].flatMap(shiny=>{const e=collectionEntry(s,index,shiny);return e.isNew?[{index,quality:e.quality,shiny}]:[];}));}
  function markSeen(s,index,shiny=false){const c=R.CARDS[index];if(!c||!collectionEntry(s,index,shiny).isNew)return false;delete s.loadout.collectionNew[c.id+':'+Number(shiny)];if(index<6)for(let q=0;q<6;q++)P.markCardSeen(s,index,q,shiny);return true;}
  function openingGold(s,type,count,random,unitReward){
    const d=s.loadout;if(!E.activeLevel(d,'openingGold')||count<=0)return 0;
    const v=E.parameters(d,'openingGold');let triggers=0;
    if(count<=4096){for(let k=0;k<count;k++)if(random()<v.chance)triggers++;}
    else{const z=Math.sqrt(-2*Math.log(Math.max(Number.EPSILON,random())))*Math.cos(2*Math.PI*random());triggers=Math.max(0,Math.min(count,Math.round(count*v.chance+Math.sqrt(count*v.chance*(1-v.chance))*z)));}
    if(!triggers)return 0;
    const extra=credit(s,triggers*(unitReward??P.packSpec(s,type).reward)*v.goldShare);
    if(extra<=0)return 0;
    s.lastLoadoutDrop??={loot:[],coins:0,received:0,effects:[]};s.lastLoadoutDrop.coins+=extra;s.lastLoadoutDrop.effects.push('openingGold');return extra;
  }
  function grantCollection(s,i,q,shiny,count,combat){
    const before=P.variantRow(s,i,shiny)[q],n=Math.min(count,limit-s.cards[i]);if(!n)return;
    s.cardQualities[i][q]+=n;if(shiny)s.cardShinyCounts[i][q]+=n;
    s.cardExperience[i]=Math.min(limit*3,P.cardExperience(s,i)+n*(combat?P.metrics(s).combatExperienceMultiplier:1));s.cards[i]+=n;
    if(!before)s.newCards[P.variantKey(i,q,shiny)]=true;
  }
  function reveal(s,type,count,random,options={}){
    const d=s.loadout,m=P.metrics(s),found=Array(6).fill(0),loot=[],batch=new Map();
    const weights=R.dropWeights(d,type,false,s.tier),quality=qualityWeights(s,options.grade||5);
    const add=(i,q,shiny,n)=>{if(!n)return;const key=i+':'+q+':'+Number(shiny),v=batch.get(key)||{i,q,shiny,count:0};v.count+=n;batch.set(key,v);};
    if(options.loot){for(const v of options.loot)add(R.CARDS.findIndex(c=>c.id===v.id),v.quality,v.shiny,v.count);}
    else if(count<=4096){
      for(let k=0;k<count;k++){
        const i=R.sum(d.discovered)===0&&k===0?0:roll(weights,random),q=roll(quality,random),shiny=random()<m.shinyChance;
        add(i,q,shiny,1);
      }
    }else{
      // Preserve exact card count with bounded work for large historical inventories.
      let left=count,mass=weights.reduce((a,b)=>a+b,0);
      weights.forEach((w,i)=>{const n=i===weights.length-1?left:Math.min(left,Math.round(left*w/Math.max(Number.EPSILON,mass)));left-=n;mass-=w;
        let remaining=n,qMass=quality.reduce((a,b)=>a+b,0);quality.forEach((wq,q)=>{const amount=q===5?remaining:Math.min(remaining,Math.round(remaining*wq/Math.max(Number.EPSILON,qMass)));remaining-=amount;qMass-=wq;const shiny=Math.round(amount*m.shinyChance);add(i,q,true,shiny);add(i,q,false,amount-shiny);});
      });
    }
    const levelsBefore=options.levelsBefore||new Map([...batch.values()].map(v=>[v.i,R.owns(d,v.i)?R.ownedLevel(d,v.i):0]));
    const beforePresentation=options.beforePresentation||new Map([...batch.values()].map(v=>[v.i,{normal:d.discovered[v.i]-d.shinyDiscovered[v.i],shiny:d.shinyDiscovered[v.i],level:d.discovered[v.i]>0?R.xpLevel(d.cardXP[v.i]):0}]));
    for(const v of batch.values()){
      if(!options.queued)R.queueCard(d,R.CARDS[v.i].id,v.q,v.shiny,Math.min(limit,v.count));if(options.combat)P.recordRunCards(s,v.q,Math.min(limit,v.count));
      if(options.combat)P.recordRunLoot(s,R.CARDS[v.i].id,v.q,v.shiny,Math.min(limit,v.count));
      if(v.i<6){grantCollection(s,v.i,v.q,v.shiny,v.count,options.combat);found[v.i]+=v.count;}
      loot.push({id:R.CARDS[v.i].id,quality:v.q,shiny:v.shiny,count:v.count});
    }
    const receipt=R.pendingCount(d)>0?R.settleCards(d):{received:0,coins:0,rows:[]};
    d.collectionNew??={};for(const row of receipt.rows){const id=R.CARDS[row.index].id;if(row.levelBefore===0||row.quality>row.fromQuality)d.collectionNew[id+':0']=true;if((row.newSkins&1)||(row.quality>row.fromQuality&&d.shinyDiscovered[row.index]>0))d.collectionNew[id+':1']=true;}
    if(options.combat&&m.combatExperienceMultiplier>1)for(const row of receipt.rows)d.cardXP[row.index]=Math.min(2600,d.cardXP[row.index]+Math.round(row.experience*(m.combatExperienceMultiplier-1)));
    if(options.combat)for(const i of new Set([...batch.values()].map(v=>v.i))){const before=levelsBefore.get(i);P.recordRunProgress(s,R.CARDS[i].id,before,R.owns(d,i)?R.ownedLevel(d,i):before);}
    if(options.combat)for(const v of batch.values()){const before=beforePresentation.get(v.i),isNew=(v.shiny?before.shiny:before.normal)===0,form=level=>Math.min(2,Math.max(0,E.stageOf(Math.max(1,level))-1)),evolved=form(R.ownedLevel(d,v.i))>form(before.level);P.recordRunPresentation(s,R.CARDS[v.i].id,v.q,v.shiny,isNew,evolved);}
    credit(s,receipt.coins,options.combat===true);if(!options.queued&&!options.purchase)s.stats.opened+=count;
    s.lastLoadoutDrop={loot,coins:receipt.coins,received:receipt.received,effects:options.triggeredEffects||['rare','pokemon'].filter(id=>E.activeLevel(d,id)>0&&loot.some(v=>id==='rare'?v.quality>=2:R.CARDS.find(c=>c.id===v.id)?.kind==='pokemon'))};
    return {count,cards:found};
  }
  function drawCards(s,count,random=Math.random){
    if(count!==10&&count!==100)throw new RangeError('Unsupported card purchase');
    const m=P.metrics(s),d=s.loadout,loot=[],before=R.CARDS.map((c,i)=>({normal:d.discovered[i]-d.shinyDiscovered[i],shiny:d.shinyDiscovered[i],level:R.ownedLevel(d,i)}));
    for(let n=0;n<count;n++){
      const grade=P.sampleGrade(s,random),i=roll(R.dropWeights(d,grade-1,false,s.tier),random),quality=roll(qualityWeights(s,grade),random),shiny=random()<m.shinyChance;
      loot.push({id:R.CARDS[i].id,quality,shiny,count:1});
    }
    // The receipt is presentation data. Cards settle once here, independently of the active round.
    const beforeCoins=s.coins;reveal(s,s.region,count,random,{loot,purchase:true});
    const result=s.lastLoadoutDrop;result.coins=Math.max(0,s.coins-beforeCoins);
    const harvest={coins:result.coins,qualities:P.QUALITIES.map(()=>0),loot:[],progress:{},opened:0,hits:0,bestCombo:0,seconds:0,completed:true,presented:false,tracking:0};
    for(const row of result.loot){const i=R.CARDS.findIndex(c=>c.id===row.id),old=before[i],level=R.ownedLevel(d,i),form=lv=>E.stageOf(Math.max(1,lv));harvest.qualities[row.quality]+=row.count;harvest.loot.push({...row,newCard:(row.shiny?old.shiny:old.normal)===0,evolved:form(level)>form(old.level)});harvest.progress[row.id]={before:old.level,after:level};}
    result.harvest=harvest;return result;
  }
  const tenPull=(s,random=Math.random)=>drawCards(s,10,random);
  function change(s,action,id,value){
    const d=s.loadout;let result;
    if(['equip','appearance','sell'].includes(action)&&id!=='normal'&&!R.owns(d,id,action==='appearance'?value:undefined))return false;
    if(action==='equip')result=R.equip(d,id);
    else if(action==='unequip')result=R.unequip(d,id);
    else if(action==='appearance')result=R.selectAppearance(d,id,value);
    else if(action==='sell'){result=R.sell(d,id,1);if(result)credit(s,result.coins,false);}
    return result||false;
  }
  globalThis.PackLoadout={rules:R,attach,sync,bonuses,bonusEffects,reveal,change,credit,openingGold,qualityWeights,packOdds,openReward,tenPull,drawCards,collectionEntry,newEntries,markSeen};
})();
