export const COLS=4, ROWS=5;
export const TYPES={
 blade:{name:'脉冲利刃',en:'PULSE BLADE',kind:'attack',w:2,h:2,charge:5.8,power:104,label:'近战 / 104 伤害',icon:'blade'},
 cannon:{name:'电弧核心',en:'ARC CORE',kind:'attack',w:1,h:2,charge:4.4,power:62,label:'电弧 / 62 伤害',icon:'bolt'},
 shield:{name:'相位护盾',en:'PHASE SHIELD',kind:'shield',w:2,h:2,charge:6.2,power:92,label:'防御 / 92 护盾',icon:'shield'},
 barrier:{name:'屏障发生器',en:'BARRIER CELL',kind:'shield',w:1,h:1,charge:4.0,power:35,label:'防御 / 35 护盾',icon:'shield'}
};
export const INITIAL=[{id:'blade-1',type:'blade',x:0,y:3},{id:'shield-1',type:'shield',x:2,y:3},{id:'cannon-1',type:'cannon',x:0,y:1},{id:'barrier-1',type:'barrier',x:2,y:2}];
export const ENEMY=[{id:'e-blade',type:'blade',x:0,y:3},{id:'e-shield',type:'shield',x:2,y:3},{id:'e-cannon',type:'cannon',x:1,y:1},{id:'e-barrier',type:'barrier',x:3,y:2}];
export function fits(list,module,x,y){const t=TYPES[module.type];return x>=0&&y>=0&&x+t.w<=COLS&&y+t.h<=ROWS&&!list.some(m=>{if(m.id===module.id)return false;const a=TYPES[m.type];return x<m.x+a.w&&x+t.w>m.x&&y<m.y+a.h&&y+t.h>m.y;});}
export function makeUnit(list){return {hp:1000,shield:0,damage:0,activations:0,modules:list.map(m=>({...m,energy:0}))};}
export function createBattle(layout=INITIAL){return {player:makeUnit(layout),enemy:makeUnit(ENEMY),elapsed:0,status:'ready',winner:null};}
export function step(state,dt,onEffect=()=>{}){if(state.status!=='running')return;state.elapsed+=dt;const events=[];for(const side of ['player','enemy']){for(const m of state[side].modules){const t=TYPES[m.type];const bonus=0.78+(m.y+t.h)/ROWS*0.30;m.energy+=dt/t.charge*bonus*(side==='enemy'?0.97:1);if(m.energy>=1){m.energy%=1;events.push({side,module:m,type:t.kind,power:t.power});}}}for(const e of events.filter(e=>e.type==='shield')){const u=state[e.side];u.shield=Math.min(240,u.shield+e.power);u.activations++;onEffect(e);}for(const e of events.filter(e=>e.type==='attack')){const u=state[e.side];const target=state[e.side==='player'?'enemy':'player'];const blocked=Math.min(target.shield,e.power);target.shield-=blocked;const hit=Math.min(target.hp,e.power-blocked);target.hp-=hit;u.damage+=hit;u.activations++;onEffect({...e,blocked,hit});}if(state.player.hp<=0||state.enemy.hp<=0){state.status='ended';state.winner=state.player.hp===state.enemy.hp?'draw':state.player.hp>state.enemy.hp?'player':'enemy';}}
