// Map edges apply to every scene. Encounter/wave coordinates only place spawns.
export const WORLD_BOUNDS=Object.freeze({left:100,right:12000,top:515,bottom:643});
// Entrants may legitimately be outside the map when interrupted. Clamp the
// displacement, not their existing position: block further outward movement,
// but let them walk back in at their real speed instead of snapping to a wall.
export function boundedWorldX(x,delta){return Math.max(Math.min(x,WORLD_BOUNDS.left),Math.min(Math.max(x,WORLD_BOUNDS.right),x+delta));}
