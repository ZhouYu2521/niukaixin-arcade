// Visual depth cues authored from the observed weapon turns, not extracted source tracks.
// Real 3D bone lengths remain unchanged; only their projection shortens on screen.
const keys={
 // User correction: a defensive pose must retain the original visible katana
 // length. Keep this blade in the screen plane instead of foreshortening it.
 guard:[[0,0,0],[.8333333333,0,0]],
 technique2:[[0,0,0],[.1,-25,15],[.15,-48,42],[.35,-42,38],[.45,8,-8],[.55,42,-35],[.7,32,-25],[1,-26,20],[1.5,0,0]],
 technique3:[[0,-12,5],[.2,-32,28],[.35,48,40],[.45,-8,-10],[.6,-42,-35],[.8,30,28],[1.2,-20,-18],[1.6,-32,24],[1.866667,0,0]],
 castRelease:[[0,-15,-10],[.2,-32,30],[.4,5,-8],[.65,40,35],[1,-25,-20],[1.2,-35,28],[1.45,35,-30],[1.6,-5,-10],[1.95,-32,28],[2.4,0,0]],
 ability3:[[0,25,20],[.25,42,35],[.35,-8,-10],[.45,-38,30],[.9,-30,25],[1.2,30,-22],[1.766667,0,0]]
};
export function skillDepth(ref,time){let k=keys[ref];if(!k)return {upper:0,fore:0,yaw:0,roll:0};let i=k.findIndex((r,j)=>j>0&&time<=r[0]);if(i<0)i=k.length-1;const [a,b]=[k[i-1],k[i]],u=Math.max(0,Math.min(1,(time-a[0])/(b[0]-a[0])));return{upper:0,fore:0,yaw:a[1]+(b[1]-a[1])*u,roll:a[2]+(b[2]-a[2])*u};}
