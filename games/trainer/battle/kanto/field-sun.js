// Times are simulation seconds, so pausing and seeking preserve the lighting frame.
function sunlightLevel(age, sinceEnd) {
  function ease(t) {
    t=Math.max(0,Math.min(1,t));
    return t*t*(3-2*t);
  }
  return ease((age-.20)/.95)*(1-ease(sinceEnd/.60));
}

// Pixel corona expands from the caster's body before the field brightens.
function paintSunrise(ctx,cx,cy,age) {
  if(age<=0||age>=1.15)return;
  const t=age/1.15, pulse=Math.sin(Math.PI*t);
  ctx.save();
  ctx.translate(Math.round(cx),Math.round(cy));
  const radius=5+13*Math.sin(t*Math.PI/2);
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,dx=Math.cos(angle),dy=Math.sin(angle);
    const length=Math.ceil(3*pulse);
    for(let j=0;j<=length;j++){
      ctx.globalAlpha=pulse*(j===length?.72:.95);
      ctx.fillStyle=j===length?'#ffe7a2':'#f9b85e';
      ctx.fillRect(Math.round(dx*(radius+j)),Math.round(dy*(radius+j)*.88),2,2);
    }
  }
  ctx.restore();
}
