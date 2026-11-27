export const BGM_TRACK=Object.freeze({file:'assets/audio/bgm/chapter-one-neon-funk.m4a',name:'霓虹放克',source:'用户提供',scenes:Object.freeze(['alley','commercial','crossroads','stronghold'])});
export const BOSS_BGM_TRACK=Object.freeze({file:'assets/audio/bgm/boss-street-mecha-duel.m4a',name:'街头机甲对决',source:'用户提供'});
const sceneTrack=scene=>BGM_TRACK.scenes.includes(scene)?BGM_TRACK:null;
export function battleMusicTrack(b,{entryPlaying=false}={}){
 if(!b)return null;
 const bossReady=!entryPlaying&&b.enemies?.some(enemy=>enemy.boss&&enemy.hp>0&&!enemy.entry);
 return bossReady?BOSS_BGM_TRACK:sceneTrack(b.run?.scene);
}
export class MusicAudio{
 constructor({createAudio=()=>new Audio()}={}){this.createAudio=createAudio;this.track=BGM_TRACK;this.loadedTrack=null;this.resetTrack=false;this.positions=new Map();this.revision=0;this.audio=null;this.volume=.35;this.enabled=true;this.active=false;this.unlocked=false;this.pending=null;this.lastError=null;}
 setScene(scene){this.setTrack(sceneTrack(scene));}
 setBattle(b,options){this.setTrack(battleMusicTrack(b,options));}
 setTrack(track){
  if(this.track===track)return;
  this.track=track;this.revision++;
  // Every new boss encounter starts its battle track from the beginning.
  if(track===BOSS_BGM_TRACK){this.positions.delete(track.file);this.resetTrack=true;}
  this.sync().catch(()=>{});
 }
 async unlock(){this.unlocked=true;return this.sync();}
 setVolume(value){if(!Number.isFinite(value))return;this.volume=Math.max(0,Math.min(1,value));this.sync().catch(()=>{});}
 setEnabled(enabled){this.enabled=!!enabled;this.sync().catch(()=>{});}
 setActive(active){const changed=this.active!==!!active;this.active=!!active;if(changed)this.sync().catch(()=>{});}
 shouldPlay(){return !!(this.active&&this.enabled&&this.volume>0&&this.unlocked&&this.track);}
 async sync(){
  const playing=this.shouldPlay();
  if(!this.audio){if(!playing)return;this.audio=this.createAudio();this.audio.loop=true;this.audio.preload='none';}
  const audio=this.audio;
  audio.volume=this.enabled?this.volume:0;
  if(!playing){audio.pause();return;}
  if(this.loadedTrack!==this.track||this.resetTrack){
   if(this.loadedTrack&&!(this.resetTrack&&this.loadedTrack===this.track)&&Number.isFinite(audio.currentTime))this.positions.set(this.loadedTrack.file,audio.currentTime);
   audio.pause();audio.src=new URL(this.track.file,import.meta.url).href;
   this.loadedTrack=this.track;this.resetTrack=false;
   audio.currentTime=this.positions.get(this.track.file)??0;
  }
  const revision=this.revision;
  if(this.pending?.revision===revision)return this.pending.promise;
  if(!audio.paused)return;
  const pending={revision};
  pending.promise=Promise.resolve().then(()=>{
   if(revision!==this.revision||!this.shouldPlay())return;
   return audio.play();
  }).then(()=>{
   if(revision!==this.revision){if(!this.shouldPlay())audio.pause();return;}
   this.lastError=null;if(!this.shouldPlay())audio.pause();
  }).catch(error=>{
   // Source changes abort the old play promise; only errors for the current
   // track should be reported. An old promise cannot stop the new music.
   if(revision!==this.revision){if(!this.shouldPlay())audio.pause();return;}
   this.lastError=error;throw error;
  }).finally(()=>{if(this.pending===pending)this.pending=null;});
  this.pending=pending;return pending.promise;
 }
}
