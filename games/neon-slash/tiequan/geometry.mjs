import {RIG} from './rig-data.mjs';
import {solveRig,point} from './rig.mjs';
import {motion,BOSS_SCALE} from './motion.mjs';
export const GAME_SCALE=1440/1280,GROUND=1177,FIST_CENTER=[1037.0205401549251,973.0410570105759];
export function attachment(b,a,t){const n=solveRig(RIG,motion(RIG,a.id,t).pose).find(n=>n.id==='gauntletR'),p=point(n,FIST_CENTER);return {x:b.x+b.facing*(p[0]-RIG.anchor[0])*BOSS_SCALE,y:b.y+(p[1]-GROUND)*BOSS_SCALE,angle:n.a,facing:b.facing};}
export function effectAnchor(b,a,t,socket){if(!socket)return attachment(b,a,t);const s=RIG.sockets[socket],n=solveRig(RIG,motion(RIG,a.id,t).pose).find(n=>n.id===s.part),p=point(n,s.point);return {x:b.x+b.facing*(p[0]-RIG.anchor[0])*BOSS_SCALE,y:b.y+(p[1]-GROUND)*BOSS_SCALE};}
export function groundContact(b,a,t){const ns=solveRig(RIG,motion(RIG,a.id,t).pose),pts=['L','R'].map(side=>{const n=ns.find(n=>n.id==='gauntlet'+side);return [...RIG.contours[n.id],...(RIG.backings.find(p=>p.id===n.id)?.contour??[])].map(p=>point(n,p)).reduce((a,b)=>a[1]>b[1]?a:b);});return {x:b.x+b.facing*((pts[0][0]+pts[1][0])/2-RIG.anchor[0])*BOSS_SCALE,y:b.y+((pts[0][1]+pts[1][1])/2-GROUND)*BOSS_SCALE};}
