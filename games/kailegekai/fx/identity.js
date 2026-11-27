/* Character-led effect language. Palettes and motifs follow the supplied 38-family artwork.
   This module draws effects only; it never creates or changes card illustrations. */
(() => {
  'use strict';
  const rows = [
    ['hitGold','coin-scarab','拾金甲','coin','#df9d29','#ffe79b','#8b286e','#68412c'],
    ['rare','gem-magpie','晶喙雀','crystal','#9482bf','#f2e2ff','#d8ad57','#313652'],
    ['openingGold','gold-puffer','鼓金豚','coin','#edb449','#fff0c6','#5b9b92','#9c6037'],
    ['pokemon','bloom-fawn','芽香鹿','petal','#99b56c','#f6e7be','#e6a39a','#546749'],
    ['triple','triple-mantis','三锋螳','leaf','#98bc49','#fff0cb','#557c38','#2d4936'],
    ['hitEnergy','spark-lamprey','吸电鳗','spark','#8d65a5','#d4f4e2','#5db8b2','#49334f'],
    ['idleRecharge','charge-gecko','蓄电蜥','spark','#4366bd','#b9e9e2','#edbb45','#283d76'],
    ['idleDamage','ambush-snail','伏壳蜗','shell','#d0a166','#ffe0aa','#7a8c4c','#555e3a'],
    ['laser','prism-ray','棱光鳐','crystal','#a697d8','#f7efff','#8ed8db','#c85e92'],
    ['randomSlash','blink-fox','闪爪狐','blade','#cf7051','#ffe3b9','#746079','#44354f'],
    ['mirror','mirror-owl','镜羽鸮','feather','#d7c49c','#fff0cf','#8372ad','#40394e'],
    ['idleHaste','clock-tortoise','滴答龟','hourglass','#b78e51','#f8dda0','#83a68b','#586147'],
    ['flame','fire-anteater','火鼻兽','flame','#d5684c','#fff0c5','#f4b442','#793c45'],
    ['daggers','corner-bat','角翼蝠','feather','#79659b','#fff0cf','#e0ac82','#3a3558'],
    ['critRate','pin-hornet','针瞳蜂','blade','#d5a439','#fff0bf','#70b6a4','#55423a'],
    ['critDamage','hammer-rhino','锤角犀','stone','#9296a5','#ebe2cb','#bb7852','#555461'],
    ['slow','drowsy-jelly','困泡水母','drop','#a88da8','#f0d9e2','#a4b7db','#665879'],
    ['freeze','polar-whale','雪息鲸','crystal','#83c4d0','#e2f5e4','#7296ba','#303e63'],
    ['emptySlash','nova-hedgehog','火星刺球','star','#db8a43','#fff0ae','#b75b46','#46383a'],
    ['smallBattery','spark-shrew','闪囊鼩','spark','#e1bb4f','#fff0c6','#76b9ad','#75563c'],
    ['comboDamage','drum-centipede','拍节虫','shell','#b9564b','#ffe5b7','#e59461','#683e43'],
    ['burn','ember-newt','烬尾螈','flame','#cb694e','#ffe4a6','#e9a455','#4f3839'],
    ['killTime','hourglass-moth','砂时蛾','hourglass','#c4a66b','#fff0ce','#78968a','#73664f'],
    ['infinite','astral-lion','眠星猫','star','#c0a2cd','#fff1c9','#ebc56f','#6b537b'],
    ['overdrive','furnace-bull','炉角牛','flame','#b75349','#ffd98e','#df9c38','#51373d'],
    ['bossDamage','titan-badger','裂岩獾','blade','#8b9dbc','#f5e5c8','#d4ad65','#454047'],
    ['shadow','echo-cuttlefish','影墨乌贼','ink','#ac91bc','#e3e0f4','#a5d6d8','#493a67'],
    ['poison','venom-viper','毒芽蛇','venom','#8caa46','#eee0a7','#c34d83','#394d36'],
    ['frostRing','frost-seal','霜晶海豹','crystal','#96cfdf','#ecf8f2','#c0b9e8','#344d79'],
    ['wide','spade-crab','铲钳蟹','blade','#d88c48','#fff0ca','#62a2a4','#77513c'],
    ['longTrail','ribbon-spider','绸尾蛛','ribbon','#d47e86','#fff0d4','#8888b4','#3e3a63'],
    ['reverse','reverse-raccoon','倒尾狸','blade','#d77d7b','#fff0cd','#9c8a99','#483c4e'],
    ['silk','silk-moth','绒丝蚕','ribbon','#e7bacb','#fff4e5','#b8b5cb','#594558'],
    ['jump','spring-hopper','弹腿蚱','leaf','#89a064','#f7e4b5','#b47b4a','#4c5941'],
    ['katana','sheath-ferret','鞘尾鼬','blade','#a47d62','#f8e7c4','#7c8fa2','#4b4145'],
    ['finisher','reaper-crow','暮刃鸦','moon','#8c7b9a','#eee2c4','#ba6368','#3d3347'],
    ['marks','rune-frog','点印蛙','mark','#d96755','#ffedbc','#e9b745','#643b3a'],
    ['snake','apple-snake','果芯蛇','apple','#a2b84c','#f6e6b3','#e27668','#495339']
  ];
  const profiles=rows.map(([effectId,familyId,name,motif,base,light,accent,shadow],effectNumber)=>Object.freeze({effectId,familyId,name,motif,effectNumber,colors:Object.freeze({ink:'#302532',base,light,accent,shadow})}));
  const byEffect=new Map(profiles.map(p=>[p.effectId,p])),byFamily=new Map(profiles.map(p=>[p.familyId,p]));
  const neutral=Object.freeze({familyId:null,effectId:null,name:'',effectNumber:-1,motif:'spark',colors:Object.freeze({ink:'#302532',base:'#b7a58a',light:'#f7e7c8',accent:'#d8bd82',shadow:'#625060'})});
  const legacy=['triple','hitGold','frostRing','rare','flame','idleRecharge'];
  function get(input){
    const model=input&&typeof input==='object'?input:{id:input};
    let key=model.familyId||model.effectId||model.id,profile=byFamily.get(key)||byEffect.get(key);
    if(!profile&&typeof key==='string'&&/^legacy-[0-5]$/.test(key))profile=byEffect.get(legacy[Number(key.at(-1))]);
    const family=profile&&(globalThis.KaikaEvolutionCatalog||globalThis.window?.KaikaEvolutionCatalog)?.families.find(f=>f.id===profile.familyId)||null;
    const stage=Math.max(0,Math.min(2,Math.floor(Number(model.stage)||0)));
    return {...(profile||neutral),stage,family};
  }
  const family=input=>get(input).family;
  function art(input,stage){
    const profile=get(input),f=profile.family;if(!f)return null;stage=Math.max(0,Math.min(2,Math.floor(Number(stage??profile.stage)||0)));
    return {familyId:f.id,art:f.art,artFrame:f.artFrames[stage],artFrames:f.artFrames,artFit:[[300,280],[365,330],[435,370]][stage],name:f.forms[stage].name,stage};
  }
  function drawGlyph(ctx,motif,x,y,size,colors=neutral.colors,angle=0){
    if(size<1)return;
    const c=colors;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);ctx.scale(size/10,size/10);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=1.5;ctx.strokeStyle=c.ink;ctx.fillStyle=c.base;
    const poly=points=>{ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.fill();ctx.stroke();};
    if(motif==='coin'){
      ctx.beginPath();ctx.ellipse(0,0,4,5,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=c.light;ctx.fillRect(-2,-3,1.4,3);ctx.strokeStyle=c.shadow;ctx.lineWidth=1;ctx.strokeRect(-1,-1.5,2,3);
    }else if(motif==='leaf'||motif==='feather'){
      poly([[-5,3],[-3,-2],[1,-4],[5,-4],[3,1],[-1,4]]);ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,2);ctx.lineTo(3,-2);ctx.stroke();
    }else if(motif==='crystal'){
      poly([[0,-6],[4,-2],[3,3],[0,5],[-4,1],[-3,-3]]);ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(-2,0);ctx.lineTo(0,4);ctx.lineTo(1,-1);ctx.closePath();ctx.fill();ctx.strokeStyle=c.accent;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(2,1);ctx.stroke();
    }else if(motif==='flame'){
      ctx.beginPath();ctx.moveTo(-3,4);ctx.quadraticCurveTo(-7,0,-2,-4);ctx.lineTo(-2,-1);ctx.lineTo(2,-6);ctx.quadraticCurveTo(2,-2,4,0);ctx.quadraticCurveTo(6,5,0,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(-1,4);ctx.quadraticCurveTo(-3,2,1,-1);ctx.quadraticCurveTo(0,2,2,4);ctx.closePath();ctx.fill();
    }else if(['venom','drop','ink'].includes(motif)){
      ctx.beginPath();ctx.moveTo(0,-6);ctx.bezierCurveTo(0,-2,5,-1,4,3);ctx.bezierCurveTo(3,7,-4,6,-4,2);ctx.quadraticCurveTo(-5,-1,0,-6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=motif==='venom'?c.accent:c.light;ctx.beginPath();ctx.ellipse(-1,1,1,2,.3,0,Math.PI*2);ctx.fill();
    }else if(motif==='ribbon'){
      ctx.beginPath();ctx.moveTo(-6,2);ctx.bezierCurveTo(-2,-7,2,6,6,-3);ctx.lineTo(5,0);ctx.bezierCurveTo(1,8,-2,-4,-5,5);ctx.closePath();ctx.fillStyle=c.light;ctx.fill();ctx.stroke();ctx.strokeStyle=c.base;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-4,2);ctx.bezierCurveTo(0,-2,1,4,4,0);ctx.stroke();
    }else if(motif==='moon'){
      ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(4,-5);ctx.bezierCurveTo(-7,-5,-7,7,4,5);ctx.bezierCurveTo(-1,2,-1,-2,4,-5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=c.accent;ctx.fillRect(2,2,1.5,1.5);
    }else if(motif==='star'){
      const points=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.2:5.5;points.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(points);ctx.fillStyle=c.light;ctx.fillRect(-1,-2,2,3);
    }else if(motif==='spark'){
      ctx.fillStyle=c.accent;poly([[-1,-6],[4,-6],[1,-1],[5,-1],[-3,6],[-1,1],[-5,1]]);ctx.strokeStyle=c.light;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(-1,-1);ctx.stroke();
    }else if(motif==='blade'){
      poly([[-5,4],[-2,0],[2,-4],[6,-5],[3,0],[0,3]]);ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(-4,3);ctx.lineTo(4,-4);ctx.lineTo(0,1);ctx.closePath();ctx.fill();
    }else if(motif==='hourglass'){
      poly([[-4,-5],[4,-5],[2,-1],[0,0],[2,1],[4,5],[-4,5],[-2,1],[0,0],[-2,-1]]);ctx.fillStyle=c.light;ctx.fillRect(-2,-3,4,1);ctx.fillStyle=c.accent;ctx.fillRect(-2,3,4,1);
    }else if(motif==='apple'){
      ctx.beginPath();ctx.moveTo(0,-3);ctx.bezierCurveTo(-6,-6,-7,3,-3,5);ctx.quadraticCurveTo(0,6,3,5);ctx.bezierCurveTo(7,2,5,-6,0,-3);ctx.closePath();ctx.fillStyle=c.accent;ctx.fill();ctx.stroke();ctx.strokeStyle=c.shadow;ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(1,-6);ctx.stroke();ctx.fillStyle=c.base;poly([[1,-5],[5,-6],[4,-3]]);ctx.fillStyle=c.light;ctx.fillRect(-3,-1,1.5,2);
    }else if(motif==='petal'){
      poly([[0,5],[-4,0],[-3,-4],[0,-2],[3,-4],[4,0]]);ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,-1);ctx.stroke();
    }else if(motif==='shell'||motif==='stone'){
      poly([[-5,-2],[-1,-5],[4,-3],[5,2],[1,5],[-4,3]]);ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(-4,-1);ctx.lineTo(-1,-4);ctx.lineTo(2,-2);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
    }else if(motif==='mark'){
      ctx.fillStyle=c.accent;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=c.ink;ctx.fillRect(-2,-2,4,4);ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,3.5,-Math.PI,-Math.PI/2);ctx.stroke();
    }else {
      const points=[];for(let i=0;i<8;i++){const angle=-Math.PI/2+i*Math.PI/4,r=i%2?1.7:5;points.push([Math.cos(angle)*r,Math.sin(angle)*r]);}poly(points);ctx.fillStyle=c.light;ctx.fillRect(-.7,-2,1.4,3);
    }
    ctx.restore();
  }
  function drawSweep(ctx,a,b,width,profile,phase=1,kind='blade',clock,options={}){
    const c=profile.colors,len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1)return;
    const alpha=ctx.globalAlpha,t=Number.isFinite(clock)?clock:(1-phase)*.6;
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));ctx.lineJoin='round';ctx.lineCap='round';
    const stroke=(color,size,opacity,bend=0)=>{ctx.globalAlpha=alpha*opacity;ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.50,-bend,len,0);ctx.stroke();};
    if(options.halfWidth>0&&kind!=='flame'){stroke(c.base,Math.max(1,options.halfWidth*2),.12);ctx.globalAlpha=alpha*.22;ctx.strokeStyle=c.base;ctx.lineWidth=.8;ctx.beginPath();for(const side of[-1,1]){ctx.moveTo(0,side*options.halfWidth);ctx.lineTo(len,side*options.halfWidth);}ctx.stroke();}
    if(kind==='flame'){
      const halfWidth=options.halfWidth??Math.max(12,width);
      if(globalThis.PackStatusFX?.drawJet)PackStatusFX.drawJet(ctx,len,halfWidth,options.reduced?.55:phase);
      else{ctx.globalAlpha=alpha*.45;ctx.fillStyle=c.base;ctx.fillRect(0,-halfWidth,len,halfWidth*2);}
    }else if(kind==='laser'){
      stroke(c.base,Math.max(12,width*1.6),.09);stroke(c.base,6,.33);stroke(c.accent,3,.85);stroke(c.light,1.15,1);
      ctx.strokeStyle=c.light;ctx.lineWidth=1.3;ctx.globalAlpha=alpha*.8;ctx.beginPath();for(let i=0;i<4;i++){const x=((t*240+i*len*.25)%(len+24))-24;if(x+20>0&&x<len){ctx.moveTo(Math.max(0,x),0);ctx.lineTo(Math.min(len,x+20),0);}}ctx.stroke();
      ctx.globalAlpha=alpha*.65;ctx.strokeStyle=c.accent;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,5+Math.sin(t*18),-.9,.9);ctx.stroke();
    }else if(kind==='projectile'){
      const shadow=profile.effectId==='shadow';stroke(c.base,2,shadow?.25:.5);stroke(shadow?c.accent:c.light,.8,shadow?.42:.9);
    }else if(kind==='ribbon'){
      const bend=Math.min(14,len*.055);ctx.globalAlpha=alpha*.42;ctx.strokeStyle=c.shadow;ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(len*.3,-bend,len*.7,bend,len,0);ctx.stroke();
      for(const offset of[-.65,.65]){ctx.globalAlpha=alpha*.88;ctx.strokeStyle=c.base;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(0,offset);ctx.bezierCurveTo(len*.3,-bend+offset,len*.7,bend+offset,len,offset);ctx.stroke();}
      stroke(c.light,1,.95);const q=(t*.7)%1,x=len*q;ctx.globalAlpha=alpha;ctx.fillStyle=c.light;ctx.fillRect(x-2,-1,4,2);
    }else if(['mirror','reverse','katana','finisher','emptySlash','randomSlash'].includes(profile.effectId)){
      const id=profile.effectId,bend=Math.min(id==='finisher'?26:id==='emptySlash'?32:10,len*.10),heavy=id==='finisher'||id==='emptySlash';
      if(id==='mirror'){stroke(c.accent,6,.22,-bend);ctx.globalAlpha=alpha*.85;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,-bend-3.5,len,0);ctx.quadraticCurveTo(len*.5,0,0,0);ctx.fill();ctx.save();ctx.translate(0,3);stroke(c.accent,1.4,.5,bend);ctx.restore();stroke(c.light,1.5,.98);}
      else if(id==='reverse'){stroke(c.shadow,7,.30,-bend);ctx.globalAlpha=alpha*.85;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,0,len,0);ctx.quadraticCurveTo(len*.5,bend+3.5,0,0);ctx.fill();stroke(c.light,1.1,.9);}
      else if(id==='katana'){const power=clamp01(((options.strength||1)-1)/2);stroke(c.shadow,8+power*5,.24);stroke(c.base,3+power*2,.82);stroke(c.light,1.3+power*.5,1);ctx.globalAlpha=alpha*.65;ctx.strokeStyle=c.light;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(len*.78,-5-power*2);ctx.lineTo(len*.96,-2);ctx.stroke();}
      else if(heavy){
        const reaper=id==='finisher',peak=clamp01((phase-.28)/.72),depth=reaper?(phase>.35?12+15*peak:4*phase/.35):14,curve=reaper?Math.min(24,len*.22):bend;
        const wing=outer=>{ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.44,-outer*2,len,0);ctx.quadraticCurveTo(len*.56,0,0,0);ctx.closePath();ctx.fill();};
        ctx.globalAlpha=alpha*(reaper?.78:.40);ctx.fillStyle=c.shadow;wing(depth);ctx.globalAlpha=alpha*(reaper?.76:.50);ctx.fillStyle=c.base;wing(depth*.70);stroke(c.accent,reaper?2.4:3,.45,depth*.8);stroke(c.light,reaper?1.8:1.6,.98);
      }
      else{stroke(c.shadow,5,.20,bend);stroke(c.base,2.7,.90);stroke(c.light,.9,.95);ctx.save();ctx.translate(len*.15,4);stroke(c.accent,.8,.40,-bend*.4);ctx.restore();}
    }else{
      const shadow=kind==='shadow',claw=profile.effectId==='triple',bend=Math.min(claw?14:9,len*(claw?.05:.028)),thick=shadow?3:Math.max(2,Math.min(8,width*.38));
      if(shadow){for(const offset of[-4,4]){ctx.save();ctx.translate(-5*(1-phase),offset*(1-phase));stroke(c.base,5,.12,bend);ctx.restore();}}
      stroke(c.base,thick*3,shadow?.10:.12,bend);
      ctx.globalAlpha=alpha*(shadow?.38:.78);ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,-bend-thick,len,0);ctx.quadraticCurveTo(len*.5,-bend+thick*.55,0,0);ctx.fill();
      stroke(shadow?c.accent:c.light,shadow?1:1.25,shadow?.38:.96);
    }
    ctx.restore();
  }
  // Combat materials use the family palette without repeating inventory icons in the arena.
  const tau=Math.PI*2,clamp01=v=>Math.max(0,Math.min(1,v));
  function drawParticle(ctx,v,point,profile){
    const c=profile.colors,id=profile.effectId,p=clamp01(v.life/v.max),age=1-p,size=(v.glyphSize||8)*.45;
    ctx.save();ctx.translate(point.x,point.y);ctx.globalAlpha*=Math.min(1,p*2)*Math.min(1,age*12+.3);ctx.lineCap='round';
    if(v.kind==='gold'&&['hitGold','openingGold'].includes(id)){
      const turn=.28+.72*Math.abs(Math.cos((v.rotation||0)+age*5));ctx.rotate((v.rotation||0)*.12);ctx.scale(turn,1);ctx.fillStyle=c.shadow;ctx.beginPath();ctx.ellipse(1,1,size*.70,size*.88,0,0,tau);ctx.fill();ctx.fillStyle=c.base;ctx.beginPath();ctx.ellipse(0,0,size*.70,size*.88,0,0,tau);ctx.fill();ctx.strokeStyle=c.light;ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(0,0,size*.43,size*.62,0,-2.9,-.65);ctx.stroke();ctx.fillStyle=c.accent;ctx.fillRect(-.5,-size*.28,1,size*.60);
    }else if(id==='infinite'){
      const r=.85+size*.13;ctx.globalAlpha*=.7;ctx.fillStyle=c.accent;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();ctx.fillStyle=c.light;ctx.fillRect(-.4,-.7,.9,.9);
    }else if(id==='finisher'){
      ctx.rotate(v.rotation||0);ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-3,2);ctx.lineTo(-1,-3);ctx.lineTo(3,-2);ctx.lineTo(1,1);ctx.closePath();ctx.fill();ctx.strokeStyle=c.light;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-1,-3);ctx.lineTo(1,-1);ctx.stroke();
    }else if(id==='killTime'){
      ctx.rotate(-.7+age*1.2);ctx.fillStyle=c.base;ctx.fillRect(-1,-2,2,4);ctx.fillStyle=c.light;ctx.fillRect(-1,-2,1,1);ctx.globalAlpha*=.35;ctx.fillRect(-.5,3,1,5);
    }else if(v.kind==='poison'){
      const r=Math.max(1.5,size*(.55+age*.35));ctx.globalAlpha*=.65;ctx.strokeStyle=c.base;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();ctx.globalAlpha*=.7;ctx.fillStyle=c.accent;ctx.fillRect(-r*.4,-r*.6,1,1);
    }else if(v.kind==='shadow'){
      ctx.rotate(v.rotation||0);ctx.fillStyle=c.shadow;ctx.beginPath();ctx.ellipse(0,0,size*.6,size*(1-age*.4),0,0,tau);ctx.fill();ctx.globalAlpha*=.5;ctx.fillStyle=c.accent;ctx.fillRect(-1,-size*.4,1.5,2);
    }else if(v.kind==='ice'||id==='critDamage'){
      ctx.rotate(v.rotation||0);const r=Math.min(5,size);ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-r*.5,0);ctx.lineTo(0,-r);ctx.lineTo(r*.6,0);ctx.lineTo(0,r*.7);ctx.closePath();ctx.fill();ctx.fillStyle=c.light;ctx.beginPath();ctx.moveTo(-r*.5,0);ctx.lineTo(0,-r);ctx.lineTo(0,r*.2);ctx.fill();
    }else if(v.kind==='fire'){
      ctx.rotate(v.rotation||0);ctx.fillStyle=c.accent;ctx.fillRect(-1,-2,2,4);ctx.fillStyle=c.light;ctx.fillRect(-.5,-2,1,1.5);
    }else{
      const angle=v.to?Math.atan2(v.to.y-point.y,v.to.x-point.x):Math.atan2(v.vy,v.vx),length=Math.min(11,Math.max(3,Math.hypot(v.vx,v.vy)*.055));ctx.rotate(angle);ctx.strokeStyle=c.base;ctx.lineWidth=id==='critRate'?1.5:2;ctx.beginPath();ctx.moveTo(-length,0);ctx.quadraticCurveTo(-length*.4,-1.8,1,0);ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-length*.5,-.4);ctx.lineTo(1,0);ctx.stroke();
    }ctx.restore();
  }
  function drawPulse(ctx,point,maxRadius,profile,phase,reduced=false){
    const c=profile.colors,id=profile.effectId,age=reduced?.5:1-clamp01(phase),visualPhase=reduced?.5:phase,ease=reduced?1:1-(1-age)**2,r=maxRadius*ease,alpha=ctx.globalAlpha;
    ctx.save();ctx.translate(point.x,point.y);ctx.lineCap='round';
    const arc=(radius,start,end,color,width,opacity,sy=1)=>{ctx.globalAlpha=alpha*opacity;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(0,0,Math.max(.1,radius),Math.max(.1,radius*sy),0,start,end);ctx.stroke();};
    if(id==='slow'){
      for(let i=0;i<3;i++){const radius=r*(1-i*.085);arc(radius,.08,Math.PI-.08,i?c.base:c.light,i?1:1.5,(1-i*.22)*.65,.72);arc(radius,Math.PI+.08,tau-.08,c.accent,.7,.35,.72);}
    }else if(id==='frostRing'||id==='freeze'){
      arc(r,.08,Math.PI*.90,c.light,1.5,.85);arc(r,Math.PI*1.08,Math.PI*1.92,c.base,3,.3);arc(r*.97,Math.PI*.3,Math.PI*1.3,c.accent,.8,.55);
      ctx.globalAlpha=alpha*.85;ctx.strokeStyle=c.light;ctx.lineWidth=.85;ctx.beginPath();for(let i=0;i<(reduced?9:17);i++){const a=i*2.39996,len=(5+Math.sin(i*7.1)*3)*Math.sin(age*Math.PI),x=Math.cos(a)*r,y=Math.sin(a)*r;ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a-.18)*len,y+Math.sin(a-.18)*len);ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+.4)*len*.6,y+Math.sin(a+.4)*len*.6);}ctx.stroke();
    }else if(id==='idleDamage'){
      arc(r,0,tau,c.shadow,4,.20,.55);arc(r,0,Math.PI*.87,c.light,1.1,.85,.55);arc(r*.65,Math.PI,Math.PI*1.9,c.base,1,.55,.55);
    }else if(id==='infinite'){
      for(let i=0;i<2;i++){ctx.save();ctx.rotate(i*Math.PI-.3);ctx.globalAlpha=alpha*.4;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-r*.7,r*.20);ctx.bezierCurveTo(-r*.35,-r*.15,r*.35,-r*.42,r*.8,-r*.04);ctx.bezierCurveTo(r*.2,-r*.2,-r*.15,-r*.05,-r*.7,r*.2);ctx.fill();ctx.globalAlpha=alpha*.85;ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*.6,r*.15);ctx.bezierCurveTo(-r*.2,-r*.1,r*.3,-r*.35,r*.8,-r*.04);ctx.stroke();ctx.restore();}
    }else{
      const marks=id==='marks';arc(r,.18,2.3,c.base,marks?5:2,.24);arc(r,3.3,5.9,c.light,1.3,.8);arc(r*.88,1.5,3.1,c.accent,.8,.5);
      if(marks){ctx.strokeStyle=c.accent;ctx.globalAlpha=alpha*.9;ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<9;i++){const a=i*2.39996;ctx.moveTo(Math.cos(a)*r*.65,Math.sin(a)*r*.65);ctx.lineTo(Math.cos(a)*(r+7*visualPhase),Math.sin(a)*(r+7*visualPhase));}ctx.stroke();}
    }ctx.restore();
  }
  function drawField(ctx,view,profile,phase,reduced=false){
    const c=profile.colors,id=profile.effectId,p=clamp01(phase),a=1-p,alpha=ctx.globalAlpha;
    ctx.save();ctx.globalAlpha=alpha*p*(reduced?.025:.045);ctx.fillStyle=c.base;ctx.fillRect(0,0,view.w,view.h);
    if(id==='freeze'){ctx.globalAlpha=alpha*p*.70;ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<(reduced?8:18);i++){const x=(i*.618033%1)*view.w,top=i%2===0,y=top?0:view.h,d=top?1:-1,len=(12+i%4*5)*(reduced?.65:Math.sin(a*Math.PI));ctx.moveTo(x,y);ctx.lineTo(x+4,y+d*len*.6);ctx.lineTo(x-3,y+d*len);ctx.moveTo(x+4,y+d*len*.6);ctx.lineTo(x+9,y+d*len*.7);}ctx.stroke();}ctx.restore();
  }
  function drawBladeAura(ctx,point,options,time=0,reduced=false){
    const t=reduced?0:time,alpha=ctx.globalAlpha;ctx.save();ctx.translate(point.x,point.y);ctx.lineCap='round';
    const sweep=(id,r,start,length,width,opacity,sy=1)=>{const c=get(id).colors;ctx.strokeStyle=c.base;ctx.lineWidth=width;ctx.globalAlpha=alpha*opacity;ctx.beginPath();ctx.ellipse(0,0,r,r*sy,0,start,start+length);ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.7;ctx.globalAlpha=alpha*opacity*.85;ctx.beginPath();ctx.ellipse(0,0,r,r*sy,0,start+.1,start+length*.85);ctx.stroke();};
    const charging=options.charge>0,weaponReady=['katana','finisher'].includes(options.weapon)&&options.ready===true&&!options.exhausted,primary=options.infinite||charging||weaponReady;
    if(options.infinite&&!options.bladeCursor){const c=get('infinite').colors;for(let i=0;i<2;i++){ctx.save();ctx.rotate(t*.65+i*Math.PI);ctx.globalAlpha=alpha*.38;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-25,8);ctx.bezierCurveTo(-9,3,-8,-23,14,-10);ctx.bezierCurveTo(-1,-15,-5,6,-25,8);ctx.fill();ctx.globalAlpha=alpha*.88;ctx.strokeStyle=c.light;ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-21,6);ctx.bezierCurveTo(-8,0,-4,-19,14,-10);ctx.stroke();ctx.restore();}}
    else if(charging){const q=clamp01(options.charge),c=get('infinite').colors;for(let i=0;i<2;i++){ctx.save();ctx.rotate(i*Math.PI+t*.35);ctx.globalAlpha=alpha*(.30+q*.5);ctx.strokeStyle=c.base;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-28+q*5,10);ctx.bezierCurveTo(-30,-7,-13,-23,-14,-13-q*4);ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(-22,-11);ctx.quadraticCurveTo(-13,-23,-14,-13-q*4);ctx.stroke();ctx.restore();}}
    if(options.recharge&&!options.infinite){const c=get(options.small?'smallBattery':'idleRecharge').colors;for(let i=0;i<(primary?1:3);i++){const q=reduced?.55:(t*.8+i/3)%1,a=i*2.39996+t*.2,r=30-q*14;ctx.globalAlpha=alpha*Math.sin(q*Math.PI)*(primary?.40:.8);ctx.strokeStyle=c.base;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(Math.cos(a)*(r+5),Math.sin(a)*(r+5));ctx.quadraticCurveTo(Math.cos(a+.18)*r,Math.sin(a+.18)*r,Math.cos(a)*(r-3),Math.sin(a)*(r-3));ctx.stroke();ctx.fillStyle=c.light;ctx.fillRect(Math.cos(a)*(r-3)-.9,Math.sin(a)*(r-3)-.9,1.8,1.8);}}
    if(options.haste&&!primary)sweep('idleHaste',29,t*1.7,.35,.9,.55,.65);
    if(options.overdrive){const c=get('overdrive').colors;ctx.strokeStyle=c.base;ctx.globalAlpha=alpha*(primary?.22:.7);ctx.lineWidth=1.4;ctx.beginPath();for(const side of[-1,1]){ctx.moveTo(side*14,8);ctx.quadraticCurveTo(side*(20+Math.sin(t*6)*2),-3,side*13,-18);}ctx.stroke();}
    if(options.combo>0&&!primary&&!options.overdrive){const q=clamp01(options.combo);sweep('comboDamage',18,Math.PI*.2,Math.PI*q*.9,1.5,.35+q*.45,.7);}
    if(options.weapon==='katana'&&weaponReady&&!options.weaponFx&&!options.infinite&&!charging){const c=get('katana').colors,q=clamp01(options.wait);ctx.rotate(-.65);ctx.globalAlpha=alpha*(.25+q*.65);ctx.strokeStyle=c.base;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-25,-3);ctx.lineTo(-14,-3);ctx.moveTo(14,3);ctx.lineTo(25,3);ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-25,-4);ctx.lineTo(-14-q*5,-4);ctx.stroke();}
    if(options.weapon==='finisher'&&weaponReady&&!options.weaponFx&&!options.infinite&&!charging){const c=get('finisher').colors;ctx.globalAlpha=alpha*.65;ctx.strokeStyle=c.base;ctx.lineWidth=1.7;ctx.beginPath();for(const side of[-1,1]){ctx.moveTo(side*17,10);ctx.quadraticCurveTo(side*28,-1,side*20,-12);ctx.lineTo(side*14,-8);}ctx.stroke();ctx.strokeStyle=c.light;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(20,-12);ctx.lineTo(14,-8);ctx.stroke();}
    ctx.restore();
  }
  function drawTrail(ctx,points,profile,{snake=false,time=0,reduced=false,head:showHead=true,blade={}}={}){
    if(points.length<2)return;const c=profile.colors,alpha=ctx.globalAlpha,groups=[];let group=[];
    for(const p of points){if(p.break&&group.length){groups.push(group);group=[];}group.push(p);}if(group.length)groups.push(group);
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    for(const list of groups){if(list.length<2)continue;const shape=list.map((p,i)=>{const a=list[Math.max(0,i-1)],b=list[Math.min(list.length-1,i+1)],len=Math.hypot(b.x-a.x,b.y-a.y)||1,q=i/(list.length-1);return{x:p.x,y:p.y,nx:-(b.y-a.y)/len,ny:(b.x-a.x)/len,w:snake?1+4*Math.sqrt(q):.6+2*q};});
      // One union fill per colour: quads and round joints cannot pinch at a reversal,
      // and overlapping segments do not repeatedly darken the body.
      const ribbon=(scale,offset,color,opacity)=>{ctx.globalAlpha=alpha*opacity;ctx.fillStyle=color;ctx.beginPath();for(let i=1;i<shape.length;i++){const a=shape[i-1],b=shape[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<.05)continue;const nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len,aw=a.w*scale,bw=b.w*scale;ctx.moveTo(a.x+nx*(aw+offset),a.y+ny*(aw+offset));ctx.lineTo(a.x+nx*(-aw+offset),a.y+ny*(-aw+offset));ctx.lineTo(b.x+nx*(-bw+offset),b.y+ny*(-bw+offset));ctx.lineTo(b.x+nx*(bw+offset),b.y+ny*(bw+offset));ctx.closePath();}for(const p of shape){const x=p.x+p.nx*offset,y=p.y+p.ny*offset,r=p.w*scale;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau);}ctx.fill();};
      ribbon(1.18,0,c.shadow,.78);ribbon(.88,0,c.base,.88);ribbon(snake?.26:.22,snake?1.4:-.5,snake?c.light:c.light,snake?.55:.80);
      if(snake){let carried=0,count=0;ctx.strokeStyle=c.shadow;ctx.lineWidth=.8;ctx.globalAlpha=alpha*.45;ctx.beginPath();for(let i=1;i<shape.length&&count<30;i++){const a=shape[i-1],p=shape[i];carried+=Math.hypot(p.x-a.x,p.y-a.y);if(carried<13)continue;carried%=13;count++;ctx.moveTo(p.x+p.nx*p.w*.6,p.y+p.ny*p.w*.6);ctx.lineTo(p.x-p.nx*p.w*.3,p.y-p.ny*p.w*.3);}ctx.stroke();}
      else{const p=shape[Math.floor(((reduced?.6:time*.22)%1)*(shape.length-1))];ctx.globalAlpha=alpha*.9;ctx.fillStyle=c.light;ctx.fillRect(p.x-1,p.y-1,2,2);}
    }
    const last=groups.at(-1);
    if(snake&&showHead&&last?.length>1){const head=last.at(-1),prev=last.at(-2);drawWeapon(ctx,head,'snake',{...blade,angle:Number.isFinite(blade.angle)?blade.angle:Math.atan2(head.y-prev.y,head.x-prev.x),reduced,time});}
    ctx.restore();
  }
  function drawFruit(ctx,point,profile,time=0,reduced=false){
    const c=profile.colors,y=reduced?0:Math.sin(time*2)*1.5;ctx.save();ctx.translate(Math.round(point.x),Math.round(point.y+y));ctx.globalAlpha*=.98;ctx.fillStyle=c.shadow;ctx.fillRect(-5,-4,10,10);ctx.fillRect(-7,-2,14,6);ctx.fillRect(-3,6,6,1);ctx.fillStyle=c.accent;ctx.fillRect(-5,-3,10,8);ctx.fillRect(-6,-1,12,4);ctx.fillStyle='#f3b08c';ctx.fillRect(-4,-2,3,5);ctx.fillStyle=c.light;ctx.fillRect(-4,-2,2,2);ctx.fillStyle=c.shadow;ctx.fillRect(0,-7,1.5,5);ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(1,-6);ctx.quadraticCurveTo(6,-11,7,-7);ctx.quadraticCurveTo(4,-4,1,-6);ctx.fill();ctx.restore();
  }
  const dockPoint=(x,y,inward=1,recoil=0)=>({x:x+inward*(36-recoil*5),y});
  function drawDock(ctx,x,y,profile,inward=1,recoil=0,options={}){
    ctx.save();const state=bladeState({energy:1,...options,weapon:'jump'});globalThis.KaikaWeaponFX?.drawMount(ctx,x,y,inward,recoil,state, {...options,weak:state.weak});ctx.globalAlpha*=1-recoil*.2;drawWeapon(ctx,dockPoint(x,y,inward,recoil),'jump',{energy:1,...options,angle:inward>0?0:Math.PI,scale:.65});ctx.restore();
  }
  const cardWeapons=new Set(['reverse','silk','jump','katana','finisher','snake']),weaponMaterials=new Map();
  const blendHex=(a,b,t)=>'#'+[0,2,4].map(i=>Math.round(parseInt(a.slice(i+1,i+3),16)*(1-t)+parseInt(b.slice(i+1,i+3),16)*t).toString(16).padStart(2,'0')).join('');
  function weaponMaterial(weapon,paletteId){
    const profile=get(weapon),swap=paletteId&&globalThis.KaikaShinyPalette?.has(paletteId)?paletteId:null,key=weapon+':'+(swap||'original');
    if(weaponMaterials.has(key))return weaponMaterials.get(key);
    const p={...profile.colors};
    const roles={
      reverse:{base:p.shadow,light:p.light,shadow:blendHex(p.shadow,p.ink,.25),accent:p.base,metal:p.shadow,grip:p.base,binding:p.light,secondary:p.accent},
      silk:{base:p.light,light:p.light,shadow:p.shadow,accent:p.base,metal:blendHex(p.light,p.accent,.18),grip:p.base,binding:p.accent,secondary:p.accent},
      jump:{base:p.base,light:p.light,shadow:p.shadow,accent:'#d8ba59',metal:p.base,grip:p.accent,binding:p.shadow,secondary:'#d8ba59'},
      katana:{base:'#70637d',light:p.light,shadow:p.shadow,accent:'#cfad65',metal:blendHex(p.accent,p.light,.28),grip:p.base,binding:'#cfad65',secondary:'#70637d'},
      finisher:{base:p.shadow,light:p.light,shadow:blendHex(p.shadow,p.ink,.25),accent:p.accent,metal:p.shadow,grip:p.shadow,binding:p.base,secondary:p.base},
      snake:{base:p.base,light:p.light,shadow:p.shadow,accent:p.accent,metal:p.base,grip:p.base,binding:p.shadow,secondary:blendHex(p.base,p.light,.2)}
    }[weapon];
    const colors={ink:p.ink,...roles};
    if(swap){const keys=Object.keys(colors),bytes=new Uint8ClampedArray(keys.length*4);keys.forEach((k,i)=>{const hex=colors[k];bytes.set([parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16),255],i*4);});KaikaShinyPalette.mapRGBA(bytes,swap);keys.forEach((k,i)=>colors[k]='#'+Array.from(bytes.slice(i*4,i*4+3),n=>n.toString(16).padStart(2,'0')).join(''));}
    const material={colors:Object.freeze(colors),key:profile.familyId+':'+(swap||'original'),familyId:profile.familyId};weaponMaterials.set(key,material);return material;
  }
  function bladeState(options={}){
    const energy=clamp01(Number(options.energy)||0),infinite=!!(options.infinite||options.frenzy),weak=!!options.exhausted&&!infinite;
    const mode=infinite?'infinite':options.charging?'charging':weak?'exhausted':energy<.25?'low':'normal';
    const palettes={normal:['#8edbd8','#f2ffef','#427d80'],low:['#d38a3d','#ffe1a1','#80523c'],exhausted:['#886568','#c39785','#453d43'],charging:['#5fb8d4','#d0f6ee','#376a85'],infinite:['#edb958','#fff6c9','#a56d39']};
    const [base,light,shadow]=palettes[mode];
    const signal={base,light,shadow},weapon=options.weapon||'normal',cardBound=cardWeapons.has(weapon);
    if(!cardBound)return {mode,weak,energy:infinite?1:energy,signal,cardBound:false,paletteKey:'neutral',colors:{base,light,shadow,ink:'#17252b',accent:weak?'#d48667':base}};
    const material=weaponMaterial(weapon,options.paletteId),amount=weak?.32:mode==='low'?.12:0,colors={...material.colors};
    if(amount)for(const key of['base','metal','grip','binding','secondary','light','accent'])colors[key]=blendHex(colors[key],material.colors.shadow,amount*(key==='light'?.7:1));
    return {mode,weak,energy:infinite?1:energy,signal,cardBound:true,paletteKey:material.key,familyId:material.familyId,colors};
  }
  const knifeSprites=new Map();
  function paintWeapon(ctx,point,weapon='normal',options={}){
    const profile=options.profile||get(weapon),c=profile.colors,angle=Number.isFinite(options.angle)?options.angle:-.65,scale=options.scale||1,alpha=Number.isFinite(ctx.globalAlpha)?ctx.globalAlpha:1;
    const metal={normal:['#bdced0','#f2f3df'],low:['#c5b58e','#fff0c1'],exhausted:['#7e898a','#adb8ae'],charging:['#a6cbd1','#e0faf0'],infinite:['#e5c57a','#fff8d0']}[options.mode||'normal'];const steel=c.metal||metal[0],edge=c.metal?c.light:metal[1];
    ctx.save();ctx.translate(point.x,point.y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=alpha;if(weapon==='wide')ctx.scale(1,1.45);
    const poly=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fill();},line=(points,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.stroke();},grip=(x,length=11)=>{ctx.fillStyle=c.shadow;ctx.fillRect(x-length,-2.8,length,5.6);ctx.fillStyle=c.grip||c.base;ctx.fillRect(x-length+1,-1.8,length-2,3.6);for(let i=3;i<length-1;i+=3)line([[x-i,-1.7],[x-i-1.5,1.7]],c.binding||c.accent,.9);};
    if(weapon==='reverse'){
      grip(-26,12);poly([[-28,3],[-26,-3],[-17,-6],[-12,-14],[-12,-5],[0,0],[-13,6],[-23,5]],c.shadow);poly([[-25,1],[-22,-1],[-14,-4],[-11,-10],[-10,-2],[0,0],[-13,3],[-23,3]],c.base);line([[-24,2],[-13,2],[0,0]],edge,1.2);poly([[-28,-5],[-25,-5],[-24,6],[-28,6]],c.accent);
    }else if(weapon==='silk'){
      grip(-27,10);ctx.fillStyle=c.shadow;ctx.beginPath();ctx.ellipse(-27,0,5,7,0,0,tau);ctx.fill();ctx.fillStyle=c.accent;ctx.beginPath();ctx.ellipse(-27,0,3,5,0,0,tau);ctx.fill();poly([[-25,-2],[-10,-3],[0,0],[-12,2],[-25,2]],c.secondary);poly([[-25,-1.3],[-10,-2],[0,0],[-12,1],[-25,1.4]],steel);line([[-24,.6],[-11,.4],[0,0]],edge,.8);ctx.strokeStyle=c.secondary;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-25,-5);ctx.bezierCurveTo(-16,-11,-9,5,0,0);ctx.moveTo(-26,5);ctx.bezierCurveTo(-17,10,-8,-3,0,0);ctx.stroke();line([[-29,-3],[-25,-2],[-29,0],[-25,2],[-29,3]],edge,.8);
    }else if(weapon==='jump'){
      grip(-25,8);poly([[-27,-5],[-23,-6],[-22,5],[-26,6]],c.accent);poly([[-24,-3],[-15,-6],[-3,-3],[0,0],[-14,4],[-24,3],[-19,0]],c.shadow);poly([[-22,-2],[-14,-4],[-3,-2],[0,0],[-14,2],[-22,2],[-18,0]],c.base);line([[-19,-1.5],[-8,-1],[0,0]],edge,1);
    }else if(weapon==='katana'){
      grip(-37,15);poly([[-39,-5],[-36,-5],[-35,5],[-38,5]],c.accent);poly([[-36,-2.8],[-21,-2.2],[-7,-1.2],[0,0],[-8,2],[-23,2],[-36,1.6]],c.shadow);poly([[-35,-1.9],[-21,-1.5],[-7,-.6],[0,0],[-9,1.1],[-23,1],[-35,.7]],steel);line([[-35,-2],[-21,-1.6],[-7,-.7]],c.secondary,1);line([[-35,.6],[-22,.9],[-8,.9],[0,0]],edge,1.1);line([[-48,-1.5],[-46,1],[-44,-1.5]],c.accent,.8);
    }else if(weapon==='finisher'){
      grip(-30,14);poly([[-33,-2],[-29,-5],[-25,-4],[-28,4],[-32,5]],c.secondary);ctx.fillStyle=c.shadow;ctx.beginPath();ctx.moveTo(-29,2);ctx.bezierCurveTo(-30,-20,-9,-28,0,0);ctx.bezierCurveTo(-9,-13,-18,-9,-25,5);ctx.closePath();ctx.fill();ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-27,1);ctx.bezierCurveTo(-24,-16,-8,-23,0,0);ctx.bezierCurveTo(-11,-13,-17,-7,-24,3);ctx.closePath();ctx.fill();poly([[-26,-7],[-23,-14],[-19,-17],[-22,-10]],c.secondary);poly([[-19,-15],[-14,-19],[-10,-16],[-16,-15]],c.secondary);ctx.strokeStyle=edge;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-26,2);ctx.bezierCurveTo(-19,-11,-9,-15,0,0);ctx.stroke();poly([[-29,-5],[-35,-9],[-32,-3]],c.shadow);ctx.fillStyle=c.accent;ctx.fillRect(-30,-1,2,2);
    }else if(weapon==='snake'){
      if(options.preview){ctx.strokeStyle=c.shadow;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-43,6);ctx.bezierCurveTo(-35,16,-23,-9,-12,0);ctx.stroke();ctx.strokeStyle=c.base;ctx.lineWidth=4.5;ctx.stroke();}
      ctx.fillStyle=c.shadow;ctx.beginPath();ctx.ellipse(-6,0,7.5,5.5,0,0,tau);ctx.fill();ctx.fillStyle=c.base;ctx.beginPath();ctx.ellipse(-6.1,-.4,6.8,4.4,0,0,tau);ctx.fill();poly([[-11,2],[-5,2.6],[-1,1],[-3,4],[-9,4]],c.light);ctx.fillStyle=edge;ctx.fillRect(-5,-3.4,2.6,1.5);ctx.fillRect(-5,1.9,2.6,1.5);ctx.fillStyle=c.ink;ctx.fillRect(-3.8,-3.4,1,1.5);ctx.fillRect(-3.8,1.9,1,1.5);ctx.fillStyle=c.accent;ctx.fillRect(-7,-2.8,1.7,1.6);ctx.fillRect(-7,1.8,1.7,1.6);if(!options.reduced&&Math.sin((options.time||0)*4)>.8)line([[0,0],[3,0],[4,-1]],c.accent,.8);
    }else{
      grip(-24,11);poly([[-26,-5],[-23,-5],[-22,4],[-25,4]],c.accent);poly([[-23,-3],[-10,-5],[0,0],[-13,4],[-23,3]],c.shadow);poly([[-22,-2],[-10,-3.5],[0,0],[-13,2.5],[-22,1.8]],steel);line([[-22,1.6],[-13,2.3],[0,0]],edge,1.1);
    }
    ctx.restore();
  }
  function knifeSprite(state,weapon){
    const type=['reverse','silk','jump','katana','finisher','snake','wide'].includes(weapon)?weapon:'normal',energy=Math.round(state.energy*16),key=type+':'+state.paletteKey+':'+state.mode+':'+Number(state.weak)+':'+energy;
    if(knifeSprites.has(key))return knifeSprites.get(key);
    const ox=41,oy=20,canvas=document.createElement('canvas');canvas.width=45;canvas.height=36;const ctx=canvas.getContext('2d');
    paintWeapon(ctx,{x:ox,y:oy},type,{angle:0,scale:.75,profile:{colors:state.colors},mode:state.mode,reduced:true});
    ctx.save();ctx.translate(ox,oy);ctx.scale(.75,.75);
    if(state.cardBound){const x={reverse:-35,silk:-35,jump:-31,katana:-49,finisher:-40,snake:-11}[type],size=type==='snake'?2:5,signal=state.mode==='normal'?state.colors:state.signal;ctx.fillStyle=state.colors.shadow;ctx.fillRect(x,-.7,size,1.4);ctx.fillStyle=signal.base;ctx.fillRect(x,-.6,Math.max(.8,size*energy/16),1.2);if(energy>1){ctx.fillStyle=signal.light;ctx.fillRect(x,-.6,Math.min(1.2,size*energy/16),.7);}}
    else if(type!=='snake'){ctx.fillStyle=state.colors.shadow;ctx.fillRect(-23,-1,16,1);ctx.fillStyle=state.colors.base;ctx.fillRect(-23,-1,energy,1);if(energy>1){ctx.fillStyle=state.colors.light;ctx.fillRect(-23,-1,Math.min(3,energy),.6);}}ctx.restore();
    const length=(type==='katana'?52:type==='finisher'?44:type==='snake'?14:35)*1.5,sprite={canvas,x:-ox*2,y:-oy*2,width:canvas.width*2,height:canvas.height*2,length};knifeSprites.set(key,sprite);return sprite;
  }
  function drawWeapon(ctx,point,weapon='normal',options={}){
    const state=bladeState({energy:1,...options,weapon});if(!globalThis.document?.createElement){paintWeapon(ctx,point,weapon,{...options,profile:{colors:state.colors},mode:state.mode});return;}const sprite=knifeSprite(state,weapon);ctx.save();ctx.translate(point.x,point.y);ctx.rotate(Number.isFinite(options.angle)?options.angle:-.65);ctx.scale(options.scale||1,options.scale||1);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite.canvas,sprite.x,sprite.y,sprite.width,sprite.height);ctx.restore();
  }
  function drawCursor(ctx,trail,point,options,profile,reduced=false){
    if(!point)return;
    const state=bladeState(options),c=state.colors,t=reduced?0:options.time||0,clickWeapon=['katana','finisher','jump','silk'].includes(options.weapon);
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    if(!reduced&&!clickWeapon&&trail.length>1){
      // One tapered ribbon avoids bright knots where short input segments overlap.
      const points=trail.filter((p,i)=>i===0||Math.hypot(p.x-trail[i-1].x,p.y-trail[i-1].y)>1);
      const ribbon=(scale,color,opacity)=>{
        if(points.length<2)return;const left=[],right=[];
        for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],length=Math.hypot(b.x-a.x,b.y-a.y)||1,q=Math.pow(clamp01(p.life/.17),1.8),width=(state.weak?.8:1.7)*Math.sqrt(i/Math.max(1,points.length-1))*q*scale,nx=-(b.y-a.y)/length,ny=(b.x-a.x)/length;left.push({x:p.x+nx*width,y:p.y+ny*width});right.push({x:p.x-nx*width,y:p.y-ny*width});}
        ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(left[0].x,left[0].y);for(const p of left.slice(1))ctx.lineTo(p.x,p.y);for(const p of right.reverse())ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill();
      };
      ribbon(1.8,c.base,state.weak?.16:.24);ribbon(.45,c.light,state.weak?.28:.7);
    }
    ctx.translate(point.x,point.y);ctx.rotate(Number.isFinite(point.angle)?point.angle:-Math.PI*.29);
    const sprite=knifeSprite(state,options.weapon),length=sprite.length,width=8;
    ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;if(options.weapon!=='jump'&&!(options.weapon==='snake'&&options.hasTrail))ctx.drawImage(sprite.canvas,sprite.x,sprite.y,sprite.width,sprite.height);else if(options.weapon==='jump'){ctx.fillStyle=c.light;ctx.fillRect(-1,-1,2,2);}
    if(state.mode==='charging')for(let i=0;i<2;i++){
      const q=reduced?.5:(t*.9+i/2)%1,side=i%2?1:-1;ctx.globalAlpha=.25+q*.4;ctx.fillStyle=state.signal.light;ctx.fillRect(-length*(.3+i*.35),side*(width+8*(1-q)),1.5,1.5);
    }
    if(state.mode==='infinite'){
      for(let i=0;i<2;i++){const q=reduced?.5:(t*.7+i/2)%1,x=-length*(.25+i*.45),y=(i%2?1:-1)*(width+4+q*5);ctx.globalAlpha=.3+(1-q)*.5;ctx.fillStyle=state.signal.base;ctx.fillRect(x-2,y-.6,4,1.2);ctx.fillRect(x-.6,y-2,1.2,4);}
    }
    ctx.restore();
  }
  const images=new Map(),petSources=new Map(),imageFailures=new Map();
  function retryPortraits(){
    if(globalThis.document?.hidden||globalThis.navigator?.onLine===false)return;
    for(const src of imageFailures.keys())images.delete(src);
    imageFailures.clear();
  }
  globalThis.addEventListener?.('online',retryPortraits);
  globalThis.addEventListener?.('pageshow',retryPortraits);
  globalThis.document?.addEventListener?.('visibilitychange',retryPortraits);
  async function preloadPets(save,active=()=>true){
    for(const id of [...new Set([...(save.equipped||[]),save.weapon])]){
      await new Promise(resolve=>{if(globalThis.requestIdleCallback)requestIdleCallback(resolve,{timeout:500});else setTimeout(resolve,32);});if(!active())return;
      const data=petData(save,id);if(!data)continue;const image=petImage(data.art);
      try{if(!image.complete)await new Promise((resolve,reject)=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',reject,{once:true});});await image.decode?.();if(active()&&image.naturalWidth&&globalThis.KaikaArtFrames)data.source=KaikaArtFrames.appearance(image,data.artFrame,data.artExcludeRuns||[],data.paletteId);}catch{}
    }
  }
  function petImage(src){
    let image=images.get(src);const failure=imageFailures.get(src);
    if(failure&&failure.attempts<3&&Date.now()>=failure.retryAt&&globalThis.navigator?.onLine!==false){images.delete(src);imageFailures.delete(src);image=null;}
    if(!image){
      image=new Image();image.decoding='async';images.set(src,image);
      image.onload=()=>{if(images.get(src)===image)imageFailures.delete(src);};
      image.onerror=()=>{if(images.get(src)===image)imageFailures.set(src,{attempts:(failure?.attempts||0)+1,retryAt:Date.now()+5000});};
      image.src=src;
    }
    return image;
  }
  function petData(save,effectId){
    const rules=globalThis.PackDeckRules,artwork=globalThis.PackCardArt;if(!rules||!artwork)return null;const index=rules.CARDS.findIndex(c=>c.id===effectId);if(index<0||!rules.owns(save,index))return null;
    const level=rules.ownedLevel(save,index),quality=rules.ownedQuality(save,index),shiny=!!(save.cardAppearance[index]&1),key=effectId+':'+level+':'+quality+':'+shiny;
    if(petSources.has(key)){const data=petSources.get(key);petSources.delete(key);petSources.set(key,data);return data;}
    const profile=get(index<6?{familyId:artwork.bindings[index]}:effectId),stage=Math.min(2,Math.max(0,PackEffects.stageOf(level)-1)),data=artwork.visual(profile.familyId,stage,quality,shiny);if(!data)return null;petSources.set(key,data);if(petSources.size>8)petSources.delete(petSources.keys().next().value);return data;
  }
  function drawPetWatermark(ctx,save,effectId,x,y,size){
    const data=petData(save,effectId);if(!data||typeof Image==='undefined')return false;const image=petImage(data.art);
    if(!image.complete||!image.naturalWidth)return false;
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(globalThis.KaikaArtFrames?.appearance){
      const source=data.source??=KaikaArtFrames.appearance(image,data.artFrame,data.artExcludeRuns||[],data.paletteId),scale=Math.min(size/source.width,size/source.height),w=source.width*scale,h=source.height*scale;
      ctx.drawImage(source,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));
    }else{
      const [fx,fy,fw,fh]=data.artFrame,sw=image.naturalWidth*fw,sh=image.naturalHeight*fh,scale=Math.min(size/sw,size/sh),w=sw*scale,h=sh*scale;
      ctx.drawImage(image,Math.round(fx*image.naturalWidth),Math.round(fy*image.naturalHeight),Math.round(sw),Math.round(sh),Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));
    }
    ctx.restore();return true;
  }
  function drawPortrait(ctx,input,x,y,size=48){
    const data=art(input);if(!data||typeof Image==='undefined')return false;
    const image=petImage(data.art);
    if(!image.complete||!image.naturalWidth)return false;
    const [fx,fy,fw,fh]=data.artFrame,sw=image.naturalWidth*fw,sh=image.naturalHeight*fh,scale=Math.min(size/sw,size/sh),dw=sw*scale,dh=sh*scale;
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(image,Math.round(fx*image.naturalWidth),Math.round(fy*image.naturalHeight),Math.round(sw),Math.round(sh),Math.round(x-dw/2),Math.round(y-dh/2),Math.round(dw),Math.round(dh));ctx.restore();return true;
  }
  globalThis.KaikaIdentity={preloadPets,profiles,get,family,art,drawGlyph,drawSweep,drawPortrait,drawParticle,drawPulse,drawField,drawBladeAura,drawTrail,drawFruit,drawDock,dockPoint,drawCursor,drawWeapon,bladeState,drawPetWatermark};
})();
