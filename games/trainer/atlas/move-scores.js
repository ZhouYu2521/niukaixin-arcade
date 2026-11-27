// 镜头编排只描述这一遍预览。分支技取一个可复现的示例，不参与战斗结算。
const moveScore = (() => {
  const contact = ['primary'];
  const caster = ['self'];
  const enemyLine = ['primary', 'back'];
  const enemyGroup = ['primary', 'side', 'back'];
  const neighbours = ['primary', 'side'];
  const rear = ['back'];
  const guarded = ['self', 'ally'];

  function cue(kind, motif, targets = contact, shape = 'single', pattern = '', hits = 1) {
    return { kind, motif, targets, shape, pattern, hits };
  }
  // 以物种为键：例如三种地震、四种催眠术的受击位置与演出均须独立。
  const skills = {
    2: cue('drain', 'seed', neighbours, 'chain', 'seed-hop'),
    3: cue('beam', 'light', enemyLine, 'line', 'solar'),
    5: cue('melee', 'claw'),
    6: cue('cone', 'flame', enemyGroup, 'fan', 'linger'),
    8: cue('guard', 'shell', guarded, 'ally', 'intercept'),
    9: cue('beam', 'water', enemyGroup, 'dual', 'twin-beam'),
    11: cue('guard', 'shell', caster, 'self'),
    12: cue('field', 'powder', neighbours, 'zone', 'linger'),
    14: cue('guard', 'shell', caster, 'self'),
    15: cue('dash', 'needle'),
    17: cue('cone', 'wind', enemyGroup, 'fan', 'repel'),
    18: cue('dive', 'wing', ['back', 'side'], 'zone', 'repel'),
    20: cue('melee', 'bite'),
    22: cue('copy', 'wing', enemyGroup, 'dual', 'echo'),
    24: cue('cone', 'eye', neighbours, 'fan'),
    26: cue('bolt', 'lightning', enemyGroup, 'chain', 'chain'),
    28: cue('dive', 'earth', neighbours, 'zone', 'burrow'),
    30: cue('melee', 'kick', contact, 'single', 'chase', 2),
    31: cue('quake', 'earth', enemyGroup, 'ring', 'double-ring'),
    33: cue('buff', 'light', caster, 'self', 'focus'),
    34: cue('quake', 'stone', neighbours, 'zone', 'erupt'),
    36: cue('guard', 'light', guarded, 'ally', 'wall'),
    38: cue('shot', 'eye', neighbours, 'dual'),
    40: cue('field', 'note', neighbours, 'ring'),
    42: cue('drain', 'bite', rear, 'single', 'swoop'),
    44: cue('field', 'powder', neighbours, 'zone', 'linger'),
    45: cue('field', 'petal', neighbours, 'ring', 'orbit', 2),
    47: cue('field', 'seed'),
    49: cue('field', 'powder', enemyLine, 'trail', 'flyby'),
    51: cue('dive', 'earth', ['back', 'side'], 'zone', 'burrow'),
    53: cue('cone', 'note', enemyGroup, 'fan'),
    55: cue('bind', 'psychic'),
    57: cue('melee', 'fist', neighbours, 'chain', 'chase', 2),
    59: cue('dash', 'flame', enemyLine, 'line', 'recoil'),
    61: cue('shot', 'eye', contact, 'single', 'pulse'),
    62: cue('throw', 'water', neighbours, 'zone', 'splash'),
    64: cue('heal', 'light', caster, 'self', 'teleport'),
    65: cue('burst', 'psychic'),
    67: cue('throw', 'earth', contact, 'single', 'overhead'),
    68: cue('melee', 'fist', enemyGroup, 'fan', 'splash'),
    70: cue('bind', 'vine', contact, 'single', 'pull'),
    71: cue('field', 'powder', contact, 'zone', 'trap'),
    73: cue('bind', 'tentacle', enemyGroup, 'triple', 'coil'),
    75: cue('guard', 'stone', ['self', 'primary'], 'self', 'roll'),
    76: cue('quake', 'stone', enemyGroup, 'ring'),
    78: cue('dash', 'wind', ['primary', 'ally'], 'trail', 'flank'),
    80: cue('buff', 'psychic', caster, 'self'),
    82: cue('bolt', 'lightning', enemyGroup, 'chain', 'chain'),
    83: cue('buff', 'blade', caster, 'self', 'orbit'),
    85: cue('dash', 'horn', enemyLine, 'line', 'drill'),
    87: cue('beam', 'ice', enemyLine, 'line'),
    89: cue('buff', 'sludge', caster, 'zone', 'puddle'),
    91: cue('bind', 'shell', contact, 'single', 'coil'),
    93: cue('bind', 'shadow', rear, 'single'),
    94: cue('field', 'shadow', neighbours, 'zone'),
    95: cue('guard', 'stone', enemyLine, 'line', 'counter'),
    97: cue('drain', 'psychic'),
    99: cue('melee', 'shell', neighbours, 'zone', 'stomp'),
    101: cue('burst', 'flame', enemyGroup, 'ring', 'sacrifice'),
    103: cue('shot', 'eye', enemyGroup, 'triple'),
    105: cue('boomerang', 'bone', enemyLine, 'line', 'return', 2),
    106: cue('dive', 'kick', rear),
    107: cue('melee', 'ice', neighbours, 'fan', 'splash'),
    108: cue('bind', 'tongue', rear, 'single', 'pull'),
    110: cue('burst', 'smoke', enemyGroup, 'ring', 'double-sacrifice'),
    112: cue('quake', 'earth', enemyLine, 'line', 'fissure'),
    113: cue('heal', 'heart', ['ally', 'ally2'], 'ally', 'splash'),
    114: cue('field', 'powder', neighbours, 'ring', 'pull'),
    115: cue('melee', 'fist', neighbours, 'single', 'collision'),
    117: cue('field', 'smoke', ['back', 'side'], 'zone', 'linger'),
    119: cue('dash', 'water', rear, 'single', 'flank'),
    121: cue('cone', 'bubble', enemyGroup, 'fan', 'tri-beam'),
    122: cue('guard', 'psychic', caster, 'self', 'intercept'),
    123: cue('buff', 'blade', ['self', 'primary'], 'self', 'follow-slash'),
    124: cue('shot', 'heart'),
    125: cue('melee', 'lightning', neighbours, 'chain', 'chain'),
    126: cue('melee', 'flame', neighbours, 'zone', 'linger'),
    127: cue('throw', 'horn', enemyLine, 'line', 'repel'),
    128: cue('dash', 'horn', enemyLine, 'line', 'recoil'),
    130: cue('dash', 'water', enemyLine, 'line', 'repel'),
    131: cue('field', 'note', neighbours, 'ring', 'linger'),
    134: cue('guard', 'water', guarded, 'ally', 'intercept'),
    135: cue('bolt', 'lightning', neighbours, 'chain', 'chain'),
    136: cue('field', 'flame', neighbours, 'zone', 'orbit'),
    137: cue('beam', 'light', contact, 'single', 'tri-color'),
    139: cue('cone', 'water', enemyGroup, 'fan'),
    141: cue('field', 'stone', neighbours, 'zone', 'rain'),
    142: cue('dive', 'stone', ['back', 'side'], 'zone', 'splash'),
    143: cue('heal', 'note', ['self', 'primary'], 'self', 'sleep'),
    144: cue('field', 'ice', enemyGroup, 'zone', 'rain'),
    145: cue('bolt', 'lightning', enemyGroup, 'chain', 'sky-fork'),
    146: cue('cone', 'flame', enemyGroup, 'fan', 'repel'),
    148: cue('beam', 'wind', enemyLine, 'line'),
    149: cue('dash', 'claw', enemyGroup, 'chain', 'chase', 3),
    150: cue('burst', 'psychic', neighbours, 'chain', 'splash'),
    151: cue('copy', 'star', enemyLine, 'line', 'metronome')
  };

  const examples = {
    2: '宿主倒下后转移种子', 5: '攻击已灼伤目标',
    22: '复现敌方水箭龟的双路水炮', 26: '首个目标已麻痹',
    57: '首目标倒下后转敌', 95: '受击蓄力后反击', 103: '三名清醒目标',
    115: '首个目标已混乱', 125: '首个目标已麻痹', 135: '首个目标已麻痹',
    137: '三束汇聚，追加麻痹', 145: '雨天分叉雷击', 146: '首个目标已灼伤', 149: '击倒后转敌追击',
    150: '击倒首目标后扩散余波', 151: '本次挥指出冰冻光束'
  };
  // 结尾状态也有自己的受益者：花瓣舞和逆鳞混乱施法者，麻痹与睡眠作用在敌方。
  const mark = (symbol, role = 'foes', start = .67) => ({ symbol, role, start });
  const up = mark('up', 'self'), down = mark('down'), sleep = mark('sleep');
  const confuse = mark('confusion'), paralyze = mark('paralysis'), burn = mark('burn');
  const poison = mark('poison'), frozen = mark('freeze'), lock = mark('locked');
  const heal = mark('heal', 'self', .70), dizzy = mark('confusion', 'self', .81);
  const recoil = time=>mark('recoil','self',time);
  const activeMarks = {
    2:[heal], 5:[mark('burn','primary',.06),mark('critical')], 6:[burn], 8:[up], 11:[up], 12:[sleep],
    14:[up], 15:[poison], 20:[mark('halve','primary',.46)], 24:[paralyze],
    26:[mark('paralysis','primary',.06),paralyze], 33:[mark('focus','self')], 34:[down], 36:[mark('shield','friends')],
    38:[confuse], 40:[sleep], 42:[heal], 44:[paralyze], 45:[dizzy], 47:[mark('sleep','primary',.48)],
    49:[poison], 53:[down], 55:[lock], 57:[dizzy], 59:[burn,recoil(.69)], 61:[sleep],
    62:[recoil(.69)], 64:[heal], 65:[down], 68:[confuse], 70:[lock], 71:[sleep], 73:[lock],
    75:[up], 76:[mark('interrupt')], 78:[up,mark('up','ally',.74)], 80:[up], 82:[paralyze],
    83:[up], 87:[frozen], 89:[up], 91:[lock], 93:[sleep], 94:[sleep],
    97:[mark('sleep','primary',.06),heal], 99:[mark('critical','primary')], 103:[sleep],
    107:[frozen], 108:[lock], 113:[mark('heal','ally',.57),mark('heal','ally2',.72)],
    114:[paralyze], 115:[mark('confusion','primary',.06),mark('confusion','primary')], 117:[down], 119:[mark('flinch')],
    121:[down], 122:[up], 123:[mark('up','self',.41)], 124:[sleep], 125:[mark('paralysis','primary',.06),paralyze],
    126:[burn], 128:[recoil(.66)], 130:[mark('flinch')], 131:[sleep], 134:[up], 135:[mark('paralysis','primary',.06),paralyze],
    136:[mark('locked','primary')], 137:[paralyze], 139:[], 141:[mark('flinch')],
    143:[mark('heal','self',.54),mark('sleep','self',.74)], 144:[frozen], 145:[paralyze],
    146:[burn], 148:[mark('forty')], 149:[dizzy], 150:[mark('interrupt','side',.77)], 151:[frozen]
  };
  return function moveScore(id, slot, entry) {
    const active = slot === 'skill';
    const score = active ? skills[id] : kantoBasicScore(id,entry);
    if (!score) throw new Error('缺少招式编排：' + id + ' ' + entry.name);
    return { ...score, id: Number(id), slot, name: entry.name, type: entry.type,
      status: active ? activeMarks[id] || [] : [],
      example: active ? examples[id] || '' : '' };
  };
})();

// 战斗结果显示在说明区；角色表演和中弹位置保持可见。
const outcomeNames = {
  sleep:'入睡', confusion:'混乱', paralysis:'麻痹', poison:'中毒', burn:'灼伤',
  freeze:'冰冻', heal:'恢复体力', up:'能力提升', down:'能力下降', recoil:'受到反作用力',
  critical:'受到暴击', locked:'受限', shield:'获得光墙保护', interrupt:'施法中断',
  flinch:'畏缩', halve:'当前体力减半', forty:'受到 40 点伤害', focus:'进入聚气状态'
};
const specificOutcomes = {
  8:{up:'防御提升'},11:{up:'防御提升'},14:{up:'防御提升'},55:{locked:'主动技能被封住'},
  70:{locked:'被藤蔓束缚'},73:{locked:'被触手束缚'},75:{up:'防御提升'},
  78:{up:'速度提升'},80:{up:'防御提升'},83:{up:'攻击提升'},89:{up:'防御提升'},
  91:{locked:'被贝壳夹住'},108:{locked:'被舌头缠住'},122:{up:'防御提升'},
  123:{up:'攻击提升'},134:{up:'防御提升'},136:{locked:'陷入火焰旋涡'}
};
