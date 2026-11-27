// Uses the original cutout's canvas, grip (121,691), guard and blade axis.
// This texture replacement also follows its existing depth projection.
export const LASER_SWORD=Object.freeze({width:596,height:824,grip:Object.freeze([121,691]),tip:Object.freeze([586,9])});
export function createLaserSword(createCanvas){
 const cv=createCanvas(LASER_SWORD.width,LASER_SWORD.height),c=cv.getContext('2d');
 c.save();c.translate(...LASER_SWORD.grip);c.rotate(Math.atan2(-682,465));
 c.lineCap='round';
 const line=(x1,x2,width,color)=>{c.beginPath();c.moveTo(x1,0);c.lineTo(x2,0);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
 // The rounded tip ends at the same physical tip as the original sword.
 const tip=Math.hypot(465,682),end=tip-17;
 line(87,end,52,'#22dfff26');line(87,end,39,'#12dfff99');
 line(87,end,32,'#11e2f1');line(87,end,21,'#a5ffff');line(87,end,11,'#f1ffff');
 // Short, thick emitter and cylindrical hilt, in the character's hard-edge palette.
 c.fillStyle='#071325';c.fillRect(-116,-22,202,44);
 c.fillStyle='#244663';c.fillRect(-110,-16,176,32);
 c.fillStyle='#64899d';c.fillRect(-110,-16,176,9);
 c.fillStyle='#10263e';c.fillRect(-110,8,176,8);
 for(const x of [-98,-73,-48,-23,2]){c.fillStyle='#0b1b30';c.fillRect(x,-15,8,30);}
 c.fillStyle='#09182b';c.fillRect(54,-29,35,58);
 c.fillStyle='#527893';c.fillRect(60,-22,23,44);
 c.fillStyle='#b6edee';c.fillRect(61,-22,22,9);
 c.fillStyle='#13e4f1';c.fillRect(79,-17,10,34);
 c.fillStyle='#20dcea';c.fillRect(18,-7,23,8);
 c.restore();return cv;
}
