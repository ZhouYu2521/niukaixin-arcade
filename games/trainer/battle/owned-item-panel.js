import {uiArt,uiFilm} from './ui-pixel-fx.js';
export async function loadOwnedPanelColors(){
 for(const grade of ['U','R','L'])document.documentElement.style.setProperty('--owned-panel-'+grade,'url("'+uiArt('owned-'+grade)+'")');
}
// OriginalShopInventoryClock and OriginalShopInventoryPanelView use one battle clock.
const activePulses=new Map();
const panelWidth=46;
export function activateOwnedPanel(face){
 if(!face||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let pulse=activePulses.get(face);
 if(!pulse){
   const ink=document.createElement('span');ink.className='owned-impact-pass';
   ink.style.mask='none';ink.style.zIndex=1;face.parentNode.append(ink);
   pulse={ink,paint:uiFilm(ink,'impact')};activePulses.set(face,pulse);
 }
 pulse.time=0;pulse.paint(0);
}
export function advanceOwnedPanels(delta){
 for(const [face,pulse] of activePulses){
   const t=pulse.time+=delta/1000;
   const age=t-.065,p=Math.max(0,age/.95);
   if(p>=1||!face.isConnected){
     pulse.ink.remove();
     face.style.removeProperty('translate');activePulses.delete(face);continue;
   }
   const scale=face.offsetWidth/panelWidth;
   const press=t/.075,rebound=(t-.075)/.11,settle=(t-.185)/.28;
   const y=Math.round(scale*(press<1?9*press**2*(3-2*press):rebound<1?-10+19*(1-rebound)**3:settle<1?-10*(1-settle)**3:0));
   face.style.translate='0 '+y+'px';
   if(age<0)continue;
   pulse.ink.style.translate='0 '+y+'px';pulse.paint(p*.8);
 }
}
