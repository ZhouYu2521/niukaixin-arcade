const kantoKits = {
  "1": {
    "basic": {
      "name": "藤鞭",
      "type": "草",
      "category": "伤害",
      "power": "45",
      "effect": "伸出藤条抽击。",
      "reach": "近战·长鞭",
      "castRange": 75,
      "rangeMode": "reach"
    },
    "empty": "进化后解锁。"
  },
  "2": {
    "basic": {
      "name": "飞叶快刀",
      "type": "草",
      "category": "伤害",
      "power": "55",
      "effect": "投出锋利叶片，容易暴击。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "寄生种子",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "寄生生命最高的敌人，持续吸血。宿主倒下可转移一次。",
      "source": "朱／紫 · Lv.9",
      "area": "敌方单体 → 扩散",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 150,
        "windupSeconds": 0.45,
        "accuracyPercent": 90,
        "target": "当前生命最高且未寄生",
        "resolve": "每1秒吸取宿主最大生命的3%，共6跳；按实际扣血等量治疗自己。转移半径60单位，继承剩余跳数，最多转移1次。",
        "geometry": "敌方单体 → 扩散",
        "design": "让种子先落在能活几秒的前排，才能吸满；宿主早倒还有一次转移机会，转移不会重新计时。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "3": {
    "basic": {
      "name": "魔法叶",
      "type": "草",
      "category": "伤害",
      "power": "60",
      "effect": "发射追踪叶片，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "日光束",
      "type": "草",
      "category": "伤害",
      "power": "120",
      "effect": "光束贯穿密集敌列，晴天快速释放。",
      "source": "朱／紫 · Lv.58",
      "area": "贯穿直线",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 210,
        "windupSeconds": 1.2,
        "accuracyPercent": 100,
        "target": "最多敌人方向",
        "resolve": "晴天下前摇变为0.15秒；光束瞬时命中，整次每人至多1击。",
        "geometry": "长210单位，宽42单位",
        "design": "用前排把敌人挡在同一条线上。长前摇给敌人散开的时间，晴天队能缩短这段空档。",
        "maxAffectedEnemies": null
      },
      "castRange": 210
    }
  },
  "4": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "5": {
    "basic": {
      "name": "蓄能焰袭",
      "type": "火",
      "category": "伤害",
      "power": "50",
      "effect": "包裹火焰冲撞，命中后自身速度提升一级。",
      "reach": "近战·突进",
      "castRange": 80,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 3,
      "name": "劈开",
      "type": "一般",
      "category": "伤害",
      "power": "70",
      "effect": "劈击容易暴击，对灼伤目标必定暴击。",
      "source": "朱／紫 · Lv.24",
      "area": "近战单体",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 5.4,
        "castRange": 39,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "暴击等级额外+1；结算前已有灼伤则必暴击。固有防暴击效果优先。",
        "geometry": "近战单体",
        "design": "先由队友点燃目标，再让火恐龙近身劈开。未完成点火时仍能打普通的高暴击斩击。",
        "maxAffectedEnemies": null
      },
      "castRange": 39
    }
  },
  "6": {
    "basic": {
      "name": "烈焰溅射",
      "type": "火",
      "category": "伤害",
      "power": "70",
      "effect": "从口中吐出火团，命中锁定的敌人时迸出火星。",
      "reach": "远程",
      "castRange": 145,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "喷射火焰",
      "type": "火",
      "category": "伤害",
      "power": "90",
      "effect": "火焰横扫前方，留下持续2秒的灼烧火带。",
      "source": "剑／盾 · Lv.30",
      "area": "前方扇形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "命中各判10%灼伤。火带沿扇形中轴，长150单位宽30单位，持续2秒；仅对未被扇面命中的后来者各判10%灼伤一次，无额外直伤。 本次最多影响4名不同敌人。",
        "geometry": "长150单位，全角70°",
        "design": "火扇打眼前的人，火带截下一拨人。已经吃到火扇的敌人无法在火带上再掷一次灼伤。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "7": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "8": {
    "basic": {
      "name": "泼冷水",
      "type": "水",
      "category": "伤害",
      "power": "50",
      "effect": "命中后目标攻击下降一级。",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "缩入壳中",
      "type": "水",
      "category": "变化",
      "power": "—",
      "effect": "防御升1级，替身后队友挡一次直线攻击。",
      "source": "朱／紫 · Lv.1",
      "area": "自身＋身后友军",
      "reach": "自身·护卫",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 0,
        "windupSeconds": 0.2,
        "accuracyPercent": null,
        "target": "身后有队友或自身最近1秒受击",
        "resolve": "防御+1。守护2秒，选背后半圆半径60单位内最近队友，首个穿过该队友的敌方直线攻击转由自身承担一次；同次已命中自身则不重复受伤。",
        "geometry": "自身＋身后友军",
        "design": "把脆皮放在龟壳背后，可替它吃下一发贯穿攻击。敌人绕到侧面时这次保护就失去价值。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "9": {
    "basic": {
      "name": "水之波动",
      "type": "水",
      "category": "伤害",
      "power": "60",
      "effect": "用肩炮射出压缩的水弹，可使目标混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "水炮",
      "type": "水",
      "category": "伤害",
      "power": "110",
      "effect": "双炮贯穿两条敌列并击退，交叉处只命中一次。",
      "source": "朱／紫 · Lv.49",
      "area": "双路直线",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.9,
        "castRange": 210,
        "windupSeconds": 0.65,
        "accuracyPercent": 80,
        "target": "最多敌人方向",
        "resolve": "第一炮锁命中数最多的线；第二炮优先覆盖第一线外的敌人，无新目标则两炮同轴。按两条线的并集命中，每人110威力一次，击退30单位。 本次最多影响5名不同敌人。",
        "geometry": "长210单位，宽30单位",
        "design": "让两门炮分别覆盖两股敌人；交叉火力扩大覆盖面，同一个头目只吃一发。",
        "maxAffectedEnemies": 5
      },
      "castRange": 210
    }
  },
  "10": {
    "basic": {
      "name": "撞击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身撞击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "11": {
    "basic": {
      "name": "虫咬",
      "type": "虫",
      "category": "伤害",
      "power": "60",
      "effect": "用蛹壳前端撞上敌人，贴身施展虫咬。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "变硬",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "受击后，防御升1级。",
      "source": "剑／盾 · 进化习得",
      "area": "自身",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 0,
        "windupSeconds": 0.0,
        "accuracyPercent": null,
        "target": "受直接攻击后",
        "resolve": "受到直接攻击后可施放，防御升1级。防御已满时保留冷却。",
        "geometry": "自身",
        "design": "适合在前排承受持续的攻击。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "12": {
    "basic": {
      "name": "幻象光线",
      "type": "超能力",
      "category": "伤害",
      "power": "65",
      "effect": "发射奇异光束，可造成混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 1,
      "name": "催眠粉",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "撒下催眠粉云，最多催眠2名敌人。",
      "source": "剑／盾 · Lv.12",
      "area": "目标圆形区域",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 12,
        "castRange": 150,
        "windupSeconds": 0.6,
        "accuracyPercent": 75,
        "target": "最密敌群",
        "resolve": "粉云3秒，进入时各判一次命中与睡眠，未命中也不重掷。 本次最多影响2名不同敌人。",
        "geometry": "半径54单位",
        "design": "把粉云投在敌人汇集处，截住后来走入的增援。队友过早扫醒敌人会浪费控制时间。",
        "maxAffectedEnemies": 2
      },
      "castRange": 150
    }
  },
  "13": {
    "basic": {
      "name": "毒针",
      "type": "毒",
      "category": "伤害",
      "power": "15",
      "effect": "用头顶尖刺近身扎刺，有概率中毒。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "14": {
    "basic": {
      "name": "虫咬",
      "type": "虫",
      "category": "伤害",
      "power": "60",
      "effect": "用蛹壳前端贴身冲咬。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "变硬",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "受击后，防御升1级。",
      "source": "究极之日／究极之月 · 进化习得",
      "area": "自身",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 0,
        "windupSeconds": 0.0,
        "accuracyPercent": null,
        "target": "受直接攻击后",
        "resolve": "受到直接攻击后可施放，防御升1级。防御已满时保留冷却。",
        "geometry": "自身",
        "design": "适合在前排承受持续的攻击。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "15": {
    "basic": {
      "name": "双针",
      "type": "虫",
      "category": "伤害",
      "power": "25 × 2击",
      "effect": "用前肢的两根毒针接连刺击同一个目标，可使对方中毒。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "毒击",
      "type": "毒",
      "category": "伤害",
      "power": "80",
      "effect": "刺击单体，30%概率中毒。",
      "source": "究极之日／究极之月 · Lv.35",
      "area": "突进单体",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 8,
        "castRange": 120,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "当前目标优先",
        "resolve": "突进至目标身前，命中后有30%概率使目标中毒。",
        "geometry": "长120单位，宽0单位",
        "design": "集中攻击一个敌人，配合能利用中毒的队友。",
        "maxAffectedEnemies": null
      },
      "castRange": 120
    }
  },
  "16": {
    "basic": {
      "name": "起风",
      "type": "飞行",
      "category": "伤害",
      "power": "40",
      "effect": "远程风击",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "17": {
    "basic": {
      "name": "起风",
      "type": "飞行",
      "category": "伤害",
      "power": "40",
      "effect": "振翅把气流推向前方的目标。",
      "reach": "远程",
      "castRange": 145,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "吹飞",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "吹退逼近己方后排的敌人60单位。",
      "source": "究极之日／究极之月 · Lv.17",
      "area": "前方扇形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 7.8,
        "castRange": 120,
        "windupSeconds": 0.35,
        "accuracyPercent": null,
        "target": "最靠近己方后排者",
        "resolve": "击退60单位，无直接伤害；仅在目标与某一后排队友距离小于等于75单位时施放。 本次最多影响4名不同敌人。",
        "geometry": "长120单位，全角80°",
        "design": "作为护卫留在后排旁，等敌人逼近再把它们吹走；如果敌人始终远程输出，风会留着。",
        "maxAffectedEnemies": 4
      },
      "castRange": 120
    }
  },
  "18": {
    "basic": {
      "name": "空气利刃",
      "type": "飞行",
      "category": "伤害",
      "power": "60",
      "effect": "振翅甩出锋利的风刃，远程切向一个目标。",
      "reach": "远程",
      "castRange": 155,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "飞翔",
      "type": "飞行",
      "category": "伤害",
      "power": "90",
      "effect": "飞越前排，俯冲后排并震开落点敌人。",
      "source": "究极之日／究极之月 · 招式学习器",
      "area": "后排落点圆形",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 10.4,
        "castRange": 180,
        "windupSeconds": 0.8,
        "accuracyPercent": 95,
        "target": "后排最密敌群",
        "resolve": "前摇起飞并不可选，落在圈中心，飞翔伤害一次，沿半径向外击退30单位。 本次最多影响4名不同敌人。",
        "geometry": "半径48单位",
        "design": "越过肉盾打后排，并把落点敌人震散。落点过早暴露时，敌人能先一步离开。",
        "maxAffectedEnemies": 4
      },
      "castRange": 180
    }
  },
  "19": {
    "basic": {
      "name": "电光一闪",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "短距离快速接敌",
      "reach": "近战·突进",
      "castRange": 90,
      "rangeMode": "dash"
    },
    "empty": "进化后解锁。"
  },
  "20": {
    "basic": {
      "name": "咬住",
      "type": "恶",
      "category": "伤害",
      "power": "60",
      "effect": "近身撕咬；按已讨论的老虎机方案只打单体。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "愤怒门牙",
      "type": "一般",
      "category": "伤害",
      "power": "当前生命的 ½",
      "effect": "啃掉半血以上目标一半当前生命。对首领最多削去6%最大生命。",
      "source": "究极之日／究极之月 · Lv.34",
      "area": "近战单体",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 12,
        "castRange": 36,
        "windupSeconds": 0.3,
        "accuracyPercent": 90,
        "target": "射程内当前生命最高且生命比例高于50%的敌人",
        "resolve": "命中时普通敌人损失当前生命的一半。头目额外封顶为其最大生命的6%。向下取整，最低1；低于起手阈值时保留主动并用咬住收尾。",
        "geometry": "近战单体",
        "design": "最适合抢厚血敌人的第一口。对残血收割不划算，对头目的百分比削血有单次上限。",
        "maxAffectedEnemies": null
      },
      "castRange": 36
    }
  },
  "21": {
    "basic": {
      "name": "啄",
      "type": "飞行",
      "category": "伤害",
      "power": "35",
      "effect": "近身啄刺",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "22": {
    "basic": {
      "name": "啄食",
      "type": "飞行",
      "category": "伤害",
      "power": "60",
      "effect": "用喙攻击，可吃掉目标携带的树果。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "鹦鹉学舌",
      "type": "飞行",
      "category": "变化",
      "power": "—",
      "effect": "模仿敌人刚用过的攻击技能，最高可模仿稀有品质。",
      "source": "究极之日／究极之月 · Lv.18",
      "area": "复制目标招式范围",
      "reach": "随复制招式",
      "implementation": {
        "cooldownSeconds": 12,
        "castRange": 180,
        "windupSeconds": 0.35,
        "accuracyPercent": null,
        "target": "最近有效敌方施法者",
        "resolve": "记录最近6秒敌人已经释放的攻击主动；沿用原招形状、威力、追加效果和选择器，以大嘴雀为施法者。无记录则等候。不得复制复制、献祭或蓄伤反击。可复制的技能品质最高为稀有。",
        "geometry": "复制目标招式范围",
        "design": "敌方带强力输出技能时收益最高。复制要等敌人先出招，不能凭空拿到一次开场爆发。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "23": {
    "basic": {
      "name": "毒针",
      "type": "毒",
      "category": "伤害",
      "power": "15",
      "effect": "伸头用毒牙扎击，命中后可使目标中毒。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "24": {
    "basic": {
      "name": "咬住",
      "type": "恶",
      "category": "伤害",
      "power": "60",
      "effect": "近身撕咬；按已讨论的老虎机方案只打单体。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "大蛇瞪眼",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "使正面朝向自己的最多2名敌人麻痹。",
      "source": "朱／紫 · Lv.12",
      "area": "前方扇形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 11,
        "castRange": 120,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "最多敌人方向",
        "resolve": "只判面朝阿柏怪的单位（敌人正面半平面包含施法者）；命中施加麻痹。 本次最多影响2名不同敌人。",
        "geometry": "长120单位，全角85°",
        "design": "正面展开颈纹可以同时压制多名追兵。绕后单位背对凝视时可以避开。",
        "maxAffectedEnemies": 2
      },
      "castRange": 120
    }
  },
  "25": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "26": {
    "basic": {
      "name": "电击波",
      "type": "电",
      "category": "伤害",
      "power": "60",
      "effect": "快速放电，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "十万伏特",
      "type": "电",
      "category": "伤害",
      "power": "90",
      "effect": "电击单体。目标已麻痹时，电流弹向另外两敌，伤害减半。",
      "source": "究极之日／究极之月 · Lv.1",
      "area": "单体＋连锁",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.5,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "主击90威力。主击前已有麻痹且命中才继续，每次选上一目标附近最近未访问敌人；两个跳击系数均0.5，每击10%麻痹。",
        "geometry": "跳跃半径75单位，追加目标数2名",
        "design": "队友先让敌人麻痹，雷丘才能把一次放电串到另外两人；三击的主目标都不同。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "27": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "28": {
    "basic": {
      "name": "金属爪",
      "type": "钢",
      "category": "伤害",
      "power": "50",
      "effect": "用硬爪抓击，有概率提升自身攻击。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "挖洞",
      "type": "地面",
      "category": "伤害",
      "power": "80",
      "effect": "潜地避敌，从敌群脚下破土攻击。",
      "source": "朱／紫 · Lv.41",
      "area": "脚下圆形",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 8.5,
        "castRange": 150,
        "windupSeconds": 0.7,
        "accuracyPercent": 100,
        "target": "最密敌群",
        "resolve": "进入前摇时潜地且不可选；选点在施放时锁定。破土时移至中心，范围内每人命中一次。",
        "geometry": "半径45单位",
        "design": "钻到抱团敌人脚下取得贴身位置，出土点提前锁定。对快速散开的敌人容易扑空。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "29": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身用前爪抓击。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "30": {
    "basic": {
      "name": "咬住",
      "type": "恶",
      "category": "伤害",
      "power": "60",
      "effect": "近身撕咬；按已讨论的老虎机方案只打单体。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "二连踢",
      "type": "格斗",
      "category": "伤害",
      "power": "30 × 2",
      "effect": "踢开目标，再追上一脚，每脚威力30。",
      "source": "剑／盾 · Lv.29",
      "area": "单体两击",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 5.4,
        "castRange": 42,
        "windupSeconds": 0.2,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "t=0及0.25秒各踢一次，威力各30；首击命中后推30单位，每次踢前贴近目标，最远追60单位。两击间目标倒下则取消余击。",
        "geometry": "单体两击",
        "design": "第一踢拆站位，第二踢追同一只。无法击退头目时仍能完整打出两踢。",
        "maxAffectedEnemies": null
      },
      "castRange": 42
    }
  },
  "31": {
    "basic": {
      "name": "毒击",
      "type": "毒",
      "category": "伤害",
      "power": "80",
      "effect": "凭体格顶住前线，用带毒的肢体近身刺击，可使目标中毒。",
      "reach": "近战",
      "castRange": 60,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "地震",
      "type": "地面",
      "category": "伤害",
      "power": "100",
      "effect": "震出两圈地震，伤害并推开周围的地面目标。",
      "source": "剑／盾 · 招式学习器",
      "area": "自身环形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 9.9,
        "castRange": 0,
        "windupSeconds": 0.65,
        "accuracyPercent": 100,
        "target": "自身90单位内有敌人",
        "resolve": "t=0命中距离<=45单位者，t=0.3命中距离45至90单位者，按施法去重。命中造成100威力并向外推30单位。 本次最多影响5名不同敌人。",
        "geometry": "半径90单位",
        "design": "敌人从多面包围时震开两圈，为后排留出退路；被内圈推到外圈也只算一次伤害。",
        "maxAffectedEnemies": 5
      },
      "castRange": 0
    }
  },
  "32": {
    "basic": {
      "name": "啄",
      "type": "飞行",
      "category": "伤害",
      "power": "35",
      "effect": "用额头的角近身突刺。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "33": {
    "basic": {
      "name": "二连踢",
      "type": "格斗",
      "category": "伤害",
      "power": "30 × 2击",
      "effect": "后腿连踢",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "聚气",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "提高暴击等级，下次普攻优先攻击残血敌人。",
      "source": "剑／盾 · Lv.1",
      "area": "自身",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 0,
        "windupSeconds": 0.3,
        "accuracyPercent": null,
        "target": "已接敌",
        "resolve": "暴击等级+2，最高+3；下次普攻选射程内生命比例最低者。若该次普攻亲自击倒目标，本次聚气冷却减2秒，仅结算一次。满级时保留主动。",
        "geometry": "自身",
        "design": "聚气强化后续暴击，下一次普攻寻找残血目标。短战斗里，花时间蓄势的回报较小。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "34": {
    "basic": {
      "name": "角撞",
      "type": "一般",
      "category": "伤害",
      "power": "65",
      "effect": "以角突刺。",
      "reach": "近战",
      "castRange": 60,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "大地之力",
      "type": "地面",
      "category": "伤害",
      "power": "90",
      "effect": "引爆敌方前排脚下的大地，有概率使防御降1级。",
      "source": "剑／盾 · Lv.1",
      "area": "目标脚下小圆",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "引爆时每人90威力一次，10%使目标防御-1。 本次最多影响4名不同敌人。",
        "geometry": "半径45单位",
        "design": "削弱敌方前排的防御，让后续攻击造成更多伤害。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "35": {
    "basic": {
      "name": "拍击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "贴身拍击",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "36": {
    "basic": {
      "name": "高速星星",
      "type": "一般",
      "category": "伤害",
      "power": "60",
      "effect": "发射星形射线，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "光墙",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "展开光墙，降低全队受到的直接伤害，持续4秒。",
      "source": "朱／紫 · 招式学习器",
      "area": "友方队伍",
      "reach": "远程·友方支援",
      "implementation": {
        "cooldownSeconds": 12.6,
        "castRange": 0,
        "windupSeconds": 0.4,
        "accuracyPercent": null,
        "target": "3秒内承受过敌方直接伤害的己方成员至少1名，且本方光墙未生效",
        "resolve": "全队4秒内受到的直接伤害×0.65；同名效果刷新时长，不能叠乘。",
        "geometry": "友方队伍",
        "design": "队友受到敌方直接伤害后开墙。中毒等持续伤害仍会生效。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "37": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "38": {
    "basic": {
      "name": "烧净",
      "type": "火",
      "category": "伤害",
      "power": "60",
      "effect": "喷出火焰，可烧掉目标携带的树果。",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "奇异之光",
      "type": "幽灵",
      "category": "变化",
      "power": "—",
      "effect": "用怪光使相邻的两名敌人混乱。",
      "source": "朱／紫 · 招式学习器",
      "area": "敌方双目标",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 150,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "未混乱的清醒敌人",
        "resolve": "第二目标取主目标60单位内最近的另一名清醒敌人，两者分别判命中并混乱。 本次最多影响2名不同敌人。",
        "geometry": "跳跃半径60单位，追加目标数1名",
        "design": "狐火同时扰乱一对邻近敌人。把敌人拆散，第二道怪光就找不到落点。",
        "maxAffectedEnemies": 2
      },
      "castRange": 150
    }
  },
  "39": {
    "basic": {
      "name": "拍击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "贴身拍击",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "40": {
    "basic": {
      "name": "高速星星",
      "type": "一般",
      "category": "伤害",
      "power": "60",
      "effect": "发射星形射线，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 1,
      "name": "唱歌",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "用歌声催眠周围最多2名敌人。",
      "source": "朱／紫 · Lv.1",
      "area": "自身周围圆形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 12,
        "castRange": 0,
        "windupSeconds": 0.6,
        "accuracyPercent": 55,
        "target": "自身90单位内有清醒敌人",
        "resolve": "所有圈内敌人各判一次命中，成功施加睡眠，隔音免疫。 本次最多影响2名不同敌人。",
        "geometry": "半径90单位",
        "design": "贴着后排队友唱，让贴脸的敌人睡下。射手在歌声外可以继续输出。",
        "maxAffectedEnemies": 2
      },
      "castRange": 0
    }
  },
  "41": {
    "basic": {
      "name": "惊吓",
      "type": "幽灵",
      "category": "伤害",
      "power": "30",
      "effect": "突然袭击，可造成畏缩。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "42": {
    "basic": {
      "name": "剧毒牙",
      "type": "毒",
      "category": "伤害",
      "power": "50",
      "effect": "撕咬，有概率造成剧毒。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "汲取",
      "type": "虫",
      "category": "伤害",
      "power": "80",
      "effect": "扑向受伤后排，吸血50%后飞回原位。",
      "source": "剑／盾 · Lv.69",
      "area": "突进单体",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 7.2,
        "castRange": 135,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "受伤后排优先",
        "resolve": "记录出发点，冲到敌前后单体结算，回复实际伤害50%；治疗量大于0时返回记录点。",
        "geometry": "长135单位，宽0单位",
        "design": "从前排短暂突入后排吸血，吸到生命才飞回。护盾吃完伤害时，这次冒险可能把自己留在敌阵。",
        "maxAffectedEnemies": null
      },
      "castRange": 135
    }
  },
  "43": {
    "basic": {
      "name": "吸取",
      "type": "草",
      "category": "伤害",
      "power": "20",
      "effect": "吸取生命，回复实际伤害的一半",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "44": {
    "basic": {
      "name": "溶解液",
      "type": "毒",
      "category": "伤害",
      "power": "40",
      "effect": "喷出酸液，可降防御一级",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "麻痹粉",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "放出持续3秒的粉云，使进入的敌人麻痹。",
      "source": "朱／紫 · Lv.16",
      "area": "目标圆形区域",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.7,
        "castRange": 135,
        "windupSeconds": 0.5,
        "accuracyPercent": 75,
        "target": "最密敌群",
        "resolve": "麻痹粉云，持续3秒，每人首次触及只判一次麻痹；遵守粉末免疫。 本次最多影响4名不同敌人。",
        "geometry": "半径48单位",
        "design": "用麻痹粉封窄路，给后排争取射击时间。同一敌人站满三秒也只判一次。",
        "maxAffectedEnemies": 4
      },
      "castRange": 135
    }
  },
  "45": {
    "basic": {
      "name": "魔法叶",
      "type": "草",
      "category": "伤害",
      "power": "60",
      "effect": "发射追踪叶片，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "花瓣舞",
      "type": "草",
      "category": "伤害",
      "power": "120",
      "effect": "旋起两阵花瓣，各造成半额伤害，随后自身混乱。",
      "source": "朱／紫 · Lv.1",
      "area": "随身圆形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 9.5,
        "castRange": 0,
        "windupSeconds": 0.3,
        "accuracyPercent": 100,
        "target": "自身60单位内有敌人",
        "resolve": "t=0及0.75秒各打60威力，以当时施法者位置采样，期间可移动不可普攻；第二阵后自身混乱。 本次最多影响4名不同敌人。",
        "geometry": "半径60单位",
        "design": "让霸王花跟着敌人移动，两阵花瓣才容易都打中。舞后混乱给对手反击机会。",
        "maxAffectedEnemies": 4
      },
      "castRange": 0
    }
  },
  "46": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "47": {
    "basic": {
      "name": "虫咬",
      "type": "虫",
      "category": "伤害",
      "power": "60",
      "effect": "咬击，目标携带可食用树果时可食用。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "蘑菇孢子",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "喷出孢子，催眠最近的敌人。",
      "source": "究极之日／究极之月 · Lv.22",
      "area": "敌方单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 13,
        "castRange": 90,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "最近清醒敌人",
        "resolve": "命中后使目标睡眠。",
        "geometry": "敌方单体",
        "design": "催眠距离最近的清醒敌人，阻止它继续攻击。",
        "maxAffectedEnemies": 1
      },
      "castRange": 90
    }
  },
  "48": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "凝视远处目标，送出念力波，可使目标混乱。",
      "reach": "远程",
      "castRange": 130,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "49": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "毒粉",
      "type": "毒",
      "category": "变化",
      "power": "—",
      "effect": "留下持续3秒的毒粉带，可使穿过的敌人中毒。",
      "source": "朱／紫 · Lv.13",
      "area": "飞行路径带状",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.7,
        "castRange": 150,
        "windupSeconds": 0.45,
        "accuracyPercent": 75,
        "target": "最多敌人方向",
        "resolve": "沿线路飞过，落在末端，路径保留3秒；每人首次接触时判一次中毒。 本次最多影响5名不同敌人。",
        "geometry": "长150单位，宽45单位",
        "design": "横向飞过阵列，用毒粉带覆盖赶来的下一波敌人。它提供上毒机会，毒带本身不反复结算直伤。",
        "maxAffectedEnemies": 5
      },
      "castRange": 150
    }
  },
  "50": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "51": {
    "basic": {
      "name": "劈开",
      "type": "一般",
      "category": "伤害",
      "power": "70",
      "effect": "从地面探身，近距离划击敌人。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "挖洞",
      "type": "地面",
      "category": "伤害",
      "power": "80",
      "effect": "从后排破土，攻击落点附近最多2名敌人。",
      "source": "朱／紫 · Lv.36",
      "area": "后排落点圆形",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 10,
        "castRange": 180,
        "windupSeconds": 0.65,
        "accuracyPercent": 100,
        "target": "后排最密敌群",
        "resolve": "潜地时不可选。破土时对落点半径54单位内最多2名敌人各造成一次80威力伤害。",
        "geometry": "半径54单位",
        "design": "绕过前排，直接攻击站在一起的后排敌人。",
        "maxAffectedEnemies": 2
      },
      "castRange": 180
    }
  },
  "52": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "53": {
    "basic": {
      "name": "出奇一击",
      "type": "恶",
      "category": "伤害",
      "power": "60",
      "effect": "从死角突袭，通常必中。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "刺耳声",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "尖啸使前方最多2名敌人防御降2级。",
      "source": "究极之日／究极之月 · Lv.17",
      "area": "前方扇形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 10,
        "castRange": 120,
        "windupSeconds": 0.4,
        "accuracyPercent": 85,
        "target": "己方攻击最高者的目标优先",
        "resolve": "扇内施放时各判命中，命中者防御-2。 本次最多影响2名不同敌人。",
        "geometry": "长120单位，全角75°",
        "design": "跟着己方攻击主力的目标削弱一片敌人的防御。后续集火同一片区域才有回报。",
        "maxAffectedEnemies": 2
      },
      "castRange": 120
    }
  },
  "54": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "55": {
    "basic": {
      "name": "水之波动",
      "type": "水",
      "category": "伤害",
      "power": "60",
      "effect": "发射水波，可造成混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "定身法",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "封锁目标上次使用的主动技能2秒。",
      "source": "朱／紫 · Lv.15",
      "area": "敌方单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 7.5,
        "castRange": 180,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "选择主动剩余冷却不超过1秒且过去8秒内放过主动的敌人",
        "resolve": "选最近合法敌人，封锁其上一次释放的主动2秒；冷却在封锁期间推进。已有封锁时跳过。若释放帧其主动已进入前摇，本次打断，并封锁该招2秒。",
        "geometry": "敌方单体",
        "design": "盯住快要再次施法的敌人，延后下一次主动。封招期间敌人仍可普攻。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "56": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "57": {
    "basic": {
      "name": "空手劈",
      "type": "格斗",
      "category": "伤害",
      "power": "50",
      "effect": "手刀直劈，易暴击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "大闹一番",
      "type": "一般",
      "category": "伤害",
      "power": "120",
      "effect": "连攻两轮，击倒后可转向新敌人，结束后自身混乱。",
      "source": "究极之日／究极之月 · Lv.35",
      "area": "近身连续追击",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 45,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "t=0与0.6秒各按基础威力120的60%系数造成伤害；期间不能普攻。首次击倒时可转向半径60单位内敌人，否则追击原目标。无合法目标就跳过余击，最后自身混乱。",
        "geometry": "近身连续追击",
        "design": "第一次击倒后还有机会转击第二个敌人；两轮连打期间不能普攻，连打结束自身混乱。",
        "maxAffectedEnemies": null
      },
      "castRange": 45
    }
  },
  "58": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "59": {
    "basic": {
      "name": "火焰牙",
      "type": "火",
      "category": "伤害",
      "power": "65",
      "effect": "近身用带火的牙齿咬击，可使目标灼伤。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "闪焰冲锋",
      "type": "火",
      "category": "伤害",
      "power": "120",
      "effect": "火焰冲锋贯穿敌列并可能灼伤，以单次最高伤害的三分之一反伤自身。",
      "source": "朱／紫 · Lv.1",
      "area": "冲锋直线",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 9.9,
        "castRange": 150,
        "windupSeconds": 0.4,
        "accuracyPercent": 100,
        "target": "最多敌人方向",
        "resolve": "冲过整线，每人一次120威力并判10%灼伤。反伤为最大单个实伤/3，整次仅扣一次。 本次最多影响5名不同敌人。",
        "geometry": "长150单位，宽30单位",
        "design": "冲进密集敌列争取多目标输出，反伤取最高的一份。残血风速狗依然可能因为冲锋退场。",
        "maxAffectedEnemies": 5
      },
      "castRange": 150
    }
  },
  "60": {
    "basic": {
      "name": "泡沫",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "对单体吐泡，可降速度一级",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "61": {
    "basic": {
      "name": "泼冷水",
      "type": "水",
      "category": "伤害",
      "power": "50",
      "effect": "命中后目标攻击下降一级。",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "催眠术",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "催眠最近的清醒敌人。",
      "source": "朱／紫 · Lv.1",
      "area": "正面单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 120,
        "windupSeconds": 0.5,
        "accuracyPercent": 60,
        "target": "最近清醒敌人",
        "resolve": "选未睡眠目标；判一次命中，命中后施加睡眠。",
        "geometry": "正面单体",
        "design": "优先让尚能行动的敌人睡着，给食梦队友准备目标。全场都已睡着时保留技能。",
        "maxAffectedEnemies": null
      },
      "castRange": 120
    }
  },
  "62": {
    "basic": {
      "name": "下盘踢",
      "type": "格斗",
      "category": "伤害",
      "power": "65",
      "effect": "打击下盘，降低目标速度。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "深渊翻滚",
      "type": "格斗",
      "category": "伤害",
      "power": "80",
      "effect": "抱摔目标砸向敌群，周围受半额伤害，自身承受反伤。",
      "source": "剑／盾 · 进化习得",
      "area": "单体抓投＋落点圆形",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 39,
        "windupSeconds": 0.4,
        "accuracyPercent": 80,
        "target": "最近敌人",
        "resolve": "抓住后向敌群方向投60单位。主目标80威力，落点其他敌人各40；反伤仅按主目标实际伤害的25%。免位移则原地结算。 本次最多影响4名不同敌人。",
        "geometry": "半径45单位",
        "design": "把前排当成投掷物摔进敌群，主目标吃重击，旁人吃溅射；自身也要承担反伤。",
        "maxAffectedEnemies": 4
      },
      "castRange": 39
    }
  },
  "63": {
    "basic": {
      "name": "精神波",
      "type": "超能力",
      "category": "伤害",
      "power": "等级浮动",
      "effect": "按等级随机造成伤害，最低 1 点。",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "64": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "自我再生",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "低于半血时回复50%最大生命，并瞬移到前排队友身后。",
      "source": "剑／盾 · Lv.25",
      "area": "自身",
      "reach": "自身·回复",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.5,
        "accuracyPercent": null,
        "target": "自身生命低于50%",
        "resolve": "治疗自身最大生命50%，随后移到120单位内最近前排队友背后30单位，无队友则原地治疗。",
        "geometry": "自身",
        "design": "保留回复直到低血量，并借前排队友脱离集火。孤立站位时只有治疗，没有撤退落点。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "65": {
    "basic": {
      "name": "幻象光线",
      "type": "超能力",
      "category": "伤害",
      "power": "65",
      "effect": "发射奇异光束，可造成混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "精神强念",
      "type": "超能力",
      "category": "伤害",
      "power": "90",
      "effect": "精神冲击可降低防御，命中施法者时打断施法。",
      "source": "剑／盾 · Lv.35",
      "area": "敌方单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 180,
        "windupSeconds": 0.4,
        "accuracyPercent": 100,
        "target": "防御等级最低者",
        "resolve": "单体90威力，10%使防御-1。若受击时正在前摇且可打断，同时中断该次施法。",
        "geometry": "敌方单体",
        "design": "集中打防御已经降低的敌人；若正好抓到对方前摇，还能截断施法。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "66": {
    "basic": {
      "name": "碎岩",
      "type": "格斗",
      "category": "伤害",
      "power": "40",
      "effect": "以拳碎岩，可降低目标防御。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "67": {
    "basic": {
      "name": "空手劈",
      "type": "格斗",
      "category": "伤害",
      "power": "50",
      "effect": "手刀直劈，易暴击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "地球上投",
      "type": "格斗",
      "category": "伤害",
      "power": "使用者等级",
      "effect": "把敌人抛到身后，造成等同自身等级的固定伤害。",
      "source": "究极之日／究极之月 · Lv.15",
      "area": "单体抓投",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 7.2,
        "castRange": 42,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "固定伤害=施法者等级，并将目标移至豪力身后30单位；免位移者仍结算伤害。",
        "geometry": "单体抓投",
        "design": "把挡路敌人扔到豪力背后，按等级打固定伤害。要提前看身后站的是己方输出还是敌方援军。",
        "maxAffectedEnemies": null
      },
      "castRange": 42
    }
  },
  "68": {
    "basic": {
      "name": "山岚摔",
      "type": "格斗",
      "category": "伤害",
      "power": "60",
      "effect": "抓住目标摔投，通常必定暴击。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "爆裂拳",
      "type": "格斗",
      "category": "伤害",
      "power": "100",
      "effect": "重拳使目标混乱，命中后拳风还可使其身后敌人混乱。",
      "source": "传说 Z-A · Lv.54",
      "area": "近战单体＋背后扇形",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 9.9,
        "castRange": 45,
        "windupSeconds": 0.5,
        "accuracyPercent": 50,
        "target": "当前目标",
        "resolve": "主目标先作50%命中判定（无防守等正常修正），命中造成100威力和混乱。从主目标背后沿出拳方向判扇形，其他敌人各50%混乱、无伤害。",
        "geometry": "长60单位，全角65°",
        "design": "爆裂拳先命中才有背后拳风；无防守能稳定主拳，也让自己的回避失去作用。",
        "maxAffectedEnemies": null
      },
      "castRange": 45
    }
  },
  "69": {
    "basic": {
      "name": "藤鞭",
      "type": "草",
      "category": "伤害",
      "power": "45",
      "effect": "伸出藤条抽击。",
      "reach": "近战·长鞭",
      "castRange": 75,
      "rangeMode": "reach"
    },
    "empty": "进化后解锁。"
  },
  "70": {
    "basic": {
      "name": "飞叶快刀",
      "type": "草",
      "category": "伤害",
      "power": "55",
      "effect": "投出锋利叶片，容易暴击。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "紧束",
      "type": "一般",
      "category": "伤害",
      "power": "15",
      "effect": "拉近目标，束缚3秒并持续造成伤害。",
      "source": "朱／紫 · Lv.1",
      "area": "单体牵引",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 7.6,
        "castRange": 90,
        "windupSeconds": 0.3,
        "accuracyPercent": 90,
        "target": "最近敌人",
        "resolve": "命中先结算15威力并拉至施法者身前30单位，再束缚3秒；每1秒按目标最大生命2%扣血，共3跳。",
        "geometry": "单体牵引",
        "design": "把一个敌人拉进口呆花的藤蔓范围，给队友持续集火。只能束住一个目标。",
        "maxAffectedEnemies": null
      },
      "castRange": 90
    }
  },
  "71": {
    "basic": {
      "name": "魔法叶",
      "type": "草",
      "category": "伤害",
      "power": "60",
      "effect": "发射追踪叶片，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "催眠粉",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "布下3秒催眠粉区，优先普攻圈内敌人。",
      "source": "朱／紫 · Lv.1",
      "area": "前方陷阱圆形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 10.7,
        "castRange": 75,
        "windupSeconds": 0.45,
        "accuracyPercent": 75,
        "target": "正前方最近敌人",
        "resolve": "在目标脚下放置3秒陷阱，每人首次进入判睡眠一次；陷阱存在时普攻优先圈内敌人。",
        "geometry": "半径42单位",
        "design": "把催眠陷阱放在敌人的接近路线上，再用普攻捕食圈内目标；打醒敌人的时机影响控制收益。",
        "maxAffectedEnemies": null
      },
      "castRange": 75
    }
  },
  "72": {
    "basic": {
      "name": "毒针",
      "type": "毒",
      "category": "伤害",
      "power": "15",
      "effect": "发射毒针，可中毒",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "73": {
    "basic": {
      "name": "溶解液",
      "type": "毒",
      "category": "伤害",
      "power": "40",
      "effect": "喷出酸液，可降防御一级",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "紧束",
      "type": "一般",
      "category": "伤害",
      "power": "15",
      "effect": "束缚最多3名敌人3秒，持续造成伤害。",
      "source": "朱／紫 · Lv.1",
      "area": "自身周围三目标",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 0,
        "windupSeconds": 0.35,
        "accuracyPercent": 90,
        "target": "自身75单位内有敌人",
        "resolve": "选最近三名，逐目标判命中；成功各受15威力，再束缚3秒，每1秒扣其最大生命2%，共3跳。 本次最多影响3名不同敌人。",
        "geometry": "半径75单位",
        "design": "触手同时捆住最多三个近敌，守住己方阵线。远程敌人可以隔着触手输出。",
        "maxAffectedEnemies": 3
      },
      "castRange": 0
    }
  },
  "74": {
    "basic": {
      "name": "撞击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身撞击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "75": {
    "basic": {
      "name": "重踏",
      "type": "地面",
      "category": "伤害",
      "power": "60",
      "effect": "靠近敌人后重踩地面，震击锁定目标并降低其速度。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "变圆",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "防御升1级，向前滚动并挤开沿途敌人。",
      "source": "朱／紫 · Lv.1",
      "area": "自身＋短直线",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 8.7,
        "castRange": 0,
        "windupSeconds": 0.25,
        "accuracyPercent": null,
        "target": "已接敌",
        "resolve": "防御+1，向当前敌人滚动30单位；路径宽30单位，将相交的普通敌人沿垂直方向推22单位，无伤害。",
        "geometry": "自身＋短直线",
        "design": "强化防御时顺势向前滚开一条路。滚动改变双方位置，后排能利用露出的射线。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "76": {
    "basic": {
      "name": "扑击",
      "type": "格斗",
      "category": "伤害",
      "power": "80",
      "effect": "用全身重量扑压目标，以自身防御计算威力。",
      "reach": "近战",
      "castRange": 60,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "地震",
      "type": "地面",
      "category": "伤害",
      "power": "100",
      "effect": "震击周围敌人，打断施法。",
      "source": "朱／紫 · Lv.40",
      "area": "自身圆形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 10.4,
        "castRange": 0,
        "windupSeconds": 0.55,
        "accuracyPercent": 100,
        "target": "自身90单位内有敌人",
        "resolve": "每人100威力，命中时打断可打断的施法前摇；地面免疫者不受伤亦不打断。 本次最多影响5名不同敌人。",
        "geometry": "半径90单位",
        "design": "等敌人围上来再震地，尤其适合打断多人同时读条。空中免疫目标可以避过这次震击。",
        "maxAffectedEnemies": 5
      },
      "castRange": 0
    }
  },
  "77": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "78": {
    "basic": {
      "name": "火焰轮",
      "type": "火",
      "category": "伤害",
      "power": "60",
      "effect": "裹着火焰冲击，可灼伤。",
      "reach": "近战·突进",
      "castRange": 80,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 3,
      "name": "高速移动",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "速度升2级，冲过敌人，沿途友军加速2秒。",
      "source": "剑／盾 · Lv.20",
      "area": "自身＋冲刺路径",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.15,
        "accuracyPercent": null,
        "target": "已接敌",
        "resolve": "速度+2，朝最近敌人侧方冲刺最多90单位；冲刺线宽30单位，沿线友军移速+25%持续2秒。",
        "geometry": "自身＋冲刺路径",
        "design": "烈焰马突进时给路径上的队友提移速；让慢速近战跟在它身后，才能一起接敌。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "79": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "80": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "瞬间失忆",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "防御升2级，并解除自身混乱。",
      "source": "朱／紫 · Lv.27",
      "area": "自身",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 11.6,
        "castRange": 0,
        "windupSeconds": 0.35,
        "accuracyPercent": null,
        "target": "已接敌且防御未满或自身混乱",
        "resolve": "防御+2并清除自身混乱。",
        "geometry": "自身",
        "design": "提高自身防御并解除混乱，适合用来稳住前排。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "81": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "82": {
    "basic": {
      "name": "电击波",
      "type": "电",
      "category": "伤害",
      "power": "60",
      "effect": "快速放电，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "电磁波",
      "type": "电",
      "category": "变化",
      "power": "—",
      "effect": "电磁波从最快的敌人开始传导，最多麻痹3名敌人。",
      "source": "究极之日／究极之月 · Lv.1",
      "area": "三点连锁",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 10.3,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 90,
        "target": "当前速度最高者",
        "resolve": "主目标与后两跳各判一次麻痹；每跳选最近未访问敌人，失手或电免疫立即停止。",
        "geometry": "跳跃半径75单位，追加目标数2名",
        "design": "优先麻痹高速敌人，再顺着敌群传导。电免疫单位夹在阵列中途能截断电流。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "83": {
    "basic": {
      "name": "居合劈",
      "type": "一般",
      "category": "伤害",
      "power": "50",
      "effect": "把随身携带的葱当作剑，近身挥砍。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "剑舞",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "攻击升2级。",
      "source": "剑／盾 · Lv.45",
      "area": "自身",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 12,
        "castRange": 0,
        "windupSeconds": 0.4,
        "accuracyPercent": null,
        "target": "已接敌且攻击未满",
        "resolve": "攻击升2级，达到上限时保留冷却。",
        "geometry": "自身",
        "design": "越早施放，越多次后续普攻能享受强化。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "84": {
    "basic": {
      "name": "啄",
      "type": "飞行",
      "category": "伤害",
      "power": "35",
      "effect": "近身啄刺",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "85": {
    "basic": {
      "name": "啄食",
      "type": "飞行",
      "category": "伤害",
      "power": "60",
      "effect": "用喙攻击，可吃掉目标携带的树果。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "啄钻",
      "type": "飞行",
      "category": "伤害",
      "power": "80",
      "effect": "沿直线钻击，目标身后的敌人受到半额伤害。",
      "source": "朱／紫 · Lv.38",
      "area": "钻突直线",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 7.6,
        "castRange": 120,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "沿方向完成全程突进；第一个相交敌人80威力，后续各40威力，每人最多一次。 本次最多影响4名不同敌人。",
        "geometry": "长120单位，宽24单位",
        "design": "长喙先钻穿第一只敌人，后面只吃半额。想打后排就要避开前方肉盾。",
        "maxAffectedEnemies": 4
      },
      "castRange": 120
    }
  },
  "86": {
    "basic": {
      "name": "冰砾",
      "type": "冰",
      "category": "伤害",
      "power": "40",
      "effect": "快速射出一枚冰砾",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "87": {
    "basic": {
      "name": "极光束",
      "type": "冰",
      "category": "伤害",
      "power": "65",
      "effect": "射出极光，可降低目标攻击。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "冰冻光束",
      "type": "冰",
      "category": "伤害",
      "power": "90",
      "effect": "冰束贯穿敌人，有概率使其冰冻。",
      "source": "朱／紫 · Lv.55",
      "area": "冰线贯穿",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.5,
        "castRange": 180,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "冰线瞬时贯穿，每个敌人90威力并独立判10%冰冻。 本次最多影响4名不同敌人。",
        "geometry": "长180单位，宽24单位",
        "design": "让冰线穿过多个威胁，每个目标都可能被冻结。面对单一目标时只作一次冰冻判定。",
        "maxAffectedEnemies": 4
      },
      "castRange": 180
    }
  },
  "88": {
    "basic": {
      "name": "污泥攻击",
      "type": "毒",
      "category": "伤害",
      "power": "65",
      "effect": "从嘴里甩出一团污泥，可使目标中毒。",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "89": {
    "basic": {
      "name": "污泥攻击",
      "type": "毒",
      "category": "伤害",
      "power": "65",
      "effect": "投掷污泥，可中毒。",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "溶化",
      "type": "毒",
      "category": "变化",
      "power": "—",
      "effect": "防御升2级，留下3秒泥潭，使普通敌人移速减半。",
      "source": "朱／紫 · Lv.46",
      "area": "自身＋地面圆形",
      "reach": "自身·强化",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.3,
        "accuracyPercent": null,
        "target": "已接敌",
        "resolve": "防御+2；施放点生成半径60单位泥潭持续3秒。泥潭内普通敌人移速×0.5，离开即恢复，同类减速取最强。",
        "geometry": "自身＋地面圆形",
        "design": "把泥潭留在要守的位置；臭臭泥离开后敌人仍可能经过，而绕开泥潭就能保住移速。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "90": {
    "basic": {
      "name": "撞击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身撞击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "91": {
    "basic": {
      "name": "尖刺加农炮",
      "type": "一般",
      "category": "伤害",
      "power": "20 × 2–5击",
      "effect": "向同一目标连射尖刺",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "贝壳夹击",
      "type": "水",
      "category": "伤害",
      "power": "35",
      "effect": "夹住敌人3秒，持续造成伤害，双方都无法移动。",
      "source": "究极之日／究极之月 · 大舌贝阶段Lv.25",
      "area": "近战单体",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 36,
        "windupSeconds": 0.25,
        "accuracyPercent": 85,
        "target": "最近敌人",
        "resolve": "先打35威力；命中后双方定身3秒，敌人每1秒损失最大生命2%，共3跳。任一方退场立即结束。",
        "geometry": "近战单体",
        "design": "用贝壳锁住一个威胁，自己也扎在原地。对方输出若集中在别处，这笔交换就不划算。",
        "maxAffectedEnemies": null
      },
      "castRange": 36
    }
  },
  "92": {
    "basic": {
      "name": "舌舔",
      "type": "幽灵",
      "category": "伤害",
      "power": "30",
      "effect": "伸出舌头舔击稍远的敌人，可使其麻痹。",
      "reach": "近战·伸展",
      "castRange": 70,
      "rangeMode": "reach"
    },
    "empty": "进化后解锁。"
  },
  "93": {
    "basic": {
      "name": "暗影球",
      "type": "幽灵",
      "category": "伤害",
      "power": "80",
      "effect": "聚成幽灵能量团并投向单个目标，可降低其防御。",
      "reach": "远程",
      "castRange": 130,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "催眠术",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "越过前排，催眠最远的清醒敌人。",
      "source": "传说 Z-A · Lv.4",
      "area": "敌方后排单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 10.3,
        "castRange": 180,
        "windupSeconds": 0.5,
        "accuracyPercent": 60,
        "target": "最远清醒敌人",
        "resolve": "判一次命中并施加睡眠；释放时若该目标已经睡着，取消本次效果。",
        "geometry": "敌方后排单体",
        "design": "越过前排让最远的清醒敌人睡下，专门打断后排节奏，给食梦创造窗口。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "94": {
    "basic": {
      "name": "祸不单行",
      "type": "幽灵",
      "category": "伤害",
      "power": "65",
      "effect": "目标有主要异常状态时威力翻倍。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "催眠术",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "催眠目标周围的敌人，下次普攻优先攻击异常目标。",
      "source": "朱／紫 · Lv.1",
      "area": "目标小圆",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 135,
        "windupSeconds": 0.5,
        "accuracyPercent": 60,
        "target": "当前目标",
        "resolve": "圈内逐人判催眠命中；下一次祸不单行优先攻击普攻射程内有主要异常状态的敌人。",
        "geometry": "半径42单位",
        "design": "鬼影催眠自己正在打的一小群敌人，再以祸不单行点杀其中一只。队友唤醒目标会缩短窗口。",
        "maxAffectedEnemies": null
      },
      "castRange": 135
    }
  },
  "95": {
    "basic": {
      "name": "摔打",
      "type": "一般",
      "category": "伤害",
      "power": "80",
      "effect": "用长条岩石身体和尾部近身拍击。",
      "reach": "近战",
      "castRange": 65,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "忍耐",
      "type": "一般",
      "category": "伤害",
      "power": "所受伤害 × 2",
      "effect": "忍耐2秒，沿直线返还两倍蓄积伤害，线上敌人均摊。",
      "source": "皮卡丘 · 招式学习器",
      "area": "自身 → 正面直线",
      "reach": "自身→远程反击",
      "implementation": {
        "cooldownSeconds": 10.8,
        "castRange": 0,
        "windupSeconds": 0.0,
        "accuracyPercent": null,
        "target": "首次受到直接攻击后",
        "resolve": "触发技的直接伤害不计。记录随后2秒的直接生命损失，计入值最多为自身最大生命的25%。反击总量为记录值×2；沿最后攻击者最后已知方向，由线上非免疫者均分，余数按实体ID升序。蓄力中退场则无反击。",
        "geometry": "长180单位，宽36单位",
        "design": "先吃到直接伤害，再沿最后攻击者的方向返还。敌人分摊的是一份总额，不能靠挤成一排复制反伤。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "96": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "97": {
    "basic": {
      "name": "幻象光线",
      "type": "超能力",
      "category": "伤害",
      "power": "65",
      "effect": "发射奇异光束，可造成混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "食梦",
      "type": "超能力",
      "category": "伤害",
      "power": "100",
      "effect": "攻击睡眠目标，回复实际伤害的50%。",
      "source": "究极之日／究极之月 · 招式学习器",
      "area": "睡眠单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 5.7,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "当前生命最高且仍处于睡眠的敌人",
        "resolve": "释放帧再次检查睡眠，若已苏醒则只进入1秒重试冷却。成功时按100威力结算，吸取实际伤害的50%，再按睡眠规则苏醒。",
        "geometry": "睡眠单体",
        "design": "专门吃队友制造的睡眠窗口，选血量高的目标保证吸血。缺少睡眠来源时依靠普攻，不消耗冷却。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "98": {
    "basic": {
      "name": "夹住",
      "type": "一般",
      "category": "伤害",
      "power": "55",
      "effect": "用钳子夹击，必须先接近目标。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "99": {
    "basic": {
      "name": "夹住",
      "type": "一般",
      "category": "伤害",
      "power": "55",
      "effect": "双钳夹击",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "蟹钳锤",
      "type": "水",
      "category": "伤害",
      "power": "100",
      "effect": "重击目标，附近敌人受到半额伤害，容易暴击。",
      "source": "究极之日／究极之月 · Lv.56",
      "area": "近身小圆",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 7.6,
        "castRange": 42,
        "windupSeconds": 0.4,
        "accuracyPercent": 90,
        "target": "当前目标",
        "resolve": "主目标100威力，其余半径36单位内各50；各自按高暴击等级(+1)判定。 本次最多影响3名不同敌人。",
        "geometry": "半径36单位",
        "design": "主钳对准最值得打的那只，旁边敌人吃半额。每个目标各算暴击，主目标的暴击不会传给旁人。",
        "maxAffectedEnemies": 3
      },
      "castRange": 42
    }
  },
  "100": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "停在原地放电，可使目标麻痹。",
      "reach": "远程",
      "castRange": 115,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "101": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "大爆炸",
      "type": "一般",
      "category": "伤害",
      "power": "250",
      "effect": "生命低于25%时冲入敌群自爆。",
      "source": "朱／紫 · Lv.47",
      "area": "自身大圆",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 16.0,
        "castRange": 120,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "自身生命低于25%且范围内有敌人",
        "resolve": "冲向最密集敌群的落点再爆炸，半径84单位每人250威力。释放后退场一次，即使无人命中也退场。",
        "geometry": "半径84单位",
        "design": "血量濒危时主动滚向人堆献祭；可能扭转一波战局，但队伍会立刻失去这名成员。",
        "maxAffectedEnemies": null
      },
      "castRange": 120
    }
  },
  "102": {
    "basic": {
      "name": "吸取",
      "type": "草",
      "category": "伤害",
      "power": "20",
      "effect": "吸取生命，回复实际伤害的一半",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "103": {
    "basic": {
      "name": "魔法叶",
      "type": "草",
      "category": "伤害",
      "power": "60",
      "effect": "发射追踪叶片，通常必中。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "催眠术",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "三个头分别催眠一名敌人，最多命中3名。",
      "source": "朱／紫 · Lv.1",
      "area": "前方三目标",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 150,
        "windupSeconds": 0.55,
        "accuracyPercent": 60,
        "target": "清醒敌人最多的方向",
        "resolve": "扇内选最近的最多三名清醒目标，分别判睡眠命中；同一人不可重复入选。 本次最多影响3名不同敌人。",
        "geometry": "长150单位，全角90°",
        "design": "三个头压制三个不同敌人，对单个头目只尝试一次。想扩大覆盖，需要把敌人引到正面。",
        "maxAffectedEnemies": 3
      },
      "castRange": 150
    }
  },
  "104": {
    "basic": {
      "name": "骨棒",
      "type": "地面",
      "category": "伤害",
      "power": "65",
      "effect": "握着骨棒接近目标，挥棒敲击，可使目标畏缩。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "105": {
    "basic": {
      "name": "骨棒",
      "type": "地面",
      "category": "伤害",
      "power": "65",
      "effect": "近身挥棒敲击，可使目标畏缩。投掷回旋骨棒由主动技能负责。",
      "reach": "近战",
      "castRange": 60,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 1,
      "name": "骨头回力镖",
      "type": "地面",
      "category": "伤害",
      "power": "50 × 2",
      "effect": "掷出骨棒，去程和回程各攻击一次。",
      "source": "究极之日／究极之月 · Lv.21",
      "area": "往返直线",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8,
        "castRange": 150,
        "windupSeconds": 0.25,
        "accuracyPercent": 90,
        "target": "当前目标",
        "resolve": "t=0去程，0.5秒回程，各50威力。两段沿同一条锁定路线独立采样，每段每人最多一次。",
        "geometry": "长150单位，宽24单位",
        "design": "预判敌人移动方向，去程和回程都能击中时收益最高。侧移能躲开第二段。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "106": {
    "basic": {
      "name": "二连踢",
      "type": "格斗",
      "category": "伤害",
      "power": "30 × 2击",
      "effect": "后腿连踢",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "飞膝踢",
      "type": "格斗",
      "category": "伤害",
      "power": "130",
      "effect": "跃踢后排。落空或被免疫时，损失自身一半最大生命。",
      "source": "朱／紫 · Lv.44",
      "area": "跳跃单体",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 9.5,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 90,
        "target": "后排优先",
        "resolve": "飞至目标身前。失手、目标免疫或跃起后目标退场时，扣自身最大生命50%；命中仅对主目标打130威力。",
        "geometry": "长150单位，宽0单位",
        "design": "跳过前排踢后排脆皮；对手闪避或免疫时重摔扣血，给这次越位留下风险。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "107": {
    "basic": {
      "name": "连续拳",
      "type": "一般",
      "category": "伤害",
      "power": "18 × 2–5击",
      "effect": "贴身连拳",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "冰冻拳",
      "type": "冰",
      "category": "伤害",
      "power": "75",
      "effect": "冰拳可冻结目标，身后敌人受到半额溅射。",
      "source": "究极之日／究极之月 · Lv.36",
      "area": "单体＋背后窄锥",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 8.5,
        "castRange": 39,
        "windupSeconds": 0.3,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "主拳75威力，命中后由主目标向其背后发出碎冰锥，其他敌人各半额。主拳与碎冰均独立判10%冰冻。 本次最多影响3名不同敌人。",
        "geometry": "长60单位，全角60°",
        "design": "把第一拳砸在挡路的前排，碎冰从其背后散开；拳头落空就没有碎冰。",
        "maxAffectedEnemies": 3
      },
      "castRange": 39
    }
  },
  "108": {
    "basic": {
      "name": "舌舔",
      "type": "幽灵",
      "category": "伤害",
      "power": "30",
      "effect": "从原地伸长舌头触及单个目标，可使其麻痹。",
      "reach": "近战·伸展",
      "castRange": 85,
      "rangeMode": "reach"
    },
    "skill": {
      "skillRank": 3,
      "name": "紧束",
      "type": "一般",
      "category": "伤害",
      "power": "15",
      "effect": "将最远的敌人拉到前排，束缚3秒并持续造成伤害。",
      "source": "剑／盾 · Lv.18",
      "area": "远程牵引单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 135,
        "windupSeconds": 0.35,
        "accuracyPercent": 90,
        "target": "最远敌人",
        "resolve": "初击15威力，拉至施法者身前30单位并束缚3秒；每秒扣目标最大生命2%，共3跳。",
        "geometry": "远程牵引单体",
        "design": "把最远的射手拉近，让短手队友接上近战。目标免位移时，束缚和牵引分别判定。",
        "maxAffectedEnemies": null
      },
      "castRange": 135
    }
  },
  "109": {
    "basic": {
      "name": "浊雾",
      "type": "毒",
      "category": "伤害",
      "power": "30",
      "effect": "向一个目标喷毒雾，可中毒",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "110": {
    "basic": {
      "name": "清除之烟",
      "type": "毒",
      "category": "伤害",
      "power": "50",
      "effect": "攻击后清除目标的能力等级变化。",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "玉石俱碎",
      "type": "一般",
      "category": "伤害",
      "power": "200",
      "effect": "生命低于25%时引爆两圈毒气，每名敌人只受伤一次。",
      "source": "朱／紫 · Lv.28",
      "area": "自身双圆",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 16.0,
        "castRange": 0,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "自身生命低于25%且90单位内有敌人",
        "resolve": "t=0半径45单位，t=0.25半径90单位，各用200威力，按施法去重；释放后不可行动，第二圈完成即退场。",
        "geometry": "半径90单位",
        "design": "守在前排引爆两圈，专门惩罚靠得太近的敌人；第二圈扩大覆盖，同一个人不能被炸两次。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "111": {
    "basic": {
      "name": "角撞",
      "type": "一般",
      "category": "伤害",
      "power": "65",
      "effect": "低头冲向目标，角接触时命中。",
      "reach": "近战·突进",
      "castRange": 80,
      "rangeMode": "dash"
    },
    "empty": "进化后解锁。"
  },
  "112": {
    "basic": {
      "name": "直冲钻",
      "type": "地面",
      "category": "伤害",
      "power": "80",
      "effect": "用钻角向前突进，接触时命中单体，较容易打出暴击。",
      "reach": "近战·突进",
      "castRange": 90,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 3,
      "name": "地震",
      "type": "地面",
      "category": "伤害",
      "power": "100",
      "effect": "裂隙向前延伸，将沿途地面敌人震向两侧。",
      "source": "朱／紫 · Lv.47",
      "area": "正面裂隙带",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 180,
        "windupSeconds": 0.55,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "每个相交地面敌人100威力一次，向裂隙外侧推30单位。站中线时向施法者右侧推。 本次最多影响5名不同敌人。",
        "geometry": "长180单位，宽42单位",
        "design": "沿裂隙向两侧分开敌人，拆开紧密阵型。有赖敌人抱团的己方招式应在裂隙之前释放。",
        "maxAffectedEnemies": 5
      },
      "castRange": 180
    }
  },
  "113": {
    "basic": {
      "name": "拍击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "贴身拍击",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "治愈波动",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "为低血量队友回复35%最大生命，部分治疗传给邻近队友。",
      "source": "朱／紫 · Lv.28",
      "area": "友方单体＋邻近溅射",
      "reach": "远程·友方支援",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 150,
        "windupSeconds": 0.5,
        "accuracyPercent": null,
        "target": "生命比例不高于65%的另一名受伤友军中比例最低者",
        "resolve": "回复主目标最大生命35%；主目标半径60单位内最近的一名其他受伤队友回复主目标实际治疗量的25%。两段都排除施法者，无有效次目标则跳过。",
        "geometry": "跳跃半径60单位，追加目标数1名",
        "design": "给一名危急队友大治疗，小治疗由实际治疗量决定；过量回复无法变成免费的溅射。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "114": {
    "basic": {
      "name": "藤鞭",
      "type": "一般",
      "category": "伤害",
      "power": "45",
      "effect": "伸出蓝色藤条，抽击稍远的一个敌人。",
      "reach": "近战·伸展",
      "castRange": 75,
      "rangeMode": "reach"
    },
    "skill": {
      "skillRank": 3,
      "name": "麻痹粉",
      "type": "草",
      "category": "变化",
      "power": "—",
      "effect": "麻痹周围敌人，将成功麻痹的目标拉近30单位。",
      "source": "究极之日／究极之月 · Lv.30",
      "area": "自身环形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 10.3,
        "castRange": 0,
        "windupSeconds": 0.45,
        "accuracyPercent": 75,
        "target": "自身75单位内有敌人",
        "resolve": "命中并成功附加麻痹才向中心牵引30单位；已有麻痹或粉末免疫者不牵引。 本次最多影响4名不同敌人。",
        "geometry": "半径75单位",
        "design": "把成功麻痹的敌人收拢到自己周围，便于接近身范围招式。麻痹免疫时也不会被这次藤蔓拉动。",
        "maxAffectedEnemies": 4
      },
      "castRange": 0
    }
  },
  "115": {
    "basic": {
      "name": "连续拳",
      "type": "一般",
      "category": "伤害",
      "power": "18 × 2–5击",
      "effect": "贴身连拳",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "迷昏拳",
      "type": "一般",
      "category": "伤害",
      "power": "70",
      "effect": "重拳使目标混乱。目标已混乱时，将其撞向另一名敌人。",
      "source": "究极之日／究极之月 · Lv.34",
      "area": "近战单体",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 7.6,
        "castRange": 39,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "命中施加混乱。若命中前已混乱，推向60单位内最近另一敌人，最多移动60单位；发生碰撞使两者停步0.4秒。",
        "geometry": "近战单体",
        "design": "先用迷昏拳扰乱敌人，已有混乱时可把它撞向同伴。需要附近存在第二个敌人才发生碰撞。",
        "maxAffectedEnemies": null
      },
      "castRange": 39
    }
  },
  "116": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "117": {
    "basic": {
      "name": "泡沫光线",
      "type": "水",
      "category": "伤害",
      "power": "65",
      "effect": "发射泡沫，可降低目标速度。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "烟幕",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "在后排施放3秒烟幕，使进入的敌人命中降1级。",
      "source": "朱／紫 · Lv.1",
      "area": "目标烟幕圆形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.4,
        "castRange": 150,
        "windupSeconds": 0.4,
        "accuracyPercent": 100,
        "target": "后排最密敌群",
        "resolve": "烟雾3秒，进入者命中等级-1；每次施法每人最多降一级。 本次最多影响4名不同敌人。",
        "geometry": "半径54单位",
        "design": "在射手脚下铺烟，使先后走进去的敌人命中下降。一次烟幕对同一个敌人只能降一级。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "118": {
    "basic": {
      "name": "啄",
      "type": "飞行",
      "category": "伤害",
      "power": "35",
      "effect": "近身啄刺",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "119": {
    "basic": {
      "name": "角撞",
      "type": "一般",
      "category": "伤害",
      "power": "65",
      "effect": "以角突刺。",
      "reach": "近战",
      "castRange": 60,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "攀瀑",
      "type": "水",
      "category": "伤害",
      "power": "80",
      "effect": "冲向最远目标，重击并可能使其畏缩。",
      "source": "剑／盾 · Lv.37",
      "area": "突进单体",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 7.6,
        "castRange": 150,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "最远敌人",
        "resolve": "越过沿途敌人，只有选定目标受80威力并判20%畏缩；落在目标侧方24单位。",
        "geometry": "长150单位，宽0单位",
        "design": "绕过路径中的肉盾、直取远敌，完成后停在目标旁。对手后排集中火力就能惩罚它的深入。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "120": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "121": {
    "basic": {
      "name": "幻象光线",
      "type": "超能力",
      "category": "伤害",
      "power": "65",
      "effect": "发射奇异光束，可造成混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "泡沫光线",
      "type": "水",
      "category": "伤害",
      "power": "65",
      "effect": "三束泡沫扫过前方，有概率使敌人速度降1级。",
      "source": "传说 Z-A · Lv.20",
      "area": "扇形三束",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "最多敌人方向",
        "resolve": "三束以中轴-25°、0°、+25°发射，长150单位宽21单位。按三条线并集结算65威力，每人一次，10%速度-1。 本次最多影响4名不同敌人。",
        "geometry": "长150单位，全角60°",
        "design": "三束形成扇面，适合削弱散开的敌群。与主目标贴得很近也不会叠吃三束。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "122": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "屏障",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "防御升2级，展开屏障挡下一发远程普攻。",
      "source": "究极之日／究极之月 · Lv.1",
      "area": "友方前方屏障",
      "reach": "自身前方·防护",
      "implementation": {
        "cooldownSeconds": 11.6,
        "castRange": 0,
        "windupSeconds": 0.4,
        "accuracyPercent": null,
        "target": "已接敌",
        "resolve": "防御+2；前方30单位放一堵垂直朝向、宽90单位的墙，持续3秒。拦截第一枚相交的敌方远程普攻投射物后移除。",
        "geometry": "友方前方屏障",
        "design": "屏障截住第一枚远程普攻弹体；敌人用小弹消耗屏障后，后续射击就能通过。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "123": {
    "basic": {
      "name": "连斩",
      "type": "虫",
      "category": "伤害",
      "power": "40",
      "effect": "连续命中时按招式机制增威。",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "剑舞",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "攻击升2级，掠到目标侧面追加普攻。",
      "source": "朱／紫 · Lv.44",
      "area": "自身",
      "reach": "自身→近战追击",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.25,
        "accuracyPercent": null,
        "target": "75单位内有敌人",
        "resolve": "攻击+2，移到目标侧方24单位，立即追加一次正常连斩普攻；该次可触发普攻刻印，不重置普攻计时器。",
        "geometry": "自身",
        "design": "剑舞后立刻接一次连斩，适合搭配普攻击中刻印。这个追加普攻有自己的命中结果。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "124": {
    "basic": {
      "name": "细雪",
      "type": "冰",
      "category": "伤害",
      "power": "40",
      "effect": "向单体吹出细雪，可冰冻",
      "reach": "远程",
      "castRange": 100,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "恶魔之吻",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "亲吻敌人使其睡眠，优先打断正在施法的敌人。",
      "source": "剑／盾 · Lv.40",
      "area": "敌方单体",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 10.7,
        "castRange": 42,
        "windupSeconds": 0.35,
        "accuracyPercent": 75,
        "target": "正在前摇的敌人优先",
        "resolve": "成功施加睡眠时中断目标施法前摇；目标睡眠免疫时也免于此次中断。",
        "geometry": "敌方单体",
        "design": "贴近正在读条的敌人，在它出手前以吻催眠；催眠失败则不能顺带打断。",
        "maxAffectedEnemies": null
      },
      "castRange": 42
    }
  },
  "125": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "雷电拳",
      "type": "电",
      "category": "伤害",
      "power": "75",
      "effect": "雷拳可使目标麻痹。目标已麻痹时，电弧弹向另一敌人。",
      "source": "朱／紫 · Lv.28",
      "area": "单体＋连锁",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 7.2,
        "castRange": 39,
        "windupSeconds": 0.25,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "主拳75威力、10%麻痹；若主目标命中前已麻痹，附加一次半额雷击，次目标独立判10%麻痹。",
        "geometry": "跳跃半径60单位，追加目标数1名",
        "design": "在近战目标身上引出电弧，与队友的麻痹联动；目标事先未麻痹就只有第一拳。",
        "maxAffectedEnemies": null
      },
      "castRange": 39
    }
  },
  "126": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "火焰拳",
      "type": "火",
      "category": "伤害",
      "power": "75",
      "effect": "火拳可灼伤目标，留下持续2秒的灼烧火圈。",
      "source": "朱／紫 · Lv.28",
      "area": "近战单体＋地面火圈",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 7.2,
        "castRange": 39,
        "windupSeconds": 0.3,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "主拳75威力并判10%灼伤；目标脚下火圈2秒，其他单位首次触碰各判10%灼伤，不造成火圈直伤。",
        "geometry": "半径42单位",
        "design": "拳击落点留下火圈，约束随后进入的敌人；火圈只给灼伤机会，不追加整拳伤害。",
        "maxAffectedEnemies": null
      },
      "castRange": 39
    }
  },
  "127": {
    "basic": {
      "name": "夹住",
      "type": "一般",
      "category": "伤害",
      "power": "55",
      "effect": "双钳夹击",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "地球上投",
      "type": "格斗",
      "category": "伤害",
      "power": "使用者等级",
      "effect": "掷出敌人并撞开沿途目标，主目标受到等级固定伤害。",
      "source": "剑／盾 · Lv.12",
      "area": "抓投直线",
      "reach": "近战",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 42,
        "windupSeconds": 0.4,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "举起目标沿面朝方向抛90单位，主目标受使用者等级等值固定伤害；投掷线上其他敌人被向两侧推30单位。主目标免位移则不产生路径碰撞。",
        "geometry": "长90单位，宽30单位",
        "design": "把前排敌人沿直线扔回敌阵，主目标吃固定伤害，撞到的其他敌人只被推开。",
        "maxAffectedEnemies": null
      },
      "castRange": 42
    }
  },
  "128": {
    "basic": {
      "name": "踩踏",
      "type": "一般",
      "category": "伤害",
      "power": "65",
      "effect": "以蹄践踏",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 2,
      "name": "舍身冲撞",
      "type": "一般",
      "category": "伤害",
      "power": "120",
      "effect": "冲散一列敌人，以单次最高伤害的三分之一反伤自身。",
      "source": "皮卡丘 · 招式学习器",
      "area": "贯穿冲锋",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 9.5,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "最多敌人方向",
        "resolve": "沿途各打120威力一次并侧推30单位。自身只承受单个目标最高实际伤害的三分之一。",
        "geometry": "长150单位，宽36单位",
        "design": "直线撞开密集敌人，替己方打通路径；舍身的代价取最重的一击，不随人数成倍增长。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "129": {
    "basic": {
      "name": "跃起",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "跃起，无伤害。",
      "reach": "自身",
      "castRange": 0,
      "rangeMode": "self"
    },
    "empty": "进化后解锁。"
  },
  "130": {
    "basic": {
      "name": "咬住",
      "type": "恶",
      "category": "伤害",
      "power": "60",
      "effect": "近身撕咬；按已讨论的老虎机方案只打单体。",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "攀瀑",
      "type": "水",
      "category": "伤害",
      "power": "80",
      "effect": "乘浪贯穿敌列，逐个判定畏缩，并推开普通敌人。",
      "source": "朱／紫 · Lv.21",
      "area": "贯穿直线＋击退",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "锁定施放瞬间自身至目标的方向，向前冲150单位。每名相交敌人受一次80威力并判20%畏缩，普通敌人沿冲锋方向推30单位；位移免疫只抵抗击退。",
        "geometry": "长150单位，宽36单位",
        "design": "整条浪线都能命中，适合接三地鼠聚怪；冲锋锁方向，原目标侧移可躲，暴鲤龙最终会深入敌阵。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "131": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "唱歌",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "歌声持续3秒，可使靠近的敌人睡眠。",
      "source": "朱／紫 · Lv.5",
      "area": "随身歌声圆形",
      "reach": "近战·自身周围",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.55,
        "accuracyPercent": 55,
        "target": "自身84单位内有清醒敌人",
        "resolve": "歌声随自身移动3秒，触及敌人各判一次睡眠命中；声音免疫生效。 本次最多影响3名不同敌人。",
        "geometry": "半径84单位",
        "design": "保护移动中的后排时，歌声会跟着拉普拉斯走。每名追兵只判一次，不能贴着目标反复催眠。",
        "maxAffectedEnemies": 3
      },
      "castRange": 0
    }
  },
  "132": {
    "basic": {
      "name": "变身",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "复制对手形态，本作随后使用其普攻。",
      "reach": "随复制招式",
      "castRange": 140,
      "rangeMode": "copy"
    },
    "empty": "已通过普攻变身。"
  },
  "133": {
    "basic": {
      "name": "电光一闪",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "短距离快速接敌",
      "reach": "近战·突进",
      "castRange": 90,
      "rangeMode": "dash"
    },
    "empty": "进化后解锁。"
  },
  "134": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "溶化",
      "type": "毒",
      "category": "变化",
      "power": "—",
      "effect": "防御升2级，化水移到最虚弱队友身边，替它挡一次单体普攻。",
      "source": "朱／紫 · Lv.45",
      "area": "自身＋友方单体",
      "reach": "自身·护卫",
      "implementation": {
        "cooldownSeconds": 11.3,
        "castRange": 0,
        "windupSeconds": 0.3,
        "accuracyPercent": null,
        "target": "存在受伤队友或自身防御未满",
        "resolve": "防御+2，移到150单位内生命比例最低的受伤队友旁。接下来3秒为其承受下一次单体普攻，无队友则仅强化。",
        "geometry": "自身＋友方单体",
        "design": "一边强化自身，一边流向受伤队友代吃下一次普攻；对手的范围技能照样能波及被保护者。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "135": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "十万伏特",
      "type": "电",
      "category": "伤害",
      "power": "90",
      "effect": "雷击可使目标麻痹。目标已麻痹时，追雷对另一敌人造成半额伤害。",
      "source": "朱／紫 · 招式学习器",
      "area": "单体追雷",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "90威力，10%麻痹。若命中前已麻痹，向最近的另一目标补一次半额攻击并判10%麻痹。",
        "geometry": "跳跃半径75单位，追加目标数1名",
        "design": "主雷集中打当前目标；预先麻痹它才会多追击一名旁敌，适合围绕同一个标靶集火。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "136": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "火焰旋涡",
      "type": "火",
      "category": "伤害",
      "power": "35",
      "effect": "火圈束缚主目标3秒，灼击穿过边缘的敌人。",
      "source": "朱／紫 · Lv.35",
      "area": "目标持续圆形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 135,
        "windupSeconds": 0.4,
        "accuracyPercent": 85,
        "target": "当前目标",
        "resolve": "主目标受35威力并束缚3秒，每秒损失最大生命2%。火圈锁定地面，其他目标首次越过圈边时各受一次35威力，不附加束缚。",
        "geometry": "半径48单位",
        "design": "用火圈锁中心目标并阻止援军接近；边缘敌人只吃一次穿圈伤害，无法被一并困住。",
        "maxAffectedEnemies": null
      },
      "castRange": 135
    }
  },
  "137": {
    "basic": {
      "name": "幻象光线",
      "type": "超能力",
      "category": "伤害",
      "power": "65",
      "effect": "利用数字形体发出多彩的超能力光束，可使目标混乱。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 3,
      "name": "三重攻击",
      "type": "一般",
      "category": "伤害",
      "power": "80",
      "effect": "三色射线攻击单体，有概率使其灼伤、冰冻或麻痹。",
      "source": "朱／紫 · Lv.45",
      "area": "单体三色射线",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.1,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "当前目标",
        "resolve": "只结算一次80威力，20%触发追加效果；触发后等概率选择灼伤、冰冻、麻痹之一，免疫时不重抽。",
        "geometry": "单体三色射线",
        "design": "一个技能能制造三种不同异常，方便异状态队配合；免疫抽中的那一种就落空，不会自动改抽弱点。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "138": {
    "basic": {
      "name": "水枪",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "远程水柱点射",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "139": {
    "basic": {
      "name": "原始之力",
      "type": "岩石",
      "category": "伤害",
      "power": "60",
      "effect": "用岩石攻击，有概率同时强化自身五项能力。",
      "reach": "远程",
      "castRange": 150,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "水炮",
      "type": "水",
      "category": "伤害",
      "power": "110",
      "effect": "喷出宽幅水炮，近敌受全额伤害，远敌受半额伤害。",
      "source": "剑／盾 · Lv.70",
      "area": "前方宽锥形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.5,
        "castRange": 150,
        "windupSeconds": 0.55,
        "accuracyPercent": 80,
        "target": "最多敌人方向",
        "resolve": "距施法者<=75单位按110威力，余下扇区半额，每人最多一次。 本次最多影响4名不同敌人。",
        "geometry": "长150单位，全角85°",
        "design": "宽水炮专打贴脸敌群，靠近才吃足伤害，远端衰减。适合和能把敌人拉近的队友同场。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "140": {
    "basic": {
      "name": "抓",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身挥爪",
      "reach": "近战",
      "castRange": 50,
      "rangeMode": "body"
    },
    "empty": "进化后解锁。"
  },
  "141": {
    "basic": {
      "name": "水流喷射",
      "type": "水",
      "category": "伤害",
      "power": "40",
      "effect": "裹着水流抢先冲击。",
      "reach": "近战·突进",
      "castRange": 90,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 2,
      "name": "岩崩",
      "type": "岩石",
      "category": "伤害",
      "power": "75",
      "effect": "落石砸向敌群，有概率使敌人畏缩。",
      "source": "剑／盾 · 招式学习器",
      "area": "目标圆形落石",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 8.5,
        "castRange": 150,
        "windupSeconds": 0.5,
        "accuracyPercent": 90,
        "target": "最密敌群",
        "resolve": "落石对每名目标打75威力，逐人判30%畏缩。 本次最多影响4名不同敌人。",
        "geometry": "半径54单位",
        "design": "水流喷射让镰刀盔快速接敌，岩崩则投向密集处压制增援；前摇期间敌人可以散开。",
        "maxAffectedEnemies": 4
      },
      "castRange": 150
    }
  },
  "142": {
    "basic": {
      "name": "咬住",
      "type": "飞行",
      "category": "伤害",
      "power": "60",
      "effect": "低飞扑向目标，用利齿咬击，可使目标畏缩。",
      "reach": "近战·突进",
      "castRange": 80,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 3,
      "name": "飞翔",
      "type": "飞行",
      "category": "伤害",
      "power": "90",
      "effect": "俯冲最虚弱的后排敌人，震开周围敌人。",
      "source": "剑／盾 · 招式学习器",
      "area": "后排单体＋落点冲击",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 9,
        "castRange": 180,
        "windupSeconds": 0.8,
        "accuracyPercent": 95,
        "target": "后排生命比例最低者",
        "resolve": "前摇期间升空不可选，落地对主目标打90威力；其他圈内敌人仅向外推30单位。",
        "geometry": "半径45单位",
        "design": "越过前排收割残血后排，落地震开援军；整次只有受俯冲的主目标吃直接伤害。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "143": {
    "basic": {
      "name": "撞击",
      "type": "一般",
      "category": "伤害",
      "power": "40",
      "effect": "近身撞击",
      "reach": "近战",
      "castRange": 55,
      "rangeMode": "body"
    },
    "skill": {
      "skillRank": 3,
      "name": "睡觉",
      "type": "超能力",
      "category": "变化",
      "power": "—",
      "effect": "每场一次，低于35%生命时净化并回复65%最大生命，随后睡眠2.5秒。",
      "source": "朱／紫 · Lv.20",
      "area": "自身＋邻近敌人",
      "reach": "自身·回复",
      "implementation": {
        "cooldownSeconds": 16.9,
        "castRange": 0,
        "windupSeconds": 0.25,
        "accuracyPercent": null,
        "target": "自身生命低于35%，且本场睡觉次数为0",
        "resolve": "清除主要异常，回复自身最大生命的65%，再进入自愿睡眠2.5秒。自愿睡眠忽略硬控保护，不会被普通受伤唤醒；睡眠期间停止普攻与主动，仍可受伤。入睡时半径45单位内敌人外推30单位。每场仅成功释放一次。",
        "geometry": "自身＋邻近敌人",
        "design": "在低血量时换取一次休整，醒来前能否存活取决于队友是否帮它挡住火力。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  },
  "144": {
    "basic": {
      "name": "冰砾",
      "type": "冰",
      "category": "伤害",
      "power": "40",
      "effect": "快速射出一枚冰砾",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 4,
      "name": "暴风雪",
      "type": "冰",
      "category": "伤害",
      "power": "110",
      "effect": "降下2秒暴风雪，最多波及6名敌人，每个目标都可能冰冻。",
      "source": "朱／紫 · Lv.65",
      "area": "目标大圆形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 10.9,
        "castRange": 180,
        "windupSeconds": 0.7,
        "accuracyPercent": 70,
        "target": "最密敌群",
        "resolve": "雪幕2秒，首次位于其中时打110威力并判10%冰冻，每次施法对每人只结算一次。 本次最多影响6名不同敌人。",
        "geometry": "半径90单位",
        "design": "雪幕覆盖落点和随后赶来的增援；留在雪里只能受一次暴风雪，绕道便能避开。",
        "maxAffectedEnemies": 6
      },
      "castRange": 180
    }
  },
  "145": {
    "basic": {
      "name": "电击",
      "type": "电",
      "category": "伤害",
      "power": "40",
      "effect": "远程放电，可麻痹",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 4,
      "name": "打雷",
      "type": "电",
      "category": "伤害",
      "power": "110",
      "effect": "落雷可使目标麻痹。雨天必中，并向另外两名敌人分叉。",
      "source": "朱／紫 · Lv.55",
      "area": "敌方单体＋分叉雷",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.2,
        "castRange": 180,
        "windupSeconds": 0.6,
        "accuracyPercent": 70,
        "target": "当前目标",
        "resolve": "主击110威力、30%麻痹；雨天下必中，并从主目标同时分叉至最近两名敌人，各半额、各30%麻痹。",
        "geometry": "跳跃半径75单位，追加目标数2名",
        "design": "普通天气专注单点，雨天才分叉落雷；配雨队时既获得命中稳定性，也打开群攻收益。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "146": {
    "basic": {
      "name": "火花",
      "type": "火",
      "category": "伤害",
      "power": "40",
      "effect": "吐出火星，可灼伤。",
      "reach": "远程",
      "castRange": 120,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 4,
      "name": "热风",
      "type": "火",
      "category": "伤害",
      "power": "95",
      "effect": "热风横扫前方最多6名敌人，可造成灼伤并推走已灼伤的普通敌人。",
      "source": "朱／紫 · Lv.45",
      "area": "前方宽扇形",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 9.2,
        "castRange": 150,
        "windupSeconds": 0.5,
        "accuracyPercent": 90,
        "target": "最多敌人方向",
        "resolve": "扇内各受95威力并判10%灼伤；命中前已灼伤者向远离施法者方向推30单位。 本次最多影响6名不同敌人。",
        "geometry": "长150单位，全角105°",
        "design": "用热风把已经灼伤的敌人推回，给远程队友拉开距离。第一次灼伤不追溯触发这次推离。",
        "maxAffectedEnemies": 6
      },
      "castRange": 150
    }
  },
  "147": {
    "basic": {
      "name": "龙卷风",
      "type": "龙",
      "category": "伤害",
      "power": "40",
      "effect": "对单体放出小旋风",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "empty": "进化后解锁。"
  },
  "148": {
    "basic": {
      "name": "龙息",
      "type": "龙",
      "category": "伤害",
      "power": "60",
      "effect": "吐出龙息，可麻痹。",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 2,
      "name": "龙之怒",
      "type": "龙",
      "category": "伤害",
      "power": "固定 40",
      "effect": "贯穿直线敌人，每个目标受到40点固定伤害。",
      "source": "究极之日／究极之月 · Lv.15",
      "area": "贯穿直线",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 6.6,
        "castRange": 150,
        "windupSeconds": 0.35,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "每名命中者固定扣40生命，每人一次，忽略攻击、防御和暴击，属性免疫仍生效。",
        "geometry": "长150单位，宽27单位",
        "design": "固定伤害贯穿高防阵线；面对低防、高生命目标，攻击增益不能放大这笔固定伤害。",
        "maxAffectedEnemies": null
      },
      "castRange": 150
    }
  },
  "149": {
    "basic": {
      "name": "燕返",
      "type": "飞行",
      "category": "伤害",
      "power": "60",
      "effect": "迅速切入，通常必中。",
      "reach": "近战·突进",
      "castRange": 90,
      "rangeMode": "dash"
    },
    "skill": {
      "skillRank": 4,
      "name": "逆鳞",
      "type": "龙",
      "category": "伤害",
      "power": "120",
      "effect": "连续追击3次，可转向新目标，结束后自身混乱。",
      "source": "朱／紫 · Lv.41",
      "area": "连续突袭",
      "reach": "近战·突进",
      "implementation": {
        "cooldownSeconds": 9.2,
        "castRange": 75,
        "windupSeconds": 0.3,
        "accuracyPercent": 100,
        "target": "最近敌人",
        "resolve": "t=0、0.35、0.7秒各选自身75单位内最近敌人并贴近，三段各40威力。无目标则跳过该段；第三段窗口结束后自身混乱。",
        "geometry": "连续突袭",
        "design": "连续贴近追击，敌人倒下后仍可换下一个。三段分配同一招的威力，最后的混乱是追击代价。",
        "maxAffectedEnemies": null
      },
      "castRange": 75
    }
  },
  "150": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "隔空念动冲击，可混乱",
      "reach": "远程",
      "castRange": 140,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 5,
      "name": "精神击破",
      "type": "超能力",
      "category": "伤害",
      "power": "100",
      "effect": "优先攻击防御最高的敌人。击倒后打断附近所有敌人的施法。",
      "source": "朱／紫 · Lv.72",
      "area": "敌方单体",
      "reach": "远程",
      "implementation": {
        "cooldownSeconds": 7.8,
        "castRange": 180,
        "windupSeconds": 0.45,
        "accuracyPercent": 100,
        "target": "当前防御最高者",
        "resolve": "100威力，以攻击对防御；若亲自击倒主目标，打断其死亡位置半径75单位内所有正在前摇的敌人。",
        "geometry": "敌方单体",
        "design": "优先攻击防御最高的目标，击倒后才会扰乱附近施法者。",
        "maxAffectedEnemies": null
      },
      "castRange": 180
    }
  },
  "151": {
    "basic": {
      "name": "念力",
      "type": "超能力",
      "category": "伤害",
      "power": "50",
      "effect": "悬浮施展念力，从远处攻击，有概率使目标混乱。",
      "reach": "远程",
      "castRange": 145,
      "rangeMode": "projectile"
    },
    "skill": {
      "skillRank": 4,
      "name": "挥指",
      "type": "一般",
      "category": "变化",
      "power": "—",
      "effect": "随机施放一种攻击技能，继承它的范围和追加效果。",
      "source": "朱／紫 · Lv.60",
      "area": "继承抽中招式的范围",
      "reach": "随抽取招式",
      "implementation": {
        "cooldownSeconds": 10.1,
        "castRange": 0,
        "windupSeconds": 0.5,
        "accuracyPercent": null,
        "target": "己方已接敌",
        "resolve": "从本图鉴可实现且原作挥指允许的主动白名单等权抽取。继承选敌、范围、威力与追加效果，仅执行一次释放，不递归、不计原技能冷却。无有效目标的候选先移出本次抽样。",
        "geometry": "继承抽中招式的范围",
        "design": "用有限招式池适应不同战局，每次先筛掉无法使用的候选。既不能递归挥指，也不能保证抽到最优招式。",
        "maxAffectedEnemies": null
      },
      "castRange": 0
    }
  }
};
function skillImplementation(entry){
 const spec=entry.implementation;
 if(!spec)return '';
 const range=spec.castRange===0?'自身起手':spec.castRange+'单位';
 const accuracy=spec.accuracyPercent===null?'跳过命中检定':'基础命中 '+spec.accuracyPercent+'%';
 const rank=['','普通','高级','稀有','传说','棱彩'][entry.skillRank];
 const summary=rank?'<p>'+rank+'主动 · 冷却 '+spec.cooldownSeconds+' 秒</p>':'';
 return summary+'<details><summary>战术与施放参数</summary><p>'+spec.design+'</p><p>冷却 '+spec.cooldownSeconds+'秒 · 前摇 '+spec.windupSeconds+'秒 · '+range+' · '+accuracy+'</p><p>选敌 · '+spec.target+'<br>判定 · '+spec.geometry+'</p><p>'+spec.resolve+'</p><a href="skill-contracts.json" download>下载完整实现规格 JSON</a></details>';
}

function moveDistance(entry){
 const r=entry.castRange;
 if(entry.rangeMode==='body')return '贴身碰撞 · 面板 '+r;
 if(entry.name==='变身')return '变身起手 '+r+' 单位，随后随复制普攻';
 if(entry.name==='挥指')return '自身起手，目标距离随抽取招式';
 if(entry.name==='鹦鹉学舌')return '记录距离 '+r+' 单位，出招随复制招式';
 return r===0?'自身起手':'起手 '+r+' 单位';
}
