import {TIEQUAN_PROFILE} from './tiequan/profile.js';
// Display sizes use visible pixels in the baked walk start pose, not PNG canvas
// height. Ronin's idle body (without the sword) is 221 world pixels tall.
// One uniform scale per actor applies to every frame, weapon and body part.
export const ENEMY_DISPLAY = Object.freeze({
 pipe:    { referenceHeight:159, targetHeight:220, topFromAnchor:158 },
 dual:    { referenceHeight:168, targetHeight:215, topFromAnchor:166 },
 shield:  { referenceHeight:164, targetHeight:245, topFromAnchor:164 },
 charger: { referenceHeight:167, targetHeight:255, topFromAnchor:164 },
 gunner:  { referenceHeight:166, targetHeight:220, topFromAnchor:165 },
 drone:   { referenceHeight:188, targetHeight:188, topFromAnchor:177 },
 hammer:  { referenceHeight:171, targetHeight:265, topFromAnchor:168 },
 bomber:  { referenceHeight:164, targetHeight:220, topFromAnchor:163 },
 hook:    { referenceHeight:177, targetHeight:235, topFromAnchor:175 },
 repair:  { referenceHeight:183, targetHeight:210, topFromAnchor:181 },
});

export function enemyDisplay(type, boss=false){
 if(type==='tiequan')return {scale:1,barOffset:TIEQUAN_PROFILE.barOffset,shadowRadius:TIEQUAN_PROFILE.shadowRadius};
 const size=ENEMY_DISPLAY[type];
 if(!size)return {scale:1,barOffset:boss?245:202,shadowRadius:boss?82:43};
 const scale=size.targetHeight/size.referenceHeight;
 return {
  scale,
  barOffset:size.topFromAnchor*scale+(boss?38:25),
  shadowRadius:(boss?60:43)*scale,
 };
}
