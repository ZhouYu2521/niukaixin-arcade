import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
// unit_spawn.triggerDescent anchors at the unit's foot. drawDescentBeam
// uses an accelerating drop and additive outer shaft, core and landing glow.
export const descentPresets={
  normal:{land:0,after:.8,color:'#babcc6'},
  advanced:{land:0,after:.8,color:'#6deb91'},
  rare:{land:.52,after:.95,color:'#65adff'},
  special:{land:.52,after:.95,color:'#f080df'},
  legendary:{land:.92,after:1.63,drop:.66,dim:.2,color:'#ffc133'},
  prism:{land:1.25,after:1.8,drop:1.01,dim:.24,color:'#ed9cff'}
};
const clamp=n=>Math.max(0,Math.min(1,n));
export function summonLayer(actors,recruits,steps){
  const entries=[];
  for(const [i,group] of recruits.entries())for(const recruit of group){
    if(!recruit||!descentPresets[recruit.grade])continue;
    const actor=actors.querySelector('[data-slot="'+recruit.slot+'"]');
    if(!actor)continue;
    const grade=recruit.grade,p=descentPresets[grade],prism=grade==='prism';
    const face=actor.querySelector('.fighter-face'),pic=face.querySelector('.pokemon-sprite');
    const [flash,sweep,settle]=grade==='legendary'?[.28,.46,.36]:
      grade==='rare'||grade==='special'?[.24,.5,.36]:[.2,.35,.25];
    const tint=document.createElement('i');
    tint.className='summon-tint';pic.append(tint);
    pic.style.setProperty('--summon-sheet',pic.style.backgroundImage);
    pic.style.setProperty('--summon-size',pic.style.backgroundSize);
    const echoes=[];
    for(let j=0;j<(p.drop!=null?2:grade==='rare'?1:0);j++){
      const echo=document.createElement('i');echo.className='summon-echo';pic.append(echo);echoes.push(echo);
    }
    entries.push({actor,face,pic,tint,grade,echoes,flash,sweep,settle,p,prism,start:recruit.grinRolls?steps[i].grin.release:(steps[i].clover?.release[recruit.cloverBeat]??steps[i].start+steps[i].entryDelay)});
  }
  if(!entries.length)return;
  const layer=artLayer(actors.parentElement,'summon-art',{left:actors.offsetLeft+'px',top:actors.offsetTop+'px',
    width:actors.offsetWidth+'px',height:actors.offsetHeight+'px',overflow:'hidden'});
  actors.before(layer);
  function clear(e){
    e.face.style.removeProperty('opacity');e.pic.classList.remove('summon-reveal');
    for(const key of ['--summon-white','--summon-band','--summon-alpha','--summon-color','--summon-sheet','--summon-size','--summon-frame','--summon-tint'])e.pic.style.removeProperty(key);
    e.tint.remove();e.echoes.forEach(el=>el.remove());
  }
  return {remove(){layer.remove();entries.forEach(clear)},end:Math.max(...entries.map(e=>e.start+1000*(e.p.land+Math.max(e.p.after,e.flash+e.sweep+e.settle)))),
    draw(elapsed){
      artFrame(layer,player=>{

      for(const e of entries){
        const {actor,p,prism,start,face,pic,echoes,flash,sweep,settle}=e;
        const t=(elapsed-start)/1000,age=t-p.land;
        if(!actor.isConnected)continue;
        if(age<0)face.style.opacity='0';
        else if(age<flash+sweep+settle){
          const f=clamp(age/flash),v=clamp((age-flash)/sweep);
          face.style.opacity=String(age<flash?.4*f:.4+.6*v);
          pic.classList.add('summon-reveal');
          const major=p.drop!=null,rare=e.grade==='rare';
          const triangle=1-Math.abs(2*v-1),sweeping=age>=flash&&v<1;
          pic.style.setProperty('--summon-frame',getComputedStyle(pic).backgroundPosition);
          pic.style.setProperty('--summon-white',String(age<flash?1-f*(major?.7:rare?.84:1):0));
          pic.style.setProperty('--summon-tint',String(sweeping?(.2+.25*triangle)*(major?1.5:rare?1.22:1):0));
          pic.style.setProperty('--summon-band',(25+45*v)+'%');
          pic.style.setProperty('--summon-alpha',String(sweeping?Math.min(1,(.6+.35*triangle)*(major?1.3:rare?1.16:1)):0));
          pic.style.setProperty('--summon-color',prism?'hsl('+((age*150+250)%360)+' 95% 74%)':e.grade==='normal'?'var(--type)':p.color);
          echoes.forEach((el,j)=>{
            const u=(v/.8-.2*j)/(1-.2*j);
            el.style.opacity=String(age>=flash&&u>=0&&u<1?(1-u)*(p.drop!=null?.5:.32)*(j?.6:1):0);
            el.style.transform='scale('+(1+.5*clamp(u))+')';
          });
        }else if(!e.cleared){clear(e);e.cleared=true}
        if(t<0||age>=p.after)continue;
        const x=actor.offsetLeft+actor.offsetWidth/2,y=actor.offsetTop+actor.offsetHeight;
        const gain=clamp(1-Math.max(0,age)/p.after);
        if(p.drop!==undefined){
          const progress=clamp((t-p.drop)/(p.land-p.drop));
          player.draw('field-magic',x,y,t,{scale:1.2,opacity:.63*gain});
          if(progress>0)player.draw('summon-pillar',x,y*progress*progress,t,{scale:Math.max(2,y/102),opacity:gain});
        }
        if(age>=0){
          const key=prism?'151-resonate':e.grade==='legendary'?'37-dawn':e.grade==='special'?'63-blink':e.grade==='rare'?'90-shatter':e.grade==='advanced'?'1-heal':'52-collect';
          phaseSprite(player,key,x,y-20,age/p.after,p.drop!==undefined?3.6:2,{opacity:gain});
        }
      }
      });
    }};
}
