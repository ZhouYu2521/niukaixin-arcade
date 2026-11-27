import explosionMask from './forest/equipment/imp-explosion-mask.js';
// DOM playback of the supplied item sprite sheets and the original frame exports.
const directory='forest/equipment/';
const original='../original/src/sprites/';
const clamp=t=>Math.max(0,Math.min(1,t));
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const labels={boomerang:'远古回旋镖',gale:'疾风剑'};

function sprite(root,path,width,height,className,total=1,scale=1){
  const el=document.createElement('i');
  el.className=className;el.setAttribute('aria-hidden','true');
  Object.assign(el.style,{position:'absolute',pointerEvents:'none',imageRendering:'pixelated',
    width:width*scale+'px',height:height*scale+'px',backgroundImage:`url("${path}")`,
    backgroundSize:`${width*total*scale}px ${height*scale}px`,backgroundRepeat:'no-repeat'});
  root.append(el);
  return {el,width:width*scale,height:height*scale};
}
function at(sprite,p,depth,frame=0){
  Object.assign(sprite.el.style,{left:Math.round(p.x-sprite.width/2)+'px',
    top:Math.round(p.y-sprite.height/2)+'px',zIndex:String(Math.round(depth)),
    backgroundPosition:`-${frame*sprite.width}px 0`});
}
const angleFrame=(angle,frames)=>((Math.round(angle*frames/(2*Math.PI))%frames)+frames)%frames;
export function segmentHitsBox(a,b,box,margin=0){
  let start=0,end=1;
  for(const [p,q,min,max] of [[a.x,b.x,box.left-margin,box.right+margin],
    [a.y,b.y,box.top-margin,box.bottom+margin]]){
    if(p===q){if(p<min||p>max)return false;continue}
    const t1=(min-p)/(q-p),t2=(max-p)/(q-p);
    start=Math.max(start,Math.min(t1,t2));end=Math.min(end,Math.max(t1,t2));
    if(start>end)return false;
  }
  return true;
}
export function createEquipmentPlayback(root,{position,bounds,targetable,allowed,damage,explosionHit,sound}){
  const shots=new Set(),blades=[];
  const soundedExplosions=new WeakSet();
  const center=u=>{const box=bounds(u);return {x:(box.left+box.right)/2,y:(box.top+box.bottom)/2}};
  function launch(kind,actor,target,amount,clock){
    const from=center(actor),to=center(target);
    const path=directory+kind+'.png';
    const trail=kind==='boomerang'?[.7,.35].map((delay,index)=>{
      const ghost=sprite(root,path,32,32,'equipment-boomerang-trail',16,1.45);
      ghost.el.style.opacity=index?'0.34':'0.18';
      return {delay,ghost};
    }):[];
    const image=sprite(root,path,32,32,'equipment-'+kind,16,1.45);
    shots.add({kind,actor,target,amount,image,trail,history:[],clock,previous:from,from,to,
      duration:Math.max(2,length(from,to)/(kind==='gale'?80:57.5)),out:new Map(),back:new Set(),due:[]});
  }
  function explosion(actor,clock,amount,delay=2.5){
    const image=sprite(root,directory+'imp-explosion.png',80,80,'equipment-explosion',18,1.25);
    image.el.hidden=true;
    shots.add({kind:'explosion',actor,image,clock:clock+delay,to:center(actor),amount,hit:new Set()});
  }
  function bladeView(owner,index,target,progress,remove){
    if(remove){blades[index]?.el.remove();delete blades[index];return}
    const image=blades[index]??=sprite(root,directory+'crown.png',29,29,'equipment-crown',8,1.6);
    const p=position(owner),side=index?1:-1;
    const home={x:p.x+side*22,y:center(owner).y-26};
    const t=target?Math.min(1,progress/.3,(1-progress)/.34):0;
    const goal=target&&target.view?center(target):home;
    at(image,lerp(home,goal,t),p.y+(t>0?2:-1),angleFrame(t*side*(progress*5-1.15),8));
  }
  function sweep(shot,foes,point,clock,returning){
    const hits=returning?shot.back:shot.out;
    for(const foe of foes){
      if(hits.has(foe)||!targetable(foe)||!allowed(shot.actor,foe)||
         !segmentHitsBox(shot.previous,point,bounds(foe),8))continue;
      if(returning){
        hits.add(foe);
        const earliest=(shot.out.get(foe)??-Infinity)+3.4;
        if(clock<earliest){shot.due.push({foe,at:earliest});continue}
      }else hits.set(foe,clock);
      damage(shot.actor,foe,shot.amount,clock,labels[shot.kind]);
    }
  }
  function tick(clock,team,foes){
    for(const shot of [...shots]){
      const {kind,actor,target,amount,image,from,to,duration}=shot;
      const age=clock-shot.clock;
      if(age<0)continue;
      let point=to,frame=0,finished=false;
      if(kind==='explosion'){
        image.el.hidden=false;
        // Both the campaign death cue and the damage animation can report this death.
        if(!soundedExplosions.has(actor)){soundedExplosions.add(actor);sound()}
        const frameAt=Math.min(17,Math.floor(age/4.2*18));
        const pixels=explosionMask[Math.floor(frameAt/3)],scale=2.5;
        for(const unit of [...team,...foes]){
          if(!amount||age>=4.2||shot.hit.has(unit)||!targetable(unit))continue;
          const box=bounds(unit);
          const hit=pixels.some(([x,y])=>{
            const left=to.x+x*scale,top=to.y+y*scale;
            return left<=box.right&&left+scale>=box.left&&top<=box.bottom&&top+scale>=box.top;
          });
          if(!hit)continue;
          shot.hit.add(unit);explosionHit(actor,unit,amount,clock);
        }
        frame=frameAt;finished=age>=4.2;
      }else if(kind==='gale'){
        if(targetable(target))shot.to=center(target);
        point=lerp(from,shot.to,clamp(age/duration));
        frame=angleFrame(Math.atan2(shot.to.y-from.y,shot.to.x-from.x),16);
        if(age>=duration&&!shot.impacted){
          if(targetable(target))damage(actor,target,amount,clock,labels[kind]);
          shot.impacted=true;
        }
        image.el.style.opacity=String(1-clamp((age-duration)/2.5));
        finished=age>=duration+2.5;
      }else{
        for(const pending of shot.due.filter(p=>clock>=p.at)){
          if(targetable(pending.foe))damage(actor,pending.foe,amount,clock,labels[kind]);
        }
        shot.due=shot.due.filter(p=>clock<p.at);
        const returning=age>=duration,home=actor.hp>0?center(actor):(shot.home??from);
        if(!returning)point=lerp(from,to,Math.sin(Math.PI*.5*clamp(age/duration)));
        else{
          shot.home=home;shot.returnTime??=Math.max(2,length(to,home)/57.5);
          point=lerp(to,home,1-Math.cos(Math.PI*.5*clamp((age-duration)/shot.returnTime)));
        }
        frame=angleFrame(age*1.5*(from.x<=to.x?1:-1),16);
        if(!shot.caught)sweep(shot,foes,point,clock,returning);
        if(returning&&age>=duration+shot.returnTime)shot.caught??=clock;
        shot.history.push({clock,point,frame});
        while(shot.history.length>1&&shot.history[1].clock<clock-.7)shot.history.shift();
        for(const {ghost,delay} of shot.trail){
          const sample=shot.history.findLast(previous=>previous.clock<=clock-delay);
          ghost.el.hidden=!sample||shot.caught!==undefined;
          if(sample)at(ghost,sample.point,point.y+1,sample.frame);
        }
        if(shot.caught!==undefined){
          image.el.style.opacity=String(1-clamp((clock-shot.caught)/2.5));
          finished=clock>=shot.caught+2.5&&!shot.due.length;
        }
      }
      shot.previous=point;
      at(image,point,kind==='explosion'?point.y+50:point.y+2,frame);
      if(finished){removeShot(shot);shots.delete(shot)}
    }
  }
  function removeShot(shot){
    shot.image.el.remove();
    for(const {ghost} of shot.trail??[])ghost.el.remove();
  }
  return {launch,explosion,bladeView,tick,pending:()=>[...shots].some(s=>s.kind==='explosion'||s.kind==='gale'&&!s.impacted||s.kind==='boomerang'&&(s.caught===undefined||s.due.length)),
    clear(){for(const shot of shots)removeShot(shot);shots.clear();for(const blade of blades)blade?.el.remove()}};
}

