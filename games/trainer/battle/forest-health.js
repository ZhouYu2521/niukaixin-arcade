import {branchMove,branchRecord,branchCooldownSeconds} from './forest-branch-catalog.js';
import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {hasDamageNumber} from './damage-popups.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {skills} from './forest-skill-area.js';

const color=value=>Math.round(255*value);
export function startBasicImpact(unit,fire){
 unit.basicImpact={age:0,fire};
 paintBasicImpact(unit,0);
}
function paintBasicImpact(unit,delta){
 const impact=unit.basicImpact;
 if(!impact)return;
 const pic=unit.view.pic;
 impact.age+=delta;
 const duration=impact.fire?245:160;
 const intensity=Math.max(0,1-impact.age/duration);
 pic.classList.toggle('basic-fire-hit',impact.fire&&intensity>0);
 const peak=impact.fire?(reducedBleed.matches ? .76:.96):(reducedBleed.matches ? .22:.85);
 pic.style.setProperty('--basic-flash',String(intensity*peak));
 const shake=unit.enemy&&!reducedBleed.matches?Math.round(4*Math.max(0,1-impact.age/180)):0;
 pic.style.setProperty('--basic-shake',(Math.floor(impact.age*.06)%2?shake:-shake)+'px');
 if(impact.age>=Math.max(duration,180)||unit.hp<=0){
   delete unit.basicImpact;
   pic.classList.remove('basic-fire-hit');
   pic.style.removeProperty('--basic-flash');pic.style.removeProperty('--basic-shake');
 }
}
export function createHealthHud(unit,bar,layer){
 const anchor=document.createElement('span');
 anchor.className='fighter-health-anchor';
 const hud=document.createElement('span');
 hud.className='fighter-health';
 hud.append(bar);
 anchor.append(hud);layer.append(anchor);
 if(!unit.enemy){
   const meter=document.createElement('progress');
   meter.className='fighter-skill';meter.max=18;meter.hidden=true;
   meter.setAttribute('aria-label',unit.name+'技能进度');
   anchor.append(meter);
 }
 paintHealthHud(unit,hud,0);
 return hud;
}
function paintSkillHud(unit,hud,clock){
 const meter=hud.nextElementSibling;
 if(!meter)return;
 const form=unit.form??unit.id,move=branchMove(unit,'skill');
 const period=!branchRecord(unit)?(skills[form]?.cooldownSeconds??0)*10:move?branchCooldownSeconds(move)*10:0;
 const visible=period>0&&unit.hp>0&&!unit.statue&&!unit.skillHidden;
 meter.hidden=!visible;
 if(!visible)return;
 const readyAt=Math.max(unit.skillReady??0,!branchRecord(unit)&&form===95?unit.counterCooldown??0:0);
 const windingUp=unit.activeSkill&&!unit.activeSkill.released&&!unit.activeSkill.cancelled;
 const fraction=windingUp?1:Math.max(0,Math.min(1,1-(readyAt-clock)/period));
 meter.value=Math.round(fraction*meter.max);
}
export function positionHealthHud({el,hud}){
 const anchor=hud.parentElement;
 const {left,top,translate}=el.style;
 if(anchor.style.left!==left)anchor.style.left=left;
 if(anchor.style.top!==top)anchor.style.top=top;
 if(anchor.style.translate!==translate)anchor.style.translate=translate;
 anchor.hidden=el.hidden;
 anchor.classList.toggle('down',el.classList.contains('down'));
 anchor.classList.toggle('inspected',el.classList.contains('inspected'));
}
export function paintHealthHud(unit,hud,delta){
 const bar=hud.firstElementChild;
 const previous=bar.value,health=unit.hp;
 unit.healthHint=Math.max(0,(unit.healthHint||0)-delta);
 if(previous!==health){
   unit.healthHint=Math.max(unit.healthHint,health<previous?2000:1200);
   bar.value=health;
 }
 if(unit.view)paintBasicImpact(unit,delta);
 unit.blockHint=Math.max(0,(unit.blockHint||0)-delta);
 unit.shieldPulse=Math.max(0,(unit.shieldPulse||0)-delta);
 const ratio=Math.max(0,Math.min(1,health/unit.max));
 const shield=(unit.branchShield||0)+(unit.shield||0)+(unit.chaliceShield||0)+(unit.oathShield||0)+(unit.escapeShield||0)+(unit.brokenShield||0)+(unit.flexibleShield||0)+(unit.clearShield||0)+(unit.foresightShield||0)+(unit.shellPool??0)
   +(unit.liveSharedShield?.until>unit.lastSimulationTime?unit.liveSharedShield.pool:0)
   +(unit.dreamWard?.until>unit.lastSimulationTime?unit.dreamWard.pool:0)
   +(unit.originWard?.until>unit.lastSimulationTime?unit.originWard.pool:0)
   +(unit.waveWard?.until>unit.lastSimulationTime?unit.waveWard.pool:0);
 const filled=Math.max(0,Math.round(20*ratio)-2);
 const protectedWidth=shield>0?Math.max(1,Math.round(18*Math.min(1,shield/unit.max))):0;
 const pulse=unit.shieldPulse/350;
 const visible=health>0&&(ratio<=.3||shield>0||unit.healthHint>0);
 const blocked=unit.blockHint>0;
 const form=unit.form??unit.id;
 const state=[form,ratio,protectedWidth,pulse,visible,blocked].join('/');
 if(hud.healthFrame===state)return;
 hud.healthFrame=state;
 const bounds=moveAnchors[form][1][0];
 const headClearance=((bounds[3]-bounds[1])*2.5+5)+'px';
 hud.style.bottom=headClearance;
 hud.parentElement.style.setProperty('--head-clearance',headClearance);
 hud.style.setProperty('--hp-fill',filled*2.5+'px');
 hud.style.setProperty('--hp-color',ratio>.6?'#6ad28a':ratio>.3?'#e3c65a':'#d76b7b');
 hud.style.setProperty('--ward-left',(1+Math.min(filled,18-protectedWidth))*2.5+'px');
 hud.style.setProperty('--ward-width',protectedWidth*2.5+'px');
 hud.style.setProperty('--ward-color','rgb('+color(.34+.32*pulse)+' '+color(.72+.22*pulse)+' 255)');
 hud.classList.toggle('visible',visible);
 hud.classList.toggle('blocked-hit',blocked);
}

