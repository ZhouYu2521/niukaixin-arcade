// Cosmetic camera offsets, sampled from existing impact-event ages.
// No actor positions, hit boxes, input coordinates or gameplay clocks change.
export const GROUND_SHAKES=Object.freeze({
 brake:{x:3.2,y:4,duration:.22,phase:1},
 meteor:{x:8,y:12,duration:.52,phase:0},
 wave0:{x:3.5,y:5,duration:.24,phase:0},
 wave1:{x:4.8,y:7,duration:.28,phase:.5},
 wave2:{x:6,y:9,duration:.32,phase:1}
});
export function groundShake(effects,{enabled=true}={}){
 let x=0,y=0,active=false;
 if(enabled)for(const e of effects??[]){
  const cfg=GROUND_SHAKES[e.shake],age=e.max-e.life;
  if(!cfg||age<0||age>=cfg.duration)continue;
  const u=age/cfg.duration,fade=(1-u)**2;
  x+=cfg.x*fade*(.7*Math.sin(age*97+cfg.phase)+.3*Math.sin(age*151+1));
  y+=cfg.y*fade*(.8*Math.cos(age*82)+.2*Math.cos(age*137));active=true;
 }
 return {x:Math.max(-8,Math.min(8,x)),y:Math.max(-12,Math.min(12,y)),active};
}

// Extend the existing scene slice without zooming the characters. Neighbouring
// horizontal pixels and clamped top/bottom rows prevent exposed canvas edges.
export function drawShakenSceneLayer(c,image,scene){
 const sx=scene.sourceX-24,sw=scene.sourceWidth+48,dx=-27,dw=1494,h=814.5,pad=20;
 c.drawImage(image,sx,0,sw,1,dx,-pad,dw,pad);
 c.drawImage(image,sx,scene.sourceHeight-1,sw,1,dx,h,dw,pad);
 c.drawImage(image,sx,0,sw,scene.sourceHeight,dx,0,dw,h);
}
