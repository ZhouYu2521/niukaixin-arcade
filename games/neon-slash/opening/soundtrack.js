import {TITLE_TIME,EFFECT_CUES} from './enhanced-timeline.js';
// Original synthesized pulse bed and sword accents. No third-party recordings.
export function createSoundtrack(){
 let context,master,enabled=false,beat=-1;
 function tone(frequency,duration,volume=.1,type='sine',end=frequency){
  if(!context||!enabled)return;
  const at=context.currentTime,osc=context.createOscillator(),gain=context.createGain();
  osc.type=type;osc.frequency.setValueAtTime(frequency,at);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+duration);
  gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(volume,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+duration);
  osc.connect(gain);gain.connect(master);osc.start(at);osc.stop(at+duration+.02);
 }
 function noise(duration=.16,volume=.12,high=1000){
  if(!context||!enabled)return;
  const size=Math.ceil(context.sampleRate*duration),buffer=context.createBuffer(1,size,context.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<size;i++)data[i]=(Math.random()*2-1)*(1-i/size);
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  source.buffer=buffer;filter.type='highpass';filter.frequency.value=high;gain.gain.value=volume;
  source.connect(filter);filter.connect(gain);gain.connect(master);source.start();
 }
 return {
  async toggle(time){
   if(!context){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Web Audio unavailable');context=new C();master=context.createGain();master.gain.value=.32;master.connect(context.destination);}
   await context.resume();enabled=!enabled;master.gain.setTargetAtTime(enabled?.32:0,context.currentTime,.03);beat=Math.floor(time/.625);return enabled;
  },
  reset(time){beat=Math.floor(time/.625);},
  update(previous,time,playing){
   if(!enabled||!playing||time<=previous)return;
   const next=Math.floor(time/.625);
   if(next!==beat){
    beat=next;
    if(time>2&&time<TITLE_TIME){
     const notes=[55,55,65.406,49],f=notes[Math.floor(next/4)%4];tone(f,.37,.15,'triangle',f);
     if(next%2===0)tone(115,.18,.45,'sine',36);
     else noise(.07,.09,5500);
     if(next%4===2)noise(.12,.15,1600);
    }
   }
   for(const cue of EFFECT_CUES)if(previous<cue.time&&time>=cue.time){noise(cue.strength>1.3?.4:.18,.17*cue.strength,750);tone(cue.strength>1.3?170:330,.25,.13*cue.strength,'triangle',45);}
  }
 };
}
