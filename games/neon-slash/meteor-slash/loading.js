import {MeteorWorld,WIDTH,HEIGHT} from './core.js?v=6';
import {FlightFX} from './flight.js?v=2';
const asset=path=>new URL('assets/'+path,import.meta.url).href;
function image(src){return new Promise((resolve,reject)=>{const im=new Image();im.decoding='async';im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
function polygon(c,shape,r){c.beginPath();shape.forEach((v,i)=>{const a=i/shape.length*Math.PI*2,x=Math.cos(a)*r*v,y=Math.sin(a)*r*v;i?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();}
function rock(c,r,alpha=1){
 c.save();c.translate(r.x,r.y);c.rotate(r.a);c.globalAlpha*=alpha;polygon(c,r.shape,r.r);c.fillStyle='#514b71';c.fill();c.strokeStyle='#090d24';c.lineWidth=Math.max(3,r.r*.075);c.stroke();c.save();c.clip();
 c.beginPath();c.moveTo(-r.r,-r.r);c.lineTo(r.r*.55,-r.r);c.lineTo(-r.r*.1,-r.r*.16);c.lineTo(-r.r*.8,r.r*.25);c.closePath();c.fillStyle='#9d8299';c.fill();
 c.beginPath();c.moveTo(r.r,-r.r*.6);c.lineTo(r.r*.1,r.r*.06);c.lineTo(-r.r*.5,r.r);c.lineTo(r.r,r.r);c.closePath();c.fillStyle='#272c4a';c.fill();
 c.beginPath();c.moveTo(-r.r*.42,-r.r*.72);c.lineTo(-r.r*.13,-r.r*.18);c.lineTo(r.r*.19,-r.r*.03);c.lineTo(r.r*.02,r.r*.44);c.lineTo(r.r*.27,r.r*.8);c.strokeStyle='#f39185';c.lineWidth=Math.max(2,r.r*.055);c.lineJoin='bevel';c.stroke();
 c.beginPath();c.moveTo(-r.r*.13,-r.r*.18);c.lineTo(r.r*.42,-r.r*.38);c.strokeStyle='#f6bc9b';c.lineWidth=2;c.stroke();c.restore();c.restore();
}
class LoadingGame{
 constructor(){this.root=document.getElementById('loader');this.canvas=document.getElementById('meteor-canvas');this.ctx=this.canvas?.getContext('2d',{alpha:false});this.running=false;this.progress=0;this.targetProgress=0;this.last=0;this.raf=0;this.pendingError=null;this.flight=new FlightFX();this.motionReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.abort=new AbortController();
  if(!this.canvas){this.ready=Promise.resolve();return;}
  this.resize=()=>{const box=this.canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);this.canvas.width=Math.max(1,Math.round(box.width*dpr));this.canvas.height=Math.max(1,Math.round(box.height*dpr));};
  this.observer=new ResizeObserver(this.resize);this.observer.observe(this.canvas);
  this.ready=this.load();this.bind();this.begin();
 }
 async load(){try{
  const metaTask=fetch(asset('ronin.json'),{priority:'high'}).then(r=>{if(!r.ok)throw Error('ronin metadata');return r.json();});
  const [meta,sprite,bg]=await Promise.all([metaTask,image(asset('ronin.webp')),image(asset('space.webp')).then(bg=>{this.background=bg;return bg;})]);
  this.meta=meta;this.sprite=sprite;this.background=bg;this.world=new MeteorWorld(meta);this.world.onHit=(r)=>this.sound(r);if(this.pointer)this.world.move(this.pointer.x,this.pointer.y);
  // A small rock is already approaching when the lightweight bundle becomes ready.
  this.world.spawn({x:845,y:337,r:26});this.world.spawn({x:1160,y:455,r:62});this.root.dataset.ready='true';this.root.classList.remove('is-error');this.root.querySelector('.meteor-retry').hidden=true;this.pendingError=null;
 }catch(e){console.warn('Meteor loader assets unavailable',e);this.root.dataset.ready='false';this.fail(async()=>{this.ready=this.load();await this.ready;});} }
 bind(){const options={signal:this.abort.signal};
  const pointer=e=>{const b=this.canvas.getBoundingClientRect();const p={x:(e.clientX-b.left)/b.width*WIDTH,y:(e.clientY-b.top)/b.height*HEIGHT};this.pointer=p;this.world?.move(p.x,p.y);};
  this.canvas.addEventListener('pointermove',pointer,options);
  this.canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!this.running)return;e.preventDefault();e.stopPropagation();pointer(e);this.world?.attack();this.unlockSound();if(e.pointerType!=='mouse')this.canvas.setPointerCapture(e.pointerId);},options);
  this.canvas.addEventListener('contextmenu',e=>e.preventDefault(),options);
  document.addEventListener('visibilitychange',()=>{this.last=0;},options);
  this.root.querySelector('.meteor-retry')?.addEventListener('click',()=>this.pendingError?.(),options);
 }
 unlockSound(){try{if(!this.audio)this.audio=new (window.AudioContext||window.webkitAudioContext)();if(this.audio.state==='suspended')this.audio.resume().catch(()=>{});}catch{} }
 sound(radius){const a=this.audio;if(!a||a.state!=='running')return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(220-radius*1.7,t);o.frequency.exponentialRampToValueAtTime(32,t+.12+radius*.001);g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.19);}
 begin(){if(!this.root)return;this.root.hidden=false;document.body.classList.add('meteor-loading');this.root.classList.remove('is-error');this.root.querySelector('.meteor-retry').hidden=true;this.pendingError=null;this.progress=0;this.targetProgress=0;this.paintProgress();if(this.running)return;this.running=true;this.last=0;this.resize();this.raf=requestAnimationFrame(t=>this.frame(t));}
 setProgress(value){this.targetProgress=Math.max(this.targetProgress,Math.min(1,Math.max(0,value)));}
 paintProgress(){const bar=this.root.querySelector('.meteor-track');bar?.setAttribute('aria-valuenow',String(Math.round(this.progress*100)));const fill=this.root.querySelector('#meteor-progress');if(fill)fill.style.width=(this.progress*100)+'%';}
 finish(){this.setProgress(1);this.progress=1;this.paintProgress();this.stop();}
 stop(){this.running=false;cancelAnimationFrame(this.raf);this.root.hidden=true;document.body.classList.remove('meteor-loading');this.audio?.suspend().catch(()=>{});}
 fail(retry=()=>location.reload()){this.beginIfStopped();this.pendingError=retry;this.root.classList.add('is-error');this.root.querySelector('.meteor-retry').hidden=false;}
 beginIfStopped(){if(!this.running)this.begin();}
 frame(now){if(!this.running)return;const dt=this.last?Math.min(.05,(now-this.last)/1000):0;this.last=now;
  if(!document.hidden)this.world?.update(dt);
  this.progress=Math.min(this.targetProgress,this.progress+dt*1.8);this.paintProgress();this.draw(now/1000,dt);
  const score=this.world?.score??0,display=this.root.querySelector('#meteor-score');if(display&&display.textContent!==String(score))display.textContent=String(score);this.root.dataset.score=String(score);
  this.root.dataset.hits=String(this.world?.hits||0);this.root.dataset.freeze=String(this.world?.freeze||0);this.root.dataset.lastHitStop=String(this.world?.lastHitStop||0);this.root.dataset.attack=String(this.world?.attackTime??-1);this.raf=requestAnimationFrame(t=>this.frame(t));
 }
 draw(time,dt=0){const c=this.ctx;if(!c)return;c.setTransform(this.canvas.width/WIDTH,0,0,this.canvas.height/HEIGHT,0,0);c.fillStyle='#070d25';c.fillRect(0,0,WIDTH,HEIGHT);
  if(this.background)c.drawImage(this.background,0,0,WIDTH,HEIGHT);
  const w=this.world;if(!w)return;
  c.save();if(!this.motionReduced&&w.shake>0)c.translate(Math.sin(time*113)*w.shake,Math.cos(time*137)*w.shake*.6);
  // Small foreground stars make the incoming direction legible without UI text.
  c.fillStyle='#8fcddd';for(let i=0;i<23;i++){const x=((i*173.37-time*(18+i%5*6))%WIDTH+WIDTH)%WIDTH,y=60+(i*83.13)%570;c.globalAlpha=.2+(i%3)*.12;c.fillRect(x,y,i%4===0?9:3,1);}c.globalAlpha=1;
  for(const r of w.rocks){c.save();c.translate(r.x,r.y);const g=c.createLinearGradient(0,0,r.r*3.4,0);g.addColorStop(0,'#f57d6650');g.addColorStop(1,'#f57d6600');c.fillStyle=g;c.beginPath();c.moveTo(-r.r*.4,0);c.lineTo(r.r*3.7,-r.r*.22);c.lineTo(r.r*2.3,r.r*.24);c.closePath();c.fill();c.restore();rock(c,r);}
  const meta=this.meta,frame=w.attackTime>=0?w.frameAt(w.attackTime).frame:meta.idle[Math.floor(w.clock/meta.idleDuration*meta.idle.length)%meta.idle.length];
  this.flight.draw(c,w,meta,frame,dt);
  c.save();if(w.collisionFlash>0)c.globalAlpha=1-w.collisionFlash*.45;
  c.drawImage(this.sprite,frame%meta.cols*meta.cell[0],Math.floor(frame/meta.cols)*meta.cell[1],...meta.cell,w.player.x-meta.anchor[0],w.player.y-meta.anchor[1],...meta.cell);c.restore();
  for(const p of w.particles){const alpha=Math.min(1,p.life/.2);if(p.kind==='rock')rock(c,p,alpha);else{c.save();c.globalAlpha=alpha;c.strokeStyle=p.kind==='cyan'?'#b2faff':'#ffd2a6';c.lineWidth=p.r;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.025,p.y-p.vy*.025);c.stroke();c.restore();}}
  for(const f of w.flashes){const u=f.life/f.max;c.save();c.translate(f.x,f.y);c.globalAlpha=u;c.strokeStyle='#c2fbff';c.lineWidth=2;c.beginPath();c.arc(0,0,f.r*(1.1+(1-u)*.9),0,Math.PI*2);c.stroke();c.rotate(-.45);c.fillStyle='#e9feff';c.beginPath();c.moveTo(-f.r*1.8,0);c.lineTo(0,-4*u);c.lineTo(f.r*1.8,0);c.lineTo(0,4*u);c.fill();c.restore();}
  c.restore();

 }
}
export const loadingGame=new LoadingGame();
