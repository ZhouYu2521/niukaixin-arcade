// One row per actual public preview frame, 40 ms each. Human silhouettes are
// adapted to the mech's own bones; timestamps and frame holds are exact.
// [blade angle, holding-hand x/y, free-hand x/y, torso, crouch, lift, support]
const rows=[
 [18,90,120,80,145,5,35,0,0],
 [55,-20,140,100,140,12,65,0,0],
 [55,-20,140,100,140,12,65,0,0],
 [0,165,35,10,180,7,40,-15,0],
 [-73,110,-125,-20,185,-3,25,-45,0],
 [-73,110,-125,-20,185,-3,25,-45,0],
 [-34,65,75,240,90,5,45,0,0],
 [-34,65,75,240,90,5,45,0,0],
 [-12,170,-12,-20,175,12,45,0,0],
 [0,187,-15,-35,180,16,49,0,0],
 [0,187,-15,-35,180,16,49,0,0],
 [0,187,-15,-35,180,16,49,0,0],
 [0,187,-15,-35,180,16,49,0,0],
 [-20,120,10,75,125,6,40,0,.25],
 [-90,-38,-184,80,145,0,30,0,1],
 [-142,-120,-144,80,145,0,25,0,1],
 [-202,-158,-100,80,145,0,22,-65,1],
 [-202,-158,-100,80,145,0,22,-65,1],
 [-192,-156,-104,80,145,0,22,-90,1],
 [0,184,-35,15,190,27,62,0,0],
 [28,150,90,0,205,27,79,0,0],
 [34,130,124,0,205,27,85,0,0],
 [34,130,124,0,205,27,85,0,0],
 [34,130,124,0,205,27,85,0,0],
 [34,130,124,0,205,27,85,0,0],
 [34,130,124,0,205,27,85,0,0],
 [18,130,110,55,165,15,60,0,0],
 [4,110,115,75,150,8,45,0,0],
 [0,100,120,80,145,5,35,0,0],
 [0,90,120,80,145,5,35,0,0]
];
export const WUXIA_COMBO_TIMING={fps:25,frameCount:30,frameDuration:.04,duration:1.2,contactFrames:[3,9,19],supportFrames:[14,18],source:'https://img.itch.zone/aW1hZ2UvNTAwNDgzMy8zMDY1ODYyOC5naWY=/original/7snDlX.gif'};
export const comboFrameAt=t=>Math.max(0,Math.min(29,Math.floor((Number.isFinite(t)?t:0)/.04+1e-7)));
const cache=new Map();
export function sampleWuxiaComboFrame(time,pose,fitFeet,support){
 const index=comboFrameAt(time);if(cache.has(index))return {...cache.get(index)};
 const [blade,hx,hy,fx,fy,body,y,lift,weight]=rows[comboFrameAt(time)];
 let p=pose({body,head:-body*.5,y,rootY:lift},[hx,hy],blade,[fx,fy],{yaw:0,fore:0,upper:0,roll:0});p.supportGrip=weight;
 if(index>=16&&index<=18)Object.assign(p,{frontFootX:-110,backFootX:100,frontFootY:-100,backFootY:-60});
 // Find the nearest own-rig holding position where the second arm can reach.
 if(weight===1)p=support(p,true);
 else p=support(p);
 p=fitFeet(p);cache.set(index,{...p});return {...p};
}
