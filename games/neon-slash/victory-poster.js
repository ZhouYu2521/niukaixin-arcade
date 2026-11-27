import {ACTIVE,PASSIVE,OWN,BY_ID,SCENE_ORDER} from './data.js';
import {getScene} from './scene-levels.js';
import {recordedSeconds,formatRunTime} from './run-clock.js?v=20261023-share-2';
import {LEVEL_GROWTH} from './progression.js?v=20261023-level-attributes-1-share-2';
export const POSTER_WIDTH=1080;
export function victorySummary(run){
 const stats=run.stats(),completed=SCENE_ORDER.filter(id=>(run.completed??[]).includes(id));
 const skills=ACTIVE.filter(d=>run.actives[d.id]>0).map(d=>({id:d.id,name:d.name,count:run.actives[d.id],kind:'active'}));
 const modules=PASSIVE.filter(d=>run.passives[d.id]>0).map(d=>({id:d.id,name:d.name,count:run.passives[d.id],kind:'passive'}));
 return {won:run.mode==='won',seconds:recordedSeconds(run),time:formatRunTime(recordedSeconds(run)),level:run.level,kills:run.kills,bestCombo:run.bestCombo,revives:run.revives,attack:Math.round(stats.attack*stats.buffAttack),maxHP:stats.maxHP,damage:Math.round(run.damageDealt),completed,skills,modules,growth:{attack:Math.max(0,run.level-1)*LEVEL_GROWTH.attack,maxHP:Math.max(0,run.level-1)*LEVEL_GROWTH.maxHP},seed:run.seed>>>0};
}
export function posterLayout(summary){
 const extras=[...summary.skills,...summary.modules],rows=Math.ceil(extras.length/4);
 return {width:POSTER_WIDTH,height:1740+(rows?38+rows*116:0),margin:54,routeTop:926,loadoutTop:1304,extrasTop:1530,rows,columns:4,slotWidth:234,slotHeight:104,slotGap:12};
}
export function posterHeight(summary){return posterLayout(summary).height;}
export function posterAssetPaths(summary,icons){
 const files={hero:'assets/share/ronin.png',scene:'assets/share/victory-stage.png'};
 for(let i=0;i<4;i++)files['chapter'+i]=`assets/share/chapter-${i+1}.png`;
 for(const d of [...OWN,...summary.skills,...summary.modules]){const name=BY_ID[d.id]?.name,file=icons[name]??(d.id==='dash'?icons['冲刺']:d.id==='flight'?icons['飞翔斩']:null);if(file)files['icon:'+d.id]=file;}
 return files;
}
const font='"PingFang SC","QA Chinese","Microsoft YaHei",sans-serif',mono='"Oxanium",monospace';
const C={white:'#effbff',cyan:'#87fff3',muted:'#9bb4c4',pink:'#ff85b8',ink:'#080e1a'};
function text(c,value,x,y,size=20,color=C.white,weight=500,family=font,maxWidth){if(family===mono&&/[\u3400-\u9fff]/.test(String(value)))family=font;c.fillStyle=color;c.font=`${Math.round(weight/100)*100} ${size}px ${family}`;while(maxWidth&&c.measureText(String(value)).width>maxWidth&&size>10){size-=1;c.font=`${Math.round(weight/100)*100} ${size}px ${family}`;}c.fillText(String(value),x,y);}
function stroke(c,points,color='#69e9f1',width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function fit(c,im,x,y,w,h,cover=false){if(!im)return;const scale=(cover?Math.max:Math.min)(w/im.width,h/im.height),dw=im.width*scale,dh=im.height*scale;c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function wash(c,x,y,w,h,stops,horizontal=false){const g=c.createLinearGradient(x,y,horizontal?x+w:x,horizontal?y:y+h);for(const [at,color]of stops)g.addColorStop(at,color);c.fillStyle=g;c.fillRect(x,y,w,h);}
function cut(c,x,y,w,h){c.beginPath();c.moveTo(x+12,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-12);c.lineTo(x+w-12,y+h);c.lineTo(x,y+h);c.lineTo(x,y+12);c.closePath();}
function smallNumber(n){const value=Math.max(0,Number(n)||0);return value>=1e8?(value/1e8).toFixed(1)+'亿':value>=1e5?(value/1e4).toFixed(1)+'万':value.toLocaleString('en-US');}
function label(c,title,english,y,n){c.textAlign='left';text(c,n,54,y,17,C.cyan,600,mono);text(c,title,91,y,28,C.white,700);c.textAlign='right';text(c,english,1026,y-2,13,C.muted,500,mono);c.textAlign='left';}
function iconTile(c,assets,d,x,y,w,h,core=false){
 const active=d.kind==='active',color=core?C.cyan:active?C.pink:'#bcadff';
 cut(c,x,y,w,h);const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,core?'#163248':active?'#2e2039':'#20243c');g.addColorStop(1,'#0d1726');c.fillStyle=g;c.fill();c.strokeStyle=core?'#386b7c':active?'#75425d':'#4b4d72';c.lineWidth=1;c.stroke();
 c.save();cut(c,x,y,w,h);c.clip();c.fillStyle=color+'19';c.beginPath();c.arc(x+42,y+40,53,0,Math.PI*2);c.fill();fit(c,assets['icon:'+d.id],x+8,y+9,77,77);c.restore();
 stroke(c,[[x+13,y+h-1],[x+63,y+h-1]],color,2);
 text(c,d.name,x+92,y+38,21,C.white,600,font,w-102);
 text(c,core?d.key+' / 基础':(active?'技能 LV. ':'模块 × ')+d.count,x+92,y+70,17,color,600,core?font:mono,w-102);
}
export function drawVictoryPoster(c,summary,assets){
 const layout=posterLayout(summary),height=layout.height; c.canvas.width=POSTER_WIDTH;c.canvas.height=height;c.textAlign='left';c.textBaseline='alphabetic';
 c.fillStyle=C.ink;c.fillRect(0,0,1080,height);
 // Full-bleed key art: the original blue ronin stays unaltered and uniformly scaled.
 c.save();c.beginPath();c.rect(0,0,1080,925);c.clip();fit(c,assets.scene,0,0,1080,925,true);
 wash(c,0,0,1080,925,[[0,'#070c18aa'],[.35,'#070c1855'],[1,'#070c18d9']]);
 wash(c,0,0,1080,925,[[0,'#070c18f0'],[.3,'#070c18d9'],[.65,'#070c1833'],[1,'#070c1800']],true);
 wash(c,0,700,1080,225,[[0,'#080e1a00'],[1,C.ink]]);
 // One diagonal neon cut connects the heading, blade and route.
 c.save();c.globalAlpha=.28;stroke(c,[[210,870],[1020,60]],'#43d8ff',2);stroke(c,[[530,920],[1080,370]],'#f94097',1);c.restore();
 text(c,'VICTORY',425,296,155,'#b3eaff0c',800,mono);
 stroke(c,[[55,79],[87,43]],C.cyan,4);text(c,'霓虹斩击',101,64,25,C.white,700);text(c,'N E O N  S L A S H',103,87,11,'#a4bdca',500,mono);
 c.textAlign='right';text(c,'CAMPAIGN COMPLETE',1026,58,15,C.cyan,600,mono);text(c,'16 SECTORS / 04 CHAPTERS',1026,83,12,C.muted,500,mono);c.textAlign='left';
 text(c,'封锁',47,245,158,C.white,900);text(c,'解除',47,400,158,C.cyan,900);
 text(c,'黎明，由我斩开。',60,450,26,'#e1f1fa',600);text(c,'THE CITY IS YOURS.',62,482,13,'#8ca9b9',500,mono);
 text(c,'有效作战时间',63,550,18,C.muted,500);text(c,summary.time,57,632,86,C.white,650,mono,365);
 stroke(c,[[62,658],[372,658]],'#6affed66',1);
 const mini=[['击破',summary.kills],['连击',summary.bestCombo],['等级',summary.level]];
 mini.forEach(([title,value],i)=>{const x=62+i*108;text(c,smallNumber(value),x,713,34,i===1?C.pink:C.white,600,mono,99);text(c,title,x+1,741,16,C.muted);});
 c.save();c.shadowColor='#43e4ff';c.shadowBlur=34;c.fillStyle='#44dafc27';c.beginPath();c.ellipse(730,804,241,22,0,0,Math.PI*2);c.fill();c.restore();
 fit(c,assets.hero,367,125,698,702);
 c.textAlign='right';text(c,'蓝甲 · 浪人',1018,842,24,C.white,700);text(c,'R O N I N  /  0 1',1018,866,12,C.cyan,500,mono);c.textAlign='left';
 c.restore();
 // A compact telemetry strip is secondary to the portrait and time.
 stroke(c,[[54,890],[1026,890]],'#476170');
 [['ATK',summary.attack,C.cyan],['HP',summary.maxHP,C.white],['DMG',summary.damage,C.pink],['复活',summary.revives,C.muted]].forEach(([name,value,color],i)=>{const x=54+i*248;text(c,name,x,919,13,C.muted,500,mono);text(c,smallNumber(value),x+44,919,19,color,600,mono,185);});
 c.textAlign='right';label(c,'城市已突破','ROUTE / 16 SECTORS',978,'01');c.textAlign='left';
 const chapterNames=['霓虹街区','暖色工业区','杀入内城','赤鬼之塔'],chapterColors=['#65eaff','#ffb36e','#c6b9fa','#ff719f'];
 const mapY=1005,mapH=112,mapW=243;
 for(let ch=0;ch<4;ch++){
  const x=54+ch*mapW,color=chapterColors[ch];c.save();c.beginPath();c.moveTo(x+(ch?18:0),mapY);c.lineTo(x+mapW+15,mapY);c.lineTo(x+mapW-3,mapY+mapH);c.lineTo(x,mapY+mapH);c.closePath();c.clip();fit(c,assets['chapter'+ch],x,mapY,mapW+15,mapH,true);wash(c,x,mapY,mapW+15,mapH,[[0,'#080e1a00'],[.6,'#080e1a11'],[1,'#080e1ac9']]);c.restore();
  text(c,'0'+(ch+1),x+13,mapY+31,22,'#ffffff',600,mono);text(c,chapterNames[ch],x+12,mapY+100,21,C.white,600);
  const ids=SCENE_ORDER.slice(ch*4,ch*4+4),yy=1141;
  stroke(c,[[x+12,yy],[ch===3?1026:x+mapW+12,yy]],'#34515f',2);
  ids.forEach((id,i)=>{const first=ch===0&&i===0,last=ch===3&&i===3,xx=last?1026:x+14+i*57,done=summary.completed.includes(id);c.fillStyle=done?color:'#304152';
   if(first){c.strokeStyle=done?color:'#304152';c.lineWidth=2;c.strokeRect(xx-6,yy-6,12,12);c.fillRect(xx-2,yy-2,4,4);}
   else if(last){c.beginPath();c.moveTo(xx,yy-8);c.lineTo(xx+8,yy);c.lineTo(xx,yy+8);c.lineTo(xx-8,yy);c.closePath();c.fill();}
   else c.fillRect(xx-3,yy-3,6,6);
  });
  ids.forEach((id,i)=>{const done=summary.completed.includes(id),name=getScene(id).name,anchor=id===SCENE_ORDER[0]||id===SCENE_ORDER.at(-1);text(c,String(ch*4+i+1).padStart(2,'0'),x+12,1175+i*24,12,color,600,mono);text(c,name,x+37,1175+i*24,20,done?(anchor?C.white:'#bfd2dc'):'#5f7685',anchor?700:500,font,194);});
 }
 stroke(c,[[995,1137],[1000,1141],[995,1145]],'#ff719f',1.5);
 stroke(c,[[54,1280],[1026,1280]],'#2b3c4d');
 c.textAlign='right';label(c,'刀锋与核心','THIS RUN / LOADOUT',1330,'02');c.textAlign='left';
 OWN.forEach((d,i)=>iconTile(c,assets,d,54+i*246,1360,234,104,true));
 const extras=[...summary.skills,...summary.modules];let growthY=1510;
 if(extras.length){
  text(c,'本局搭配',54,1506,17,C.muted,600);c.textAlign='right';text(c,summary.skills.length+' 技能  /  '+summary.modules.length+' 模块',1026,1506,14,C.muted,500,mono);c.textAlign='left';
  extras.forEach((d,i)=>iconTile(c,assets,d,54+i%4*246,1530+Math.floor(i/4)*116,234,104));growthY=1530+layout.rows*116+18;
 }
 // Growth is a single editorial line rather than another dashboard panel.
 stroke(c,[[54,growthY+2],[1026,growthY+2]],'#395663');text(c,'等级成长',54,growthY+43,18,C.muted,500);
 text(c,'攻击 +'+smallNumber(summary.growth.attack),218,growthY+44,23,C.cyan,600,font,270);text(c,'生命上限 +'+smallNumber(summary.growth.maxHP),547,growthY+44,23,'#ffc2dc',600,font,300);
 c.textAlign='right';text(c,'LV. '+smallNumber(summary.level),1026,growthY+44,21,C.white,600,mono,160);c.textAlign='left';
 stroke(c,[[54,height-106],[1026,height-106]],'#283d4c');text(c,'把这一局，留在霓虹里。',54,height-61,23,C.white,600);
 text(c,'NEON SLASH / RUN '+summary.seed.toString(16).toUpperCase().padStart(8,'0'),55,height-31,11,'#7d9aab',500,mono);
 c.textAlign='right';text(c,'通关纪念',1026,height-63,18,C.cyan,600);text(c,'CITY LIBERATED',1026,height-34,12,C.muted,500,mono);c.textAlign='left';
 return c.canvas;
}
const imageCache=new Map();
let posterFont;
export async function loadPosterAssets(summary,icons){
 if(typeof FontFace!=='undefined'){posterFont??=new FontFace('Oxanium',`url("${new URL('./assets/fonts/Oxanium-wght.ttf',import.meta.url).href}")`,{weight:'100 900'}).load().then(face=>document.fonts.add(face)).catch(()=>{});await posterFont;}
 const assets={};await Promise.all(Object.entries(posterAssetPaths(summary,icons)).map(async([key,path])=>{if(!imageCache.has(path))imageCache.set(path,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{imageCache.delete(path);reject(Error('海报素材加载失败'));};im.src=new URL(path,import.meta.url).href;}));assets[key]=await imageCache.get(path);}));return assets;
}
export function canvasPNG(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('海报导出失败')),'image/png'));}
