// Weather tiles use the field's local CSS pixel coordinates on both entry points.
function placeFieldRain(layer,width,height,seconds,storm,reduced){
  const scale=width/320;
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const age=(reduced?.38:seconds)+row*.57+col*.31;
    layer.draw('145-rain',(col+.5)*width/2,(row+.5)*height/2,age,
      {loop:true,flip:col===1,scale,opacity:storm?.95:.65});
  }
}
