import {ACTIVE,PASSIVE,BY_ID,BALANCE,SCENE_ORDER} from './data.js';
export const xpRequired=level=>Math.round(24+level*12+level*level*2);
export const LEVEL_GROWTH=Object.freeze({attack:1,maxHP:5});
export class Progression{
 constructor(seed=Date.now()){this.reset(seed);}
 reset(seed){this.version=1;this.seed=(seed>>>0)||1;this.revives=0;this.level=1;this.xp=0;this.totalXP=0;this.hp=BALANCE.baseHP;this.energy=100;this.energyRegenDelay=0;this.actives={};this.passives={};this.pending=0;this.offers=[];this.mode='title';this.scene='alley';this.wave=0;this.kills=0;this.combo=0;this.bestCombo=0;this.hunterAttack=0;this.time=0;this.activeTime=0;this.damageDealt=0;this.damageTaken=0;this.choices=[];this.completed=[];this.cooldowns={};this.buff=0;this.charged=false;this.chargeTimer=0;this.comboTimer=0;}
 random(){let x=this.seed;x^=x<<13;x^=x>>>17;x^=x<<5;this.seed=x>>>0;return this.seed/4294967296;}
 stacks(id){return this.passives[id]??0;}
 stats(){const growth=Math.max(0,this.level-1),speed=1+this.stacks('speedCore')*.2+this.stacks('speed')*.1;return {maxHP:BALANCE.baseHP+growth*LEVEL_GROWTH.maxHP+100*this.stacks('health'),attack:BALANCE.baseAttack+growth*LEVEL_GROWTH.attack+20*this.stacks('power')+this.hunterAttack+this.combo*this.stacks('combo'),speed:BALANCE.baseSpeed*speed*(this.buff>0?1.2:1),animation:speed,frontReduction:Math.min(.8,this.stacks('warrior')*.2),swordMultiplier:1+this.stacks('sword')*.3,buffAttack:this.buff>0?1.4+.15*((this.actives.burst??1)-1):1};}
 gainXP(amount){if(!Number.isFinite(amount)||amount<=0)return 0;this.xp+=amount;this.totalXP+=amount;let count=0;while(this.xp>=xpRequired(this.level)){this.xp-=xpRequired(this.level);this.level++;count++;}if(count&&this.hp>0)this.heal(count*LEVEL_GROWTH.maxHP);return count;}
 heal(value){const before=this.hp;this.hp=Math.min(this.stats().maxHP,this.hp+Math.max(0,value));return this.hp-before;}
 tick(dt){if(this.mode!=='playing')return;this.time+=dt;this.buff=Math.max(0,this.buff-dt);for(const k of Object.keys(this.cooldowns))this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);if(this.stacks('charge')){this.chargeTimer+=dt;if(this.chargeTimer>=3){this.charged=true;this.chargeTimer%=3;}}this.comboTimer=Math.max(0,this.comboTimer-dt);if(!this.comboTimer)this.combo=0;}
 hit(){this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);this.comboTimer=3.2;}
 snapshot(){return JSON.parse(JSON.stringify(this));}
 static restore(raw){if(!raw||!Number.isInteger(raw.revives)||raw.revives<0||raw.revives>1||raw.version!==1||!SCENE_ORDER.includes(raw.scene)||!Number.isSafeInteger(raw.level)||raw.level<1||raw.level>10000||!Number.isFinite(raw.hp)||raw.hp<0||!Number.isFinite(raw.xp)||raw.xp<0||raw.xp>=xpRequired(raw.level)||!Number.isSafeInteger(raw.pending)||raw.pending<0||raw.pending>1000)return null;
  for(const [field,list,max]of [['actives',ACTIVE,3],['passives',PASSIVE,10000]]){if(!raw[field]||typeof raw[field]!=='object'||Array.isArray(raw[field]))return null;for(const [id,n]of Object.entries(raw[field]))if(!list.some(x=>x.id===id)||!Number.isSafeInteger(n)||n<1||n>max)return null;}
  if(!Array.isArray(raw.offers)||new Set(raw.offers).size!==raw.offers.length||raw.offers.some(id=>!BY_ID[id])||!Number.isInteger(raw.wave)||raw.wave<0||raw.wave>6)return null;
  if(!Number.isFinite(raw.time)||raw.time<0||raw.activeTime!==undefined&&(!Number.isFinite(raw.activeTime)||raw.activeTime<0))return null;
  if(raw.energy!==undefined&&(!Number.isFinite(raw.energy)||raw.energy<0||raw.energy>100)||raw.energyRegenDelay!==undefined&&(!Number.isFinite(raw.energyRegenDelay)||raw.energyRegenDelay<0||raw.energyRegenDelay>.800001))return null;
  const run=new Progression(raw.seed);Object.assign(run,raw);run.activeTime=raw.activeTime??raw.time;if(run.hp>run.stats().maxHP)return null;
  // Legacy upgrades already increased level. Derive growth from that level once,
  // clear the obsolete choice queue, and leave resuming to the normal load flow.
  if(run.pending&&(raw.offers.length!==3||raw.offers.some(id=>ACTIVE.some(s=>s.id===id)&&(run.actives[id]??0)>=BALANCE.upgradeMax)))return null;
  run.pending=0;run.offers=[];run.cooldowns={...run.cooldowns,shieldParry:0,dash:0};run.mode='paused';return run;
 }
}
