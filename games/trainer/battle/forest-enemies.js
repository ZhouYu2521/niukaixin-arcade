import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {moves} from './pokemon-panel-data.js?v=move-category-1';
import {forestEnemyArt} from './forest-enemy-art.js';
import {forestCombatProfiles} from './forest-enemy-profiles.js';

import {campaignEnemyArt} from './campaignEnemyArt.js';
const profiles=Object.entries(forestCombatProfiles);
// The original sheets have a smaller body inside each cel than the Pokémon sheets.
const scale=1.6;
export const enemySprites=Object.fromEntries(profiles.map(([id])=>{
 const model=forestEnemyArt[id]??campaignEnemyArt[id],{clips,size}=model,basic=clips[model.attack];
 const attackStart=40,walkStart=attackStart+basic.frames.length;
 const cels=Array.from({length:walkStart+clips.walk.frames.length},(_,i)=>clips.idle.frames[i%clips.idle.frames.length]);
 for(const [i,frame] of basic.frames.entries())cels[attackStart+i]=frame;
 for(const [i,frame] of clips.walk.frames.entries())cels[walkStart+i]=frame;
 if(clips.hit)cels[18]=clips.hit.frames[0];
 const alternateStart=cels.length;
 if(clips.attack2)cels.push(...clips.attack2.frames);
 const secondaryMeleeStart=cels.length;
 if(id==='Lizard Hunter')cels.push(...clips.attack.frames);
 const spinStart=cels.length;
 if(clips.attack3)cels.push(...clips.attack3.frames);
 const shieldStart=cels.length;
 if(clips.shield)cels.push(...clips.shield.frames);
 const deathStart=cels.length;
 cels.push(...clips.death.frames);
 const bounds=cels.map(([, , ,left,top,right,bottom])=>{
   const x=(left+right)/2,y=(top+bottom)/2;
   return [left,top,right,bottom,x,y,x,top+4,right,y].map(value=>value*scale);
 });
 const ticks=clip=>clip.frames.map(()=>clip.ms*60/1000);
 moveAnchors[id]=[size*scale,bounds,null,[attackStart,model.contact-1,ticks(basic)],[walkStart,ticks(clips.walk)]];
 return [id,{...model,cels,scale,attackStart,alternateStart,secondaryMeleeStart,spinStart,shieldStart,deathStart}];
}));

// Flipping the native sheet preserves its idle foot at the same battlefield point.
export function enemyTurnOffset(id,facing){
 const sprite=enemySprites[id];
 return sprite&&facing>=0?-sprite.turnPx*sprite.scale:0;
}

const enemyMoves=Object.fromEntries(profiles.map(([id,p])=>[id,[{
 name:p.move,type:'无属性',category:p.category,power:'40',castRange:p.range,
 rangeMode:p.mode,reach:p.mode==='projectile'||p.mode==='direct'?'远程':'近战',effect:'',
}]]));

export function battleMoves(id){
 return enemyMoves[id]??moves[id];
}

export function fighterPortrait(id){
 return enemySprites[id]?'../original/'+enemySprites[id].portrait:'../atlas/sprites/'+id+'.png';
}
