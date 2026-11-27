import {visualRig} from './combat-visuals.js';
import {CLIPS,samplePose,solveRig,swordPoints,contactPoint,clipPreviewOptions} from './fight-rig-model.js';
import {drawCharacter} from './original-rig-renderer.js';
import {drawMovementTrail} from './fight-rig-renderer.js';
import {combatPreview} from './combat-feedback.js';
import {drawCombatEffects,drawPreviewShield,drawHitBurst,shieldContact} from './combat-effects.js';
export function drawCombatPreview(ctx,images,action,time,options={},context={},effects=true,width=700,height=230){
 const state=combatPreview(action,time,context),c=CLIPS[action],first=c.hits?.[0],contact=first?contactPoint(action,first.time,first.contactPart):null;
 let enemyX=(contact?.x??1000)+50;
 if(c.parryWindow){const p=samplePose(action,state.defense.time),blade=visualRig('lightAttack',CLIPS.lightAttack.hitTime).blade;enemyX=blade.tip.x+shieldContact(p).x;}
 const scale=Math.min((width-42)/(enemyX+1200),(height-24)/1450),origin=width/2-enemyX*scale/2,ground=height-16;
 ctx.clearRect(0,0,width,height);ctx.fillStyle='#081421';ctx.fillRect(0,0,width,height);ctx.strokeStyle='#2b6f8a44';ctx.lineWidth=1;
 for(let x=0;x<width;x+=40){ctx.beginPath();ctx.moveTo(x,height*.65);ctx.lineTo(x,ground);ctx.stroke();}ctx.beginPath();ctx.moveTo(0,ground);ctx.lineTo(width,ground);ctx.stroke();
 ctx.save();ctx.translate(origin,ground);ctx.scale(scale,scale);
 ctx.save();ctx.translate(enemyX,0);ctx.scale(-1,1);ctx.globalAlpha=.65;ctx.filter='hue-rotate(135deg)';const ep=samplePose(state.enemyAction,state.enemyTime);drawCharacter(ctx,images,visualRig(state.enemyAction,state.enemyTime,ep).nodes,ep,{...clipPreviewOptions(state.enemyAction,options),selectedPart:undefined});ctx.restore();
 if(effects&&state.lastHit)drawHitBurst(ctx,enemyX-10,-650,time-state.lastHit.time,state.lastHit.color??'#89f8ff',state.lastHit.strength??1);
 const p=state.playerPose,ns=visualRig(action,time,p,context).nodes,opts=clipPreviewOptions(action,options);
 if(effects&&(!c.requiresParry||state.defense.result==='parry'))drawMovementTrail(ctx,images,action,time,opts);
 drawCharacter(ctx,images,ns,p,{...opts,selectedPart:undefined});
 if(effects){drawPreviewShield(ctx,p);drawCombatEffects(ctx,action,time,context,p);}
 ctx.restore();return state;
}
