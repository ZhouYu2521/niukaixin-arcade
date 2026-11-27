/* Values transcribed from the inspected v1101.1 public Godot export. */
(() => {
  const freeze = obj => {Object.values(obj).forEach(v=>{if(v && typeof v==='object')freeze(v);});return Object.freeze(obj);};
  window.KaikaFXConfig = freeze({
    source: 'https://www.bilibili.com/toy/KaiKaBao/index.html', version:'1101.1',
    palette:{ink:'#1f2a2e',slate:'#2b393c',slateLight:'#3d4d51',well:'#1a2325',edge:'#5f7377',paper:'#e9e4d8',red:'#fe5f55',blue:'#009dff',gold:'#f3b958',orange:'#fda200',green:'#4bc292'},
    names:['普通','罕见','稀有','史诗','传说','远古'],
    colors:['#8a9ea3','#4bc292','#009dff','#b26cbb','#fda200','#fe5f55'],
    materials:['基础卡面','斜向反光','银蓝金属','全息菱格','多彩闪粉','流光边框'],
    card:{width:552,height:756,pixel:3,maxTilt:.3,ambient:.2,hoverScale:1.05,hoverLerp:14,tiltLerp:10,rotationLerp:12,juiceDuration:.4,juiceScaleFrequency:50.8,juiceRotationFrequency:40.8,depth:{background:-.075,art:-.022,popArt:.045,body:0}},
    reveal:{pre:[0,0,.05,.18,.28,.4],charge:[0,.26,.42,.66,.82,1],pulses:[0,1,2,3,3,4],flip:[.16,.18,.2,.24,.26,.3],stop:[0,.025,.045,.07,.09,.13],shake:[0,0,3,6,10,15],flash:[0,.12,.22,.38,.55,.75],sparks:[6,12,18,28,40,64],infoAt:[.08,.12,.16,.24,.3,.36],drop:[60,70,80,100,120,140],mergeMaxRarity:2},
    evolution:{charge:.6,alternate:.36,gaps:[.075,.062,.052,.045,.04,.035,.03],gold:'#ffd84a',silhouetteIn:.1,burst:{gold:34,orange:18,white:10},settle:.32,numberRoll:.5},
    pitch:[1,1.1225,1.26,1.4983,1.6818,2],
    physics:{drag:.06,gravity:420,flashDecay:3.2,shakeDrag:.004},
    ui:{hoverSoundGap:.07,denySoundGap:.25,tooltipDelay:.15,longPress:.4,toastHold:2.6,toastFade:.4,progressGrow:.5,badgeBounce:2.6},
    settlement:{stackScale:.42,stackDy:6,stackVisible:12,flyDuration:.24,feed:.26}
  });
})();
