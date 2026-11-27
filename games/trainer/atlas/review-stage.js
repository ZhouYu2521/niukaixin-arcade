// 逐拍重建舞台，暂停、拖动和倒放到同一时间均得到相同站位和生命。
function createReviewStage(viewport){
  const layers=createReviewLayers(viewport);
  const cache=new Map();
  let redraw=()=>{};
  function image(path){
    if(!cache.has(path)){
      const im=new Image();
      im.onload=()=>redraw();
      cache.set(path,im);
      im.src=path;
    }
    return cache.get(path);
  }
  const forest=image('move-art/forest.png');
  const emberCasters=new Set([4,37,58]);
  const waterGunCasters=new Set([7,54,79,116,120,138]);
  const lerp=(a,b,f)=>a+(b-a)*f;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const ramp=(p,a,b)=>clamp((p-a)/(b-a));
  const artApi={layers,image,cel,ramp};
  const arch=p=>Math.sin(Math.PI*p);
  const dot=layers.bar,line=layers.guideLine,ring=layers.guideRing,label=layers.label;
  function family(word){
    if(word==='充电馈送')return 'link';
    if(/代伤连线|催动接力/.test(word))return 'link';
    if(/穿阵|越阵|高空俯冲|梦中滚压|泰山压顶|俯身扑近|茧丝荡击|电壳撞|水冲刺/.test(word))return 'dash';
    if(/擦撞|角擦|花瓣|光沿|浪沿|邻翼斩|分臂拳|侧踢|侧钳|沿途火星|附尾火/.test(word))return 'cleave';
    if(/三穴|穴顶|左头|中头|右头|倒地放电|扇形喷酸|磁铁齐射|额珠|双籽|悬勺|影掌|泥柱手|烈鬃灼烧|脚下凝气|泥地覆盖|种子弹|海浪墙|火旋|惑乱波|蛇躯缠绕|贯穿日光|双角电流|壳心|核心宝石|唇间冰晶|首爆蛋|幼兽轻击|气弹|宝石光束|带电|种子|扇扫|空绊/.test(word))return 'ranged';
    if(word==='伸钳')return 'whip';
    if(word==='弹腹撞'||word==='汲血吻'||word==='汲血牙'||word==='拍出水幕')return 'contact';
    if(word==='织藤网')return 'shield';
    if(word==='贯穿双炮')return 'cannon';
    if(word.includes('枚冰锥'))return 'volley';
    if(word==='邻翼斩')return 'cleave';
    if(word==='碰撞')return 'collision';
    if(/原地旋斩|壳旋/.test(word))return 'spin';
    if(/触手|长鞭|藤缚|藤鞭|细藤|舌舔|藤刺|牵引|长指|双影手|长腿|长啄/.test(word)&&!word.includes('禁足'))return 'whip';
    if(word==='速射')return 'shot';
    if(word==='禁足藤'||word==='禁足触手')return 'whip';
    if(word==='毒菱')return 'trap';
    if(/电磁波|超音波|瞪眼|声诱|重力波|折勺|铃声/.test(word))return 'wave';
    if(/持续火流|火流/.test(word))return 'flame';
    if(/爆炎|火旋|花冠光爆|爆粉/.test(word))return 'burst';
    if(/火浪|热浪/.test(word))return 'firewave';
    if(/双管水柱|折角光束|月光束/.test(word))return 'beam';
    if(/地网|藤网|电网|丝网|毒丝网|空气箱/.test(word))return 'net';
    if(/根刺|地震|地裂|回环扫退/.test(word))return 'ground';
    if(/旋叶|旋刃|风刃|念刃|冰针/.test(word))return 'shot';
    if(/念掌|念头锤/.test(word))return 'contact';
    if(/潮旋|翼风|风刃|水幕|铃声|恐吓/.test(word))return 'wave';
    if(/头刺|尾针刺|毒角|双针|毒刺|汲血牙|火踢|焰翼斩|针刺/.test(word))return 'contact';
    if(/短飞返|回旋截弹/.test(word))return 'return';
    if(/护友摔|横抛|挑飞/.test(word))return 'throw';
    if(/长啄|双影手/.test(word))return 'whip';
    if(/锁定|标记|瞄准|结对|接力|护翼|选定|连接|记录/.test(word))return 'link';
    if(/拟态/.test(word))return 'copy';
    if(/护盾|空气墙|筑墙|屏障|结网/.test(word))return 'shield';
    if(/治|回血|羽栖|月光|营养蛋|递蛋|祈愿/.test(word))return 'heal';
    if(/抓投|抱摔|抛摔|隔空投/.test(word))return 'throw';
    if(/藤|舌|触手|长腿|长指|长鞭/.test(word))return 'whip';
    if(/飞返|回旋骨/.test(word))return 'return';
    if(/俯冲|扑袭|飞踢|滚冲|冲撞|冲刺|潜袭|飞膝/.test(word))return 'dash';
    if(/粉|雾|烟|暴雪|毒云|火坑|火迹|冰路|毒菱|地钉/.test(word))return 'cloud';
    if(/波|风|浪|吼|歌|声|震|鸣|地裂/.test(word))return 'wave';
    if(/雷击|落雷|落石|陨|冰落/.test(word))return 'fall';
    if(/电弧|闪电|电击/.test(word))return 'bolt';
    if(/束|光线|水柱|火流|喷射|射线|水枪|吸取|汲血/.test(word))return 'beam';
    if(/弹|火星|飞|射|针|箭|种子|冰砾|水珠|星屑|叶片|水滴|念球|毒液|酸液|骨棒投|气泡|蛋炸|丝网|火球|音符/.test(word))return 'shot';
    return 'contact';
  }
  const skillActions=/拳|重|投|波|束|火球|治疗|粉|盾|水柱|雷击|护翼/;
  function cel(actor,p,hit,skill){
    const [, ,active,basic]=moveAnchors[actor.id];
    const [offset,,contact,ticks]=skill&&active?active:[basic[0],null,basic[1],basic[2]];
    return nativeActionFrame([offset,[.04,hit,hit+.045,.95],contact,ticks],p);
  }
  const stationaryStatus=new Set(['催眠波','麻痹粉','眠粉','毒丝网','电网','地网','藤网','念力弯折','空气箱','歌声催眠','声诱','减攻念波','超音波','重力波','烟幕','瞪眼','水幕','禁足藤','禁足触手','电磁波','沙弹','折勺','铃声']);
  const statusResult={眠粉:'睡眠',麻痹粉:'麻痹',催眠波:'睡眠',空气箱:'禁足',瞪眼:'麻痹',电磁波:'麻痹',超音波:'混乱',烟幕:'命中下降',重力波:'减速',声诱:'攻击下降',折勺:'命中下降',禁足藤:'禁足',禁足触手:'禁足'};
  const initial={S:[82,105],A:[113,116],F:[45,89],E:[213,106],B:[254,84],C:[268,119]};
  const ids={A:25,F:35,E:19,B:16,C:27};
  const names=Object.fromEntries(reviewRoster.map(p=>[p.id,p.name]));
  function compile(mon,slot,raw,i=0){
    const beats=raw.split(',').map(beat=>beat.split('+').map(code=>{
      const match=/^([SAFEBC])(?:>([SAFEBC]))?([^0-9]+?)(\d+)?$/.exec(code);
      if(!match)throw Error('无法读取演出指令 '+code);
      return {from:match[1],to:match[2],word:match[3],n:match[4]===undefined?undefined:Number(match[4])};
    }));
    if(mon.id===149&&slot==='trait'){
      for(const beat of beats)if(beat.some(e=>e.from==='E'&&e.to))beat.duration=1440;
    }
    if(mon.id===3){
      let sun=false;
      for(const beat of beats){
        if(beat.some(e=>e.word==='@晴天'))sun=true;
        if(beat.some(e=>e.word==='@阴天'))sun=false;
        if(beat.some(e=>e.word==='双旋叶'))beat.duration=sun?650:1100;
      }
    }
    if(mon.id===17&&i===0&&slot==='skill')for(const beat of beats){
      if(beat.some(e=>e.word==='常速交战'))beat.duration=1800;
      if(beat.some(e=>e.word==='持续交战'))beat.duration=3500;
    }
    if(mon.id===14||mon.id===47)for(const beat of beats)if(beat.some(e=>e.word==='连续普攻'))beat.duration=2600;
    if(mon.id===122&&i===1&&slot==='basic')for(const beat of beats)beat.duration=beat.some(e=>e.word==='空气绊索')?1250:260;
    if(mon.id===123&&i===1&&slot==='skill')for(const beat of beats)if(beat.some(e=>e.word==='旋风刀'))beat.duration=1320;
    if(mon.id===141&&i===1&&slot==='skill')for(const beat of beats)if(beat.some(e=>e.word==='横割'))beat.duration=1520;
    if(mon.id===25&&i===1&&slot==='skill')for(const beat of beats){
      beat.duration=beat.some(e=>e.word==='周身放电')?1450:260;
    }
    if(mon.id===24)for(const beat of beats)if(beat.some(e=>e.word==='瞪眼'))beat.duration=1450;
    if(mon.id===35)for(const beat of beats)if(beat.some(e=>e.word==='星屑连射'))beat.duration=1900;
    if(mon.id===55)for(const beat of beats)if(beat.some(e=>e.word==='连抓时段'))beat.duration=1800;
    if(mon.id===62)for(const beat of beats)if(beat.some(e=>e.word==='连拳时段'))beat.duration=3800;
    if(mon.id===78)for(const beat of beats)if(beat.some(e=>e.word==='追击时段'))beat.duration=1450;
    if(mon.id===85)for(const beat of beats)if(beat.some(e=>['三首连啄','交错啄','首喙','次喙','末喙'].includes(e.word)))beat.duration=1550;
    if(mon.id===91)for(const beat of beats)if(beat.some(e=>e.word==='持续连射'))beat.duration=1950;
    if(mon.id===77)for(const beat of beats)if(beat.some(e=>e.word==='踏蹄时段'))beat.duration=1600;
    if(mon.id===105)for(const beat of beats)if(beat.some(e=>e.word==='归骨交火'))beat.duration=1800;
    if(mon.id===121)for(const beat of beats)if(beat.some(e=>e.word==='旋切时段'))beat.duration=1650;
    if(mon.id===151&&slot==='skill')for(const beat of beats)if(beat.some(e=>e.word==='接棒交付'))beat.duration=1420;
    if(mon.id===125)for(const beat of beats)if(beat.some(e=>e.word==='协同交战'))beat.duration=1900;
    const keys=new Set(['S']);
    for(const beat of beats)for(const {from,to} of beat){keys.add(from);if(to)keys.add(to);}
    const aim=reviewAim.spec(mon,i,slot);
    const directed=beats.flat().filter(e=>e.from==='S'&&e.to&&(aim.team==='友方'?'AF':'EBC').includes(e.to));
    const targetEvent=directed.find(e=>e.word==='锁定')??directed[0];
    if(!aim.copy&&targetEvent){
      const expected=ids[targetEvent.to],sample=reviewAim.frame(aim,aim.phaseMs).chosen;
      if(sample&&sample.key!=='S'&&sample.id!==expected)aim.spriteSwap=[sample.id,expected];
    }
    const motionDuration=beats.reduce((n,b)=>n+beatTime(b),0)+450;
    return {mon,slot,beats,keys,aim,branch:i,motionDuration,duration:motionDuration+aim.phaseMs};
  }
  function beatTime(beat){if(beat.duration)return beat.duration;if(beat.some(e=>e.word==='羽栖'))return 1440;if(beat.some(e=>e.word==='飞援'))return 640;if(beat.some(e=>e.word.endsWith('例射')))return 1650;if(beat.some(e=>e.word.includes('极速')))return 330;if(beat.some(e=>e.word.includes('慢')))return 1450;return beat.every(e=>e.word==='='||e.word.startsWith('@'))?450:beat.some(e=>/快|速射|速旋/.test(e.word))?520:930;}
  function layout(plan){
    const actors=Object.fromEntries([...plan.keys].map(key=>[key,{key,id:key==='S'?plan.mon.id:ids[key],x:initial[key][0],y:initial[key][1],hp:100,mark:'',frame:null,face:'SAF'.includes(key)?1:-1}]));
    if(plan.mon.id===3){
      for(const actor of Object.values(actors))actor.cleanHud=true;
      actors.S.x=80;
      if(plan.branch===1&&plan.slot==='basic')actors.E.x=159;
      if(actors.A)Object.assign(actors.A,{x:135,y:116});
      if(actors.F)Object.assign(actors.F,{x:30,y:88});
      if(plan.slot==='skill'){
        Object.assign(actors.E,{x:173,y:102});
        Object.assign(actors.B,{x:201,y:111});
        Object.assign(actors.C,{x:plan.branch===0?272:221,y:102});
      }
    }
    if(plan.mon.id===2){
      actors.S.x=112;
      actors.E.x=plan.branch===0?238:199;
      if(actors.B)Object.assign(actors.B,{x:181,y:87});
      if(actors.A)Object.assign(actors.A,plan.branch===0?{x:69,y:113}:{x:145,y:116});
    }
    if(plan.aim.key==='149a')actors.S.multiscale=true;
    if(plan.aim.key==='149a'&&plan.slot==='skill'){
      actors.S.x=140;
    }
    if(plan.mon.id===1||plan.mon.id===2||plan.mon.id===43||plan.mon.id===102||emberCasters.has(plan.mon.id)||waterGunCasters.has(plan.mon.id)||plan.mon.id===69||plan.mon.id===149){
      for(const actor of Object.values(actors))actor.cleanHud=true;
    }
    if(plan.mon.id===149){
      if(plan.branch===1&&plan.slot==='trait'){
        Object.assign(actors.S,{x:123,y:96});
        Object.assign(actors.A,{x:158,y:114});
        Object.assign(actors.E,{x:211,y:114});
      }
      if(plan.branch===1&&plan.slot==='basic'){
        Object.assign(actors.S,{x:119,y:106});
        Object.assign(actors.E,{x:161,y:108});
        Object.assign(actors.A,{x:247,y:87,face:-1});
        Object.assign(actors.B,{x:220,y:88});
      }
    }
    if(plan.aim.key==='149b'&&plan.slot==='skill'){
      actors.S.x=58;
      actors.A.x=153;
      actors.F.x=35;
      actors.E.x=229;
    }
    if(plan.slot==='basic' && plan.beats.some(beat=>beat.some(event=>event.word==='藤鞭'))){
      // 藤条在身体上伸展；妙蛙草的长藤比宝宝够得稍远。
      actors.E.x=actors.S.x+(plan.mon.id===2?58:36);
    }
    // 原地旋斩、脚下范围技的示例由敌人进入施法区。
    if(plan.beats.flat().some(e=>/壳旋|原地旋斩|踏地|踏冰/.test(e.word))){
      if(actors.E)actors.E.x=actors.S.x+77;
      if(actors.B)actors.B.x=actors.S.x+17;
    }
    if(plan.beats.flat().some(e=>e.word==='拟态')){
      actors.S.x=140;
      if(actors.F)actors.F.x=151;
      if(actors.B)actors.B.x=162;
    }
    if(plan.beats.flat().some(e=>e.word==='擦撞')){
      actors.E.x=170;actors.B.x=244;actors.E.y=actors.B.y=actors.S.y;
    }
    if(plan.beats.flat().some(e=>e.word==='贯穿双炮')){
      actors.B.x=265;actors.B.y=101;actors.E.x=207;actors.E.y=101;
    }
    if(plan.beats.flat().some(e=>e.word==='掠翼斩')){actors.B.x=228;actors.B.y=101;}
    if(plan.mon.id===6)charizardArt.layout(actors,plan);
    return actors;
  }
  function sheetFrame(key,x,y,time,scale=1){
    const info=imprintSheetIndex[key];if(!info)return;
    const [w,h]=info.frameSize,[px,py]=info.pivot;
    const cell=Math.min(info.frames-1,Math.floor(Math.max(0,time)*info.fps)%(info.loop?info.frames:1e9));
    layers.sprite(image('move-art/imprints/'+key+'.png'),cell%info.columns*w,Math.floor(cell/info.columns)*h,w,h,x-px*scale,y-py*scale,w*scale,h*scale);
  }
  function effects(word,kind,a,b,p){
    if(word==='幼兽轻击'){
      const u=ramp(p,.28,.65);
      if(p>=.15&&p<.90)drawReviewJoey(a,b,u);
      return;
    }
    const spec=reviewFilms[word];
    if(!spec)return;
    const [key,placement,[w,h],[px,py],count,cols]=spec;
    const start=(/火流|火星|火球|水枪|火浪|歌声|喙火/.test(word)?a.head:/尾尖|尾火/.test(word)?a.tail:a.hand)||a.body;
    const [sx,sy]=start,[tx,ty]=b.body,dir=Math.sign(tx-sx)||a.face||1;
    layers.save();
    if(placement==='span'){
      const dx=tx-sx,dy=ty-sy;
      // Align the source and hit frame to the live PMD pose and target location.
      layers.translate(sx,sy);
      layers.transform(dx/80,dy/80,0,1,0,0);
    }else{
      layers.translate(placement==='source'?sx:tx-22*dir,placement==='source'?sy:ty);
      layers.scale(dir,1);
    }
    const frame=Math.min(count-1,Math.round(p*(count-1)));
    layers.sprite(image('move-art/review/'+key+'.png'),frame%cols*w,Math.floor(frame/cols)*h,w,h,-px,-py,w,h);
    layers.restore();
  }
  function drawReviewJoey(a,b,u){
    const im=image('move-art/kangaskhan-child.png');
    if(!im.naturalWidth)return;
    const start=a.body,end=b.body,travel=u<.65?u/.65:(1-u)/.35;
    const frame=Math.min(3,Math.floor(u*4)),w=im.naturalWidth/4,h=im.naturalHeight;
    layers.sprite(im,frame*w,0,w,h,lerp(start[0],end[0]-9,travel)-w/2,lerp(start[1],end[1],travel)-h/2-8*arch(travel),w,h);
  }
  function apply(actors,event,p,live,fx,plan,beatMs,beat=[]){
    const {from,to,word,n}=event,a=actors[from];
    let b=actors[to];
    const rescuePreview=plan.mon.id===149&&plan.branch===1&&plan.slot==='skill';
    if(rescuePreview&&'EBC'.includes(from)&&b&&'AF'.includes(to)&&a.hp>0&&!a.hidden&&
      !['heal','shield','link','copy','trap'].includes(family(word))&&!stationaryStatus.has(word)&&
      !/靠近|前进|后退|守位|移动|绕行|蓄势|等待|加速/.test(word)){
      a.rescueThreat={key:to,until:actors.S.rescueBeat+beatMs+800};
    }
    if(rescuePreview&&word==='护盾'){
      b=actors[a.rescueRecipient];
      if(!b||b.hidden||b.hp<=0)return;
    }
    if((plan.mon.id===43||plan.mon.id===102)&&word==='吸取'){
      const loss=Math.min(b.hp,n??14);
      if(p>=.12)b.hp-=loss;
      if(p>=.70)a.hp=Math.min(100,a.hp+loss/2);
      if(live&&loss>0){
        a.face=Math.sign(b.x-a.x)||a.face;
        a.frame=cel(a,p,.12,true);
        if(p>=.12&&p<.25)b.hit=ramp(p,.12,.25);
        fx.push(()=>ivySheet('drain',p,b.body,a.body));
        if(p>=.70)fx.push(()=>ivySheet('bloom',ramp(p,.70,1),a.body));
      }
      return;
    }
    if(plan.mon.id===129&&word==='跃起'){
      if(live){
        const flight=ramp(p,.17,.76);
        a.flying=Math.round(23*4*flight*(1-flight));
        a.frame=p<.10?36:p<.17?40:p<.40?42:p<.60?44:p<.76?46:p<.86?49:0;
        fx.push(()=>{
          const sheet=image('move-art/magikarp-hop.png'),cell=Math.round(p*25);
          if(sheet.naturalWidth)layers.sprite(sheet,cell%4*48,Math.floor(cell/4)*24,48,24,
            Math.round(a.x)-24,Math.round(a.y)-18,48,24);
        });
      }
      return;
    }
    if(waterGunCasters.has(plan.mon.id)&&word==='水枪'){
      const hit=.60,release=.28;
      if(p>=hit)b.hp=Math.max(0,b.hp-(n??14));
      if(live){
        a.face=Math.sign(b.x-a.x)||1;
        a.frame=cel(a,p,release,false);
        if(p>=hit&&p<.78)b.hit=ramp(p,hit,.78);
        fx.push(()=>{
          const sheet=image('move-art/squirtle-jet.png');
          if(!sheet.naturalWidth)return;
          const [,geo,,clip]=moveAnchors[a.id],pose=geo[clip[0]+clip[1]];
          const x=a.spriteX+a.face*clip[4][0],y=a.y-pose[3]+clip[4][1];
          const tx=a.face>0?b.bounds[0]+2:b.bounds[2]-2,ty=b.body[1];
          const frame=Math.round(p*25);
          layers.save();
          layers.translate(x,y);layers.transform((tx-x)/96,(ty-y)/96,0,1,0,0);
          layers.sprite(sheet,frame%4*132,Math.floor(frame/4)*48,132,48,-14,-25,132,48);
          layers.restore();
        });
      }
      return;
    }
    if(plan.mon.baby&&babyFieldArt.apply(actors,event,p,live,fx,plan,artApi))return;
    if(plan.mon.baby&&babyContactArt.apply(actors,event,p,live,fx,plan,artApi))return;
    if(plan.mon.id===9&&blastoiseArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===14&&kakunaArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===15&&beedrillArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===17&&pidgeottoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===18&&pidgeotArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===20&&raticateArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===22&&fearowArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===24&&arbokArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===25&&pikachuArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===28&&sandslashArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===26&&raichuArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===30&&nidorinaArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===33&&nidorinoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===31&&nidoqueenArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===35&&clefairyArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===39&&jigglypuffArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===36&&clefableArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===38&&ninetalesArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===40&&wigglytuffArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===44&&gloomArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===42&&golbatArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===45&&vileplumeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===49&&venomothArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===47&&parasectArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===53&&persianArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===51&&dugtrioArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===57&&primeapeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===55&&golduckArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===61&&poliwhirlArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===59&&arcanineArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===64&&kadabraArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===62&&poliwrathArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===65&&alakazamArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===67&&machokeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===71&&victreebelArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===70&&weepinbellArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===68&&machampArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===76&&golemArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===73&&tentacruelArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===78&&rapidashArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===75&&gravelerArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===80&&slowbroArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===85&&dodrioArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===82&&magnetonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===91&&cloysterArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===87&&dewgongArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===89&&mukArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===97&&hypnoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===94&&gengarArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===77&&ponytaArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===93&&haunterArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===99&&kinglerArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===2&&ivysaurArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===101&&electrodeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===103&&exeggutorArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===106&&hitmonleeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===107&&hitmonchanArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===105&&marowakArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===113&&chanseyArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===110&&weezingArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===115&&kangaskhanArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===112&&rhydonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===114&&tangelaArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===121&&starmieArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===119&&seakingArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===122&&mrmimeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===117&&seadraArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===123&&scytherArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===128&&taurosArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===131&&laprasArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===150&&mewtwoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===143&&snorlaxArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===141&&kabutopsArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===135&&jolteonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===124&&jynxArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===126&&magmarArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===136&&flareonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===144&&articunoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===142&&aerodactylArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===130&&gyaradosArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===125&&electabuzzArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===127&&pinsirArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===132&&dittoArt.apply(actors,event,p,live,fx,plan,beatMs,artApi,apply))return;
    if(plan.mon.id===134&&vaporeonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===139&&omastarArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===145&&zapdosArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===146&&moltresArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===148&&dragonairArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===151&&mewArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===12&&butterfreeArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===34&&nidokingArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===11&&metapodArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===8&&wartortleArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===5&&charmeleonArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(plan.mon.id===6&&charizardArt.apply(actors,event,p,live,fx,plan,beatMs,artApi))return;
    if(emberCasters.has(plan.mon.id)&&plan.slot==='basic'){
      if(word==='火星'){mouthEmber(a,b,p,live,fx);return;}
      if(word==='@灼伤'){a.emberBurn=true;return;}
    }
    if(plan.mon.id===3&&word!=='='&&word!=='起步'){
      venusAction(actors,event,p,live,fx,beatMs);
      return;
    }
    if(word.startsWith('@')&&/火蹄印|火迹|火坑|粉径|冰路|守住起点/.test(word)){
      actors.S.terrain={x:a.x,y:a.y,word:word.slice(1)};
    }
    if(!to){
      const positions={贴敌:[(actors.E?.x??157)+12,(actors.E?.y??104)+4],火星位:[194,actors.S.y+13],守后:[actors.S.x-43,actors.S.y+8],并肩:[actors.S.x+5,actors.S.y+13],远离:[280,82],孤立:[271,69],成群:[from==='C'?174:from==='B'?181:157,from==='C'?102:104],外圈:[200,101],列前:[184,104],列后:[227,104],侧近:[actors.S.x-23,actors.S.y+2],靠近:[actors.S.x+24+(from==='C'?6:0),actors.S.y+(from==='B'?-10:0)],越侧:[actors.S.x-17,actors.S.y+6],回追:[actors.S.x+18,actors.S.y+1],趋友:[Math.max(actors.S.x+49,(actors.A?.x??84)+28),(actors.A?.y??103)-3],潜地:[(actors.E?.x??214)-20,103],潜后排:[(actors.B?.x??254)-18,86],侧移:[a.x-10,a.y-22]};
      if(positions[word]){
        const [defaultX,y]=positions[word];
        const x=plan.mon.id===2&&word==='趋友'?actors.S.x+80:defaultX;
        const dx=x-a.x,d=ramp(p,.03,.94);
        if(word!=='守后'&&word!=='并肩')a.face=Math.sign(dx)||a.face;
        a.x=lerp(a.x,x,d);a.y=lerp(a.y,y,d);
        if(live)a.walk=Math.abs(dx)*d;
        return;
      }
      if(word==='盾值'){a.shield=n;return;}
      if(word==='冷却'){a.cooldown=n;a.mark=n?'冷却 '+n+' 秒':'技能就绪';return;}
      if(word==='蓄电'){a.charge=n;a.mark='蓄电 '+n+'/3';return;}
      if(word==='布毒菱'){actors.S.terrain={x:a.x+61,y:a.y,word:'毒菱'};return;}
      if(word==='停息')return;
      if(word==='升浮'){a.flying=14*ramp(p,.1,.9);return;}
      if(word==='收壳'){a.tucked=p>.4;return;}
      if(word==='出壳'){a.tucked=p<.65;return;}
      if(word==='硬化'){a.harden=true;return;}
      if(word==='鼓圆'){a.round=true;return;}
      if(word==='转向'){a.face*=-1;return;}
      if(word==='起步'){const dx=a.face*18*ramp(p,.08,.93);a.x+=dx;if(live)a.walk=Math.abs(dx);return;}
      if(word==='短退'||word==='后跃'){a.x-=a.face*(word==='短退'?12:36)*p;if(word==='后跃')a.flying=20*arch(p);return;}
      if(word==='化水'){a.hidden=p>.5;a.puddle=true;return;}
      if(/^留/.test(word)){
        actors.S.terrain={x:a.x,y:a.y,word:word.slice(1),originX:a.x};
        return;
      }
      if(word==='踏火印'){
        const ground=actors.S.terrain;
        const dx=ground.x-a.x;a.face=Math.sign(dx)||a.face;
        a.x=lerp(a.x,ground.x,p);a.y=lerp(a.y,ground.y,p);if(live)a.walk=Math.abs(dx)*p;
        return;
      }
      if(word==='还原'){a.id=132;a.mark='';return;}
      if(word==='=')a.hp=n;
      else if(word==='失'){if(p>=.64){a.hp=Math.max(0,a.hp-n);if(plan.mon.id===72&&poisonVisual.end(a,a.beatStart+.64*beatMs)>a.beatStart+.64*beatMs)a.poisonTickAt=a.beatStart+.64*beatMs;}}
      else if(word==='变'){if(p>=.5)a.id=n;}
      else if(word.startsWith('@'))a.mark=word.slice(1);
      else if(word==='清'){a.cleared=a.mark;a.mark='';a.wall='';a.charge=0;}
      else if(word==='绕后')a.x=lerp(a.x,36,p);
      else if(word==='绕行'){
        const ally=actors.A;
        if(!ally)return;
        const dx=a.x-ally.x,dy=a.y-ally.y,radius=Math.hypot(dx,dy),angle=2*Math.PI*p;
        if(radius<1)return;
        const side=Math.min(16,radius),vx=-dy*side/radius,vy=dx*side/radius;
        const point=t=>[ally.x+dx*Math.cos(t)+vx*Math.sin(t),ally.y+dy*Math.cos(t)+vy*Math.sin(t)];
        if(live&&p>0&&p<1){
          let prev=[a.x,a.y],travel=0;
          for(let t=Math.PI/16;t<angle;t+=Math.PI/16){
            const next=point(t);travel+=Math.hypot(next[0]-prev[0],next[1]-prev[1]);prev=next;
          }
          const next=point(angle);a.walk=travel+Math.hypot(next[0]-prev[0],next[1]-prev[1]);
          a.face=Math.sign(-dx*Math.sin(angle)+vx*Math.cos(angle))||a.face;
        }
        [a.x,a.y]=point(angle);
      }
      else if(word==='退场')a.hidden=p>=.65;
      else if(word==='现身'){a.hidden=false;a.puddle=false;}
      else if(word==='隐身')a.hidden=p>=.4;
      else if(word==='飞援'){
        const target=[actors.A,actors.F].filter(ally=>ally&&ally.hp>0&&!ally.hidden&&
          Math.hypot(ally.x-a.x,ally.y-a.y)<=180&&[actors.E,actors.B,actors.C].some(enemy=>
            enemy&&enemy.hp>0&&!enemy.hidden&&enemy.rescueThreat?.key===ally.key&&enemy.rescueThreat.until>a.rescueBeat))
          .sort((l,r)=>l.hp-r.hp||Math.hypot(l.x-a.x,l.y-a.y)-Math.hypot(r.x-a.x,r.y-a.y))[0];
        a.rescueRecipient=target?.key;
        if(!target)return;
        const crossing=ramp(p,.40,.65);
        const descent=ramp(p,.65,1);
        a.x=lerp(a.x,target.x+16,crossing);
        a.y=lerp(a.y,target.y+14,crossing)-4*descent;
        a.flying=144*Math.min(ramp(p,.12,.40),1-descent*descent);
        if(live){
          a.rescueAirborne=true;
          // 离开画面前使用原有起飞姿势，下降时转为背面，向皮卡丘踏步。
          if(p<.12)a.frame=5;
          else if(p<.25)a.frame=10;
          else if(descent===0)a.frame=12;
          else a.northWalk=descent*.62;
        }
      }
      else if(/前进|缓行|后退|援护|绕行|加速|归位/.test(word)){
        const dist=word==='归位'?initial[from][0]-a.x:word==='援护'?actors.A.x+16-a.x:a.face*({缓行:10,后退:-36,加速:68}[word]??42);
        const stride=ramp(p,.08,.9);
        a.x+=Math.round(dist*stride);
        if(word==='援护'){a.y=lerp(a.y,actors.A.y,ramp(p,.08,.9));a.flying=26*arch(p);if(live)a.frame=cel(a,p,.5,true);}
        else a.walk=live&&stride>0&&stride<1?Math.abs(dist)*stride:undefined;
      }else if(live){
        if(word==='降落')a.flying=14*(1-p);
        else if(/跃起|升空/.test(word))a.flying=22*arch(p);
        else if(/舞|旋身/.test(word)){a.twirl=Math.round(p*4)%4;a.frame=cel(a,p,.45,true);}
        else if(word==='蓄势'){a.chargePose=arch(p);a.frame=cel(a,p*.46,.74,true);}
        else a.frame=cel(a,p,.5,true);
      }else if(word==='降落')a.flying=0;
      return;
    }
    if(word.endsWith('例射')){
      const timings=word==='提前例射'?[.37]:word==='慢速例射'||word==='基准例射'?[.86]:[.38,.86];
      const impacts=timings.filter(t=>t<=p);
      b.hp=Math.max(0,b.hp-impacts.length*6);
      if(live){
        const previous=impacts.at(-1)??0;
        const next=timings.find(t=>p<t);
        a.gauge=next?(p-previous)/(next-previous):1;
        a.gaugeLabel=word==='提前例射'?'提前出手':word==='基准例射'?'通常出手':timings.length+' 次';
        for(const t of timings){
          const local=(p-t+.25)/.40;
          if(local<0||local>1)continue;
          a.frame=cel(a,local,.29,false);
          fx.push(()=>effects('箭','shot',a,b,local));
          if(p>=t&&p<t+.1){b.hit=(p-t)*8;b.lastLoss=6;}
        }
      }
      return;
    }
    if(plan.mon.id===2&&from==='S'&&['藤牵引','藤鞭','种子','吸取','治疗','根治疗'].includes(word)){
      ivyAction(plan,a,b,word,n,p,live,fx);
      return;
    }
    if(plan.mon.id===149&&plan.slot==='basic'&&from==='S'){
      const allyInMelee=beat.some(other=>
        (other.from==='A'||other.from==='F')&&other.to===to&&actors[other.from]?.hp>0&&
        ['contact','dash','throw'].includes(family(other.word)));
      dragonMelee(a,b,word,p,live,fx,allyInMelee);
      return;
    }
    if(word==='羽栖'&&plan.aim.key==='149a'&&plan.slot==='skill'){
      const healAt=.65;
      if(p>=healAt)a.hp=Math.min(100,a.hp+n);
      if(live){
        // 双脚在原处收翼小憩，在回气光环升起时结算治疗。
        if(p<.09)a.frame=25;
        else if(p<.29)a.frame=28;
        else if(p<.69)a.frame=29;
        else if(p<.82)a.frame=28;
        else if(p<.93)a.frame=25;
        else a.frame=0;
        a.roostPhase=p;
      }
      return;
    }
    const kind=family(word),melee=['contact','dash','throw'].includes(kind);
    const rescueShield=plan.aim.key==='149b'&&plan.slot==='skill'&&word==='护盾';
    const hit=plan.mon.id===149&&plan.slot==='trait'?.52:rescueShield?0:word==='沿途火星'?.39:word==='擦撞'?.31:word==='短飞返'?.55:kind==='flame'?.55:kind==='cannon'&&to==='E'?.51:.64,release=melee?hit:.31;
    const originalX=a.x;
    if(melee){
      const dir=Math.sign(b.x-a.x)||a.face;
      const tip=moveAnchors[a.id][1][moveAnchors[a.id][3][0]+moveAnchors[a.id][3][1]];
      const target=moveAnchors[b.id][1][0];
      const gap=Math.max(14,tip[2]+target[2]-2);
      const through=/穿阵|滚过|越阵/.test(word);
      const dest=through?b.x+dir*14:b.x-dir*gap;
      const progress=ramp(p,.02,kind==='dash'?.62:.38);
      const travel=dest-a.x,walkLength=Math.hypot(travel,b.y-a.y);
      a.x=lerp(a.x,dest,progress);a.y=lerp(a.y,b.y,progress);
      if(live&&kind!=='dash'&&progress>0&&progress<1&&walkLength>0)a.walk=walkLength*progress;
      if(kind==='dash'){
        const groundRush=/火冲刺|牛角穿阵/.test(word);
        if(live&&groundRush&&progress>0&&progress<1&&walkLength>0)a.walk=walkLength*progress;
        const leap=groundRush?0:/飞|俯冲|越阵|压顶|神鸟|跃水|茧丝/.test(word)?(word.includes('高空')?57:33):/滚|水冲|攀瀑|穿阵/.test(word)?0:10;
        a.flying=leap*arch(progress);
        if(/滚|穿阵/.test(word)&& !/牛角|铁头|神鸟|电光|攀瀑/.test(word))a.twirl=Math.floor(progress*8)%4;
      }
      if(kind==='throw'){
        const lift=ramp(p,.39,.67);
        if(word==='翻滚抱摔'){a.twirl=b.twirl=Math.floor(lift*4)%4;a.x+=dir*22*lift;b.x+=dir*22*lift;}
        b.flying=40*arch(lift);a.flying=22*arch(lift);
        if(/横抛|隔空投/.test(word)&&actors.B)b.x=lerp(b.x,actors.B.x-10,ramp(p,.4,.65));
        else if(word==='护友摔')b.x=lerp(b.x,originalX+18,ramp(p,.4,.65));
      }
      if(word==='落地重击')a.flying=30*arch(ramp(p,.28,.64));
    if(word==='裙旋斩')a.twirl=Math.floor(ramp(p,.37,.82)*4)%4;
      if(word==='茧丝荡击')a.flying=19*arch(progress);
      if(word==='穿阵俯冲')a.x+=dir*(gap+18)*ramp(p,.44,.72);
    }
    if(a!==b&&kind!=='cleave'&&kind!=='burst'&&kind!=='cannon')a.face=Math.sign(b.x-a.x)||a.face;
    const rescue=plan.aim.key==='149b'&&plan.slot==='skill';
    const supportCue=rescue&&(word==='锁定'||word==='护盾');
    if(live&&!supportCue&&a.walk===undefined&&kind!=='cleave'&&kind!=='burst')a.frame=cel(a,p,release,plan.slot==='skill'||skillActions.test(word));
    if(live&&a===actors.S&&kind==='spin'){a.face=p>.42&&p<.63?-1:1;a.frame=cel(a,p,.56,true);}
    if(rescue&&word==='护盾'){
      b.scaleShield=.18+.82*ramp(p,0,.20);
      const step=ramp(p,0,.22);
      a.y-=2*step;
      if(step<1)a.northWalk=.62+.38*step;
      else if(p<.48)a.rescueIdleRow=1; // 背面持盾
      else if(p<.62)a.rescueIdleRow=2; // 经右后方转回常规侧面
      a.face=1;
    }
    const guard=word==='分担撞击'&&plan.aim.key==='149b'&&plan.slot==='trait'&&
      inWingReach(actors.S,b)?actors.S:null;
    if(p>=hit){
      if(kind==='heal')b.hp=Math.min(100,b.hp+(n??26));
      else if(kind==='shield'){
        b.mark=word==='空气墙'?'空气墙':word==='织藤网'?'藤网':'护盾';
        if(word==='空气墙'||word==='织藤网')b.wall=b.mark;
        else b.shield=n??16;
      }
      else if(kind==='copy')a.id=b.id;
      else if(stationaryStatus.has(word)){if(statusResult[word])b.mark=statusResult[word];}
      else if(kind!=='link'&&n!==0&&word!=='回旋截弹'&&kind!=='trap'){
        let damage=n??14;
        const scaled=b.multiscale&&b.hp===100;
        if(scaled)damage/=2;
        if(word==='短飞返'&&p>=.83)damage*=2;
        if(word==='追加双拳'&&p>=.78)damage+=8;
        if(word==='致命重拳'&&b.hp===100)damage=b.hp-1;
        if(b.shield>0&&!word.includes('穿盾')){
          const absorbed=Math.min(damage,b.shield);b.shield-=absorbed;damage-=absorbed;
        }
        // 从吸收与减伤后的实际伤害中分出一份；直接记在快龙身上，避免二次转移。
        if(guard&&damage>0){
          const share=Math.round(damage*.3);
          damage-=share;
          guard.hp=Math.max(0,guard.hp-share);
          if(live&&share>0){
            const age=(p-hit)*beatMs;
            b.guardWingAge=age;
            guard.guardReceiveAge=age;
            if(age<280)b.hit=ramp(age,0,220);
          }
        }
        const landed=kind==='flame'?Math.min(3,1+Math.floor((p-hit)/.11)):1;
        b.hp=Math.max(0,b.hp-(kind==='flame'?Math.round(damage*landed/3):damage));
        if(scaled&&b.hp<100&&live){b.scaleBreak=ramp(p,hit,1);b.scaleAge=(p-hit)*beatMs;}
        if(live&&p<.96){if(!guard)b.hit=ramp(p,.64,.96);b.lastLoss=damage;}
      }
      if(word==='截墙箭'&&p>.66)b.wall='';
      if(/扫退|击退|吹飞|推掌|潮旋推开/.test(word))b.x+=a.face*30*ramp(p,hit,.9);
      if(/牵引/.test(word))b.x=lerp(b.x,a.x+(Math.sign(b.x-a.x)||1)*24,ramp(p,hit,.92));
      if(word==='撞敌推掌'&&actors.B)b.x=lerp(b.x,actors.B.x-9,ramp(p,hit,.91));
    }
    if(live){
      const native=reviewNativeBasic.match(plan.mon,plan.branch,plan.slot,word,from,to);
      if(rescue&&word==='锁定'){
        fx.push(()=>{
          if(p>.12&&p<.83)sheetFrame('16-hawkeye',b.body[0]-13,b.body[1]-4,p);
        });
      }else if(word==='分担撞击'&&plan.aim.key==='149b'){
        if(p>=hit){
          const age=(p-hit)*beatMs;
          if(age<205)b.frame=16;
          fx.push(()=>drawSharedHit(b,guard,age));
        }
      }else if(plan.mon.id===149&&plan.slot==='trait'&&b.multiscale){
        // 让鳞片碎裂和分担光屑清楚可见，只在接触边缘补一个短促击点。
        if(p>=hit&&p<hit+.12)fx.push(()=>{
          sheetFrame('21-peck',b.bounds[a.face>0?0:2],b.body[1],(p-hit)*beatMs/1000);
        });
      }else if(rescue&&word==='护盾'){
        // 护盾图集随受援者绘制，后续停帧仍保留。
      }else if(native){
        a.frame=cel(a,p,native.rangeMode==='projectile'?.31:hit,false);
        fx.push(()=>reviewNativeBasic.draw(layers,native,a,b,p,hit,beatMs,image,redraw));
      }else fx.push(()=>{
        if(!reviewNativeSkill.draw(layers,plan,event,actors,p,hit,redraw))effects(word,kind,a,b,p);
      });
    }
  }
  function inWingReach(guard,ally){
    return !ally.hidden&&ally.hp>0&&Math.hypot(guard.x-ally.x,guard.y-ally.y)<=60;
  }
  // Local x=0 is the source and x=72 is contact in every directional pixelfx sheet.
  function venusSheet(name,phase,x,y,scale=1,target){
    const sheet=image('move-art/venus-'+name+'.png');
    if(!sheet.naturalWidth)return;
    const frame=Math.round(clamp(phase)*25);
    layers.save();
    layers.translate(Math.round(x),Math.round(y));
    if(target)layers.transform((target[0]-x)/66,(target[1]-y)/66,0,1,0,0);
    else layers.scale(scale,scale);
    layers.sprite(sheet,frame%4*152,Math.floor(frame/4)*92,152,92,-66,-57,152,92);
    layers.restore();
  }
  function emberSheet(name,phase,x,y,dir=1){
    const sheet=image('move-art/ember-'+name+'.png'),frame=Math.round(clamp(phase)*25);
    if(!sheet.naturalWidth)return;
    layers.save();
    layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(sheet,frame%5*48,Math.floor(frame/5)*40,48,40,-24,-24,48,40);
    layers.restore();
  }
  function mouthEmber(a,b,p,live,fx){
    const release=.32,hit=.66;
    if(p>=hit)b.hp=Math.max(0,b.hp-14);
    if(!live)return;
    const dir=Math.sign(b.x-a.x)||1;
    a.face=dir;a.frame=cel(a,p,release,false);
    if(p>=hit&&p<.87)b.hit=ramp(p,hit,.87);
    fx.push(()=>{
      const [,geometry,,clip]=moveAnchors[a.id];
      const tip=clip[4],contact=geometry[clip[0]+clip[1]];
      const x=a.spriteX+dir*tip[0],y=a.y-contact[3]+tip[1];
      const tx=dir>0?b.bounds[0]+2:b.bounds[2]-2,ty=b.body[1];
      if(p<release){
        const pose=geometry[a.frame];
        emberSheet('mouth',ramp(p,.17,release),a.spriteX+dir*(pose[6]+1),a.body[1]-pose[5]+pose[7],dir);
      }else if(p<hit){
        const u=ramp(p,release,hit);
        emberSheet('flight',u,lerp(x,tx,u),lerp(y,ty,u)-3*arch(u),dir);
      }else{
        emberSheet('hit',ramp(p,hit,.99),tx,ty,dir);
      }
    });
  }
  function venusAction(actors,event,p,live,fx,beatMs){
    const {word,n}=event,a=actors.S,b=actors[event.to];
    if(word==='@晴天'){a.sunlit=true;return;}
    if(word==='@阴天'){a.sunlit=false;return;}
    if(word==='守位')return;
    if(word==='蓄势'){
      if(live){
        a.frame=cel(a,p,.80,true);
        fx.push(()=>venusSheet('charge',p,...ivyBud(a)));
      }
      return;
    }
    const alive=e=>e&&e.hp>0&&!e.hidden;
    const damage=(e,n)=>{const blocked=Math.min(e.shield||0,n);e.shield=(e.shield||0)-blocked;e.hp=Math.max(0,e.hp-n+blocked);};
    if(!alive(a))return;
    if(word==='双旋叶'){
      if(!alive(b)||Math.hypot(b.x-a.x,b.y-a.y)>150)return;
      for(const delay of [0,190]){
        const u=(p*beatMs-delay)/450;
        if(u>=.64&&alive(b))damage(b,7);
        if(!live||u<0||u>1)continue;
        if(u>=.64&&u<.84)b.hit=ramp(u,.64,.84);
        fx.push(()=>venusSheet('blade',u,...ivyBud(a),1,[b.bounds[0]+2,b.body[1]+(delay?2:-2)]));
      }
      if(live)a.frame=cel(a,clamp(p*beatMs/650),.12,false);
      return;
    }
    if(word==='长鞭'){
      if(!alive(b)||Math.hypot(b.x-a.x,b.y-a.y)>95)return;
      if(p>=.64)damage(b,14);
      if(live){
        a.frame=cel(a,p,.64,false);
        if(p>=.64&&p<.86)b.hit=ramp(p,.64,.86);
        fx.push(()=>venusSheet('liana',p,...ivyBud(a),1,[b.bounds[0]+2,b.body[1]]));
      }
      return;
    }
    if(!['花冠光爆','根刺'].includes(word))return;
    const enemies=[actors.E,actors.B,actors.C].filter(alive);
    const spikes=word==='根刺',radius=spikes?55:a.sunlit?65:45;
    const center=butterfreeArt.areaCenter(actors,radius,alive,150);
    if(!center)return;
    const {x,y}=center;
    const hit=spikes?.45:.40;
    if(p>=hit)for(const enemy of enemies){
      if(Math.hypot(enemy.x-x,enemy.y-y)>radius+.00001)continue;
      damage(enemy,n??14);if(live&&p<hit+.18)enemy.hit=ramp(p,hit,hit+.18);
    }
    if(live){a.frame=cel(a,p,hit,true);a.venusField={name:spikes?'spikes':a.sunlit?'sunburst':'corona',p,x,y};}
  }
  function ivySheet(name,phase,origin,target){
    const sheet=image('move-art/ivy-'+name+'.png');
    if(!sheet.naturalWidth)return;
    const frame=Math.round(clamp(phase)*25);
    layers.save();
    layers.translate(Math.round(origin[0]),Math.round(origin[1]));
    if(target)layers.transform((target[0]-origin[0])/72,(target[1]-origin[1])/72,0,1,0,0);
    layers.sprite(sheet,frame%4*108,Math.floor(frame/4)*64,108,64,-16,-41,108,64);
    layers.restore();
  }
  function ivyBud(a){
    const geo=moveAnchors[a.id][1][a.frame];
    return [a.spriteX+a.face*(geo[0]+(geo[2]-geo[0])*.45),a.body[1]-geo[5]+geo[1]+4];
  }
  function ivyAction(plan,a,b,word,n,p,live,fx){
    const hook=word==='藤牵引';
    const vine=hook||word==='藤鞭';
    const seed=word==='种子';
    const drain=word==='吸取';
    if(vine||seed||drain)a.face=Math.sign(b.x-a.x)||a.face;
    if(vine){
      if(p>=.60){
        if(hook){
          const pull=ramp(p,.63,.85);
          b.x=lerp(b.x,a.x+a.face*29,pull);
          b.y=lerp(b.y,a.y+1,pull);
        }else b.hp=Math.max(0,b.hp-(n??14));
      }
      if(live){
        a.frame=cel(a,p,.60,false);
        if(!hook&&p>=.60&&p<.77)b.hit=ramp(p,.60,.77);
        fx.push(()=>ivySheet(hook?'hook':'whip',p,ivyBud(a),
          [a.face>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]]));
      }
      return;
    }
    if(seed){
      if(p>=.71)b.ivySeed=true;
      if(live){
        a.frame=cel(a,p,.18,true);
        fx.push(()=>ivySheet('seed',p,ivyBud(a),[b.body[0],b.bounds[1]+4]));
      }
      return;
    }
    if(drain){
      if(p>=.12){
        a.ivyLoss=Math.min(b.hp,n);
        b.hp-=a.ivyLoss;
      }
      if(live){
        if(plan.slot!=='skill')a.frame=cel(a,p,.16,true);
        fx.push(()=>ivySheet('drain',p,b.ivySeed?[b.body[0],b.bounds[1]+4]:b.body,ivyBud(a)));
      }
      return;
    }
    // Replay each beat in order so a heal is capped by the actual loss on that drain.
    const amount=Math.min(a.ivyLoss??0,n);
    if(p>=.72)b.hp=Math.min(100,b.hp+amount);
    if(live&&amount>0){
      if(a!==b)fx.push(()=>ivySheet('root',p,ivyBud(a),b.body));
      if(p>=.70)fx.push(()=>ivySheet('bloom',ramp(p,.70,1),b.body));
    }
  }
  function drawGuardWing(x,y,age,time){
    const sheet=image('move-art/guard-wing.png');
    const frame=age>=0&&age<640 ? Math.floor(age/40) : 16+Math.floor(time/40)%32;
    if(sheet.naturalWidth)layers.sprite(sheet,frame%7*48,Math.floor(frame/7)*40,48,40,x-24,y-29,48,40);
  }
  function drawGuardReceive(sprite,size,pose,age){
    const frame=Math.floor(age/40);
    if(frame>=12)return;
    const light=image('move-art/guard-receive.png');
    const node=layers.sprite(light,frame%4*64,Math.floor(frame/4)*64,64,64,-32,-32,64,64);
    if(!node)return;
    node.style.maskImage='url("'+sprite.src+'")';
    node.style.maskSize=sprite.naturalWidth+'px '+sprite.naturalHeight+'px';
    node.style.maskPosition=(32-size/2-pose%4*size)+'px '+(32-size/2-Math.floor(pose/4)*size)+'px';
    node.style.maskRepeat='no-repeat';
  }
  function drawSharedHit(ally,guard,age){
    const frame=Math.floor(age*30/1000);
    if(frame>=16)return;
    function play(actor,name,scale,offset){
      const sheet=image('move-art/'+name+'.png');
      if(!sheet.naturalWidth)return;
      const [x,y]=actor.body;
      layers.save();
      layers.translate(Math.round(x+offset),Math.round(y));
      layers.scale(-1,1);
      layers.sprite(sheet,frame%4*136,Math.floor(frame/4)*80,136,80,
        -Math.round(44*scale),-Math.round(44*scale),Math.round(136*scale),Math.round(80*scale));
      layers.restore();
    }
    play(ally,'guard-hit',guard ? .32 : .46,4);
    if(guard)play(guard,'guard-share',.27,-3);
  }
  function dragonMelee(a,b,word,p,live,fx,allyInMelee){
    const tail=word!=='龙爪',dir=Math.sign(b.x-a.x)||1;
    const targetRadius=Math.abs(moveAnchors[b.id][1][0][2]);
    const reach=(tail?30:24)+targetRadius;
    const travel=dir*Math.max(0,Math.abs(b.x-a.x)-reach);
    const approach=ramp(p,0,.32);
    a.x+=travel*approach;
    a.y=lerp(a.y,b.y,approach);
    a.face=dir;
    const hit=.60,impactX=b.x;
    if(p>=hit){
      b.hp=Math.max(0,b.hp-14);
      if(tail&&!allyInMelee)b.x+=dir*27*ramp(p,hit,.84);
      if(live&&p<.82)b.hit=ramp(p,hit,.82);
    }
    if(!live)return;
    if(approach<1&&Math.abs(travel)>3){
      a.walk=Math.abs(travel)*approach;
      return;
    }
    if(tail){
      // Swing 原始动作在尾尖甩向前方的第 4、5 帧接敌。
      const keys=[.32,.41,.47,.52,.58,.64,.70,.77,.85];
      a.swingCel=Math.max(0,keys.filter(t=>p>=t).length-1);
    }else{
      // Attack 帧 54 的伸爪与对方轮廓相接，随后立即收爪。
      const keys=[.32,.40,.47,.51,.55,hit,.74,.84];
      const poses=[49,50,51,52,53,54,60,61];
      a.frame=poses[Math.max(0,keys.filter(t=>p>=t).length-1)];
    }
    if(p<.53||p>.82)return;
    fx.push(()=>{
      const sheet=image('move-art/dragon-'+(tail?'tail':'claw')+'.png');
      if(!sheet.naturalWidth)return;
      const frame=Math.round(25*ramp(p,.53,.82));
      layers.save();layers.translate(Math.round(impactX-dir*targetRadius),Math.round(b.body[1]));layers.scale(dir,1);
      layers.sprite(sheet,frame%5*64,Math.floor(frame/5)*48,64,48,-38,-27,64,48);
      layers.restore();
    });
  }
  function sparkCharge(x,y,p){sheetFrame('125-charge',x,y,p);}
  const arbokSwingGeo=[[-13,-24,12,6,-1,-9,10,-18,11,0],[-14,-25,15,1,0,-12,13,-19,14,-5],[-6,-27,23,-1,8,-14,21,-21,22,-7],[1,-25,27,3,14,-11,25,-19,26,-3],[0,-23,28,8,14,-8,26,-17,27,2],[1,-21,32,13,16,-4,30,-15,31,7],[-2,-17,26,14,12,-2,24,-11,25,8],[-10,-19,17,16,3,-2,15,-13,16,10],[-13,-24,12,6,-1,-9,10,-18,11,0]];
  const onixSwingGeo=[[-38,-43,40,3,1,-20,1,-38,38,-3],[-26,-42,31,-4,2,-23,2,-37,29,-10],[-12,-47,12,-5,0,-26,0,-42,10,-11],[-32,-42,25,-4,-4,-23,-4,-37,23,-10],[-41,-45,37,1,-2,-22,-2,-40,35,-5],[-29,-46,24,10,-3,-18,-3,-41,22,4],[-12,-47,11,11,-1,-18,-1,-42,9,5],[-25,-45,28,11,1,-17,1,-40,26,5],[-38,-43,40,3,1,-20,1,-38,38,-3]];
  function drawActor(a,time){
    if(a.mProjection){
      if(!a.mOwner||a.mOwner.hidden||a.mOwner.hp<=0)return;
      a.x=a.mOwner.x+22;a.y=a.mOwner.y+10;
    }
    if(a.puddle)sheetFrame('134-melt',a.x,a.y-3,time/1000);
    if(a.hidden)return;
    const [size,geo]=a.arbokSwing!==undefined?[88,arbokSwingGeo]:a.onixSwing!==undefined?[120,onixSwingGeo]:moveAnchors[a.id];
    let f=a.arbokSwing??a.onixSwing??a.frame??Math.floor(time/150)%4;
    if(a.tucked||['缩壳','伏壳'].includes(a.mark))f=moveAnchors[a.id][5]||12;
    if(f>=geo.length)f=0;
    if(a.mark==='睡眠'&&a.twirl===undefined)f=28+Math.floor(time/300)%4;
    else if(a.walk!==undefined)f=kantoActorFrame({id:a.id,branchPreview:true},0,a.key,{walkDistance:a.walk},1350,a.id);
    const [l,top,r,,bx,by,hx,hy,ax,ay]=geo[f];
    const north=a.northWalk!==undefined||a.rescueIdleRow!==undefined;
    const step=a.northWalk;
    const northColumn=a.rescueIdleRow!==undefined?Math.floor(time/150)%4:step<.2?0:step<.5?1:step<.7?2:3;
    // Lower opaque edge, in local sprite coordinates. Custom sheets have their own origins.
    let foot=geo[f][3];
    if(a.swingCel!==undefined)foot=[7,3,0,3,5,10,9,11,7][a.swingCel];
    else if(north)foot=[[6,7,6,7],[7,4,3,2],[7,4,3,2]][a.rescueIdleRow??0][northColumn];
    const x=Math.round(Math.max(20,Math.min(297,a.x))+(a.spriteOffsetX||0));
    const y=Math.round(a.y-foot-(a.flying||0));
    a.spriteX=x;a.frame=f;
    a.bounds=[x+Math.min(l*a.face,r*a.face),y+top,x+Math.max(l*a.face,r*a.face),y+geo[f][3]];
    a.body=[x+bx*a.face,y+by];a.hand=[x+a.face*ax,y+ay];a.head=[x+a.face*hx,y+hy];a.tail=[x+a.face*(l+3),y+by+5];a.emit=a.head;a.contactEdge=[a.bounds[0]+1,a.body[1]];
    // 羽光以地面落点为锚，快龙遮住身后的羽片和上升光环。
    if(a.roostPhase!==undefined){
      const sheet=image('move-art/roost.png'),cell=Math.round(a.roostPhase*36);
      if(sheet.naturalWidth)layers.sprite(sheet,(cell%5)*124,Math.floor(cell/5)*80,124,80,x-62,Math.round(a.y+2)-63,124,80);
    }
    if(a.rescueAirborne){
      const radius=9-Math.round(4*a.flying/144);
      dot(x-radius+2,a.y+1,'#465941',2*radius-3,3);
      dot(x-radius,a.y+2,'#384b39',2*radius+1,1);
      if(a.bounds[3]<0)return;
    }else if(!a.mProjection){
      const center=x+Math.round(bx*a.face),radius=Math.max(4,Math.round((r-l)*.28));
      dot(center-radius+2,a.y-2,'#505d42',radius*2-3,3);
      dot(center-radius,a.y-1,'#505d42',radius*2+1,1);
    }
    const northSheet=(north||a.rescueAirborne)&&image('move-art/149-north.png');
    if(a.spinPhase!==undefined){
      const im=image('move-art/scyther-wake.png'),f=Math.round(a.spinPhase*25);
      if(im.naturalWidth){const cols=im.naturalWidth/164;layers.save();layers.translate(a.x,a.y-13);layers.scale(a.face,1);
        layers.sprite(im,f%cols*164,Math.floor(f/cols)*118,164,118,-81,-62,164,118);layers.restore();}
    }
    const im=a.mBorn!==undefined&&a.id===25?image('move-art/clone-facet-25-'+(Math.floor(Math.max(0,time-a.mBorn)/100)%16)+'.png'):a.spinCel!==undefined?image('move-art/scyther-turn-native.png'):a.crossSickle!==undefined?image('move-art/kabutops-cross-native.png'):a.glarePose!==undefined?image('move-art/arbok-front-native.png'):a.arbokSwing!==undefined?image('move-art/arbok-swing.png'):a.onixSwing!==undefined?image('move-art/onix-swing.png'):a.swingCel!==undefined?image('move-art/149-tail-swing.png'):north?northSheet:a.id===135&&f>=63?image('move-art/jolteon-hop.png'):a.id===141&&f>=64?image('move-art/kabutops-native.png'):a.id===143&&f>=52?image('move-art/snorlax-native.png'):a.id===128&&f>=67?image('move-art/tauros-native.png'):a.id===121&&f>=64?image('move-art/starmie-native.png'):a.id===103&&f>=62?image('move-art/exeggutor-native.png'):a.id===91&&f>=67?image('move-art/cloyster-native.png'):a.id===85&&f>=70?image('move-art/dodrio-native.png'):a.id===75&&f>=58?image('move-art/graveler-native.png'):image('move-art/'+a.id+'.png');
    if(a.scaleShield>0){
      // 48 像素的 pixelfx 护盾单帧，中心贴受援者躯干。角色绘在护罩前，面部保持清楚。
      const sheet=image('move-art/rescue-shield.png');
      const frame=Math.floor(time*15/1000)%36;
      const extent=Math.round(48*(1-(1-a.scaleShield)**2));
      if(sheet.naturalWidth&&extent>0){
        const [cx,cy]=a.body;
        layers.sprite(sheet,frame%6*48,Math.floor(frame/6)*48,48,48,
          Math.round(cx-extent/2),Math.round(cy-extent/2),extent,extent);
      }
    }
    if(im.naturalWidth){
      layers.save();
      if(a.burrowDepth>0){layers.cutAt(a.y+1);}
      layers.translate(x+(a.hit!==undefined?Math.round(2*Math.sin(a.hit*13)):0),y+(a.burrowDepth||0));layers.scale(a.face,1);
      if(a.mSquash){
        layers.translate(0,foot);layers.scale(1+.23*a.mSquash,1-.31*a.mSquash);layers.translate(0,-foot);
      }
      if(a.twirl)layers.rotate(a.twirl*Math.PI/2);
      if(a.round)layers.scale(1.13,.93);
      if(a.spinCel!==undefined){
        layers.sprite(im,a.spinCel*size,0,size,size,-size/2,-size/2,size,size);
      }else if(a.crossSickle!==undefined){
        layers.sprite(im,a.crossSickle*size,0,size,size,-size/2,-size/2,size,size);
      }else if(a.glarePose!==undefined){
        layers.sprite(im,a.glarePose*size,0,size,size,-size/2,-size/2,size,size);
      }else if(a.swingCel!==undefined){
        layers.sprite(im,a.swingCel*72,0,72,88,-36,-44,72,88);
      }else if(north){
        // 背面行走、背面待机和右后待机共用脚底锚点。
        layers.sprite(im,northColumn*size,(a.rescueIdleRow??0)*size,size,size,-size/2,-size/2,size,size);
      }else{
        if(a.mProjection){
          const native=image('move-art/'+a.id+'.png');
          const body=layers.sprite(native,(f%4)*size,Math.floor(f/4)*size,size,size,-size/2,-size/2,size,size);
          if(body){
            const reveal=ramp(time-a.mBorn,85,535);
            body.style.filter='grayscale(1) sepia(.7) hue-rotate(211deg) saturate(2.4)';
            body.style.opacity=String(.76*reveal);
            if(reveal<1)body.style.clipPath='inset('+Math.ceil(size/2+foot-(foot-top)*reveal)+'px 0 0 0)';
          }
        }
        const sprite=layers.sprite(im,(f%4)*size,Math.floor(f/4)*size,size,size,-size/2,-size/2,size,size);
        if(a.mProjection&&sprite){
          const reveal=ramp(time-a.mBorn,85,535);
          sprite.style.opacity=String(.24+.13*Math.cos((time-a.mBorn)*Math.PI/540));
          if(reveal<1){
            const scanY=size/2+foot-(foot-top)*reveal;
            sprite.style.clipPath='inset('+Math.ceil(scanY)+'px 0 0 0)';
          }
        }
      }
      if(a.guardReceiveAge!==undefined)drawGuardReceive(im,size,f,a.guardReceiveAge);
      if(a.guardWing)drawGuardWing(bx-1,by,a.guardWingAge,time);
      if(a.multiscale&&(a.hp===100||a.scaleBreak!==undefined)){
        const age=a.scaleAge??0,impact=time-age,cel=Math.floor(impact/50)%34;
        const pose=a.scaleBreak===undefined?f:Math.floor(impact/150)%4;
        const glow=a.scaleBreak===undefined?.65+.28*(.5+.5*Math.cos(impact*Math.PI/790)):Math.max(0,1-a.scaleBreak/.32);
        if(glow>0){
          const halo=layers.sprite(image('move-art/dragon-scale-halo.png'),0,pose*56,56,56,geo[pose][4]-28,geo[pose][5]-28,56,56);
          if(halo){halo.style.mixBlendMode='plus-lighter';halo.style.opacity=glow;}
        }
        if(a.scaleBreak===undefined){
          const coat=layers.sprite(image('move-art/dragon-scale-fitted.png'),cel*56,f*56,56,56,bx-28,by-28,56,56);
          if(coat)coat.style.mixBlendMode='screen';
        }else{
          const frame=Math.floor(impact/150)%4,[left,top,right,bottom,cx,cy]=geo[frame];
          const fracture=a.scaleBreak,film=image('move-art/dragon-scale-fragments.png');
          const sourceY=(frame+(fracture<.16?4:0))*56;
          if(fracture<.11){
            const flash=layers.sprite(film,cel*56,sourceY,56,56,cx-28,cy-28,56,56);
            if(flash)flash.style.mixBlendMode='screen';
          }else{
            const q=Math.min(1,(fracture-.11)/.89),spread=q*(1.45-.5*q);
            for(let yy=top;yy<=bottom;yy+=5)for(let xx=left;xx<=right;xx+=6){
              const px=Math.round(xx+(xx+3-cx)*spread);
              const py=Math.round(yy+(yy+2-cy)*spread-8*Math.sin(Math.PI*q)+13*q*q);
              const chip=layers.sprite(film,cel*56+28+xx-cx,sourceY+28+yy-cy,6,5,px,py,Math.max(1,6-5*q),Math.max(1,5-4*q));
              if(chip){chip.style.mixBlendMode='plus-lighter';chip.style.opacity=1-q*q;}
            }
          }
        }
      }
      layers.restore();
    }
    if(a.shotShock||a.bubbleSlow||a.waveConfusion)babyFieldArt.status(a,time,artApi);
    if(a.contactVenom||a.armorCracked||a.flinchTime!==undefined)babyContactArt.status(a,time,artApi);
    if(a.emberBurn)emberSheet('burn',time%680/680,a.body[0]+4*a.face,a.body[1]+3);
    if(a.ivySeed)ivySheet('sprout',Math.floor(time/48)%25/25,[a.body[0],a.bounds[1]+4]);
    if(a.mProjection||a.rescueAirborne||(a.inspection&&!a.showHp))return;
    if(a.harden)sheetFrame('111-ward',x,y,time/1000);
    if(a.chargePose)sparkCharge(x,y,a.chargePose);
    if(a.wall)sheetFrame(a.wall==='藤网'?'114-root':'122-filter',x+a.face*17,y,time/1000);
    if(a.mark==='平常射程'||a.mark==='射程延长'||a.mark==='磁圈'){
      const rad=a.mark==='磁圈'?38:a.mark==='平常射程'?93:173;
      ring(x,a.y+2,rad,9,'#99d1cf');
    }
    if(/扎根|藤结|触手禁足/.test(a.mark))sheetFrame('114-root',x,a.y-4,time/1000);
    if(a.gauge!==undefined){
      dot(x-12,a.y+7,'#385565',25,4);dot(x-11,a.y+8,'#85dfec',Math.round(23*a.gauge),2);
      label(a.gaugeLabel,x,a.y+22,'#c2f5f5');
    }
    if(a.charge)for(let j=0;j<3;j++)dot(x-9+j*7,y+12,j<a.charge?'#ffda6a':'#66716c',5,2);
    const ailment=Object.keys(ailmentVisual).find(k=>k!=='poison'&&ailmentVisual[k][0]===a.mark);
    if(ailment&&a.hp>0)drawAilment(ailment,a,time);
    const stateArt={冰路:'144-frost',烈鬃:'77-trail',火种:'146-ember',带电:'125-charge'};
    if(stateArt[a.mark])sheetFrame(stateArt[a.mark],x,y,time/1000);
    if(a.hp>0)poisonVisual.frames(time,poisonVisual.end(a,time),a.poisonTickAt,a.poisonClearedAt,(kind,frame,opacity,rise)=>{
      const sheet=image('move-art/poison-'+kind+'.png');if(!sheet.naturalWidth)return;
      const cols=sheet.naturalWidth/48;
      const node=layers.sprite(sheet,frame%cols*48,Math.floor(frame/cols)*48,48,48,a.body[0]-24,a.body[1]-30-rise,48,48);
      if(node)node.style.opacity=opacity;
    });
    const badges=a.hp>0?abilityBoosts.active(a,time):[];
    const yy=Math.max(17,Math.ceil(badges.length/4)*7+1,a.scaleShield>0?Math.min(y+top-7,a.body[1]-27):y+top-7);
    if(badges.length)abilityBoosts.frames(badges,time,(kind,frame,offset,rise)=>{
      const {file,w,h,cols}=abilityBoosts.sprite(kind);
      const sheet=image('move-art/'+file+'.png');
      if(sheet.naturalWidth)layers.sprite(sheet,frame%cols*w,Math.floor(frame/cols)*h,w,h,
        Math.round(x+offset-3),yy-7-rise,6,6);
    });
    dot(x-13,yy,'#334959',27,4);dot(x-12,yy+1,a.hp>45?'#a5e684':'#ffa678',Math.round(25*a.hp/100),2);
    if(a.shield>0){dot(x-13,yy+4,'#415d7a',27,3);dot(x-12,yy+5,'#8cdcf6',Math.min(25,Math.ceil(a.shield/2)),1);if(!a.cleanHud&&!a.scaleShield)label('盾 '+a.shield,x+24,yy+5,'#b7f1fc');}
    if(!a.cleanHud&&a.hit!==undefined&&a.lastLoss)label('−'+a.lastLoss,x+17,yy+9,'#fff1b0');
    if(a.mark){
      if(!a.cleanHud)label(a.scaleShield&&a.shield?'护盾 '+a.shield:a.mark,x,Math.max(9,yy-15),'#fff2ba');
      if(!a.scaleShield&&/护盾|空气墙/.test(a.mark))sheetFrame('95-shield',x,y,time/1000);
    }
  }
  function drawWeather(actors,time){
    const s=actors.S;
    let mode;
    if(s.rain||s.weatherRain)mode='rain';
    else if(s.snowFrom<=s.now&&s.now<s.snowUntil)mode='snow';
    else if(s.sun||s.sunlit||s.sunny||s.sunPod)mode='sun';
    else{
      const names={'雨天':'rain','雪天':'snow','晴天':'sun'};
      mode=Object.values(actors).map(a=>names[a.mark]).find(Boolean);
    }
    if(!mode)return;
    const film=image('move-art/weather-'+mode+'.png');
    if(!film.naturalWidth)return;
    const frame=Math.floor(time*16/1000)%48,cols=film.naturalWidth/320;
    layers.sprite(film,frame%cols*320,Math.floor(frame/cols)*144,320,144,0,0,320,144);
  }
  function drawForest(cam){
    if(!forest.naturalWidth){dot(0,0,'#a8ca94',320,144);return;}
    // Keep the back row on grass. Extend only the clearing below the tree roots.
    const canopy=layers.sprite(forest,0,10,320,93,0,0,320,77);
    const clearing=layers.sprite(forest,0,103,320,41,0,77,320,67);
    if(!cam)return;
    const tone='brightness('+(1-.85*cam.dark)+') saturate('+(1-.46*cam.dark)+')';
    canopy.style.filter=clearing.style.filter=tone;
    // Offset short strips of the actual scenery through an expanding oval lens.
    if(cam.bend>.03){
      const radius=12+22*cam.bend;
      for(let y=Math.floor(cam.y-radius*.70);y<cam.y+radius*.70;){
        const height=Math.min(3,y<77?77-y:3),v=(y+height/2-cam.y)/(radius*.71);
        const width=Math.round(radius*Math.sqrt(Math.max(0,1-v*v)))*2;
        if(width>2){
          const x=Math.round(cam.x-width/2),ratio=y<77?93/77:41/67;
          const sourceY=y<77?10+y*ratio:103+(y-77)*ratio;
          const shift=Math.round(cam.bend*4*Math.sin(v*4));
          layers.sprite(forest,x+shift,sourceY,width,height*ratio,x,y,width,height).style.filter=tone;
        }
        y+=height;
      }
    }
  }
  function render(plan,time){
    layers.begin();
    try{return renderScene(plan,time);}finally{layers.end();}
  }
  function renderScene(plan,time){
    time=Math.max(0,Math.min(time,plan.duration));
    if(time<plan.aim.phaseMs){
      drawForest();
      return reviewAim.paint(plan.aim,time,{ring,line,label,dot,actor:drawActor});
    }
    time-=plan.aim.phaseMs;
    const actors=layout(plan),fx=[];
    if(plan.slot==='basic'&&(plan.mon.baby||plan.beats.length===1)&&plan.aim.rule==='team'){
      const f=reviewAim.frame(plan.aim,plan.aim.phaseMs);
      if(f.chosen&&actors.E){actors.S.x=57+f.me.x*f.scale;actors.S.y=92;actors.E.x=57+f.chosen.x*f.scale;actors.E.y=92+f.chosen.y*f.scale*.4;}
    }
    if(plan.aim.key==='5b'&&plan.slot!=='skill'){
      actors.S.x=65;
      const pose=(key,id,x,y,mark)=>({key,id,x,y,mark,hp:100,face:-1});
      if(plan.slot==='trait'){
        actors.E.x=100;actors.B.x=168;actors.C=pose('C',27,234,99,'灼伤·越界');
      }else{
        actors.E=pose('E',19,168,99,'灼伤');actors.B=pose('B',16,105,108,'未灼伤');actors.C=pose('C',27,234,99,'灼伤·越界');
      }
    }
    if(plan.mon.baby)babyFieldArt.layout(actors,plan);
    if(plan.mon.baby)babyContactArt.layout(actors,plan);
    if(plan.mon.id===9)blastoiseArt.layout(actors,plan);
    if(plan.mon.id===14)kakunaArt.layout(actors,plan);
    if(plan.mon.id===15)beedrillArt.layout(actors,plan);
    if(plan.mon.id===17)pidgeottoArt.layout(actors,plan);
    if(plan.mon.id===18)pidgeotArt.layout(actors,plan);
    if(plan.mon.id===20)raticateArt.layout(actors,plan);
    if(plan.mon.id===22)fearowArt.layout(actors,plan);
    if(plan.mon.id===24)arbokArt.layout(actors,plan);
    if(plan.mon.id===25)pikachuArt.layout(actors,plan);
    if(plan.mon.id===28)sandslashArt.layout(actors,plan);
    if(plan.mon.id===26)raichuArt.layout(actors,plan);
    if(plan.mon.id===30)nidorinaArt.layout(actors,plan);
    if(plan.mon.id===33)nidorinoArt.layout(actors,plan);
    if(plan.mon.id===31)nidoqueenArt.layout(actors,plan);
    if(plan.mon.id===35)clefairyArt.layout(actors,plan);
    if(plan.mon.id===39)jigglypuffArt.layout(actors,plan);
    if(plan.mon.id===36)clefableArt.layout(actors,plan);
    if(plan.mon.id===38)ninetalesArt.layout(actors,plan);
    if(plan.mon.id===40)wigglytuffArt.layout(actors,plan);
    if(plan.mon.id===44)gloomArt.layout(actors,plan);
    if(plan.mon.id===42)golbatArt.layout(actors,plan);
    if(plan.mon.id===45)vileplumeArt.layout(actors,plan);
    if(plan.mon.id===49)venomothArt.layout(actors,plan);
    if(plan.mon.id===47)parasectArt.layout(actors,plan);
    if(plan.mon.id===53)persianArt.layout(actors,plan);
    if(plan.mon.id===51)dugtrioArt.layout(actors,plan);
    if(plan.mon.id===57)primeapeArt.layout(actors,plan);
    if(plan.mon.id===55)golduckArt.layout(actors,plan);
    if(plan.mon.id===61)poliwhirlArt.layout(actors,plan);
    if(plan.mon.id===59)arcanineArt.layout(actors,plan);
    if(plan.mon.id===64)kadabraArt.layout(actors,plan);
    if(plan.mon.id===62)poliwrathArt.layout(actors,plan);
    if(plan.mon.id===65)alakazamArt.layout(actors,plan);
    if(plan.mon.id===67)machokeArt.layout(actors,plan);
    if(plan.mon.id===71)victreebelArt.layout(actors,plan);
    if(plan.mon.id===70)weepinbellArt.layout(actors,plan);
    if(plan.mon.id===68)machampArt.layout(actors,plan);
    if(plan.mon.id===76)golemArt.layout(actors,plan);
    if(plan.mon.id===73)tentacruelArt.layout(actors,plan);
    if(plan.mon.id===78)rapidashArt.layout(actors,plan);
    if(plan.mon.id===75)gravelerArt.layout(actors,plan);
    if(plan.mon.id===80)slowbroArt.layout(actors,plan);
    if(plan.mon.id===85)dodrioArt.layout(actors,plan);
    if(plan.mon.id===82)magnetonArt.layout(actors,plan);
    if(plan.mon.id===91)cloysterArt.layout(actors,plan);
    if(plan.mon.id===87)dewgongArt.layout(actors,plan);
    if(plan.mon.id===89)mukArt.layout(actors,plan);
    if(plan.mon.id===97)hypnoArt.layout(actors,plan);
    if(plan.mon.id===94)gengarArt.layout(actors,plan);
    if(plan.mon.id===77)ponytaArt.layout(actors,plan);
    if(plan.mon.id===93)haunterArt.layout(actors,plan);
    if(plan.mon.id===99)kinglerArt.layout(actors,plan);
    if(plan.mon.id===2)ivysaurArt.layout(actors,plan);
    if(plan.mon.id===101)electrodeArt.layout(actors,plan);
    if(plan.mon.id===103)exeggutorArt.layout(actors,plan);
    if(plan.mon.id===106)hitmonleeArt.layout(actors,plan);
    if(plan.mon.id===107)hitmonchanArt.layout(actors,plan);
    if(plan.mon.id===105)marowakArt.layout(actors,plan);
    if(plan.mon.id===113)chanseyArt.layout(actors,plan);
    if(plan.mon.id===110)weezingArt.layout(actors,plan);
    if(plan.mon.id===115)kangaskhanArt.layout(actors,plan);
    if(plan.mon.id===112)rhydonArt.layout(actors,plan);
    if(plan.mon.id===114)tangelaArt.layout(actors,plan);
    if(plan.mon.id===121)starmieArt.layout(actors,plan);
    if(plan.mon.id===119)seakingArt.layout(actors,plan);
    if(plan.mon.id===122)mrmimeArt.layout(actors,plan);
    if(plan.mon.id===117)seadraArt.layout(actors,plan);
    if(plan.mon.id===123)scytherArt.layout(actors,plan);
    if(plan.mon.id===128)taurosArt.layout(actors,plan);
    if(plan.mon.id===131)laprasArt.layout(actors,plan);
    if(plan.mon.id===150)mewtwoArt.layout(actors,plan);
    if(plan.mon.id===143)snorlaxArt.layout(actors,plan);
    if(plan.mon.id===141)kabutopsArt.layout(actors,plan);
    if(plan.mon.id===135)jolteonArt.layout(actors,plan);
    if(plan.mon.id===124)jynxArt.layout(actors,plan);
    if(plan.mon.id===126)magmarArt.layout(actors,plan);
    if(plan.mon.id===136)flareonArt.layout(actors,plan);
    if(plan.mon.id===144)articunoArt.layout(actors,plan);
    if(plan.mon.id===142)aerodactylArt.layout(actors,plan);
    if(plan.mon.id===130)gyaradosArt.layout(actors,plan);
    if(plan.mon.id===125)electabuzzArt.layout(actors,plan);
    if(plan.mon.id===127)pinsirArt.layout(actors,plan);
    if(plan.mon.id===132)dittoArt.layout(actors,plan);
    if(plan.mon.id===134)vaporeonArt.layout(actors,plan);
    if(plan.mon.id===139)omastarArt.layout(actors,plan);
    if(plan.mon.id===145)zapdosArt.layout(actors,plan);
    if(plan.mon.id===146)moltresArt.layout(actors,plan);
    if(plan.mon.id===148)dragonairArt.layout(actors,plan);
    if(plan.mon.id===151)mewArt.layout(actors,plan);
    if(plan.mon.id===12)butterfreeArt.layout(actors,plan);
    if(plan.mon.id===34)nidokingArt.layout(actors,plan);
    if(plan.mon.id===11)metapodArt.layout(actors,plan);
    if(plan.mon.id===8)wartortleArt.layout(actors,plan);
    if(plan.mon.id===5)charmeleonArt.layout(actors,plan);
    let offset=0,caption='';
    for(const beat of plan.beats){
      const dt=beatTime(beat),p=clamp((time-offset)/dt),live=time>=offset&&time<offset+dt;
      if(time<offset)break;
      if(plan.mon.id===77)ponytaArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===3&&plan.branch===1){
        const s=actors.S,moving=beat.some(e=>e.from==='S'&&e.word==='起步');
        const age=s.stillMs||0,elapsed=p*dt;
        s.stillMs=moving?0:age+elapsed;
        s.rooted=s.stillMs>=650;s.rootGrowth=ramp(s.stillMs,650,1170);
        if(s.rooted){
          const cycle=690,pulses=Math.floor((s.stillMs-650)/cycle)-Math.max(0,Math.floor((age-650)/cycle));
          for(const ally of [actors.A,actors.F]){
            if(!ally||ally.hp<=0||ally.hidden||Math.hypot(ally.x-s.x,ally.y-s.y)>60)continue;
            const needs=ally.hp<100;
            if(pulses>0&&needs)ally.hp=Math.min(100,ally.hp+pulses*6);
            const u=((s.stillMs-650)%cycle)/cycle;
            if(live&&needs)fx.push(()=>{venusSheet('sap',(u+.72)%1,s.x,s.y-1,1,[ally.x,ally.y-1]);if(u<.27)venusSheet('heal',u/.27,...ally.body);});
          }
        }
      }
      if(plan.mon.id===149)actors.S.rescueBeat=offset;
      if(plan.mon.id===115)kangaskhanArt.prepare(actors,offset);
      if(plan.mon.id===134)vaporeonArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===139)omastarArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===145)zapdosArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===146)moltresArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===148)dragonairArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===151)mewArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===127)pinsirArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===125)electabuzzArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===122)mrmimeArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===113)chanseyArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===103)exeggutorArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===97)hypnoArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===91)cloysterArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===78)rapidashArt.prepare(actors,beat,offset,p,dt);
      if(plan.mon.id===76)golemArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===71)victreebelArt.prepare(actors,offset,p,dt);
      if(plan.mon.id===67)machokeArt.prepare(actors,beat);
      if(plan.mon.id===64)kadabraArt.prepare(actors,beat,offset,dt);
      for(const ev of beat){
        actors[ev.from].beatStart=offset;
        apply(actors,ev,p,live,fx,plan,dt,beat);
      }
      if(plan.mon.id===113)chanseyArt.finish(actors);
      caption=beat.map(({from,to,word,n})=>{
        const who=names[actors[from].id],target=to?names[actors[to].id]:'';
        if(word==='=')return who+'生命 '+n+'%';
        if(word==='盾值')return who+'获得 '+n+' 点护盾';
        if(word==='冷却')return who+' · '+(n?'剩余冷却 '+n+' 秒':'技能已就绪');
        if(word==='蓄电')return who+' · 电量 '+n+'/3';
        if(word==='致命重拳')return target+'满血承受 '+n+' 点致命一击，结实保留 1 点生命';
        if(word==='失')return who+' −'+n;
        if(word==='还原')return '下一波 · 百变怪恢复原形，重新检查目标';
        if(word==='踏火印')return who+'踏入地面留下的区域';
        if(word==='回旋截弹')return '敌方普攻弹与归途中的骨棒相交，被骨棒拦下';
        if(word==='三枚冰锥'||word==='五枚冰锥')return who+'向同一目标发射'+word;
        if(word==='变')return '变为'+names[n];
        if(word==='清')return who+' · '+(actors[from].cleared||'效果')+'结束';
        if(word.startsWith('@'))return who+' · '+word.slice(1);
        if(to&&n!==undefined&&n>0)return who+' → '+target+' · '+word+' '+n;
        return who+(to?' → '+target+' · ':' · ')+word;
      }).join('　');
      offset+=dt;
    }
    const camera=actors.S.mCamera;
    if(camera)mewtwoArt.camera(layers,camera);
    drawForest(camera);
    drawWeather(actors,time);
    const ground=actors.S.terrain;
    if(ground){
      const type=/冰/.test(ground.word)?'144-frost':/藤/.test(ground.word)?'114-root':/毒|粉|蜜/.test(ground.word)?'72-cloud':'4-blaze';
      if(/冰路|藤带|粉径|火迹/.test(ground.word)){
        const start=ground.originX??actors.S.x,end=ground.x,count=Math.max(1,Math.ceil(Math.abs(end-start)/19));
        for(let i=0;i<=count;i++)sheetFrame(type,lerp(start,end,i/count),ground.y+2,time/1000+i*.17,.75);
      }else sheetFrame(type,ground.x,ground.y,time/1000);
    }
    if(plan.aim.key==='149b'&&plan.slot==='trait'){
      image('move-art/guard-receive.png');
      for(const ally of [actors.A,actors.F])ally.guardWing=inWingReach(actors.S,ally);
    }
    if(plan.mon.id===3){
      const source=actors.S,phase=time%1200/1200;
      if(source.sunlit){
        fx.unshift(()=>venusSheet('sun',phase,...ivyBud(source),.32));
      }
      if(source.rooted){
        const growing=source.rootGrowth<1;
        venusSheet(growing?'rooting':'roots',growing?source.rootGrowth:phase,source.x,source.y);
      }
      const field=source.venusField;
      if(field)venusSheet(field.name,field.p,field.x,field.y);
    }
    if(plan.mon.id===34)nidokingArt.ground(actors,time,artApi);
    if(plan.mon.id===33)nidorinoArt.floor(actors,time,artApi);
    if(plan.mon.id===31)nidoqueenArt.ground(actors,time,artApi);
    if(plan.mon.id===36)clefableArt.floor(actors,time,artApi);
    if(plan.mon.id===38)ninetalesArt.ground(actors,time,artApi);
    if(plan.mon.id===44)gloomArt.floor(actors,time,artApi);
    if(plan.mon.id===49)venomothArt.ground(actors,time,artApi);
    if(plan.mon.id===77)ponytaArt.ground(actors,time,artApi);
    if(plan.mon.id===122)mrmimeArt.ground(actors,time,artApi);
    if(plan.mon.id===124)jynxArt.ground(actors,time,artApi);
    if(plan.mon.id===146)moltresArt.ground(actors,time,artApi);
    if(plan.mon.id===134)vaporeonArt.ground(actors,time,artApi);
    if(plan.mon.id===132)dittoArt.ground(actors,time,artApi);
    if(plan.mon.id===126)magmarArt.ground(actors,time,artApi);
    if(plan.mon.id===136)flareonArt.ground(actors,time,artApi);
    if(plan.mon.id===144)articunoArt.ground(actors,time,artApi);
    if(plan.mon.id===112)rhydonArt.ground(actors,time,artApi);
    if(plan.mon.id===114)tangelaArt.floor(actors,time,artApi);
    if(plan.mon.id===131)laprasArt.floor(actors,time,artApi);
    if(plan.mon.id===110)weezingArt.floor(actors,time,artApi);
    if(plan.mon.id===101)electrodeArt.floor(actors,time,artApi);
    if(plan.mon.id===82)magnetonArt.floor(actors,time,artApi);
    if(plan.mon.id===51)dugtrioArt.floor(actors,time,artApi);
    if(plan.mon.id===11)metapodArt.ground(actors,time,artApi);
    if(plan.mon.id===151)mewArt.ground(actors,time,artApi);
    if(plan.mon.id===150&&plan.branch)mewtwoArt.floor(actors,time,artApi);
    for(const a of Object.values(actors).sort((a,b)=>a.y-b.y))drawActor(a,time);
    if(plan.mon.id===14)kakunaArt.status(actors,time,artApi);
    if(plan.mon.id===15)beedrillArt.status(actors,time,artApi);
    if(plan.mon.id===17)pidgeottoArt.status(actors,time,artApi);
    if(plan.mon.id===18)pidgeotArt.status(actors,time,artApi);
    if(plan.mon.id===20)raticateArt.status(actors,time,artApi);
    if(plan.mon.id===24)arbokArt.status(actors,time,artApi);
    if(plan.mon.id===25)pikachuArt.status(actors,time,artApi);
    if(plan.mon.id===28)sandslashArt.status(actors,time,artApi);
    if(plan.mon.id===26)raichuArt.status(actors,time,artApi);
    if(plan.mon.id===30)nidorinaArt.status(actors,time,artApi);
    if(plan.mon.id===33)nidorinoArt.status(actors,time,artApi);
    if(plan.mon.id===31)nidoqueenArt.status(actors,time,artApi);
    if(plan.mon.id===35)clefairyArt.status(actors,time,artApi);
    if(plan.mon.id===39)jigglypuffArt.status(actors,time,artApi);
    if(plan.mon.id===36)clefableArt.status(actors,time,artApi);
    if(plan.mon.id===38)ninetalesArt.status(actors,time,artApi);
    if(plan.mon.id===40)wigglytuffArt.status(actors,time,artApi);
    if(plan.mon.id===44)gloomArt.status(actors,time,artApi);
    if(plan.mon.id===42)golbatArt.status(actors,time,artApi);
    if(plan.mon.id===45)vileplumeArt.status(actors,time,artApi);
    if(plan.mon.id===49)venomothArt.status(actors,time,artApi);
    if(plan.mon.id===47)parasectArt.status(actors,time,artApi);
    if(plan.mon.id===53)persianArt.status(actors,time,artApi);
    if(plan.mon.id===57)primeapeArt.status(actors,time,artApi);
    if(plan.mon.id===55)golduckArt.status(actors,time,artApi);
    if(plan.mon.id===61)poliwhirlArt.status(actors,time,artApi);
    if(plan.mon.id===59)arcanineArt.status(actors,time,artApi);
    if(plan.mon.id===64)kadabraArt.status(actors,time,artApi);
    if(plan.mon.id===62)poliwrathArt.status(actors,time,artApi);
    if(plan.mon.id===65)alakazamArt.status(actors,time,artApi);
    if(plan.mon.id===67)machokeArt.status(actors,time,artApi);
    if(plan.mon.id===71)victreebelArt.status(actors,time,artApi);
    if(plan.mon.id===70)weepinbellArt.status(actors,time,artApi);
    if(plan.mon.id===68)machampArt.status(actors,time,artApi);
    if(plan.mon.id===76)golemArt.status(actors,time,artApi);
    if(plan.mon.id===73)tentacruelArt.status(actors,time,artApi);
    if(plan.mon.id===78)rapidashArt.status(actors,time,artApi);
    if(plan.mon.id===75)gravelerArt.status(actors,time,artApi);
    if(plan.mon.id===80)slowbroArt.status(actors,time,artApi);
    if(plan.mon.id===85)dodrioArt.status(actors,time,artApi);
    if(plan.mon.id===82)magnetonArt.status(actors,time,artApi);
    if(plan.mon.id===91)cloysterArt.status(actors,time,artApi);
    if(plan.mon.id===87)dewgongArt.status(actors,time,artApi);
    if(plan.mon.id===89)mukArt.status(actors,time,artApi);
    if(plan.mon.id===97)hypnoArt.status(actors,time,artApi);
    if(plan.mon.id===94)gengarArt.status(actors,time,artApi);
    if(plan.mon.id===77)ponytaArt.status(actors,time,artApi);
    if(plan.mon.id===93)haunterArt.status(actors,time,artApi);
    if(plan.mon.id===99)kinglerArt.status(actors,time,artApi);
    if(plan.mon.id===2)ivysaurArt.status(actors,time,artApi);
    if(plan.mon.id===101)electrodeArt.status(actors,time,artApi);
    if(plan.mon.id===103)exeggutorArt.status(actors,time,artApi);
    if(plan.mon.id===106)hitmonleeArt.status(actors,time,artApi);
    if(plan.mon.id===107)hitmonchanArt.status(actors,time,artApi);
    if(plan.mon.id===105)marowakArt.status(actors,time,artApi);
    if(plan.mon.id===113)chanseyArt.status(actors,time,artApi);
    if(plan.mon.id===110)weezingArt.status(actors,time,artApi);
    if(plan.mon.id===115)kangaskhanArt.status(actors,time,artApi);
    if(plan.mon.id===112)rhydonArt.status(actors,time,artApi);
    if(plan.mon.id===114)tangelaArt.status(actors,time,artApi);
    if(plan.mon.id===121)starmieArt.status(actors,time,artApi);
    if(plan.mon.id===119)seakingArt.status(actors,time,artApi);
    if(plan.mon.id===122)mrmimeArt.status(actors,time,artApi);
    if(plan.mon.id===117)seadraArt.status(actors,time,artApi);
    if(plan.mon.id===123)scytherArt.status(actors,time,artApi);
    if(plan.mon.id===128)taurosArt.status(actors,time,artApi);
    if(plan.mon.id===131)laprasArt.status(actors,time,artApi);
    if(plan.mon.id===150)mewtwoArt.status(actors,time,artApi);
    if(plan.mon.id===143)snorlaxArt.status(actors,time,artApi);
    if(plan.mon.id===135)jolteonArt.status(actors,time,artApi);
    if(plan.mon.id===124)jynxArt.status(actors,time,artApi);
    if(plan.mon.id===126)magmarArt.status(actors,time,artApi);
    if(plan.mon.id===136)flareonArt.status(actors,time,artApi);
    if(plan.mon.id===144)articunoArt.status(actors,time,artApi);
    if(plan.mon.id===142)aerodactylArt.status(actors,time,artApi);
    if(plan.mon.id===130)gyaradosArt.status(actors,time,artApi);
    if(plan.mon.id===125)electabuzzArt.status(actors,time,artApi);
    if(plan.mon.id===127)pinsirArt.status(actors,time,artApi);
    
    if(plan.mon.id===134)vaporeonArt.status(actors,time,artApi);
    if(plan.mon.id===139)omastarArt.status(actors,time,artApi);
    if(plan.mon.id===145)zapdosArt.status(actors,time,artApi);
    if(plan.mon.id===146)moltresArt.status(actors,time,artApi);
    if(plan.mon.id===148)dragonairArt.status(actors,time,artApi);
    if(plan.mon.id===151)mewArt.status(actors,time,artApi);
    if(plan.mon.id===12)butterfreeArt.status(actors,time,artApi);
    if(plan.mon.id===11)metapodArt.status(actors,time,artApi);
    if(plan.mon.id===8)wartortleArt.status(actors,time,artApi);
    if(plan.mon.id===5)charmeleonArt.status(actors,time,artApi);
    if(plan.mon.id===6)for(const actor of Object.values(actors))charizardArt.paintActor(actor,time,artApi);
    fx.forEach(draw=>draw());
    if(plan.mon.id===150&&plan.branch)mewtwoArt.after(actors,time,artApi);
    return caption;
  }
  function drawAilment(kind,actor,ms){
    const [,key,dx,dy]=ailmentVisual[kind],info=imprintSheetIndex[key];
    sheetFrame(key,actor.body[0]+dx,actor.body[1]+dy,(ms/1000)%(info.frames/info.fps));
  }
  function previewBoost(id,kind,time,ailments){
    const active=time>=400&&time<3200;
    const stages={};
    if(!ailments&&active)for(const key of [].concat(kind)){
      const down=key.startsWith('down-');
      stages[down?key.slice(5):key]=down?-1:1;
    }
    layers.begin();
    try{
      drawForest();
      layers.save();
      const count=ailments?0:[].concat(kind).length;
      const poses=moveAnchors[id][1].slice(0,4);
      const height=Math.max(...poses.map(g=>g[3]-g[1]))+8+Math.ceil(count/4)*7;
      const zoom=ailments?2:Math.min(2,108/height);
      layers.translate(160,ailments?103:117);layers.scale(zoom,zoom);layers.translate(-160,-103);
      const actor={key:'S',id,x:160,y:103,face:1,hp:100,cleanHud:true,mark:'',stages};
      if(ailments&&kind==='poison'&&time>=400){
        actor.poisonUntil=3000;
        const ticks=Math.min(2,Math.floor((time-400)/900));
        actor.hp-=ticks*9;
        if(ticks)actor.poisonTickAt=400+ticks*900;
      }
      if(ailments&&active&&kind==='sleep')actor.frame=28+Math.floor(time/300)%4;
      drawActor(actor,time);
      if(ailments&&active&&kind!=='poison')drawAilment(kind,actor,time-400);
      layers.restore();
    }finally{layers.end();}
  }
  return {compile,render,clear:layers.clear,previewBoost,onLoad(fn){redraw=fn;}};
}
