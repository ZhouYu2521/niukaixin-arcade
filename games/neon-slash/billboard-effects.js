// Faults affect the sign faces only. The surrounding street never flashes.
export const COMMERCIAL_BILLBOARDS=[
 {phase:0,seed:1,face:[[1421,260],[1671,269],[1671,431],[1421,431]]},
 {phase:3.7,seed:3,face:[[2481,236],[2835,262],[2835,401],[2481,401]]},
 {phase:7.4,seed:5,face:[[4730,154],[5124,154],[5124,235],[4730,235]]},
 {phase:1.8,seed:7,face:[[6554,149],[6915,149],[6915,251],[6554,251]]},
 {phase:5.2,seed:9,face:[[9240,269],[9560,269],[9568,278],[9568,375],[9557,388],[9249,388],[9238,378],[9238,280]]},
 {phase:9.1,seed:11,face:[[11413,103],[11834,124],[11834,232],[11413,218]]}
];
const noise=value=>{const n=Math.sin(value*127.1+311.7)*43758.5453;return n-Math.floor(n);};
export function billboardPower(time,{phase=0,seed=1}={}){
 const shifted=Math.max(0,time+phase),cycle=Math.floor(shifted/13.4),t=shifted-cycle*13.4;
 const variation=noise(cycle*17+seed),start=1.4+variation*3.4,age=t-start;
 if(age<0)return 1;
 // Uneven contact: two short interruptions, a deeper outage, then recovery.
 if(age<.10+variation*.05)return .06;
 if(age<.26)return .92;
 if(age<.41+variation*.06)return .26;
 if(age<.78)return 1;
 if(age<1.13+variation*.15)return .035;
 if(age<1.55)return .68+.32*clamp01((age-1.13-variation*.15)/(.42-variation*.15));
 // Some cycles also sag briefly, so each sign avoids a mechanical on/off loop.
 if(variation>.58&&age>2.3&&age<3.05)return .42;
 return 1;
}
const clamp01=value=>Math.max(0,Math.min(1,value));
export function drawBillboardFaults(ctx,billboards,camera,time){
 for(const sign of billboards){
  const left=Math.min(...sign.face.map(point=>point[0])),right=Math.max(...sign.face.map(point=>point[0]));
  if(right<camera||left>camera+1280)continue;
  const power=billboardPower(time,sign);if(power>=1)continue;
  ctx.save();ctx.beginPath();sign.face.forEach(([x,y],i)=>i?ctx.lineTo(x-camera,y):ctx.moveTo(x-camera,y));ctx.closePath();
  // Dim the intact art, including its lettering, without replacing any pixels.
  ctx.fillStyle='#061022';ctx.globalAlpha=.96*(1-power);ctx.fill();ctx.restore();
 }
}
