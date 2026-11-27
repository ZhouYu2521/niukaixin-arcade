const modulo=(x,n)=>(x%n+n)%n;
const seed=i=>modulo(Math.sin(i*78.233+12.9898)*43758.5453,1);
export function createWeather(){return {time:0,stepCooldown:0,splashes:[]};}
export function updateWeather(weather,dt,mode,player,enabled=true){
 if(!enabled)return;weather.time+=dt;weather.stepCooldown=Math.max(0,weather.stepCooldown-dt);
 for(const splash of weather.splashes)splash.age+=dt;
 weather.splashes=weather.splashes.filter(splash=>splash.age<.4);
 if(mode!=='rain'){weather.splashes.length=0;return;}
 if(player.moving&&weather.stepCooldown===0){weather.splashes.push({x:player.x,y:player.y+5,age:0});weather.stepCooldown=.19;}
}
export function rainStreaks(time,camera,front=false){
 return Array.from({length:front?24:42},(_,i)=>{
  const j=i+(front?80:0),speed=(front?570:340)+seed(j+20)*110;
  return {x:modulo(seed(j)*1700-time*48-camera*(front?.14:.055),1480)-100,
   y:modulo(seed(j+10)*900+time*speed,860)-70,length:front?21:13,alpha:front?.26:.14};
 });
}
function drawRain(ctx,time,camera,front){ctx.save();ctx.lineCap='round';ctx.lineWidth=front?1.7:1.2;for(const streak of rainStreaks(time,camera,front)){ctx.strokeStyle=`rgba(157,205,236,${streak.alpha})`;ctx.beginPath();ctx.moveTo(streak.x,streak.y);ctx.lineTo(streak.x-4,streak.y+streak.length);ctx.stroke();}ctx.restore();}
export function drawWeatherGround(ctx,weather,mode,camera){
 if(mode==='rain'){
  drawRain(ctx,weather.time,camera,false);ctx.save();ctx.lineWidth=1.3;
  for(let i=0;i<14;i++){const age=modulo(weather.time*.9+seed(i+130),1);if(age>.7)continue;const x=modulo(seed(i+160)*1600-camera,1500)-100,y=520+seed(i+190)*112;
   ctx.strokeStyle=`rgba(123,211,238,${(1-age/.7)*.17})`;ctx.beginPath();ctx.ellipse(x,y,3+age*16,1+age*4,0,0,Math.PI*2);ctx.stroke();}
  for(const splash of weather.splashes){const f=splash.age/.4,x=splash.x-camera;ctx.strokeStyle=`rgba(158,239,255,${(1-f)*.65})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,splash.y,9+f*25,2+f*5,0,0,Math.PI*2);ctx.stroke();for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(x+side*(9+f*12),splash.y-f*12);ctx.lineTo(x+side*(12+f*17),splash.y-f*7);ctx.stroke();}}
  ctx.restore();
 }else if(mode==='mist'){
  ctx.save();for(let i=0;i<3;i++){const x=modulo(i*610+weather.time*11-camera*.15,1900)-300,y=450+i*35;ctx.save();ctx.translate(x,y);ctx.scale(430,48);const fog=ctx.createRadialGradient(0,0,0,0,0,1);fog.addColorStop(0,'rgba(97,157,198,.095)');fog.addColorStop(1,'rgba(97,157,198,0)');ctx.fillStyle=fog;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.restore();
 }
}
export function drawWeatherFront(ctx,weather,mode,camera){if(mode==='rain')drawRain(ctx,weather.time,camera,true);}
