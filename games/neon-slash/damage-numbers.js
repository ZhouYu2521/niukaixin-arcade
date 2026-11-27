export const DAMAGE_NUMBER_DURATION=.82;
export const DAMAGE_NUMBER_FONT='Combat Damage';
export const DAMAGE_NUMBER_STYLE=Object.freeze({fontSize:44,peakScale:2.2,outlineWidth:4,glowRadius:3,slant:-.09});
export const DAMAGE_NUMBER_MOTION=Object.freeze({speedMin:110,speedMax:210,liftMin:135,liftMax:185,gravityMin:640,gravityMax:800,drag:1.6,minScale:.74,shrinkRate:4.4,fadeStart:.54});
let fontPromise;
export function loadDamageNumberFont(){
 if(typeof FontFace==='undefined')return Promise.resolve();
 return fontPromise??=new FontFace(DAMAGE_NUMBER_FONT,`url("${new URL('./assets/fonts/Oxanium-wght.ttf',import.meta.url).href}")`,{weight:'800'}).load().then(face=>{document.fonts.add(face);});
}
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};
// Keep the immediate large-to-small motion; randomized flight is authored for
// this game. Sample visual randomness once at birth, never during rendering.
const tint=[[0,32],[4/60,97],[8/60,180],[12/60,234],[15/60,255],[.74,255]];
function sample(points,t){
 for(let i=1;i<points.length;i++)if(t<=points[i][0]){const [a,x]=points[i-1],[b,y]=points[i];return x+(y-x)*clamp((t-a)/(b-a));}
 return points.at(-1)[1];
}
// Conservative ascent plus room for the outline and luminous fringe. Keep the
// complete glyph below the bars by moving it, rather than clipping its top.
export function damageNumberTopExtent(f,scale){return (f.fontSize*.5+DAMAGE_NUMBER_STYLE.outlineWidth/2+DAMAGE_NUMBER_STYLE.glowRadius*2+1)*scale;}
export function createDamageNumber(value,x,y,sequence=0,{targetId=null,random=Math.random,ceilingY}={}){
 const m=DAMAGE_NUMBER_MOTION,side=random()<.5?-1:1;
 const velocityX=side*(m.speedMin+random()*(m.speedMax-m.speedMin));
 const velocityY=-(m.liftMin+random()*(m.liftMax-m.liftMin));
 const gravity=m.gravityMin+random()*(m.gravityMax-m.gravityMin);
 const f={
  kind:'damageNumber',targetId,x,y,text:String(value),
  life:DAMAGE_NUMBER_DURATION,duration:DAMAGE_NUMBER_DURATION,
  velocityX,velocityY,gravity,fontSize:DAMAGE_NUMBER_STYLE.fontSize,ceilingY,
 };
 if(Number.isFinite(ceilingY))f.y=Math.max(y,ceilingY+damageNumberTopExtent(f,DAMAGE_NUMBER_STYLE.peakScale));
 return f;
}
export function damageNumberState(f,ceilingY=f.ceilingY){
 const age=Math.max(0,f.duration-f.life),whiten=(sample(tint,age)-32)/223,m=DAMAGE_NUMBER_MOTION;
 const scale=m.minScale+(DAMAGE_NUMBER_STYLE.peakScale-m.minScale)*Math.exp(-m.shrinkRate*age);
 const ballisticY=f.y+f.velocityY*age+.5*f.gravity*age*age;
 return {
  age,scale,
  x:f.x+f.velocityX*(1-Math.exp(-m.drag*age))/m.drag,
  y:Number.isFinite(ceilingY)?Math.max(ballisticY,ceilingY+damageNumberTopExtent(f,scale)):ballisticY,
  rotation:0,
  alpha:1-smooth((age-m.fadeStart)/(f.duration-m.fadeStart)),
  color:`rgb(${Math.round(65+190*whiten)},255,255)`,
 };
}
export function drawDamageNumber(c,f,camera=0,ceilingY=f.ceilingY){
 const s=damageNumberState(f,ceilingY);if(s.alpha<=0)return;
 c.save();c.translate(s.x-camera,s.y);c.scale(s.scale,s.scale);
 c.transform(1,0,DAMAGE_NUMBER_STYLE.slant,1,0,0);
 c.globalAlpha*=s.alpha;c.font=`800 ${f.fontSize}px "${DAMAGE_NUMBER_FONT}", "Arial Black", sans-serif`;
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='bevel';
 // Solid dark silhouette keeps the luminous edges readable over bright scenery.
 c.shadowBlur=0;c.lineWidth=DAMAGE_NUMBER_STYLE.outlineWidth;c.strokeStyle='#050d25';c.strokeText(f.text,0,.6);
 c.lineWidth=1.8;c.strokeStyle='#ff3cae';c.strokeText(f.text,-.6,.6);
 c.lineWidth=1.5;c.strokeStyle='#25eaff';c.strokeText(f.text,.6,-.4);
 // A compact halo follows the glyphs only; no new impact particles or flash.
 c.shadowColor='rgba(33,234,255,.8)';c.shadowBlur=DAMAGE_NUMBER_STYLE.glowRadius;c.lineWidth=.8;
 c.strokeStyle='#76fcff';c.strokeText(f.text,0,0);c.shadowBlur=0;
 const face=c.createLinearGradient(0,-f.fontSize*.42,0,f.fontSize*.42);
 face.addColorStop(0,'#f4ffff');face.addColorStop(.43,'#edffff');face.addColorStop(.48,s.color);face.addColorStop(1,'#20d7f2');
 c.fillStyle=face;c.fillText(f.text,0,0);
 c.restore();
}
