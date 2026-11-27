import {campaignWaves} from './campaignWaves.js';

export function campaignWave(stage,difficulty,wave,random=Math.random){
 let node=campaignWaves[stage+'|'+difficulty][wave-1];
 while(Array.isArray(node))node=node[Math.floor(random()*node.length)];
 return node;
}
