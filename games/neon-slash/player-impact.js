// Optional physical impact, shared by the campaign Battle and Boss test scene.
// Position advances by eased deltas; reaching a wall never rebounds or snaps back.
export const PLAYER_KNOCKDOWN={duration:1.8,protection:.22,sourceDuration:2.8};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ease=t=>1-(1-clamp(t,0,1))**3;
export function startPlayerImpact(b,{push=0,pushDuration=.24,knockdown=false,direction}={},sourceX=b.x){
 const dir=Math.sign(direction)||Math.sign(b.x-sourceX)||-b.facing;
 const distance=clamp(Number.isFinite(push)?push:0,0,400);
 b.playerImpact=distance>0?{t:0,distance,duration:clamp(Number.isFinite(pushDuration)?pushDuration:.24,.08,.6),direction:dir}:null;
 if(knockdown){
  // The existing fall/get-up clip falls behind the character, away from the hit.
  b.facing=-dir;b.reaction={id:'knockdown',t:0,facing:-dir};
  b.invulnerable=Math.max(b.invulnerable,PLAYER_KNOCKDOWN.duration+PLAYER_KNOCKDOWN.protection);
 }
}
export function stepPlayerImpact(b,dt){
 const p=b.playerImpact;if(!p)return;
 const next=Math.min(p.duration,p.t+dt),delta=p.direction*p.distance*(ease(next/p.duration)-ease(p.t/p.duration));
 const bounds=b.playerImpactBounds??{left:100,right:b.limit};
 b.x=clamp(b.x+delta,bounds.left,bounds.right);p.t=next;
 if(p.t+1e-9>=p.duration)b.playerImpact=null;
}
export function validPlayerImpact(p){
 return p==null||typeof p==='object'&&Number.isFinite(p.t)&&Number.isFinite(p.distance)&&Number.isFinite(p.duration)&&p.t>=0&&p.t<=p.duration&&p.distance>0&&p.distance<=400&&p.duration>=.08&&p.duration<=.6&&[1,-1].includes(p.direction);
}
