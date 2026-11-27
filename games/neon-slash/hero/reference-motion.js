import {MOTION_DATA} from './quaternius-motion-data.js';
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
// Target time -> actual source time. Existing clip durations and hit events stay stable.
const mappings={
 lightAttack:['Sword_Regular_A',.72,[[0,0],[.23,.233333],[.36,.433333],[.72,1.4]],{recovery:'Sword_Regular_A_Rec'}],
 heavyAttack:['Sword_Heavy_Combo',1.95,[[0,2.15],[.48,2.35],[.9,2.52],[1.04,2.65],[1.18,2.85],[1.95,4.333333]]],
 attack:['Sword_Heavy_Combo',1.5,[[0,2.15],[.35,2.35],[.44,2.52],[.59,2.65],[.87,2.95],[1.5,4.333333]]],
 combo3:['Sword_Regular_Combo',2.8,[[0,0],[.4,.233333],[.86,.716667],[1.38,1.4],[1.78,1.583333],[2.22,2.1],[2.8,3]]],
 normal1:['Sword_Heavy_Combo',.72,[[0,0],[.3,.483333],[.58,.8],[.72,.8]]],
 normal2:['Sword_Heavy_Combo',.78,[[0,.8],[.33,1.15],[.64,1.47],[.78,1.47]]],
 normal3:['Sword_Heavy_Combo',.88,[[0,1.47],[.42,1.8],[.72,2.15],[.88,2.15]]],
 normal4:['Sword_Heavy_Combo',1.35,[[0,2.15],[.4,2.35],[.57,2.52],[.78,2.65],[.94,2.78],[1.12,3.5],[1.35,4.333333]]],
 normalCombo4:['Sword_Heavy_Combo',2.99,[[0,0],[.3,.483333],[.58,.8],[.81,1.15],[1.12,1.47],[1.44,1.8],[1.74,2.15],[2.04,2.35],[2.21,2.52],[2.42,2.65],[2.58,2.78],[2.76,3.5],[2.99,4.333333]]],
 dashAttack:['Sword_Dash',1.65,[[0,0],[.342,.16],[.576,.27],[.711,.316667],[.963,.8],[1.197,1.15],[1.65,1.566667]],{travel:true}],
 guard:['Sword_Block',1.4,[[0,0],[.3,.2],[.56,.4],[.67,.55],[.89,.7],[1.4,1.233333]],{noBlade:true,preserveArmPose:true}],
 hit:['Hit_Knockback',.95,[[0,0],[.08,.07],[.18,.17],[.34,.2],[.62,.07],[.95,0]],{noBlade:true,relativeBody:true}]
};
export const REFERENCE_MOTIONS=Object.fromEntries(Object.entries(mappings).map(([id,[clip,duration,warp,extra={}]])=>[id,{id,clip,duration,warp,...extra}]));
export const REFERENCE_CREDIT={name:'Ludo.ai Sprite Animation Presets',url:'https://ludo.ai/tools/animation-presets/weapons#sword-combos',dataSource:{name:'Quaternius Universal Animation Library 2 Standard',url:MOTION_DATA.source,license:MOTION_DATA.license},viewYaw:MOTION_DATA.viewYaw};
function track(name,time){
 const c=MOTION_DATA.tracks[name],t=Math.max(0,Math.min(c.duration,time)),f=t/c.duration*(c.frames.length-1),i=Math.min(c.frames.length-2,Math.floor(f)),u=f-i;
 return c.frames[i].map((v,j)=>v+(c.frames[i+1][j]-v)*u);
}
export function referenceSample(id,time){
 const c=REFERENCE_MOTIONS[id];if(!c)return null;
 const t=Math.max(0,Math.min(c.duration,Number.isFinite(time)?time:0));let i=c.warp.findIndex((k,i)=>i>0&&t<=k[0]);if(i<0)i=c.warp.length-1;
 const [ta,a]=c.warp[i-1],[tb,b]=c.warp[i],sourceTime=a+(b-a)*(t-ta)/(tb-ta),source=MOTION_DATA.tracks[c.clip];
 const values=sourceTime>source.duration&&c.recovery?track(c.recovery,sourceTime-source.duration):track(c.clip,sourceTime);
 const weight=smooth(t/Math.min(.14,c.duration*.18))*smooth((c.duration-t)/Math.min(.2,c.duration*.2));
 const channels=Object.fromEntries(MOTION_DATA.columns.map((k,j)=>[k,values[j]]));
 const first=track(c.clip,c.warp[0][1]);if(c.relativeBody){channels.body-=first[0];channels.head-=first[1];channels.y=Math.max(20,channels.y-first[8]+30);}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const depth={upper:clamp(channels.upper,-65,65)*weight,fore:clamp(channels.fore,-65,65)*weight,yaw:clamp(channels.yaw,-72,72)*weight,roll:clamp(channels.roll,-65,65)*weight};
 return {channels,depth,weight,sourceTime,config:c};
}
