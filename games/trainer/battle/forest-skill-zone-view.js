import {artLayer,artFrame} from './forest-art-layer.js';
export function drawSkillZone(root,zone){
 const {shape,rule,direction}=zone;
 const kind=shape.kind==='cone'?'fire':shape.kind==='line'&&rule.status==='burn'?'burn-line':rule.status??(rule.slow?'slow':rule.edge?'burn':'ice');
 const center=shape.kind==='circle'?zone.aim:zone.origin;
 const layer=artLayer(root,'skill-field-footprint',{transformOrigin:'0 0',zIndex:'0'});
 layer.dataset.skillZone=zone.cast.move.name;
 function paint(point,clock){
   const directionDegrees=Math.atan2(direction.y,direction.x)*180/Math.PI;
   let transform='translate('+point.x+'px,'+point.y+'px) scale(2.5,1) ';
   if(shape.kind==='line')transform+='rotate('+directionDegrees+'deg) translateX('+shape.length/2+'px) scale('+shape.length/64+','+shape.width/64+')';
   else if(shape.kind==='cone')transform+='rotate('+directionDegrees+'deg) scale('+shape.length/32+')';
   else transform+='scale('+shape.radius/32+')';
   layer.style.transform=transform;
   artFrame(layer,p=>p.draw('field-'+kind,0,0,(clock-zone.began)/10,{loop:true}));
 }
 paint(center,zone.began);
 return {move(point,clock){paint(point,clock)},remove(){layer.remove()}};
}
