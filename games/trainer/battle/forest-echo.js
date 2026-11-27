import {OriginalCoreEchoShell,originalEchoFields} from './original-echo-shell.js';

const hosts=new WeakMap();
export function createEcho(state,definitions,mercHost={}){
  const defs=new Map(definitions.map(d=>[d.key,d]));
  const owned=()=>state.cores.map(key=>{
    const data=state.echoInstances??={};
    const instance=data[key]??={key};
    // The original compares equipped instances by identity. Keep definitions out of saves.
    if(!instance.def)Object.defineProperty(instance,'def',{value:defs.get(key),configurable:true});
    return instance;
  });
  const echo=new OriginalCoreEchoShell({active:owned,runtime:()=>state.cores.includes('EchoShell')?owned():[],coreFits:d=>defs.has(d.key),
    random:n=>1+Math.floor(Math.random()*n),releaseMerc:()=>mercHost.release?.(),mercState:w=>mercHost.state?.(w)});
  hosts.set(state,echo);
  return echo;
}
function target(state,key){
  if(!state.cores?.includes('EchoShell'))return;
  const echo=hosts.get(state),instance=echo?.state(state.round)?.target;
  if(instance?.key===key)return {echo,instance,field:originalEchoFields[key]};
}
export function coreAvailable(state,key,usedWave,nextRoot=false){
  const t=target(state,key);
  if(!t)return usedWave!==state.round;
  if(usedWave===state.round&&t.instance[t.field]===undefined)t.instance[t.field]=usedWave;
  return t.echo.available(t.instance,state.round,t.field,nextRoot);
}
export function coreUsed(state,key,nextRoot=false){
  const t=target(state,key);
  if(t)t.echo.record(t.instance,state.round,t.field,nextRoot);
  return state.round;
}
export function refundCopy(state){
  const t=target(state,'Copycap');
  if(t){t.echo.refund(t.instance,state.round,t.field);return t.instance[t.field]}
}
