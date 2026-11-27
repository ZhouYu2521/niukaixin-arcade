export const DURATION=28;
export const SHOTS=[
 {id:'signal',start:0,end:2,label:'旧城信号'},
 {id:'portrait',start:2,end:5,label:'浪人 · 亮相'},
 {id:'silhouette',start:5,end:10,label:'剪影 · 刀势'},
 {id:'blade',start:10,end:12.5,label:'刀锋 · 特写'},
 {id:'dash',start:12.5,end:15.5,label:'旧城 · 突进'},
 {id:'split',start:15.5,end:18.5,label:'觉醒 · 分镜'},
 {id:'impact',start:18.5,end:22,label:'终式 · 破夜'},
 {id:'title',start:22,end:28,label:'霓虹斩击'}
];
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const mix=(a,b,t)=>a+(b-a)*clamp(t);
export const out=x=>1-(1-clamp(x))**3;
export function shotAt(time){const t=clamp(Number.isFinite(time)?time:0,0,DURATION);return SHOTS.find(s=>t<s.end)||SHOTS.at(-1);}
export function sampleOpening(time){
 const t=clamp(Number.isFinite(time)?time:0,0,DURATION),shot=shotAt(t),local=t-shot.start,p=clamp(local/(shot.end-shot.start));
 let action='idle',actionTime=t%2.8;
 if(shot.id==='silhouette'){action=local<2?'heavyAttack':'combo3';actionTime=local<2?Math.min(local,1.95):Math.min(local-2,2.8);}
 if(shot.id==='blade'){action='attack';actionTime=.35;}
 if(shot.id==='dash'){action='dashAttack';actionTime=clamp(local-.35,0,1.65);}
 if(shot.id==='split'){action='idle';actionTime=local%2.8;}
 if(shot.id==='impact'){
  action='heavyAttack';
  actionTime=local<1.7?mix(.48,.9,smooth(local/1.7)):local<1.94?mix(.9,1.04,(local-1.7)/.24):local<2.08?1.04:mix(1.04,1.95,(local-2.08)/1.1);
 }
 return {t,shot,local,p,action,actionTime,ended:t>=DURATION};
}
