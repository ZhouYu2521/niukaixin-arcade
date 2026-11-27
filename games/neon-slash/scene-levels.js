import {LATER_CHAPTER_ART} from './later-chapter-art.js';
import {FACILITY_CONFIG,FACILITY_DOORS} from './facility-details.js';
import {INDUSTRIAL_DETAILS,INDUSTRIAL_DOORS} from './industrial-details.js';
import {SEGMENTS,WORLD} from './scene-config.js';
import {DOORS,FANS,doorOpenness} from './environment.js';
import {COMMERCIAL_DETAILS} from './commercial-details.js';
import {CROSSROADS_DETAILS} from './checkpoint-details.js';
import {STRONGHOLD_DETAILS,STRONGHOLD_DOORS} from './stronghold-details.js';

export const SCENES={
 alley:{id:'alley',name:'小巷入口',heading:'穿过霓虹背面',chapter:'第一章',district:'旧城边缘',
  assetDirectory:'assets/scene',segments:SEGMENTS,objective:'穿过后巷，前往商业街',arrival:'已抵达商业街入口',next:'commercial',environment:{doors:DOORS,fans:FANS}},
 commercial:{id:'commercial',name:'日式未来商业街',heading:'日式未来商业街',chapter:'第一章',district:'霓虹商区',
  assetDirectory:'assets/scenes/japanese-commercial',
  segments:[{x:0,label:'拉面店入口'},{x:2044,label:'霓虹游戏厅'},{x:4088,label:'半关闭卷帘门'},{x:6132,label:'便利店与售货机'},{x:8176,label:'广告灯箱段'},{x:10220,label:'商业街出口'}],
  objective:'穿过霓虹商区，前往十字路口',arrival:'已抵达十字路口入口',next:'crossroads',
  details:COMMERCIAL_DETAILS,
  environment:{
   doors:[
    {id:'ramen-shutter',label:'拉面店旁卷帘门',x:491,y:280,w:205,h:190,phase:5.5,slat:{x:491,y:306,w:205,h:15},
     occluders:[[[644,420],[697,416],[740,425],[740,485],[694,491],[644,485]],[[472,473],[487,410],[494,410],[511,473]]]},
    {id:'shop-left',label:'左侧商铺卷帘门',x:4088+659,y:282,w:346,h:185,phase:5.5,slat:{x:4088+659,y:316,w:346,h:16},
     occluders:[[[4088+634,411],[4088+697,404],[4088+725,417],[4088+725,469],[4088+634,474]]]},
    {id:'shop-right',label:'右侧商铺卷帘门',x:4088+1198,y:286,w:320,h:181,phase:6.4,slat:{x:4088+1198,y:316,w:320,h:17}},
    {id:'exit-arcade',label:'出口游戏厅卷帘门',x:10220+797,y:280,w:253,h:185,phase:5.1,slat:{x:10220+797,y:310,w:253,h:18}}
   ],
   fans:[{x:4088+534,y:135,r:35,speed:.55}]
  }
 },
 crossroads:{id:'crossroads',name:'十字路口 · 敌军封锁区',heading:'十字路口',chapter:'第一章',district:'敌军封锁区',
  assetDirectory:'assets/scenes/crossroads',
  segments:[{x:0,label:'封锁线入口'},{x:2044,label:'地下车站入口'},{x:4088,label:'中央斑马线路口'},{x:6132,label:'红色鬼面宣传屏'},{x:8176,label:'废车与探照灯'},{x:10220,label:'封锁区出口'}],
  objective:'穿过敌军封锁区，前往铁拳据点',arrival:'已抵达铁拳据点入口',next:'stronghold',
  environment:{doors:[],fans:[]},checkpoint:CROSSROADS_DETAILS
 },
 stronghold:{id:'stronghold',name:'铁拳的街头据点',heading:'铁拳的街头据点',chapter:'第一章',district:'废弃工业区',
  assetDirectory:'assets/scenes/stronghold',
  segments:[{x:0,label:'废停车场入口'},{x:2044,label:'集装箱与轮胎堆'},{x:4088,label:'首领战场西侧'},{x:6132,label:'首领战场东侧'},{x:8176,label:'封闭仓库装卸区'},{x:10220,label:'通往军械工厂的铁门'}],
  objective:'穿过废停车场，前往军械工厂铁门',arrival:'已抵达军械工厂入口',next:'unloading',exitDoor:'factory-gate',
  clearSegments:[2,3],environment:{doors:STRONGHOLD_DOORS,fans:[]},stronghold:STRONGHOLD_DETAILS
 },
 'unloading':{
 "id": "unloading",
 "name": "工厂卸货区",
 "heading": "工厂卸货区",
 "chapter": "第二章",
 "district": "暖色重工业区",
 "assetDirectory": "assets/scenes/unloading",
 "segments": [
  {
   "x": 0,
   "label": "街区连接口"
  },
  {
   "x": 2044,
   "label": "货车停靠区"
  },
  {
   "x": 4088,
   "label": "集装箱装卸区"
  },
  {
   "x": 6132,
   "label": "吊装作业区"
  },
  {
   "x": 8176,
   "label": "工厂货运门前坪"
  },
  {
   "x": 10220,
   "label": "工厂货运门"
  }
 ],
 "objective": "穿过工厂卸货区，前往武器装配线",
 "arrival": "已抵达武器装配线入口",
 "next": "assembly",
 "exitDoor": "unloading-exit",
 "defaultWeather": "clear",
 "indoor": false,
 "industrialTheme": true
,
 industrial:INDUSTRIAL_DETAILS['unloading'],environment:{doors:INDUSTRIAL_DOORS['unloading'],fans:[]}
 },
 'assembly':{
 "id": "assembly",
 "name": "武器装配线",
 "heading": "武器装配线",
 "chapter": "第二章",
 "district": "暖色重工业区",
 "assetDirectory": "assets/scenes/assembly",
 "segments": [
  {
   "x": 0,
   "label": "原料入口"
  },
  {
   "x": 2044,
   "label": "零件加工区"
  },
  {
   "x": 4088,
   "label": "机械臂装配区"
  },
  {
   "x": 6132,
   "label": "装配后输送区"
  },
  {
   "x": 8176,
   "label": "武器检验区"
  },
  {
   "x": 10220,
   "label": "成品装箱区"
  }
 ],
 "objective": "穿过武器装配线，前往熔炉通道",
 "arrival": "已抵达熔炉隔热门",
 "next": "furnace",
 "exitDoor": "assembly-exit",
 "defaultWeather": "clear",
 "indoor": true,
 "industrialTheme": true
,
 industrial:INDUSTRIAL_DETAILS['assembly'],environment:{doors:INDUSTRIAL_DOORS['assembly'],fans:[]}
 },
 'furnace':{
 "id": "furnace",
 "name": "熔炉通道",
 "heading": "熔炉通道",
 "chapter": "第二章",
 "district": "暖色重工业区",
 "assetDirectory": "assets/scenes/furnace",
 "segments": [
  {
   "x": 0,
   "label": "隔热门入口"
  },
  {
   "x": 2044,
   "label": "小型预热炉"
  },
  {
   "x": 4088,
   "label": "主熔炼炉·西侧"
  },
  {
   "x": 6132,
   "label": "主熔炼炉·东侧"
  },
  {
   "x": 8176,
   "label": "炉盆运输区"
  },
  {
   "x": 10220,
   "label": "冷却通道"
  }
 ],
 "objective": "穿过熔炉通道，前往狂锯车间",
 "arrival": "已抵达狂锯车间入口",
 "next": "saw-workshop",
 "exitDoor": "furnace-exit",
 "defaultWeather": "clear",
 "indoor": true,
 "industrialTheme": true
,
 industrial:INDUSTRIAL_DETAILS['furnace'],environment:{doors:INDUSTRIAL_DOORS['furnace'],fans:[]}
 },
 'saw-workshop':{
 "id": "saw-workshop",
 "name": "狂锯车间",
 "heading": "狂锯车间",
 "chapter": "第二章",
 "district": "暖色重工业区",
 "assetDirectory": "assets/scenes/saw-workshop",
 "segments": [
  {
   "x": 0,
   "label": "维修走廊"
  },
  {
   "x": 1942,
   "label": "大型零件库"
  },
  {
   "x": 3884,
   "label": "链锯测试区"
  },
  {
   "x": 5826,
   "label": "终端装配车间·西侧"
  },
  {
   "x": 7768,
   "label": "终端装配车间·东侧"
  },
  {
   "x": 9710,
   "label": "首领战场及封闭出口"
  }
 ],
 "objective": "穿过狂锯车间，前往车间出口",
 "arrival": "已抵达工业区连接桥",
 "next": "elevated-entry",
 "exitDoor": "saw-workshop-exit",
 "defaultWeather": "clear",
 "indoor": true,
 "industrialTheme": true,
 "clearSegments": [
  2,
  3,
  4,
  5
 ]
,
 industrial:INDUSTRIAL_DETAILS['saw-workshop'],environment:{doors:INDUSTRIAL_DOORS['saw-workshop'],fans:[]}
 }
};
for(const [index,art]of LATER_CHAPTER_ART.entries()){
 const next=LATER_CHAPTER_ART[index+1];
 SCENES[art.id]={...art,segments:art.segments.map(segment=>({...segment})),heading:art.name,next:next?.id??null,objective:next?`穿过${art.name}，前往${next.name}`:'抵达塔顶决战区，查看环境状态',arrival:next?`已抵达${next.name}入口`:'已抵达终章场景预览区 · 首领暂未接入',defaultWeather:'clear',indoor:['tower-lobby','elevator-hangar','throne-hall'].includes(art.id),theme:art.chapter==='第三章'?'inner-city':'oni-tower',palette:art.chapter==='第三章'?'violet':'crimson',facility:FACILITY_CONFIG[art.id],environment:{doors:FACILITY_DOORS[art.id]??[],fans:[]}};
 if(art.id==='castle-bridge'){SCENES[art.id].requireFacilityGate=true;SCENES[art.id].clearSegments=[5];}
 if(art.id==='rooftop-finale'){SCENES[art.id].clearSegments=[5];SCENES[art.id].segments.at(-1).label='赤鬼决战区';}
 if(art.id==='tower-lobby')SCENES[art.id].exitDoor='lobby-exit';
 if(art.id==='throne-hall')SCENES[art.id].exitDoor='throne-exit';
 if(art.id==='elevator-hangar')SCENES[art.id].transition='lift';
}
export function sceneExtraFiles(id){const scene=getScene(id),e=scene.extras??{},directory=scene.assetDirectory,out={};for(const key of ['landmark','cargo','open','victoryBackground'])if(e[key])out[key]=`${directory}/${e[key]}`;for(const [key,file]of Object.entries(e.phases??{}))out[key]=`${directory}/${file}`;return out;}
export function getScene(id){return SCENES[id]??SCENES.commercial;}
export function sceneAssetFiles(id){const directory=getScene(id).assetDirectory;return Object.fromEntries(['background','midground','foreground'].map(layer=>[layer,`${directory}/${layer}.png`]));}
export function canEnterNextScene(scene,x,environment,facility){if(!scene.next||x<WORLD.exit-8)return false;if(scene.requireFacilityGate&&(!facility?.gateOpen||facility.visualTime<.65))return false;if(!scene.exitDoor)return true;const door=environment?.doors.find(door=>door.id===scene.exitDoor);return !!door&&doorOpenness(environment,door)>.95;}
export function battleSegments(scene){return scene.segments.filter((_,index)=>!scene.clearSegments?.includes(index));}
