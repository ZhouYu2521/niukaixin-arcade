const field = id => document.getElementById(id);
const roster = new Map(species.map(p => [p.id, p]));
const grades = ['普通','高级','稀有','传说','棱彩'];
const designNotes = new Map([
 [1,'妙蛙一家背上的种子随进化开花。低血线强化草招沿用茂盛，开花后的支援感用一小口队友治疗表现。'],
 [13,'独角虫靠毒针、大针蜂靠毒刺威胁近敌。每次普攻都可能上毒，成功后的冷却限制连续施毒。'],
 [23,'阿柏蛇一家用盘绕和颈部花纹警告靠近的对手。颈纹能让近身的敌人僵在原地。'],
 [29,'尼多后用身体护住幼崽。反刺可以替同伴发动，让它和尼多王的强攻路线各有用途。'],
 [54,'可达鸭和哥达鸭会缩短天气，双方依赖天气的招式都要抓紧出手。'],
 [58,'卡蒂狗与风速狗的忠诚和奔跑能力适合救援。持续替队友承伤，能救下还在蓄力的后排。'],
 [72,'触手能在身边形成危险区域。先用毒刺队友铺毒，再用毒幕把目标留作集火点。'],
 [77,'烈焰马奔跑时火焰鬃毛向后飘。火道留在身后，奖励穿过敌阵的路线。'],
 [81,'小磁怪靠磁极吸引与排斥金属。把两名敌人拉向同一落点，方便队友用范围招式一起打中。'],
 [83,'大葱鸭把葱茎当作武器。站稳后可以连续挥葱攻击，追敌时要重新摆好架势。'],
 [84,'嘟嘟与嘟嘟利都有多个头。让不同的头轮流发现新目标，换敌成为一种进攻选择。'],
 [95,'大岩蛇的长身躯由坚硬岩节组成。共享盾池模拟它横在伙伴身前，替整条防线挡住同一波伤害。'],
 [104,'卡拉卡拉和嘎啦嘎啦的骨头武器适合回旋。返程只挑一个目标，保留普通刻印的伤害规模。'],
 [106,'飞腿郎伸缩自如的腿适合把助跑转为踢退；快拳郎的拳套则奖励连续出拳。两者来自同一条分支进化树。'],
 [108,'大舌头的长舌能卷住远处东西。先把敌人拉到队友面前，再让队友打出回复。'],
 [115,'袋兽让育儿袋里的孩子参与战斗。跟击放在第三次普攻，玩家能预判下一发双击。'],
 [129,'鲤鱼王和暴鲤龙产出同一枚威吓。鲤鱼王上场即可发挥入场降攻，进化后攀瀑自带的畏缩才进一步兑现它的第二段收益。'],
 [133,'伊布用本系交替体现适应力。水伊布、雷伊布和火伊布对应三个不同的战斗方向：救援、接力与火攻。'],
 [134,'水伊布的身体能融进水里。危急时化水退场，再靠近队友重现，表现水系分支的生存能力。'],
 [135,'雷伊布会积蓄电荷。让队友的普攻连续带电3秒，使它和电击兽的自身蓄电有不同价值。'],
 [138,'菊石兽可缩进螺旋壳。承压时生成盾，熬过攻击后才把剩余盾量转成治疗。'],
 [140,'镰刀盔的前肢适合切割。让受伤的猎物成为吸血来源，使它与同为化石家族的菊石兽打法分开。'],
 [144,'急冻鸟对应风雪。降雪启动天气联动，寒流反复削弱敌群，冻结只放在首轮。'],
 [145,'闪电鸟对应雷云。队友释放主动招式好比给雷云充电，让整队施法节奏决定落雷频率。'],
 [146,'火焰鸟的圣火在这里用于续命。免死机会全队共用，第一名身陷险境的伙伴会消耗掉它。'],
 [150,'「基因」呼应超梦诞生于对梦幻基因的研究。「念场」是它笼罩战场的念力：敌人施放主动技能后，会受到念力反击。'],
 [151,'梦幻能学会极多种类的招式。让三个不同属性的命中拼成一次共鸣，奖励组建属性互补的小队。']
]);
const maxEffect=id=>imprintBySpecies.get(id).levels.at(-1);
const partners = [
 [88,113,`同一只宝可梦装备两枚满级刻印时，普攻畏缩概率为 ${maxEffect(88)}% × ${maxEffect(113)} = ${Math.min(100,maxEffect(88)*maxEffect(113))}%。敌人成功畏缩后，周围敌人才会减速。`],
 [129,88,'同一持有者装备。恶臭的普攻畏缩可以引发威吓追加降攻；招式自身造成的畏缩也能引发。'],
 [129,56,'敌我互动。威吓降攻击会触发对手的不服输。从零级开始，下降一级后再上升两级，最终为 +1。'],
 [48,116,'复眼提供必定暴击的弱点。让狙击手持有者在标记期间攻击，便能强化这次暴击并标记后方敌人。'],
 [37,43,'日照开晴天，叶绿素延续开场的攻速窗口。'],
 [54,37,'日照的初始晴天和火招延长的时间都按比例缩短。'],
 [54,145,'雷暴核心的开场降雨也会缩短。'],
 [125,25,'队友的静电成功使敌人麻痹，可给蓄电持有者补一层电荷。'],
 [136,126,'火焰之躯负责灼伤，引火持有者攻击已灼伤目标即可点燃自身。'],
 [69,102,'同时装备时，贪吃鬼自动吃果给自己回血，收获也会给最近的队友回复8%最大生命。'],
 [19,79,'逃跑把持有者带离火线，拉开距离后，每满1秒未受伤，再生力就回复一次生命。'],
 [147,120,'自然回复把队友从受伤治到满血时，有机会刷新龙鳞的持续时间。'],
 [72,29,'护巢毒刺先给敌人上毒；队友在毒幕里集火它可以直接享受增伤。']
];
// 显示时强调统一术语，数据保留纯文本，搜索也使用同一份描述。
const combatKeywords = /每波(?:开场|入场|首次)?|每场(?:首次)?|接触攻击|随机附带效果|普攻|主动技能|直接伤害|致命伤害|攻击(?:上升|下降)\d+级|防御下降\d+级|护盾|吸血|定身|畏缩|睡眠|中毒|麻痹|灼伤|冰冻|减速|击退|打断|免疫|必中|必定暴击|回响|弱点|晴天|降雨|降雪|沙暴|免死|共享护盾|金币|清除|异常状态|标记|攻速|暴击率|闪避率|封锁/g;
function combatText(text){
 const escaped=text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 return escaped.replace(combatKeywords,'<strong>$&</strong>').replaceAll('\n','<br>');
}
function imprintGradeBadge(grade){
 return '<span class="imprint-grade" data-grade="'+grade+'">'+grade+'</span>';
}
for(const grade of grades) field('tier').add(new Option(grade,grade));
function renderImprints(){
 const query=field('search').value.trim().toLowerCase();
 const tier=field('tier').value;
 const rows=familyImprints.filter(d=>(!tier||tier===d.grade)&&
  (!query||[d.name,d.description,d.rule,...d.members.map(i=>roster.get(i).name),...d.members.map(String)].some(v=>v.includes(query))));
 const requested=imprintBySpecies.get(Number(location.hash.slice(1)));
 const chosen=rows.includes(requested)?requested:rows[0];
 field('count').textContent=rows.length+' 枚刻印 · '+rows.reduce((n,d)=>n+d.members.length,0)+' 只宝可梦';
 field('abilitylist').innerHTML=rows.map(d=>'<button type="button" class="abilityentry" data-key="'+d.id+'" aria-current="'+(d===chosen)+'"><strong>'+d.name+'</strong><small>'+imprintGradeBadge(d.grade)+' · '+roster.get(d.id).name+'</small></button>').join('');
 field('abilitydetail').hidden=!chosen;
 if(!chosen){imprintPlayer.select(null);field('abilitylist').textContent='没有符合条件的刻印';return}
 const d=chosen;
 imprintPlayer.select(d);
 const based=d.members.some(i=>baseProfiles[i][1].some(([a])=>abilityText[a][0]===d.name));
 field('grade').innerHTML=imprintGradeBadge(d.grade)+' 刻印 · '+(based?'原作特性改编':'本作设计');
 field('title').textContent=d.name;
 document.title=d.name+' · 关都专属刻印';
 field('owner').textContent=d.members.map(i=>roster.get(i).name).join(' / ');
 const level=Number(field('imprint-level').value);
 field('effect').innerHTML=combatText(formatImprintText(d.description,d.levels[level-1],level));
 field('full-effect').innerHTML=combatText(d.rule);
 field('inspiration').innerHTML=combatText(designNotes.get(d.id)||'');
 field('inspiration').hidden=!designNotes.has(d.id);
 field('axis').textContent=d.axis;
 field('levels').innerHTML=d.levels.map((v,i)=>'<li class="'+(i+1===Number(field('imprint-level').value)?'preview-level':'')+'"><small>Lv.'+(i+1)+'</small><strong>'+v+'</strong></li>').join('');
 field('sources').innerHTML=d.members.map(i=>'<a href="index.html#'+i+'"><img src="sprites/'+i+'.png" alt="">'+roster.get(i).name+' · '+recruitmentGrades.get(i)+'招募</a>').join('');
 const pairs=partners.filter(([a,b])=>a===d.id||b===d.id);
 field('combos').innerHTML=pairs.length?'<h3>刻印联动</h3>'+pairs.map(([a,b,note])=>{
  const other=imprintBySpecies.get(a===d.id?b:a);
  return '<article><a href="#'+other.id+'" data-partner>'+other.name+'</a><p>'+combatText(note)+'</p></article>';
 }).join(''):'';
}
field('abilitylist').onclick=e=>{
 const row=e.target.closest('[data-key]');
 if(!row)return;
 location.hash=row.dataset.key;
 if(innerWidth<760)field('abilitydetail').scrollIntoView();
};
field('combos').onclick=e=>{if(e.target.closest('[data-partner]')){field('tier').value='';field('search').value='';}};
field('imprint-level').addEventListener('change',()=>{
 const d=imprintBySpecies.get(Number(field('abilitylist').querySelector('[aria-current="true"]')?.dataset.key));
 if(!d)return;
 const level=Number(field('imprint-level').value);
 field('effect').innerHTML=combatText(formatImprintText(d.description,d.levels[level-1],level));
});
field('search').oninput=renderImprints;
field('tier').onchange=renderImprints;
window.addEventListener('hashchange',renderImprints);
renderImprints();
