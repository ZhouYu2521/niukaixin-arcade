import {CLIPS,samplePose,solveRig} from './runtime-v4/fight-rig-model.js';
import {visualRig} from './runtime-v4/combat-visuals.js';
export {CLIPS,solveRig};
const samples=new WeakMap();
export function poseFor(action,t){const clip=CLIPS[action];if(!clip)throw Error(`Unknown opening motion: ${action}`);const time=Math.max(0,Math.min(t,clip.duration)),pose=samplePose(action,time);samples.set(pose,{action,time});return pose;}
export function nodesFor(pose){const sample=samples.get(pose);return sample?visualRig(sample.action,sample.time,pose).nodes:solveRig(pose);}
