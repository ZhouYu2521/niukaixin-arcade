export const AUDIO_SETTINGS_KEY='neon-slash-audio-v1';
export const DEFAULT_AUDIO_SETTINGS=Object.freeze({effects:1,music:.35,muted:false});
const volume=(value,fallback)=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback;
export function normalizeAudioSettings(raw){return {effects:volume(raw?.effects,1),music:volume(raw?.music,.35),muted:raw?.muted===true};}
export function readAudioSettings(storage){try{return normalizeAudioSettings(JSON.parse(storage.getItem(AUDIO_SETTINGS_KEY)));}catch{return {...DEFAULT_AUDIO_SETTINGS};}}
export function writeAudioSettings(storage,settings){try{storage.setItem(AUDIO_SETTINGS_KEY,JSON.stringify(normalizeAudioSettings(settings)));return true;}catch{return false;}}