const reducedBleed=matchMedia('(prefers-reduced-motion: reduce)');
export function startBleedEffect(unit,slash){
 const {el,hud}=unit.view;
 const node=artLayer(el.parentElement,'rusty-effect',{
   left:(el.offsetLeft+el.offsetWidth/2-50)+'px',top:(el.offsetTop+el.offsetHeight-parseFloat(hud.style.bottom)/2-50)+'px'
 });
 node.age=0;node.duration=slash?300:400;
 drawBleed(node,0);
}
function drawBleed(node,delta){
 node.age+=delta;
 const t=node.age/node.duration;
 if(t>=1){node.remove();return}
 const slash=node.duration===300;
 artFrame(node,p=>phaseSprite(p,slash?'123-blade':'98-claw',50,50,t,slash?1.9:1));
}

// Native render p37 counts eligible rows, including rows reserved for status icons.
export function paintBattleHealth(duel,field,bossHud,delta,displayDelta){
 for(const element of field.querySelectorAll('.rusty-effect'))drawBleed(element,delta);
 const rows=[];
 const width=field.clientWidth;
 for(const unit of [...duel.team,...duel.foes]){
   if(!unit.view)continue;
   const {el,hud}=unit.view;
   unit.lastSimulationTime=duel.clock??0;
   paintHealthHud(unit,hud,delta);
   paintSkillHud(unit,hud,unit.lastSimulationTime);
   positionHealthHud(unit.view);
   if(unit.bleedFlash){
     unit.bleedFlash=Math.max(0,unit.bleedFlash-delta);
     const pic=unit.view.pic;
     let overlay=pic.querySelector('.bleed-flash');
     if(unit.bleedFlash>0&&!overlay){
       overlay=document.createElement('span');overlay.className='bleed-flash';pic.append(overlay);
     }else if(!unit.bleedFlash)overlay?.remove();
     unit.view.pic.style.setProperty('--bleed-alpha',String((reducedBleed.matches ? .22 : .8)*unit.bleedFlash/320));
   }
   const must=hud.classList.contains('visible')||(unit.hp<=0&&hasDamageNumber(unit.view));
   if(must||(!unit.enemy&&unit.hp>0&&el.classList.contains('inspected')))rows.push({el,hud,must});
   else hud.classList.remove('crowded');
 }
 const center=Math.floor(width/2),half=Math.floor(width*.4);
 for(const {el,hud,must} of rows){
   let crowded=false;
   if(rows.length>=10&&!must){
     const x=el.offsetLeft+el.offsetWidth/2;crowded=x<center-half||x>center+half;
   }
   hud.classList.toggle('crowded',crowded);
 }
 if(duel.wave%10!==0)return;
 duel.labelAge=(duel.labelAge||0)+displayDelta;
 const bosses=duel.foes.filter(u=>u.boss&&u.hp>0&&!u.sharedHealthWith);
 bossHud.hidden=duel.labelAge<2500||!bosses.length;
 if(bossHud.hidden)return;
 const hp=bosses.reduce((sum,u)=>sum+u.hp,0);
 const max=bosses.reduce((sum,u)=>sum+u.max,0);
 const name=bosses[0].name;
 const barWidth=Math.max(60,Math.round(width*.6));
 if(bossHud.firstElementChild.textContent!==name)bossHud.firstElementChild.textContent=name;
 bossHud.style.width=barWidth+'px';
 bossHud.style.setProperty('--remaining',Math.max(1,Math.round(barWidth*hp/max)-2)+'px');
 bossHud.setAttribute('aria-label',name+'生命');
 bossHud.setAttribute('aria-valuenow',String(hp));bossHud.setAttribute('aria-valuemax',String(max));
}
