export const SCENE_ORDER=['alley','commercial','crossroads','stronghold','unloading','assembly','furnace','saw-workshop','elevated-entry','blockade-convoy','inner-checkpoint','castle-bridge','tower-lobby','elevator-hangar','throne-hall','rooftop-finale'];
export const ACTIVE=[
 {id:'thunder',name:'雷之呼吸一式',rarity:'史诗',cooldown:8,damage:2.8,range:400,description:'瞬移贯穿路径上的敌人，突进期间无敌。'},
 {id:'crossSlash',name:'十字斩',rarity:'精良',cooldown:6,damage:2.1,range:850,description:'发射向前推进的 X 型剑气。'},
 {id:'burst',name:'暴气',rarity:'史诗',cooldown:18,damage:0,range:0,description:'核心爆发，6 秒内攻击与移动速度提升。'},
 {id:'flyingSlash',name:'飞翔斩',rarity:'传说',cooldown:16,damage:1.1,range:650,description:'持续飞行 5 秒，按 J 向下发射剑气。'},
 {id:'chargedSlash',name:'蓄力斩',rarity:'精良',cooldown:8,damage:3.8,range:370,description:'按住对应技能键蓄力，松开释放大范围斩击。'},
 {id:'lightCannon',name:'光炮',rarity:'精良',cooldown:5,damage:2.2,range:1000,description:'掌心发射远程能量弹，命中产生爆光。'},
 {id:'destructionCannon',name:'毁灭炮',rarity:'传说',cooldown:18,damage:.38,range:1200,description:'双手持续发射贯穿光束，对路径敌人多次造成伤害。'},
 {id:'soulGrip',name:'灵魂之握',rarity:'史诗',cooldown:12,damage:.5,range:750,description:'伤害并附加 10 秒易伤；敌人已破韧时将其拉到面前。'},
 {id:'sakuraSlash',name:'樱花斩',rarity:'史诗',cooldown:9,damage:1.6,range:280,description:'斩击命中后生成六片追踪樱花，依次攻击敌人。'},
 {id:'nineSlash',name:'九连斩',rarity:'传说',cooldown:14,damage:.65,range:420,description:'隐去身形，连续斩击九次；最后一斩扩大范围。'},
 {id:'siphonSlash',name:'虹吸斩',rarity:'传说',cooldown:15,damage:.6,range:250,description:'持续伤害并回复自身生命；刺入时敌人已破韧则将其挑起。'}
];
export const PASSIVE=[
 {id:'charge',name:'蓄能核心',description:'技能前摇缩短 5%；每 3 秒充能，下一次伤害增加 50% / 层。'},
 {id:'killHeal',name:'杀戮模块',description:'每层独立判定 20% 击杀回复概率，触发时回复最大生命 10%。'},
 {id:'speedCore',name:'极速核心',description:'每层使移动速度和攻击动画速度增加 20%。'},
 {id:'sword',name:'剑气核心',description:'每层增加 30% 剑气伤害；普攻额外获得 15% 发射剑气概率。'},
 {id:'power',name:'力量模块',description:'每层增加 20 点攻击力。'},
 {id:'health',name:'生命模块',description:'每层增加 100 点最大生命，并立即回复 100 点生命。'},
 {id:'speed',name:'极速模块',description:'每层使移动速度和攻击动画速度增加 10%。'},
 {id:'combo',name:'连击核心',description:'每一点当前连击，额外提供每层 1 点攻击力。'},
 {id:'hunter',name:'猎手核心',description:'斩杀生命低于 10% 的普通敌人；斩杀后每层独立判定 50% 概率永久获得 1 点攻击。'},
 {id:'phantom',name:'幻影核心',description:'移动留下残影，停步时向前斩击；每层提高残影伤害，上限 3 倍攻击。'},
 {id:'meditation',name:'禅定核心',description:'待机 1.5 秒后，每秒回复每层 1.5% 最大生命。'},
 {id:'warrior',name:'勇士核心',description:'正面受到的伤害每层减少 20%，最多减免 80%。'},
 {id:'flight',name:'飞翔核心',description:'降低悬停耗能；满能量起跳后，每层增加2秒悬停续航。长按空格维持高度，松开或耗尽后落地。'}
].map(p=>({...p,rarity:'被动'}));
export const OWN=[{id:'basic',name:'普通攻击',key:'J',description:'普通走路中按 J 停步普攻，奔跑中按 J 改为冲刺攻击，每按一次出一刀，连续点按衔接横切、下斩、上挑、下劈，第四击击倒。普攻只随出刀轻微前压；当前一刀挥砍完整播放后，方向输入才会切换走位，短时间内再点按接下一刀。普攻中按格挡或可用技能，会清空旧普攻缓存，当前刀结束后优先执行。'},{id:'heavyStrike',name:'重击',key:'K',description:'双手挥刀重斩，前摇缩短70%，基础0.12秒命中并击倒敌人，保留落刀随势，收刀压缩至0.2秒，整招约0.59秒；无冷却，动作结束后可立即再次释放。'},{id:'dash',name:'冲刺攻击',key:'L',description:'用现有冲刺动作向前突进，命中沿途敌人；突进期间无敌。奔跑中按 J 或直接按 L 发动，均无冷却；突进后0.3秒收招即可继续操作。'},{id:'shieldParry',name:'盾反',key:'I',description:'无冷却；普攻中按 I 可预输入盾反，当前这一刀完成后优先架刀，并清空旧普攻预输入。0.03秒起手，成功格挡触发短暂时缓与快速反击。'}];
export const HOTKEYS=['1','2','3','4','5','6','7','8','9','0','-'];
export const BY_ID=Object.fromEntries([...ACTIVE,...PASSIVE,...OWN].map(x=>[x.id,x]));
export const MOB_TYPES=['pipe','dual','shield','charger','gunner','drone','hammer','bomber','hook','repair'];
export const BALANCE={baseHP:300,baseAttack:40,baseSpeed:320,enemyHealthMultiplier:4,upgradeMax:3,waves:6};
