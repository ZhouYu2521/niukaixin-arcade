// Source presets from Render2.triggerSlotWinEffects and ui.config.jackpotBanner.
export const grades={
  normal:{paper:6,sparks:1,flash:0,ink:'#ffe64d',speed:[60,150]},
  advanced:{paper:12,sparks:3,flash:.08,ink:'#80ff80',speed:[80,200]},
  rare:{paper:20,sparks:5,flash:.18,ink:'#4db3ff',speed:[100,260],land:.52,cue:'winrare'},
  special:{paper:20,sparks:5,flash:.18,ink:'#f04fd8',speed:[100,260],land:.52,cue:'winrare'},
  legendary:{paper:35,sparks:8,flash:.35,ink:'#ffbf26',speed:[120,340],land:.92,cue:'winlegend'},
  prism:{paper:75,sparks:15,flash:.6,ink:'#fff2ff',speed:[150,480],land:1.25,cue:'winprism'}
};
export function starField(line,points,preset){
  return line.flatMap(cell=>Array.from({length:preset.sparks},()=>{
    const a=Math.random()*2*Math.PI,r=5+Math.random()*20;
    return {x:points[cell].x+Math.cos(a)*r,y:points[cell].y+Math.sin(a)*r,
      size:10+Math.random()*10,angle:a,spin:(Math.random()<.5?-1:1)*(2+Math.random()*4),duration:.4+Math.random()*.3};
  }));
}
export function drawStars(ctx,stars,preset,sec){
  for(const s of stars){
    const p=sec/s.duration;if(p<0||p>=1)continue;
    const r=s.size*Math.sin(Math.PI*p);
    ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.angle+s.spin*sec);
    ctx.globalAlpha=.9*(1-p);ctx.fillStyle=preset.ink;
    ctx.fillRect(-r,-1.25,2*r,2.5);ctx.fillRect(-1.25,-r,2.5,2*r);
    ctx.fillStyle='#fffee9';ctx.fillRect(-r/4,-r/4,r/2,r/2);ctx.restore();
  }
}
export function jackpotBanner(ctx,sec,reduced){
  if(sec<0||sec>=4.7)return;
  const opacity=reduced?1:Math.min(1,sec/.2,(4.7-sec)/.5);
  ctx.save();ctx.globalAlpha=opacity;
  // Coordinates on the adapted 792px-wide cabinet, anchored to Rotom's pupils.
  for(const x of [82,137]){
    const size=reduced?7:Math.min(1,sec/.45)*(8+2*Math.sin(sec*Math.PI*3.6));
    ctx.save();ctx.translate(x,99);ctx.fillStyle='#ffec91';ctx.shadowColor='#ffca39';ctx.shadowBlur=9;
    ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(2,-2);ctx.lineTo(size,0);ctx.lineTo(2,2);ctx.lineTo(0,size);ctx.lineTo(-2,2);ctx.lineTo(-size,0);ctx.lineTo(-2,-2);ctx.closePath();ctx.fill();ctx.restore();
  }
  const word='JACKPOT!', fontSize=reduced?24:24+2*Math.sin(sec*Math.PI*2);
  ctx.font='900 '+fontSize+'px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=3;
  const advance=fontSize*.75;
  [...word].forEach((letter,i)=>{
    const beat=Math.max(0,sec-i*.08)%(.26+.08*word.length);
    const jump=reduced||beat>.26?0:8*Math.sin(Math.PI*beat/.26);
    const x=109+(i-(word.length-1)/2)*advance,y=47-jump;
    const foil=ctx.createLinearGradient(x-6,y-fontSize,x+6,y);
    foil.addColorStop(0,'white');foil.addColorStop(.46,'#fff1a2');foil.addColorStop(.53,'hsl('+((sec*90+i*24)%360)+' 86% 76%)');foil.addColorStop(1,'#ffc054');
    ctx.strokeStyle='#49344c';ctx.strokeText(letter,x,y+1);ctx.fillStyle=foil;ctx.fillText(letter,x,y);
  });ctx.restore();
}
