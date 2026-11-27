// Short procedural transients; played only through the existing sound toggle.
export function playParryFeedbackAudio(ctx,kind){
 if(!ctx||ctx.state!=='running')return false;const now=ctx.currentTime;
 const tone=(type,frequency,end,volume,duration,delay=0)=>{const oscillator=ctx.createOscillator(),gain=ctx.createGain(),start=now+delay;oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,start);oscillator.frequency.exponentialRampToValueAtTime(end,start+duration);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.004);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);oscillator.connect(gain);gain.connect(ctx.destination);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start(start);oscillator.stop(start+duration+.01);};
 if(kind==='guard'){tone('triangle',1470,930,.08,.12);tone('sine',2380,1920,.065,.16);tone('sine',3420,2760,.035,.09,.012);tone('triangle',180,85,.10,.10);}
 else if(kind==='counter'){tone('triangle',230,62,.12,.13);tone('sawtooth',740,270,.035,.065);}
 else return false;return true;
}
export function drainParryAudio(b,ctx,enabled){const events=b.parryAudioEvents?.splice(0)??[];if(enabled)for(const kind of events)playParryFeedbackAudio(ctx,kind);return events;}
