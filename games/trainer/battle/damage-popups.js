import {uiFilm} from './ui-pixel-fx.js';
import {setHudNumber} from './number-stamp.js';
// Original combat HUD (render p37). Distances below are in native HUD pixels.
const pixel=2.5, lineHeight=8;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const active=new Map();
const smooth=x=>x*x*(3-2*x);
const clamp=x=>Math.max(0,Math.min(1,x));
function barAnchor(view,root){
 if(view.el.hidden)return null;
 const bar=view.bar.getBoundingClientRect(),box=root.getBoundingClientRect();
 if(!bar.width||!box.width)return null;
 const ratio=root.offsetWidth/box.width;
 return {x:(bar.x+bar.width/2-box.x)*ratio,y:(bar.y-box.y)*ratio};
}
function paintStack(list,anchor){
 list.forEach((p,i)=>{
   if(anchor)p.anchor=anchor;
   paint(p,list.length-1-i);
 });
}
function paint(p,depth){
 const f=clamp(p.time/p.duration),rise=1-(1-Math.min(1,f/.34))**3;
 const fall=smooth(clamp((f-.48)/.52));
 const scale=reduced.matches?1:.36+.64*smooth(Math.min(1,f/.24));
 const flashTime=clamp(p.time/(p.skill ? .19 : .15)),hold=p.skill ? .38 : .33;
 const flash=1-clamp((flashTime-hold)/(1-hold))**2;
 const alpha=f<.12?(f/.12)**2:f>.38?((1-f)/.62)**2:1;
 const jitter=Math.floor(p.time*22)%6;
 const dx=!reduced.matches&&p.skill?(jitter===1?-1:jitter===4?1:0):0;
 const lift=reduced.matches?10:12*rise-2*fall-5*(1-rise);
 const node=p.node,ink=p.rgb.map(c=>Math.round(c+(255-c)*flash));
 setHudNumber(node,p.text,'rgb('+ink.join(' ')+')',pixel);
 node.style.transform='translate(-50%,-1px) scale('+scale+')';
 node.setAttribute('aria-label','伤害 '+p.text);node.style.opacity=Math.max(alpha,flash*(p.skill?1:.92));
 node.style.left=(p.anchor.x+dx*pixel)+'px';
 node.style.top=(p.anchor.y-(4+lift+depth*lineHeight*.8)*pixel)+'px';
}
export function showDamage(view,amount,allied,skill){
 if(amount<=0)return;
 const root=view.el.parentElement;
 if(!root)return;
 const list=active.get(view)||[];
 const anchor=barAnchor(view,root)||list[0]?.anchor;
 if(!anchor)return;
 const text=String(Math.round(Math.abs(amount)))+(skill?'!':'');
 const node=document.createElement('span');node.className='damage-number';
 const popup={node,text,anchor,skill,time:0,duration:skill ? .78 : .7,rgb:skill?(allied?[255,219,64]:[255,66,36]):(allied?[219,219,219]:[255,153,51])};
 if(list.length===2)list.shift().node.remove();
 root.insertBefore(node,list.at(-1)?.node??null);
 list.push(popup);active.set(view,list);paintStack(list,anchor);
}
export function hasDamageNumber(view){return active.has(view)}
export function advanceDamageNumbers(ms){
 advanceHealing(ms);
 for(const [view,list] of active){
   for(let i=list.length-1;i>=0;i--){
     const p=list[i];p.time+=ms/1000;
     if(p.time>=p.duration||view.el.parentElement!==p.node.parentElement||!p.node.isConnected){p.node.remove();list.splice(i,1)}
   }
   if(!list.length)active.delete(view);
   else paintStack(list,barAnchor(view,view.el.parentElement));
 }
}

// FirstAid p0090 draws a green plus above the idle head for 0.75 combat seconds.
const healing=new Map();
export function showHealingAura(view){
 const plus=document.createElement('i');plus.className='first-aid-aura';plus.setAttribute('aria-hidden','true');
 view.el.append(plus);const paint=uiFilm(plus,'heal');paint(0);healing.set(plus,{age:0,paint});
}
function advanceHealing(ms){
 for(const [plus,entry] of healing){
   entry.age+=ms;const u=entry.age/750;
   if(u>=1||!plus.isConnected){plus.remove();healing.delete(plus);continue}
   entry.paint(reduced.matches?.32:entry.age/1000);
   plus.style.opacity=String(1-u*u);
   if(!reduced.matches)plus.style.translate='0 '+Math.round(-14*pixel*u)+'px';
 }
}
