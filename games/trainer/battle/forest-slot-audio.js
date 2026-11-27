// Native custom_win p20 and the sample-backed slotmachine cues.
const samples=new Map();
let context,paused=false;
let sampleRoot='../original/src/audio/';
const sampleSettings={
  leversound:{boost:1.5,gain:1.1},
  rolling:{boost:1.65,gain:.9},
  rollingfast:{gain:1.3},
  // The reel-stop event supplies its own gain, overriding the sample's default.
  reelstop:{boost:1.45,gain:1},
  greedytailstop:{gain:1},
  stamp:{gain:1},
  countTick:{path:'ui/buttonhover1.wav'},
  cosmicPressure:{url:'campaign/cosmic-pressure.wav',gain:.55},
  battleHit:{path:'battlefield/attacks/hit/Hit_Metal_on_leather.wav',gain:.7},
  unitEntering:{path:'battlefield/footstep/unitentering.wav',boost:1.1,gain:.8},
  unitHover:{path:'battlefield/units/unithover.wav',boost:1.5,gain:1.6},
  unitLift:{path:'battlefield/footstep/drop.ogg',boost:3.6,gain:2.6},
  absorb:{path:'battlefield/units/unitabsorbption.wav',gain:.7*.85},
  battleStart:{path:'ui/battlestart.mp3',gain:.6},
  battleVictory:{path:'battlefield/footstep/victory.wav',gain:.4},
  battleDefeat:{path:'battlefield/footstep/defeat.wav',gain:.3},
  itemExplosion:{path:'battlefield/attacks/explosion/shortexplosion.wav',gain:.8},
  towerBreak:{path:'battlefield/items/watchtower.wav',gain:.7},
  vanguardDrum:{path:'battlefield/items/Vanguard Drum.wav',gain:1}
};
function volume(name){try{return Math.max(0,Math.min(1,Number(localStorage.getItem('dugou.volume.'+(['cosmicPressure','battleHit','battleStart','battleVictory','battleDefeat','vanguardDrum','itemExplosion','towerBreak'].includes(name)?2:1))??100)/100))}catch{return 1}}
function sample(name){
  if(!samples.has(name)){
    const path=sampleSettings[name]?.path??'slotmachine/'+name+'.wav';
    const url=name.startsWith('../atlas/cries/')?name:(sampleSettings[name]?.url??sampleRoot+path);
    const pending=fetch(url).then(r=>{
      if(!r.ok)throw Error(name);return r.arrayBuffer();
    }).then(bytes=>context.decodeAudioData(bytes)).then(buffer=>{
      const boost=sampleSettings[name]?.boost;
      if(boost)for(let channel=0;channel<buffer.numberOfChannels;channel++){
        const pcm=buffer.getChannelData(channel);
        for(let i=0;i<pcm.length;i++)pcm[i]=Math.min(1,Math.max(-1,pcm[i]*boost));
      }
      return buffer;
    }).catch(()=>{samples.delete(name);return null});
    samples.set(name,pending);
  }
  return samples.get(name);
}
export function prepareWinSound(extraSamples=[],root=sampleRoot){
  sampleRoot=root;
  if(!volume()&&!extraSamples.some(name=>volume(name)))return;
  try{
    context??=new AudioContext();
    if(context.state==='suspended')context.resume().catch(()=>{});
    if(!samples.has('custom_win')){
      const buffer=context.createBuffer(1,Math.floor(.35*44100),44100),pcm=buffer.getChannelData(0);
      for(let i=0;i<pcm.length;i++){
        const t=i/44100,u=t-.08,w=2*Math.PI;
        pcm[i]=.65*(t<.08?Math.exp(-22*t)*Math.sin(w*523*t):Math.exp(-14*u)*(.85*Math.sin(w*659*u)+.15*Math.sin(w*1318*u)));
      }
      samples.set('custom_win',Promise.resolve(buffer));
    }
    for(const key of ['win','reelstop',...extraSamples])sample(key);
  }catch{}
}
const playing=new Map(),requests=new Map();
// The stone loop has its own source and 1.8/s envelope, independent of reel cues.
let stoneVoice;
export async function startStoneSound(name){
  if(!context||paused||!volume()||stoneVoice?.name===name)return;
  stopStoneSound(true);
  const voice={name};
  stoneVoice=voice;
  const buffer=await sample(name);
  if(stoneVoice!==voice||!buffer){if(stoneVoice===voice)stoneVoice=undefined;return}
  const source=context.createBufferSource(),envelope=context.createGain(),master=context.createGain();
  Object.assign(voice,{source,envelope,master});
  source.buffer=buffer;source.loop=true;
  const t=context.currentTime;
  envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(1,t+1/1.8);
  master.gain.value=1.5*volume();
  source.connect(envelope);envelope.connect(master);master.connect(context.destination);
  source.onended=()=>{source.disconnect();envelope.disconnect();master.disconnect()};
  source.start();
}
export function stopStoneSound(immediate=false){
  const voice=stoneVoice;
  stoneVoice=undefined;
  if(!voice?.source)return;
  const t=context.currentTime;
  if(immediate){voice.source.stop();return}
  const param=voice.envelope.gain,value=param.value;
  param.cancelScheduledValues(t);param.setValueAtTime(value,t);
  const end=t+value/1.8;
  param.linearRampToValueAtTime(0,end);voice.source.stop(end);
}
// Each native balance counter has four independent voices. A full pool skips the tick.
let tickBuffer,tickLoading;
const countVoices=new WeakMap(),countGains=new Map();
export function prepareCountSound(){
  if(!volume())return;
  if(!context||context.state==='suspended')prepareWinSound();
  if(context&&!tickBuffer&&!tickLoading){
    tickLoading=sample('countTick').then(buffer=>{tickBuffer=buffer;tickLoading=undefined});
  }
}
export function playCountSound(counter,request){
  if(!tickBuffer||paused||context.state!=='running'||!volume())return false;
  let pool=countVoices.get(counter);
  if(!pool){pool=new Set();countVoices.set(counter,pool)}
  if(pool.size>=4)return false;
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=tickBuffer;source.playbackRate.value=request.pitch;gain.gain.value=request.volume*volume();
  source.connect(gain);gain.connect(context.destination);pool.add(source);countGains.set(gain,request.volume);
  source.onended=()=>{pool.delete(source);countGains.delete(gain);source.disconnect();gain.disconnect()};
  source.start();return true;
}
let leverStart;
export function leverPress(){
  prepareWinSound(['leversound']);
  leverStart=slotSound('leversound');
}
export async function slotSound(name,pitch=1,loop=false,volumeMul=1,voice=name){
  if(paused||!context||!volume(name))return;
  const token=(requests.get(voice)||0)+1;requests.set(voice,token);
  const pending=sample(name);
  // On a cold load the loop may decode first. Preserve the audible press edge.
  if(loop&&leverStart)await leverStart;
  const buffer=await pending;
  if(!buffer||paused||requests.get(voice)!==token||context.state!=='running'||!volume(name))return;
  const source=context.createBufferSource(),gain=context.createGain();
  const coefficient=(sampleSettings[name]?.gain??.68)*volumeMul;
  source.loop=loop;source.buffer=buffer;source.playbackRate.value=pitch;gain.gain.value=volume(name)*coefficient;
  playing.get(voice)?.source.stop();playing.set(voice,{source,gain,coefficient,name});source.connect(gain);gain.connect(context.destination);
  source.onended=()=>{source.disconnect();gain.disconnect();if(playing.get(voice)?.source===source)playing.delete(voice)};
  source.start(0,name==='absorb'?.35:0);
}
let lastHit=-Infinity,hitVoice=0,explosionVoice=0;
export function battleHitSound(){
  const now=performance.now();
  if(now-lastHit<120)return;
  lastHit=now;
  const pitch=.94+(Math.random()<.5?-1:1)*(.04+.04*Math.random());
  const active=[0,1,2].filter(i=>playing.has('hit'+i)).length;
  slotSound('battleHit',pitch,false,.9*10**((Math.random()*6-3)/20)/Math.sqrt(1+active*.5),'hit'+hitVoice);
  hitVoice=(hitVoice+1)%3;
}
export function playItemExplosion(){
  slotSound('itemExplosion',.92+Math.random()*.16,false,.92+Math.random()*.16,'explosion'+explosionVoice);
  explosionVoice=(explosionVoice+1)%8;
}
function crySample(id){
  if(Number.isInteger(id)&&id>0)return '../atlas/cries/'+id+'.mp3';
}
export function prepareRecruitCry(id){
  const name=crySample(id);
  if(context&&name&&volume())sample(name);
}
export function playRecruitCry({id,slot},gain=1){
  const name=crySample(id);
  if(name)return slotSound(name,1,false,gain,'recruitCry'+slot);
}
export function stopSlotSound(name){
  requests.set(name,(requests.get(name)||0)+1);playing.get(name)?.source.stop();
}
export function stopSlotSounds(keepVoice){
  for(const key of requests.keys())if(key!==keepVoice)stopSlotSound(key);
}
export function pauseSlotAudio(value){
  paused=value;
  if(!context)return;
  if(value)context.suspend().catch(()=>{});
  else{
    if(stoneVoice?.master)stoneVoice.master.gain.value=1.5*volume();
    for(const [gain,coefficient] of countGains)gain.gain.value=volume()*coefficient;
    for(const {gain,coefficient,name} of playing.values())gain.gain.value=volume(name)*coefficient;
    context.resume().catch(()=>{});
  }
}
