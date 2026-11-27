export function populateAmbushShowcase(b,id){
 if(!['entry-ambush-wall','entry-ambush-door'].includes(id))return false;
 const wall=id==='entry-ambush-wall';
 b.run.scene='alley';b.run.wave=wall?0:2;b.waveStarted=true;
 b.x=wall?620:4300;b.y=610;b.camera=b.x-350;
 const types=wall?['pipe','dual','drone']:['shield','gunner'];
 for(const [i,type]of types.entries())b.spawnReinforcement(type,wall?1280:5124,565+i*25,{ambush:true});
 return true;
}
