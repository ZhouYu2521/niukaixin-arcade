// Coordinates are native sprite pixels. Both the forest and atlas place these
// pre-rendered cells at the current caster hand and the actual target body.
globalThis.mewtwoPressureMotion=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const pose=(p,skill)=>skill?(p<.08?36:p<.19?39:p<.31?42:p<.42?44:p<.53?43:p<.63?44:p<.72?42:p<.85?44:p<.95?43:48):
   (p<.12?49:p<.24?51:p<.39?54:p<.51?57:p<.62?55:p<.78?57:60);
 function basic(p,a,b,extra,bonus,put){
   const spell=(id,key,t,x,y,sx=1,sy=sx)=>{if(t>=0&&t<=1)put(id,'a-'+key,t,x,y,sx,sy,0);};
   spell('gather','cradle',(p-.09)/.32,...a,.78);
   spell('space','fold',(p-.23)/.36,...b,.82);
   if(!extra)return;
   const start=bonus-.22,q=(p-start)/.34,close=clamp((p-start)/.22);
   const r=25*(1-close**2)+2;
   spell('left','shutter',q,b[0]-r,b[1]-2,.85,.85);
   spell('right','shutter',q,b[0]+r,b[1]+2,-.85,.85);
   spell('break','rupture',(p-bonus+.015)/.28,...b,.87);
 }
 function blades(p,a,b,face,hits,allowed,put){
   const mounts=[[-6,-19],[9,-13],[-16,-5]],initial=[-.54,-.12,.38];
   const tilt=face===1?0:Math.PI;
   for(let i=0;i<allowed;i++){
     const h=hits[i],release=h-.145,rise=clamp((p-.015-i*.027)/.135);
     if(rise<=0)continue;
     const ox=a[0]+face*mounts[i][0],oy=a[1]+mounts[i][1]+(1-rise)*8;
     const c=Math.atan2(b[1]-oy,b[0]-ox),aimDelta=Math.atan2(Math.sin(c-tilt),Math.cos(c-tilt));
     const direction=tilt+mix(initial[i]*face,aimDelta,clamp((p-.14)/Math.max(.05,release-.14)));
     let x=ox,y=oy,angle=direction,scale=rise*(i===2?.91:.76);
     const flight=clamp((p-release)/(h-release));
     if(p>=release){
       x=mix(ox,b[0],flight**1.6);y=mix(oy,b[1],flight**1.6);
       angle=c;
       if(p>h){const through=clamp((p-h)/.09);x+=Math.cos(c)*through*15;y+=Math.sin(c)*through*15;scale*=1-through;}
     }
     if(p>=release&&p<h+.055){
       const travel=clamp((p-release)/(h+.055-release));
       put('trail'+i,'a-wake',travel,x-Math.cos(c)*9,y-Math.sin(c)*9,.95,.74,c);
     }
     if(scale>.04)put('blade'+i,'a-blade'+(i+1),.12+.72*clamp((p-.02)/(h+.08)),x,y,scale,scale,angle);
     if(p>=h-.006&&p<h+(i===2?.21:.12))put('cut'+i,i===2?'a-rupture':'a-puncture',clamp((p-h+.006)/(i===2?.21:.12)),...b,i===2?1:.68,i===2?1:.68,c);
   }
 }
 return {basic,blades,pose};
})();
