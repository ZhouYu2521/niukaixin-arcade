import {SOUND_CUES} from './audio-catalog.js?v=dead-cells-sfx-1';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const PRIORITY={impact:6,guard:9,hurt:10,life:10,blast:5,energy:5,swing:4,break:3,enemy:2,motion:2,step:0,ui:3,charge:2,loop:1};
export function createCombatMix(ctx){
 const master=ctx.createGain();master.gain.value=0;
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=38;hp.Q.value=.6;
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=11200;lp.Q.value=.5;
 const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-15;compressor.knee.value=9;compressor.ratio.value=8;compressor.attack.value=.002;compressor.release.value=.11;
 // Compression alone lets the first transient through. This final soft knee
 // is linear below .65 and bounds even pathological 24-voice transients.
 const limiter=ctx.createWaveShaper(),curve=new Float32Array(65537);
 for(let i=0;i<curve.length;i++){const x=i/(curve.length-1)*2-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<=.65?a:.65+.27*Math.tanh((a-.65)/.27)/Math.tanh(.35/.27));}
 limiter.curve=curve;limiter.oversample='2x';
 master.connect(hp).connect(lp).connect(compressor).connect(limiter).connect(ctx.destination);
 return {master,compressor,limiter};
}
export class CombatAudio{
 constructor(){this.ctx=null;this.enabled=true;this.volume=1;this.bank=new Map();this.voices=[];this.loops=new Map();this.recent=new Map();this.variants=new Map();this.battle=null;this.foot=null;this.stats={played:0,dropped:0,peakVoices:0};}
 async unlock(){
  if(!this.ctx){const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;if(!Audio)throw Error('Web Audio unavailable');this.ctx=new Audio({latencyHint:'interactive'});
   this.master=createCombatMix(this.ctx).master;
  }
  await this.ctx.resume();
  this.preparing??=(async()=>{
   const decoded=new Map();
   const read=file=>{if(!decoded.has(file))decoded.set(file,(async()=>{const response=await fetch(new URL(file,import.meta.url));if(!response.ok)throw Error('音效加载失败: '+file);return this.ctx.decodeAudioData(await response.arrayBuffer());})());return decoded.get(file);};
   const entries=Object.entries(SOUND_CUES);let next=0;
   await Promise.all(Array.from({length:4},async()=>{while(next<entries.length){const [cue,def]=entries[next++],buffers=[];for(const file of def.files)buffers.push(await read(file));this.bank.set(cue,buffers);}}));
  })().catch(error=>{this.preparing=null;throw error;});
  await this.preparing;this.applyVolume();
 }
 applyVolume(){if(!this.ctx)return;const p=this.master.gain,t=this.ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(this.enabled?.70*this.volume:0,t,.008);}
 setVolume(value){if(!Number.isFinite(value))return;this.volume=clamp(value,0,1);this.applyVolume();if(!this.volume)this.stopAll();}
 setEnabled(enabled){this.enabled=!!enabled;this.recent.clear();this.foot=null;this.applyVolume();if(!enabled)this.stopAll();}
 stopAll(){for(const v of [...this.voices])this.stopVoice(v);this.loops.clear();this.recent.clear();}
 stopVoice(v){if(v.stopped)return;v.stopped=true;const now=this.ctx.currentTime;v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,.004);try{v.source.stop(now+.025);}catch{}this.voices=this.voices.filter(a=>a!==v);}
 play(cue,{x=0,listenerX=0,gain=1,force=false,loop=false}={}){
  const ctx=this.ctx,def=SOUND_CUES[cue];if(!this.enabled||this.volume<=0||ctx?.state!=='running'||!def||!this.bank.has(cue))return null;
  const now=ctx.currentTime,dx=x-listenerX,distance=Math.abs(dx);if(distance>1800)return null;
  const gate=def.family==='impact'?.028:def.family==='enemy'?.045:def.family==='break'?.08:.012;
  if(!force&&now-(this.recent.get(def.family)??-99)<gate){this.stats.dropped++;return null;}
  this.recent.set(def.family,now);
  const priority=PRIORITY[def.family]??3;
  if(this.voices.length>=24){const quiet=[...this.voices].sort((a,b)=>a.priority-b.priority||a.start-b.start)[0];if(quiet.priority>priority){this.stats.dropped++;return null;}this.stopVoice(quiet);}
  const index=(this.variants.get(cue)??0)%this.bank.get(cue).length;this.variants.set(cue,index+1);
  const source=ctx.createBufferSource(),volume=ctx.createGain(),pan=ctx.createStereoPanner();source.buffer=this.bank.get(cue)[index];source.loop=loop;
  volume.gain.value=def.gain*gain/(1+distance/900);pan.pan.value=clamp(dx/650,-.75,.75);source.connect(volume).connect(pan).connect(this.master);
  const voice={source,gain:volume,pan,priority,start:now,stopped:false,cue};source.onended=()=>{source.disconnect();volume.disconnect();pan.disconnect();this.voices=this.voices.filter(v=>v!==voice);};
  this.voices.push(voice);this.stats.played++;this.stats.peakVoices=Math.max(this.stats.peakVoices,this.voices.length);source.start();return voice;
 }
 setLoop(key,cue,active,options={}){
  let voice=this.loops.get(key);if(voice?.stopped){this.loops.delete(key);voice=null;}
  if(!active){if(voice)this.stopVoice(voice);this.loops.delete(key);return;}
  if(!voice){voice=this.play(cue,{...options,loop:true,force:true});if(voice)this.loops.set(key,voice);}
 }
 update(b,{active=false}={}){
  const events=b.audioEvents?.splice(0)??[],parry=b.parryAudioEvents?.splice(0)??[];
  if(this.battle!==b){this.stopAll();this.battle=b;this.foot=null;}
  const life=events.filter(e=>e.cue==='death'||e.cue==='revive'||e.cue==='clear');
  if(!active||!this.enabled||this.volume<=0){this.setLoop('hover','hover',false);this.setLoop('beam','beam',false);this.setLoop('charge','hover',false);this.foot=null;for(const e of life)if(this.enabled)this.play(e.cue,{x:b.x,listenerX:b.x,force:true});return;}
  // One contact per rendered frame, strongest first. A crowd never stacks ten impacts.
  const impact=events.filter(e=>SOUND_CUES[e.cue]?.family==='impact').sort((a,c)=>SOUND_CUES[c.cue].gain-SOUND_CUES[a.cue].gain)[0];
  for(const e of events){if(SOUND_CUES[e.cue]?.family==='impact'&&(e!==impact||parry.includes('counter')))continue;this.play(e.cue,{...e,listenerX:b.x});}
  for(const kind of parry)this.play(kind==='guard'?'guard':'counter',{x:b.x,listenerX:b.x,force:true});
  const a=b.action,grounded=(b.jump??0)<1&&!b.reaction&&!a;
  this.setLoop('hover','hover',b.jumpState?.phase==='hover'&&!b.reaction);
  this.setLoop('beam','beam',a?.id==='destructionCannon'&&a.t>=.75&&a.t<2.95);
  this.setLoop('charge','hover',a?.id==='chargedSlash'&&!a.chargeReleased&&a.t>=.25);
  if(b.moving&&grounded){const duration=b.running?8/15:.9,phase=Math.floor((b.walkTime%duration)/duration*2);if(this.foot!==null&&this.foot!==phase)this.play('step',{x:b.x,listenerX:b.x,gain:b.running?1.25:1});this.foot=phase;}else this.foot=null;
 }
}
