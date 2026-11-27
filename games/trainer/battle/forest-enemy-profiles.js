// Original forest enemy templates and local move categories.
export const forestEnemyProfiles={
  "Goblin":{"name":"哥布林","hp":45,"damage":6,"interval":0.85,"speed":50,"range":50,"move":"近身攻击","mode":"body","category":"伤害","boss":false},
  "GoblinThief":{"name":"哥布林盗贼","hp":55,"damage":10,"interval":0.62,"speed":60,"range":45,"move":"匕首刺击","mode":"body","category":"伤害","boss":false},
  "Orc":{"name":"兽人","hp":220,"damage":13,"interval":0.95,"speed":35,"range":55,"move":"近身挥击","mode":"body","category":"伤害","boss":false},
  "Orc Axe Raider":{"name":"掷斧兽人","hp":130,"damage":12,"interval":0.92,"speed":42,"range":120,"move":"飞斧","mode":"projectile","category":"伤害","boss":false},
  "Grimwolf Orc":{"name":"首领 · 格里姆狼兽人","hp":1900,"damage":20,"interval":0.9523809523809523,"speed":32,"range":75,"move":"近身挥击","mode":"body","category":"伤害","boss":true},
  "Charge Orc":{"name":"冲锋兽人","hp":360,"damage":18,"interval":0.82,"speed":48,"range":55,"move":"近身挥击","mode":"body","category":"伤害","boss":false},
  "Goblin Rider":{"name":"哥布林骑手","hp":260,"damage":21,"interval":0.78,"speed":78,"range":55,"move":"近身攻击","mode":"body","category":"伤害","boss":false},
  "Warg Orc":{"name":"座狼兽人","hp":360,"damage":30,"interval":0.8,"speed":72,"range":55,"move":"近身攻击","mode":"body","category":"伤害","boss":false},
  "Howl Orc":{"name":"首领 · 咆哮兽人","hp":5900,"damage":28,"interval":0.9090909090909091,"speed":33,"range":70,"move":"利爪挥击","mode":"body","category":"伤害","boss":true},
  "Orc War Chief":{"name":"兽人酋长","hp":1250,"damage":30,"interval":0.85,"speed":42,"range":60,"move":"近身挥击","mode":"body","category":"伤害","boss":false},
  "Orc Berserker":{"name":"狂暴兽人","hp":1200,"damage":30,"interval":0.75,"speed":52,"range":100,"move":"飞斧","mode":"projectile","category":"伤害","boss":false},
  "Orc Veteran":{"name":"精锐兽人","hp":3300,"damage":30,"interval":0.88,"speed":40,"range":60,"move":"近身挥击","mode":"body","category":"伤害","boss":false},
  "Orc Arch Shaman":{"name":"首领 · 兽人大萨满","hp":14000,"damage":34,"interval":0.9090909090909091,"speed":24,"range":160,"move":"法术弹","mode":"projectile","category":"伤害","boss":true},
};

// Summons share combat scaling but never enter the campaign wave pool.
import {campaignEnemyProfiles} from './campaignEnemyProfiles.js';
export const forestCombatProfiles={...campaignEnemyProfiles,...forestEnemyProfiles,
  GuardianGolem:{name:'守护魔像',hp:1,damage:1,interval:1.2,speed:25,range:50,move:'石拳',mode:'body',category:'伤害',boss:false},
  DecoyDummy:{name:'诱饵人偶',hp:1,damage:0,interval:1,speed:0,range:0,move:'静止',mode:'body',category:'变化',boss:false},
  'Deceiver Form2':{...campaignEnemyProfiles.Deceiver,name:'欺诈者 · 揭帽'},
  'Crystal Wall':{name:'水晶屏障',hp:1100,damage:0,interval:99999,speed:0,range:0,move:'水晶屏障',mode:'body',category:'变化',noBasicAttack:true,boss:false},
  'Crimson Raptor':{name:'绯红迅猛龙',hp:300,damage:14,interval:1/1.4,speed:72,range:50,move:'撕咬',mode:'body',category:'伤害',boss:false},
  Wolf:{name:'狼',hp:60,damage:7,interval:.78,speed:80,range:55,move:'撕咬',mode:'body',category:'伤害',boss:false},
};
