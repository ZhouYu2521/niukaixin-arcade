// Galmuri9W bitmap masks and advance widths from the bundled BMFont.
const glyphs={
  "+": {width:7,offset:-1,advance:6,rows:[0,0,0,8,8,62,8,8,0]},
  "-": {width:6,offset:-1,advance:5,rows:[0,0,0,0,0,30,0]},
  "!": {"width": 3, "offset": 0, "advance": 4, "rows": [0, 2, 2, 2, 2, 2, 2, 0, 2, 2, 0]},
  "0": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 28, 34, 34, 34, 34, 34, 34, 34, 28, 0]},
  "1": {"width": 4, "offset": -1, "advance": 4, "rows": [0, 6, 4, 4, 4, 4, 4, 4, 4, 4, 0]},
  "2": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 30, 32, 32, 32, 28, 2, 2, 2, 62, 0]},
  "3": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 30, 32, 32, 32, 28, 32, 32, 32, 30, 0]},
  "4": {"width": 8, "offset": -1, "advance": 7, "rows": [0, 34, 34, 34, 34, 34, 124, 32, 32, 32, 0]},
  "5": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 62, 2, 2, 2, 30, 32, 32, 32, 30, 0]},
  "6": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 28, 2, 2, 2, 30, 34, 34, 34, 28, 0]},
  "7": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 62, 32, 32, 16, 8, 8, 8, 8, 8, 0]},
  "8": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 28, 34, 34, 34, 28, 34, 34, 34, 28, 0]},
  "9": {"width": 7, "offset": -1, "advance": 6, "rows": [0, 28, 34, 34, 34, 60, 32, 32, 32, 28, 0]}
};

// Bitmap glyphs keep the forest HUD's native spacing at fractional board scales.
export function setHudNumber(el,text,color,pixel){
 const chars=Array.from(text),width=chars.reduce((w,c)=>w+glyphs[c].advance,4);
 if(el.dataset.number!==text||el.dataset.pixel!==String(pixel)){
   el.replaceChildren();let x=2;
   for(const c of chars){
     const g=glyphs[c],file=({'+':'plus','-':'minus','!':'bang'})[c]??c;
     const ink=document.createElement('i'),mask=new URL('./forest/ui-fx/glyph-'+file+'.png',import.meta.url).href;
     Object.assign(ink.style,{position:'absolute',left:(x+g.offset)*pixel+'px',top:pixel+'px',width:g.width*pixel+'px',height:13*pixel+'px',mask:'url("'+mask+'") 0 0 / 100% 100% no-repeat',backgroundColor:'currentColor'});
     el.append(ink);x+=g.advance;
   }
   el.dataset.number=text;el.dataset.pixel=pixel;el.style.width=width*pixel+'px';el.style.height=15*pixel+'px';
   el.style.filter='drop-shadow('+pixel+'px 0 #312535) drop-shadow(0 '+pixel+'px #312535)';el.setAttribute('aria-label',text);
 }
 el.style.color=color;return width*pixel;
}
