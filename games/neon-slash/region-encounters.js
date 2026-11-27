export const REGION_ENCOUNTERS=Object.freeze({version:1,count:6,span:2044,triggerOffset:250});
export function newRegionEncounters(completed=0,active=false,clear=false){
 const n=Math.max(0,Math.min(6,completed));
 return {version:1,activated:Array.from({length:6},(_,i)=>clear||i<n||active&&i===n),cleared:Array.from({length:6},(_,i)=>clear||i<n)};
}
export function validRegionEncounters(state){return state===null||!!state&&state.version===1&&['activated','cleared'].every(k=>Array.isArray(state[k])&&state[k].length===6&&state[k].every(v=>typeof v==='boolean'))&&state.cleared.every((v,i)=>!v||state.activated[i]);}
export function regionSnapshot(state){return state?{version:1,activated:[...state.activated],cleared:[...state.cleared]}:null;}
export function reachedRegions(state,x){return Array.from({length:6},(_,i)=>i).filter(i=>!state.activated[i]&&x>=i*REGION_ENCOUNTERS.span+REGION_ENCOUNTERS.triggerOffset);}
export function updateRegionEncounters(state,enemies){
 for(let i=0;i<6;i++)if(state.activated[i]&&!state.cleared[i]&&!enemies.some(e=>e.hp>0&&e.encounterWave===i))state.cleared[i]=true;
 const first=state.cleared.findIndex(v=>!v);
 return {wave:first<0?6:first,active:state.activated.some((v,i)=>v&&!state.cleared[i]),clear:state.cleared.every(Boolean)&&!enemies.some(e=>e.hp>0)};
}
