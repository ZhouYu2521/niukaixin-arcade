import {SKILLS} from './runtime-v4/skill-library.js';
import {CLIPS} from './motion-adapter.js';
export {clamp,smooth,mix,out} from './arcade-timeline.js';
import {clamp} from './arcade-timeline.js';
export const DURATION=42;
const entries=[
 ['mark',1.2,'序章'],['portrait',2,'浪人 · 肖像'],['form',4,'四段刀势 · 剪影'],['portrait2',1.5,'疾 · 肖像'],['dash',2.7,'跃起劈斩 · 剪影'],['burn',1.1,'破幕'],['reveal',3.9,'刀光 · 揭示'],
 ['parry',SKILLS.shieldParry.duration+SKILLS.parryCounter.duration,'架刀盾反 · 反击'],
 ['thunder',SKILLS.thunder.duration,'雷光突进'],['cross',SKILLS.crossSlash.duration,'十字斩'],['flight',SKILLS.flyingSlash.duration,'飞翔斩'],
 ['montage',1.4,'招式 · 闪切'],['charge',SKILLS.chargedSlash.duration,'蓄力斩'],['aura',SKILLS.burst.duration,'暴气'],['beam',SKILLS.destructionCannon.duration,'毁灭炮']
];
let cursor=0;
export const SHOTS=entries.map(([id,duration,label])=>{const s={id,start:cursor,end:cursor+duration,label};cursor=s.end;return s;});
SHOTS.push({id:'title',start:cursor,end:DURATION,label:'霓虹斩击'});
export const TITLE_TIME=cursor;
const skillByShot={thunder:'thunder',cross:'crossSlash',flight:'flyingSlash',charge:'chargedSlash',aura:'burst',beam:'destructionCannon'};
export function shotAt(time){const t=clamp(Number.isFinite(time)?time:0,0,DURATION);return SHOTS.find(s=>t<s.end)||SHOTS.at(-1);}
export function sampleOpening(time){
 const t=clamp(Number.isFinite(time)?time:0,0,DURATION),shot=shotAt(t),local=t-shot.start,p=local/(shot.end-shot.start);
 let action='idle',actionTime=t%CLIPS.idle.duration,skill=skillByShot[shot.id]??null,skillTime=local;
 if(shot.id==='form'){action='normalCombo4';actionTime=Math.min(local,CLIPS.normalCombo4.duration);}
 if(shot.id==='dash'){action='referenceJumpSlash';actionTime=Math.min(local,CLIPS.referenceJumpSlash.duration);}
 if(shot.id==='montage'){action=['normal1','normal2','normal4'][Math.min(2,Math.floor(local/.46))];actionTime=CLIPS[action].hitTime;}
 if(shot.id==='parry'){skill=local<SKILLS.shieldParry.duration?'shieldParry':'parryCounter';skillTime=skill==='shieldParry'?local:local-SKILLS.shieldParry.duration;}
 if(skill)skillTime=clamp(skillTime,0,SKILLS[skill].duration);
 return {t,shot,local,p,action,actionTime,skill,skillTime,ended:t>=DURATION};
}
export const EFFECT_CUES=SHOTS.flatMap(s=>{
 if(s.id==='form')return CLIPS.normalCombo4.hits.map(h=>({time:s.start+h.time,strength:h.strength??1}));
 if(s.id==='dash')return [{time:s.start+CLIPS.referenceJumpSlash.hitTime,strength:1.3}];
 if(s.id==='parry')return [{time:s.start+SKILLS.shieldParry.hit,strength:.8},{time:s.start+SKILLS.shieldParry.duration+SKILLS.parryCounter.hit,strength:1.1}];
 const id=skillByShot[s.id];if(id==='flyingSlash')return SKILLS[id].shots.map(q=>({time:s.start+q+.1,strength:.75}));
 if(id)return [{time:s.start+SKILLS[id].hit,strength:['burst','destructionCannon','chargedSlash'].includes(id)?1.5:1}];
 return s.id==='title'?[{time:s.start,strength:1.4}]:[];
});
