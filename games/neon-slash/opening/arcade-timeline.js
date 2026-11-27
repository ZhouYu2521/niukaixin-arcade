export const DURATION=28;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
export const mix=(a,b,t)=>a+(b-a)*clamp(t);
export const out=x=>1-(1-clamp(x))**3;
export const SHOTS=[
 {id:'mark',start:0,end:1.2,label:'序章'},
 {id:'portrait',start:1.2,end:3.2,label:'浪人 · 肖像'},
 {id:'form',start:3.2,end:7.2,label:'刀势 · 剪影'},
 {id:'portrait2',start:7.2,end:8.7,label:'疾 · 肖像'},
 {id:'dash',start:8.7,end:11.4,label:'突进 · 剪影'},
 {id:'burn',start:11.4,end:12.5,label:'破幕'},
 {id:'reveal',start:12.5,end:16.4,label:'刀光 · 揭示'},
 {id:'rush',start:16.4,end:18.8,label:'出招 · 冲镜'},
 {id:'montage',start:18.8,end:20.2,label:'招式 · 闪切'},
 {id:'burst',start:20.2,end:22.4,label:'终式 · 爆发'},
 {id:'title',start:22.4,end:28,label:'霓虹斩击'}
];
export function shotAt(time){const t=clamp(Number.isFinite(time)?time:0,0,DURATION);return SHOTS.find(s=>t<s.end)||SHOTS.at(-1);}
export function sampleOpening(time){
 const t=clamp(Number.isFinite(time)?time:0,0,DURATION),shot=shotAt(t),local=t-shot.start,p=local/(shot.end-shot.start);
 let action='idle',actionTime=t%2.8;
 if(shot.id==='form'){action='combo3';actionTime=clamp(local*.85,0,2.8);}
 if(shot.id==='dash'){action='dashAttack';actionTime=clamp(local*.82,0,1.65);}
 if(shot.id==='rush'){action='heavyAttack';actionTime=local<1?mix(.48,.9,local):local<1.5?mix(.9,1.18,(local-1)/.5):1.18;}
 if(shot.id==='montage'){const poses=[.35,.59,1.1];action='attack';actionTime=poses[Math.min(2,Math.floor(local/.46))];}
 if(shot.id==='burst'){action='heavyAttack';actionTime=local<.8?mix(.48,.9,local/.8):local<.98?mix(.9,1.04,(local-.8)/.18):1.04;}
 return {t,shot,local,p,action,actionTime,ended:t>=DURATION};
}
