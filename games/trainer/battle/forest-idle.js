import frames from './forest/idle/frames.js?v=breathing-1';

export {frames as idleTicks};
export const idleSheet=id=>`forest/idle/${id}.png?v=breathing-1`;

export function animateIdle(element,ticks,draw){
 if(ticks.length<2)return;
 const total=ticks.reduce((sum,length)=>sum+length,0);
 let elapsed=0;
 const keys=ticks.map((length,index)=>{
   const key={...draw(index),offset:elapsed/total,easing:'steps(1,end)'};
   elapsed+=length;
   return key;
 });
 keys.push({...draw(0),offset:1});
 return element.animate(keys,{duration:total*1000/60,iterations:Infinity});
}
