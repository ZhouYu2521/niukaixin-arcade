import {CLIPS,solveRig,samplePose} from './fight-rig-model.js';
import {sampleDepth,projectWeaponRig} from './weapon-depth.js';
import {defenseOutcome} from './combat-feedback.js';
export function visualRig(action,time,pose=samplePose(action,time),context={}){
 const clip=CLIPS[action],blocked=clip.requiresParry&&defenseOutcome(action,context.incomingTime)?.result!=='parry';
 return projectWeaponRig(solveRig(pose),blocked?undefined:sampleDepth(clip,time));
}