const camelRows={idle:[19,20,20,19],walk:[19,19,18,18,19],death:[19,20,24,24]};
export function drawEquipmentMount(root,kind,point,owner,clock=0,views){
  const scale=2.5,base=point.y;
  if(kind==='tower'){
    views??={back:sprite(root,original+'background/mainbackground/Watchtower.png',50,70,'equipment-tower',1,scale),
      front:sprite(root,original+'background/mainbackground/Watchtower_front.png',50,70,'equipment-tower-front',1,scale)};
    const center={x:point.x,y:point.y-33*scale};
    at(views.back,center,base-2);at(views.front,center,base+1);
    return {views,lift:41*scale};
  }
  const pose=owner?.equipmentMount?.brokenAt!==undefined?'death':owner?.pursuing?'walk':'idle';
  const age=pose==='death'?clock-owner.equipmentMount.brokenAt:clock;
  const frames=camelRows[pose],row=pose==='death'?2:pose==='walk'?1:0;
  const index=Math.floor(age/(pose==='walk'?1.3:1.9));
  const frame=pose==='death'?Math.min(frames.length-1,index):index%frames.length;
  views??={back:sprite(root,original+'units/Summons/Camel.png',32,32,'equipment-camel',5,scale)};
  at(views.back,{x:point.x,y:point.y-15*scale},base-2,frame);
  views.back.el.style.backgroundSize=(160*scale)+'px '+(96*scale)+'px';
  views.back.el.style.backgroundPositionY=-row*32*scale+'px';
  views.back.el.style.scale=owner?.view?.facing<0?'-1 1':'1 1';
  return {views,lift:(31-frames[frame])*scale};
}
