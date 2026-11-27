export const ENEMY_HIT_FLASH_DURATION=.14;
export const ENEMY_HIT_FLASH_STRENGTH=.55;

// Hold a softer white tint for 40ms, then fade back to the original colors.
export function hitFlashAlpha(remaining){
 return ENEMY_HIT_FLASH_STRENGTH*Math.min(1,Math.max(0,remaining/(ENEMY_HIT_FLASH_DURATION-.04)));
}

// Tint only an isolated sprite frame. source-atop preserves its original alpha,
// including antialiased edges, without whitening scenery behind the sprite.
export function hitFlashFrame(buffer,image,sx,sy,width,height,remaining){
 if(buffer.width!==width)buffer.width=width;
 if(buffer.height!==height)buffer.height=height;
 const c=buffer.getContext('2d');
 c.clearRect(0,0,width,height);
 c.drawImage(image,sx,sy,width,height,0,0,width,height);
 c.globalCompositeOperation='source-atop';
 c.globalAlpha=hitFlashAlpha(remaining);
 c.fillStyle='#ffffff';c.fillRect(0,0,width,height);
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 return buffer;
}
