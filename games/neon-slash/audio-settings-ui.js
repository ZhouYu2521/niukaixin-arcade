import {DEFAULT_AUDIO_SETTINGS,normalizeAudioSettings,readAudioSettings,writeAudioSettings} from './audio-settings.js?v=audio-settings-1';
// This controller owns preferences and UI only; gameplay pause/resume stays in game.js.
export function createAudioSettingsUI({root=document,effects,music,storage,onOpen=()=>{},onClose=()=>{}}){
 const $=id=>root.getElementById(id),dialog=$('audio-dialog');let settings=readAudioSettings(storage);
 const apply=()=>{
  effects.setVolume(settings.effects);effects.setEnabled(!settings.muted);music.setVolume(settings.music);music.setEnabled(!settings.muted);
  for(const [key,id]of [['effects','effects-volume'],['music','music-volume']]){const value=Math.round(settings[key]*100);$(id).value=String(value);$(id).setAttribute('aria-valuetext',`${value}%`);$(id+'-value').textContent=`${value}%`;}
  $('audio-muted').checked=settings.muted;$('sound').textContent='声音 '+(settings.muted?'OFF':'ON');$('sound').setAttribute('aria-pressed',String(!settings.muted));
 };
 const update=patch=>{settings=normalizeAudioSettings({...settings,...patch});apply();$('audio-save-note').textContent=writeAudioSettings(storage,settings)?'已自动保存，刷新后仍然有效':'当前页面已生效，浏览器未允许保存设置';};
 const close=()=>dialog.close();
 $('effects-volume').oninput=e=>update({effects:Number(e.target.value)/100});
 $('music-volume').oninput=e=>update({music:Number(e.target.value)/100});
 $('audio-muted').onchange=e=>update({muted:e.target.checked});
 $('audio-preview').onclick=async()=>{try{await effects.unlock();effects.play('heavyHit',{force:true});}catch{$('audio-save-note').textContent='当前浏览器暂时无法播放音效，可重新点击试听';}};
 $('audio-reset').onclick=()=>update(DEFAULT_AUDIO_SETTINGS);
 $('audio-close').onclick=close;
 dialog.addEventListener('close',onClose);
 $('audio-settings').onclick=()=>{if(dialog.open)return;onOpen();dialog.showModal();};
 // Defaults are on; an explicit mute or zero volume is remembered across refreshes.
 apply();
 return {get settings(){return {...settings};},get open(){return dialog.open;},close,toggleMute:()=>update({muted:!settings.muted})};
}
