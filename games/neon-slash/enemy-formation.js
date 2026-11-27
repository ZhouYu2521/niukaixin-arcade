import {arenaBounds} from './enemy-director.js?v=enemy-free-roam2';
const MELEE=new Set(['pipe','dual','shield','charger','hammer']);
const PRIORITY={dual:0,pipe:1,charger:2,hammer:3,shield:4};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const sideOf=(b,e)=>e.x>=b.x?1:-1;

// Keep world-side assignments across frames and player facing changes. Rebuilding
// nearest slots every frame makes enemies exchange jobs and oscillate again.
export function planMobFormation(b){
 const d=b.mobDirector;if(!d||d.formationFrame===d.time)return;
 d.formationFrame=d.time;
 const team=b.living.filter(e=>!e.boss&&MELEE.has(e.type));
 if(team.length<2){for(const e of team)e.formation=null;return;}
 if(team.length<3&&!team.some(e=>e.formation))return;
 const existing=team.filter(e=>e.formation?.version===1);
 let front=existing.find(e=>e.formation.role==='front')?.formation.side;
 if(!front){
  const nearest=[...team].sort((a,z)=>Math.abs(a.x-b.x)-Math.abs(z.x-b.x)||a.id-z.id)[0];front=sideOf(b,nearest);
 }
 const counts={1:0,'-1':0};
 for(const e of existing)counts[e.formation.side]++;
 const pending=team.filter(e=>!existing.includes(e)).sort((a,z)=>{
  // Preserve enemies already on the open side; use faster melee for new routes.
  return Number(sideOf(b,a)===front)-Number(sideOf(b,z)===front)||PRIORITY[a.type]-PRIORITY[z.type]||a.id-z.id;
 });
 const rearCount=Math.floor(team.length/2);
 for(const e of pending){
  const desired=counts[-front]<rearCount&&e.type!=='shield'?-front:front;
  const [left,right]=arenaBounds(b,e),side=(desired<0?b.x-left:right-b.x)>=170?desired:-desired;
  const rank=counts[side]++;
  e.formation={version:1,side,role:side===front?'front':'rear',laneSign:rank%2?-1:1,rank,phase:sideOf(b,e)===side?'hold':'depart',routeX:e.x};
 }
 // Casualties can empty one side. Send one free fighter to fill the vacancy.
 if(team.length>=3&&(!counts[1]||!counts[-1])){
  const empty=counts[1]?-1:1;
  const fighter=[...team].filter(e=>!e.ai&&e.type!=='shield').sort((a,z)=>PRIORITY[a.type]-PRIORITY[z.type]||a.id-z.id)[0];
  if(fighter){const [left,right]=arenaBounds(b,fighter);if((empty<0?b.x-left:right-b.x)>=170)Object.assign(fighter.formation,{side:empty,role:empty===front?'front':'rear',phase:'depart',routeX:fighter.x});}
 }
}

export function mobFormationTarget(b,e,cfg){
 planMobFormation(b);
 const f=e.formation;if(!f||!MELEE.has(e.type))return null;
 const [left,right]=arenaBounds(b,e),preferred=e.type==='charger'?145:e.type==='shield'?140:cfg.preferred;
 // At the arena edge, the unavailable side becomes a depth flank instead.
 if((f.side<0?b.x-left:right-b.x)<155)return null;
 if(f.phase==='hold'&&sideOf(b,e)!==f.side&&Math.abs(e.x-b.x)>60){f.phase='depart';f.routeX=e.x;}
 // Retain the chosen upper/lower route when the player moves near a depth
 // boundary. Different enter/exit edges prevent the route itself flickering.
 if((f.laneSign>0?638-b.y:b.y-520)<32){f.laneSign*=-1;if(f.phase==='cross'){f.phase='depart';f.routeX=e.x;}}
 const laneSign=f.laneSign;
 const laneY=clamp(b.y+laneSign*58,520,638),crossX=clamp(b.x+f.side*195,left+5,right-5);
 if(f.phase==='depart'){
  if(Math.abs(e.y-laneY)>9)return {x:f.routeX,y:laneY,routing:true,state:'surround-out'};
  f.phase='cross';
 }
 if(f.phase==='cross'){
  if(sideOf(b,e)===f.side&&Math.abs(e.x-crossX)<25)f.phase='close';
  else return {x:crossX,y:laneY,routing:true,state:'surround-cross'};
 }
 const targetX=clamp(b.x+f.side*preferred,left+5,right-5);
 // Different depth slots let allies approach together without pushing each
 // other. Both slots remain within the existing melee contact lane.
 const targetY=clamp(b.y+(f.rank%2?18:-18),520,638);
 if(f.phase==='close'&&Math.abs(e.y-targetY)<12)f.phase='hold';
 return {x:targetX,y:targetY,routing:f.phase!=='hold',state:f.phase==='hold'?'surround-hold':'surround-close'};
}
