import {prepareRecruitCry,playRecruitCry,slotSound,stopSlotSound,stopSlotSounds} from './forest-slot-audio.js';
export {prepareWinSound} from './forest-slot-audio.js';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const grades=['normal','advanced','rare','special','legendary','prism'];
const tones={normal:0,advanced:65,rare:165,special:275,legendary:0,prism:240};
const cues={rare:'winrare',special:'winrare',legendary:'winlegend',prism:'winprism'};
const flight=520,contact=115;
// RosterUnits and UnitSpawnTiming in 宝可梦老虎机, in milliseconds.
const baseReveal={flash:200,sweep:350,settle:250,hold:0};
const rareReveal={flash:240,sweep:500,settle:360,hold:250};
const revealTiming={normal:baseReveal,advanced:baseReveal,rare:rareReveal,special:rareReveal,
  legendary:{flash:280,sweep:460,settle:360,hold:350},prism:{...baseReveal,hold:400}};
let cleanup;
export function stopWin(resetMachine=true,keepVoice){
  cleanup?.();cleanup=undefined;
  if(resetMachine)stopSlotSounds(keepVoice);
  else for(const cue of ['win','custom_win','winrare','winlegend','winprism'])stopSlotSound(cue);
}

export function showWin(images,lines,grid,recruits,clock,jackpot,revealJackpot,onArrival){
  stopWin(false);
  if(!lines.length)return;
  const board=images[0].closest('#board'),bounds=board.getBoundingClientRect();
  const art=(board.closest('[data-assets]')?.dataset.assets??'forest/')+'recruit/';
  const overlay=document.createElement('div');
  overlay.className='win-overlay';overlay.setAttribute('aria-hidden','true');board.append(overlay);
  // Use the same 792-unit coordinate space on the full cabinet and the cropped atlas stage.
  const stage=document.createElement('div');
  Object.assign(stage.style,{position:'absolute',inset:'0 auto auto 0',transformOrigin:'0 0',transform:'scale('+board.offsetWidth/792+')'});
  overlay.append(stage);
  function point(node,foot=false){
    const rect=node.getBoundingClientRect(),scale=792/bounds.width;
    return {x:(rect.left+rect.width/2-bounds.left)*scale,y:((foot?rect.bottom:rect.top+rect.height/2)-bounds.top)*scale};
  }
  const cells=images.map(img=>point(img)),origin=point(images[4]);
  const animations=[],events=[],bodyLights=[];
  let duration=0,raf,arrival=onArrival,prize=jackpot?revealJackpot:null;
  const still=reduced.matches;
  function at(time,action){events.push({time,action})}
  function animate(node,keys,start,length,fill='none'){
    const anim=node.animate(keys,{delay:start,duration:length,fill});
    anim.pause();anim.currentTime=0;animations.push(anim);
    duration=Math.max(duration,start+length);
  }
  function visual(className,x,y,size){
    const el=document.createElement('span');el.className=className;
    Object.assign(el.style,{position:'absolute',display:'block',left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px',opacity:0,imageRendering:'pixelated'});
    stage.append(el);return el;
  }
  function sheet(name,pos,start,size,grade='normal',length=800){
    const el=visual('recruit-'+name,pos.x,pos.y,size);
    el.style.backgroundImage='url("'+art+name+'.png")';el.style.backgroundSize='500% 500%';
    const frames=Array.from({length:21},(_,i)=>({
      opacity:1,backgroundPosition:(i%5*25)+'% '+(Math.floor(i/5)*25)+'%',easing:'steps(1,end)',
      transform:name==='open'?'translateY('+(-12*Math.min(1,i/5))+'px)':'none',
      filter:'hue-rotate('+((tones[grade]??0)+(grade==='prism'?i*10:0))+'deg)'
    }));
    animate(el,frames,start,length);
  }
  function caption(label,start,length){
    const el=visual('recruit-payout-label',origin.x,origin.y+111,180);
    Object.assign(el.style,{height:'auto',top:(origin.y+111)+'px',textAlign:'center',color:'#fff1ae',font:'900 15px/1.1 system-ui',textShadow:'1px 2px #623c46, -1px -1px #623c46'});
    el.textContent=label;
    animate(el,[{opacity:1},{opacity:1,offset:.83},{opacity:0}],start,length);
  }
  function coreIcon(key,dest,start){
    const icon=board.querySelector('[data-core="'+key+'"] img');
    if(!icon)return;
    const from=point(icon),el=visual('recruit-core',from.x,from.y,27);
    el.style.background='url("'+icon.src+'") center / contain no-repeat';
    animate(el,[{opacity:1,transform:'translate(0,0)'},{opacity:1,offset:.75,transform:'translate('+(dest.x-from.x)+'px,'+(dest.y-from.y)+'px)'},{opacity:0,transform:'translate('+(dest.x-from.x)+'px,'+(dest.y-from.y)+'px)'}],start,340);
  }
  let beamLayer;
  function descent(grade,dest,open){
    const field=board.querySelector('#actors');
    if(!beamLayer){
      beamLayer=document.createElement('div');
      beamLayer.setAttribute('aria-hidden','true');
      Object.assign(beamLayer.style,{position:'absolute',pointerEvents:'none',overflow:'hidden',
        left:field.offsetLeft+'px',top:field.offsetTop+'px',width:field.offsetWidth+'px',height:field.offsetHeight+'px'});
      field.before(beamLayer);
    }
    const rect=field.getBoundingClientRect(),scale=board.offsetWidth/792;
    const x=(dest.x-(rect.left-bounds.left)*792/bounds.width)*scale;
    const y=(dest.y-(rect.top-bounds.top)*792/bounds.width)*scale;
    // 131 source pixels from the top of the field to contact; row 155 is the ball.
    const height=y*192/131,width=(grade==='prism'?144:156)*scale;
    const el=document.createElement('span');el.className='recruit-descent '+grade;
    Object.assign(el.style,{position:'absolute',opacity:0,left:(x-width/2)+'px',top:(y-height*155/192)+'px',
      width:width+'px',height:height+'px',imageRendering:'pixelated',
      background:'url("'+art+grade+'-beam.png") 0 0 / 1000% 500% no-repeat'});
    beamLayer.append(el);
    const lead=grade==='prism'?240:260,tail=grade==='prism'?1800:1630;
    function playSheet(node,columns,hitFrame,windup){
      const rows=Math.ceil(41/columns);
      node.style.backgroundSize=(columns*100)+'% '+(rows*100)+'%';
      const frames=Array.from({length:41},(_,i)=>({
        offset:(i<=hitFrame?windup*i/hitFrame:windup+tail*(i-hitFrame)/(40-hitFrame))/(windup+tail),
        opacity:1,easing:'steps(1,end)',backgroundPosition:(i%columns*100/(columns-1))+'% '+(Math.floor(i/columns)*100/(rows-1))+'%'
      }));
      animate(node,frames,open-windup,windup+tail);
    }
    playSheet(el,10,6,lead);
    const windup=grade==='prism'?1250:920;
    const wheel=document.createElement('span'),size=288*scale;
    Object.assign(wheel.style,{position:'absolute',opacity:0,left:(x-size/2)+'px',top:(y-size*82/144)+'px',
      width:size+'px',height:size+'px',imageRendering:'pixelated',mixBlendMode:'plus-lighter',
      background:'url("'+art+grade+'-landing.png") 0 0 no-repeat'});
    beamLayer.append(wheel);
    playSheet(wheel,7,8,windup);
    const dim=grade==='prism'?'rgba(24,32,52,.24)':'rgba(24,32,52,.20)';
    const total=windup+tail;
    animate(beamLayer,[{backgroundColor:'transparent'},{backgroundColor:dim,offset:150/total},
      {backgroundColor:dim,offset:windup/total},{backgroundColor:'transparent'}],open-windup,total);
  }
  function prismSheen(pic,open,timing){
    const light=document.createElement('span');
    light.setAttribute('aria-hidden','true');
    Object.assign(light.style,{position:'absolute',inset:0,zIndex:3,opacity:0,pointerEvents:'none',
      maskImage:pic.style.backgroundImage,maskSize:pic.style.backgroundSize,maskRepeat:'no-repeat',
      background:'url("'+art+'prism-sheen.png") 0 0 / 500% 500% no-repeat',imageRendering:'pixelated'});
    pic.append(light);
    const length=timing.flash+timing.sweep+timing.settle;
    bodyLights.push({pic,light,start:open,end:open+length});
    // Let the tint register before the bright stripe crosses, then fade in the settle.
    animate(light,Array.from({length:21},(_,i)=>({opacity:1,easing:'steps(1,end)',
      offset:(i<3?timing.flash*i/3:i<14?timing.flash+timing.sweep*(i-3)/11:
        timing.flash+timing.sweep+timing.settle*(i-14)/6)/length,
      backgroundPosition:(i%5*25)+'% '+(Math.floor(i/5)*25)+'%'})),open,length);
    animate(pic,[{filter:'brightness(1.18) drop-shadow(0 0 2px #e5adff)'},
      {filter:'brightness(1.1) drop-shadow(0 0 2px #84e9ff)',offset:.44},
      {filter:'none'}],open,length);
  }
  function throwBall(unit,start){
    const actor=board.querySelector('#actors [data-slot="'+unit.slot+'"]');
    if(!actor)return;
    const foot=point(actor,true),pic=actor.querySelector('.pokemon-sprite');
    const open=start+flight+contact,dest={x:foot.x,y:foot.y-10};
    if(unit.grade==='prism'||unit.grade==='legendary')descent(unit.grade,dest,open);
    const ball=visual('recruit-ball',origin.x,origin.y,52);
    ball.style.background='url("'+art+'ball.png") center / contain no-repeat';
    const keys=[];
    const dx=dest.x-origin.x,dy=dest.y-origin.y;
    const height=Math.min(90,Math.max(42,Math.abs(dx)*.17));
    for(let i=0;i<=20;i++){
      const t=i/20;
      keys.push({offset:t*flight/(flight+contact),opacity:1,transform:'translate('+dx*t+'px,'+(dy*t-4*height*t*(1-t))+'px) rotate('+Math.round(360*t)+'deg)'});
    }
    const landed='translate('+dx+'px,'+dy+'px) ';
    keys.push({offset:(flight+32)/(flight+contact),opacity:1,transform:landed+'scale(1.36,.59)'},
      {offset:.96,opacity:1,transform:landed+'scale(.97,1.08)',filter:'brightness(1.7)'},
      {offset:1,opacity:1,transform:landed+'scale(1)',filter:'brightness(3)'});
    animate(ball,keys,start,flight+contact);
    const rank=grades.indexOf(unit.grade),size=95+Math.max(0,rank)*7;
    if(unit.grade!=='legendary'&&unit.grade!=='prism')sheet('open',dest,open,size,unit.grade);
    const timing=revealTiming[unit.grade]??baseReveal;
    const length=timing.flash+timing.sweep+timing.settle;
    const flashEnd=timing.flash/length,sweepEnd=(timing.flash+timing.sweep)/length;
    animate(actor,[{opacity:0},{opacity:.4,offset:flashEnd},{opacity:1,offset:sweepEnd},{opacity:1}],
      open,length,'backwards');
    if(pic&&unit.grade==='prism')prismSheen(pic,open,timing);
    else if(pic)animate(pic,[{filter:'brightness(0) invert(1)'},{filter:'brightness(1.45)',offset:flashEnd},
      {filter:'brightness(1.05)',offset:sweepEnd},{filter:'none'}],open,length);
    if(unit.grade==='prism')at(open-460,()=>slotSound(cues.prism));
    at(open,()=>{playRecruitCry(unit);slotSound('unitEntering');if(unit.grade!=='prism'&&cues[unit.grade])slotSound(cues[unit.grade]);arrival?.();arrival=null});
  }
  let next=0;
  const jackpotLine=jackpot?Math.max(0,lines.findLastIndex(line=>line[0]%3!==line[1]%3)):-1;
  lines.forEach((line,i)=>{
    const start=next,group=recruits[i]??[];
    const best=group.reduce((g,u)=>grades.indexOf(u.grade)>grades.indexOf(g)?u.grade:g,'normal');
    for(const unit of group)prepareRecruitCry(unit.id);
    if(i===jackpotLine){
      at(start,()=>{prize?.();prize=null});
      if(!still){
        const eyes=[{x:origin.x-27,y:origin.y-145},{x:origin.x+28,y:origin.y-145}];
        for(const eye of eyes)sheet('open',eye,start,48,'legendary',560);
        const banner=visual('recruit-jackpot',origin.x,origin.y-187,180);
        Object.assign(banner.style,{top:(origin.y-190)+'px',height:'auto',textAlign:'center',font:'900 24px/1 system-ui',color:'#ffe593',textShadow:'2px 2px #854057,-2px -1px #854057'});
        banner.textContent='JACKPOT!';
        animate(banner,[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1.1)',offset:.08},
          {opacity:1,transform:'scale(1)',offset:.18},{opacity:1,offset:.85},{opacity:0}],start,2300);
      }
    }
    if(still){
      for(const index of line)animate(images[index],[{filter:'brightness(1.25)'},{filter:'brightness(1.25)'}],0,750);
      return;
    }
    at(start,()=>{slotSound('win',1+.06*i);if(best==='normal'||best==='advanced')slotSound('custom_win',best==='advanced'?1.15:1)});
    if(i===jackpotLine||i>0)caption(i===jackpotLine?'满盘大奖！':i+1+' 线连中',start,850);
    function lightLine(when,grade){
      line.forEach((index,j)=>{
        const beat=when+j*56;
        sheet('line',cells[index],beat,96,grade,590);
        animate(images[index],[{scale:'1'},{scale:'1.14',offset:.27},{scale:'1'}],beat,320);
      });
    }
    lightLine(start,best);
    let lastLaunch=start+295;
    group.forEach((unit,j)=>{
      let launch=start+295+j*120;
      if(unit.grinRolls){
        coreIcon('JokerGrin',origin,start);
        [...unit.grinRolls,unit.grade].forEach((grade,n)=>{
          const beat=start+280+n*360;
          lightLine(beat,grade);at(beat,()=>slotSound('win',1+n*.12));
        });
        launch=Math.max(launch,start+1280);
      }
      if(unit.cloverBeat!=null){
        const beat=Math.max(start+740+unit.cloverBeat*340,lastLaunch+210);
        if(!unit.cloverBeat)coreIcon('FourLeafClover',cells[unit.cloverCell],beat-280);
        sheet('line',cells[unit.cloverCell],beat,110,'advanced');at(beat,()=>slotSound('stamp'));
        launch=beat+130;
      }
      if(unit.grade==='prism')launch+=320;
      lastLaunch=Math.max(lastLaunch,launch);throwBall(unit,launch);
      const hold=(revealTiming[unit.grade]??baseReveal).hold;
      next=Math.max(next,launch+flight+contact+hold);
    });
    next=Math.max(next,start+1050,lastLaunch+flight+contact+210);
  });
  if(still){
    const revealed=recruits.flat();
    at(0,()=>revealed.forEach(unit=>playRecruitCry(unit,1/revealed.length)));
    caption(jackpot?'满盘大奖！':lines.length>1?lines.length+' 线连中':'赢了！',0,750);
    at(0,()=>{slotSound('win');arrival?.();arrival=null});
  }
  events.sort((a,b)=>a.time-b.time);
  const began=clock.now();let cursor=0;
  cleanup=()=>{
    cancelAnimationFrame(raf);animations.forEach(a=>a.cancel());overlay.remove();beamLayer?.remove();
    bodyLights.forEach(({light})=>light.remove());
    arrival?.();arrival=null;prize?.();prize=null;
  };
  function draw(){
    if(!clock.active()){
      const t=clock.now()-began;
      while(cursor<events.length&&events[cursor].time<=t)events[cursor++].action();
      for(const anim of animations)anim.currentTime=t;
      for(const {pic,light,start,end} of bodyLights){
        if(t>=start&&t<end)light.style.maskPosition=getComputedStyle(pic).backgroundPosition;
      }
      if(t>=duration){stopWin(false);return}
    }
    raf=requestAnimationFrame(draw);
  }
  draw();return duration;
}
