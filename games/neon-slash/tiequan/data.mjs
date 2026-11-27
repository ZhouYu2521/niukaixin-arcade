export const DATA={
  "version": 8,
  "walkPreserved": "../walk-roblox-v6/",
  "clips": {
    "idle": {
      "name": "待机 · 护拳呼吸 V8",
      "duration": 4,
      "loop": true,
      "source": "RobloxAnimations / Martial Artist / Battle idle",
      "url": "https://robloxanimations.com/showcase/martial-artist-animation-pack-r15/battle-idle-ra-mar-015",
      "referenceFolder": "references/idle",
      "referenceImageFolder": "../../art-direction/animation-references/tiequan-v7-battle-idle-ra-mar-015-threequarter/native-frames",
      "sourceFrames": 120,
      "phases": [
        [
          0,
          "护拳 / 重心轻移"
        ]
      ],
      "status": "revised-v8-candidate-awaiting-user-review"
    },
    "hit": {
      "name": "受击 · 后甩回伏 V8",
      "duration": 1.2666666666666666,
      "loop": false,
      "source": "RobloxAnimations / Martial Artist / Hit reaction — forward",
      "url": "https://robloxanimations.com/showcase/martial-artist-animation-pack-r15/hit-reaction-forward-ra-mar-026",
      "referenceFolder": "references/hit",
      "referenceImageFolder": "../../art-direction/animation-references/tiequan-v7-hit-reaction-forward-ra-mar-026-threequarter/native-frames",
      "sourceFrames": 30,
      "phases": [
        [
          0,
          "受击起姿"
        ],
        [
          0.06666666666666667,
          "头颈后甩"
        ],
        [
          0.23333333333333334,
          "胸头前伏"
        ],
        [
          0.5333333333333333,
          "回稳"
        ],
        [
          1,
          "接回护架"
        ]
      ],
      "status": "revised-v8-candidate-awaiting-user-review"
    },
    "attack": {
      "name": "普通拳击 · 短直拳",
      "duration": 1,
      "loop": false,
      "source": "备用 Quaternius UAL1 / Punch_Cross",
      "url": "https://quaternius.itch.io/universal-animation-library",
      "referenceFolder": "../../art-direction/animation-references/tiequan-suite-v7-attack",
      "sourceFrames": 31,
      "phases": [
        [
          0,
          "护架"
        ],
        [
          0.167,
          "送肩"
        ],
        [
          0.267,
          "出拳"
        ],
        [
          0.567,
          "收拳"
        ],
        [
          1,
          "回护架"
        ]
      ],
      "status": "new-candidate-awaiting-user-review"
    },
    "death": {
      "name": "倒地 · 屈膝侧塌 V8",
      "duration": 3.366,
      "loop": false,
      "source": "RobloxAnimations / Martial Artist / Fall down (body timing); arm carry adapted",
      "url": "https://robloxanimations.com/showcase/martial-artist-animation-pack-r15/fall-down-ra-mar-033",
      "referenceFolder": "references/death",
      "referenceImageFolder": "../../art-direction/animation-references/tiequan-v7-fall-down-ra-mar-033-threequarter/native-frames",
      "sourceFrames": 101,
      "phases": [
        [
          0,
          "失衡"
        ],
        [
          1.067,
          "屈膝"
        ],
        [
          2,
          "胸部失去支撑"
        ],
        [
          2.433,
          "侧塌"
        ],
        [
          3,
          "落地"
        ],
        [
          3.366,
          "保持倒地"
        ]
      ],
      "status": "revised-v8-candidate-awaiting-user-review"
    },
    "special1": {
      "name": "地裂重锤 · 双拳触地",
      "duration": 2,
      "loop": false,
      "source": "用户授权原创重做 / 已确认机制 / 重新校正前后拳护架",
      "url": null,
      "referenceFolder": null,
      "sourceFrames": 0,
      "phases": [
        [
          0,
          "压身预警"
        ],
        [
          0.4,
          "双拳下砸"
        ],
        [
          0.6666666666666666,
          "触地 / 地裂"
        ],
        [
          0.83,
          "抬拳"
        ],
        [
          1.65,
          "回护架"
        ]
      ],
      "status": "new-original-candidate-awaiting-user-review"
    },
    "special2": {
      "name": "液压冲拳 · 前冲刹停",
      "duration": 1.8,
      "loop": false,
      "source": "用户授权原创重做 / 已确认机制 / 重新校正前后拳护架",
      "url": null,
      "referenceFolder": null,
      "sourceFrames": 0,
      "phases": [
        [
          0,
          "收拳预警"
        ],
        [
          0.4,
          "蹬地前冲"
        ],
        [
          0.633,
          "拳锋有效"
        ],
        [
          0.733,
          "到达终点"
        ],
        [
          0.9,
          "刹停"
        ],
        [
          1.5,
          "回护架"
        ]
      ],
      "status": "new-original-candidate-awaiting-user-review"
    }
  },
  "actions": {
    "idle": {
      "frames": [
        {
          "index": 0,
          "sourceFrame": 0,
          "time": 0,
          "pose": {
            "action": "idle",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 1,
          "sourceFrame": 1,
          "time": 0.033,
          "pose": {
            "action": "idle",
            "time": 0.033,
            "root": {
              "x": -25.46140365600586,
              "y": 58.61231460571289,
              "a": 0
            },
            "angles": {
              "torso": -0.0031371880840298026,
              "head": 0.0015685940420149013,
              "chain": 0.0007842970210074507
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.9432530062021,
                "y": 106.02850215481328,
                "angle": -0.08338253134024724
              },
              "R": {
                "x": 98.47914200615514,
                "y": -230.99441734708137,
                "angle": -0.6455040812596778
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 2,
          "sourceFrame": 2,
          "time": 0.067,
          "pose": {
            "action": "idle",
            "time": 0.067,
            "root": {
              "x": -24.491161346435547,
              "y": 57.70004819795086,
              "a": 0
            },
            "angles": {
              "torso": -0.006796724627315544,
              "head": 0.003398362313657772,
              "chain": 0.001699181156828886
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.03274842667065,
                "y": 103.98217459786252,
                "angle": -0.08293467161122638
              },
              "R": {
                "x": 97.36875215655778,
                "y": -232.57021668168073,
                "angle": -0.6430856171901461
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 3,
          "sourceFrame": 3,
          "time": 0.1,
          "pose": {
            "action": "idle",
            "time": 0.1,
            "root": {
              "x": -22.942830657958986,
              "y": 58.090068462088865,
              "a": 0
            },
            "angles": {
              "torso": -0.013060441257705736,
              "head": 0.006530220628852868,
              "chain": 0.003265110314426434
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.25830713254118,
                "y": 103.02152032043892,
                "angle": -0.0797523821676774
              },
              "R": {
                "x": 97.5548305390048,
                "y": -231.0712202720468,
                "angle": -0.6405891243025935
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 4,
          "sourceFrame": 4,
          "time": 0.133,
          "pose": {
            "action": "idle",
            "time": 0.133,
            "root": {
              "x": -21.374144744873046,
              "y": 58.49497165641357,
              "a": 0
            },
            "angles": {
              "torso": -0.016742439199885183,
              "head": 0.008371219599942591,
              "chain": 0.004185609799971296
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 37.17350344056962,
                "y": 100.82970697591401,
                "angle": -0.07715734453874244
              },
              "R": {
                "x": 99.54519479049713,
                "y": -229.6208439476431,
                "angle": -0.6373319641636678
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 5,
          "sourceFrame": 5,
          "time": 0.167,
          "pose": {
            "action": "idle",
            "time": 0.167,
            "root": {
              "x": -20.32709655761719,
              "y": 58.77071804279812,
              "a": 0
            },
            "angles": {
              "torso": -0.01997879246700266,
              "head": 0.00998939623350133,
              "chain": 0.004994698116750665
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.61236437056215,
                "y": 98.5912612042697,
                "angle": -0.07383537150942084
              },
              "R": {
                "x": 101.8829634560002,
                "y": -228.4065245664293,
                "angle": -0.6360492036292119
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 6,
          "sourceFrame": 6,
          "time": 0.2,
          "pose": {
            "action": "idle",
            "time": 0.2,
            "root": {
              "x": -19.1336311340332,
              "y": 59.09040092835225,
              "a": 0
            },
            "angles": {
              "torso": -0.021844654386461767,
              "head": 0.010922327193230883,
              "chain": 0.005461163596615442
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.720425471084866,
                "y": 96.9302878209715,
                "angle": -0.07038150947613377
              },
              "R": {
                "x": 103.68217359488949,
                "y": -226.411470491812,
                "angle": -0.6324788222538754
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 7,
          "sourceFrame": 7,
          "time": 0.233,
          "pose": {
            "action": "idle",
            "time": 0.233,
            "root": {
              "x": -18.11753692626953,
              "y": 59.36710213392246,
              "a": 0
            },
            "angles": {
              "torso": -0.017724227578573434,
              "head": 0.008862113789286717,
              "chain": 0.004431056894643359
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.26529064455741,
                "y": 97.39832444810708,
                "angle": -0.07141502841205195
              },
              "R": {
                "x": 104.7322506157177,
                "y": -224.95277492774608,
                "angle": -0.628215593822471
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 8,
          "sourceFrame": 8,
          "time": 0.267,
          "pose": {
            "action": "idle",
            "time": 0.267,
            "root": {
              "x": -16.37383117675781,
              "y": 59.85169286003615,
              "a": 0
            },
            "angles": {
              "torso": -0.01869685624816087,
              "head": 0.009348428124080436,
              "chain": 0.004674214062040218
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.79957264389736,
                "y": 98.87233171112337,
                "angle": -0.07525237862565308
              },
              "R": {
                "x": 106.05621240779851,
                "y": -225.51227705066924,
                "angle": -0.6294086511403739
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 9,
          "sourceFrame": 9,
          "time": 0.3,
          "pose": {
            "action": "idle",
            "time": 0.3,
            "root": {
              "x": -16.126374816894533,
              "y": 59.92146427074958,
              "a": 0
            },
            "angles": {
              "torso": -0.014174652070097118,
              "head": 0.007087326035048559,
              "chain": 0.0035436630175242796
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.520676366832845,
                "y": 100.80228493840548,
                "angle": -0.07899597987166261
              },
              "R": {
                "x": 107.65014775354621,
                "y": -225.72042464683227,
                "angle": -0.6317196727910895
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 10,
          "sourceFrame": 10,
          "time": 0.333,
          "pose": {
            "action": "idle",
            "time": 0.333,
            "root": {
              "x": -16.00122528076172,
              "y": 59.95684569671196,
              "a": 0
            },
            "angles": {
              "torso": 0.00026111297313087534,
              "head": -0.00013055648656543767,
              "chain": -0.00006527824328271883
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.199309811489,
                "y": 100.99822882220087,
                "angle": -0.0782079290858844
              },
              "R": {
                "x": 111.0473435450408,
                "y": -226.80731555886632,
                "angle": -0.6364160219739537
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 11,
          "sourceFrame": 11,
          "time": 0.367,
          "pose": {
            "action": "idle",
            "time": 0.367,
            "root": {
              "x": -15.161502075195312,
              "y": 60.19589866293029,
              "a": 0
            },
            "angles": {
              "torso": 0.013197009061124525,
              "head": -0.006598504530562262,
              "chain": -0.003299252265281131
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.81654550844871,
                "y": 101.33959973963817,
                "angle": -0.07612922394561057
              },
              "R": {
                "x": 114.79582303768188,
                "y": -228.38747036279676,
                "angle": -0.6441814259646897
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 12,
          "sourceFrame": 12,
          "time": 0.4,
          "pose": {
            "action": "idle",
            "time": 0.4,
            "root": {
              "x": -13.311878967285157,
              "y": 60.73262459616782,
              "a": 0
            },
            "angles": {
              "torso": 0.021126073304432,
              "head": -0.010563036652216,
              "chain": -0.005281518326108
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 51.12612437448746,
                "y": 102.17660695791488,
                "angle": -0.07367933546085063
              },
              "R": {
                "x": 118.20489622824698,
                "y": -230.05794683571145,
                "angle": -0.6534848899458131
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 22,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 13,
          "sourceFrame": 13,
          "time": 0.433,
          "pose": {
            "action": "idle",
            "time": 0.433,
            "root": {
              "x": -13.133876037597657,
              "y": 60.78501823042757,
              "a": 0
            },
            "angles": {
              "torso": 0.033852420550585655,
              "head": -0.016926210275292827,
              "chain": -0.008463105137646414
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.179525823938775,
                "y": 103.73403569513198,
                "angle": -0.07167784338902387
              },
              "R": {
                "x": 120.77439728000854,
                "y": -230.5488328842073,
                "angle": -0.6608904468538587
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 14,
          "sourceFrame": 14,
          "time": 0.467,
          "pose": {
            "action": "idle",
            "time": 0.467,
            "root": {
              "x": -12.874838256835938,
              "y": 61.93858642578125,
              "a": 0
            },
            "angles": {
              "torso": 0.04347182120971942,
              "head": -0.02173591060485971,
              "chain": -0.010867955302429856
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.30277025320402,
                "y": 107.05475647925982,
                "angle": -0.07285820481923282
              },
              "R": {
                "x": 123.5742108553261,
                "y": -227.89058629958447,
                "angle": -0.6636276991295534
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 15,
          "sourceFrame": 15,
          "time": 0.5,
          "pose": {
            "action": "idle",
            "time": 0.5,
            "root": {
              "x": -12.159527587890626,
              "y": 63.476914978027345,
              "a": 0
            },
            "angles": {
              "torso": 0.045342187235262975,
              "head": -0.022671093617631487,
              "chain": -0.011335546808815744
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 55.076739486281895,
                "y": 110.94128571692772,
                "angle": -0.07640739122102504
              },
              "R": {
                "x": 124.92987368404147,
                "y": -224.52385683614057,
                "angle": -0.6621103340291284
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 16,
          "sourceFrame": 16,
          "time": 0.533,
          "pose": {
            "action": "idle",
            "time": 0.533,
            "root": {
              "x": -11.753511047363281,
              "y": 63.70419158935547,
              "a": 0
            },
            "angles": {
              "torso": 0.037153148178576394,
              "head": -0.018576574089288197,
              "chain": -0.009288287044644098
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.38793159943697,
                "y": 113.2513813767273,
                "angle": -0.0789577414518939
              },
              "R": {
                "x": 122.95915856481088,
                "y": -222.7855565317824,
                "angle": -0.6589453546018845
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 17,
          "sourceFrame": 17,
          "time": 0.567,
          "pose": {
            "action": "idle",
            "time": 0.567,
            "root": {
              "x": -11.939936828613282,
              "y": 62.200677490234376,
              "a": 0
            },
            "angles": {
              "torso": 0.024515822388368046,
              "head": -0.012257911194184023,
              "chain": -0.006128955597092011
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.82265360068823,
                "y": 112.63564145245925,
                "angle": -0.08012008169368957
              },
              "R": {
                "x": 121.53266225212883,
                "y": -222.65936043157149,
                "angle": -0.6565115222177765
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 18,
          "sourceFrame": 18,
          "time": 0.6,
          "pose": {
            "action": "idle",
            "time": 0.6,
            "root": {
              "x": -13.321986389160157,
              "y": 60.72965347224856,
              "a": 0
            },
            "angles": {
              "torso": 0.01386375037118053,
              "head": -0.006931875185590265,
              "chain": -0.0034659375927951325
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 50.73703491911317,
                "y": 111.35441199817137,
                "angle": -0.08256037112685395
              },
              "R": {
                "x": 119.77101408150656,
                "y": -223.43212625072601,
                "angle": -0.6555225054038937
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 19,
          "sourceFrame": 19,
          "time": 0.633,
          "pose": {
            "action": "idle",
            "time": 0.633,
            "root": {
              "x": -15.069728088378906,
              "y": 60.22219945801553,
              "a": 0
            },
            "angles": {
              "torso": 0.0024049196211177667,
              "head": -0.0012024598105588834,
              "chain": -0.0006012299052794417
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.174822314353264,
                "y": 109.6136638745021,
                "angle": -0.08330057154150237
              },
              "R": {
                "x": 119.12083757346954,
                "y": -223.28732982774,
                "angle": -0.6553133662098353
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 20,
          "sourceFrame": 20,
          "time": 0.667,
          "pose": {
            "action": "idle",
            "time": 0.667,
            "root": {
              "x": -16.556185913085937,
              "y": 59.80043665832195,
              "a": 0
            },
            "angles": {
              "torso": -0.00627687273970031,
              "head": 0.003138436369850155,
              "chain": 0.0015692181849250775
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 47.46435919459719,
                "y": 107.35254463375179,
                "angle": -0.07988226829195781
              },
              "R": {
                "x": 117.96500064885663,
                "y": -220.1112685155323,
                "angle": -0.6484652917295953
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 21,
          "sourceFrame": 21,
          "time": 0.7,
          "pose": {
            "action": "idle",
            "time": 0.7,
            "root": {
              "x": -17.353233337402344,
              "y": 59.577989585323664,
              "a": 0
            },
            "angles": {
              "torso": -0.02067572402867436,
              "head": 0.01033786201433718,
              "chain": 0.00516893100716859
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 45.9895604785911,
                "y": 105.54980652245763,
                "angle": -0.07674396013357039
              },
              "R": {
                "x": 116.69237463078753,
                "y": -216.0310526362125,
                "angle": -0.6416012773294605
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 22,
          "sourceFrame": 22,
          "time": 0.733,
          "pose": {
            "action": "idle",
            "time": 0.733,
            "root": {
              "x": -17.58605499267578,
              "y": 59.513498401735696,
              "a": 0
            },
            "angles": {
              "torso": -0.03321962870796066,
              "head": 0.01660981435398033,
              "chain": 0.008304907176990166
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 45.35770147814753,
                "y": 103.7724522063508,
                "angle": -0.07252480535361501
              },
              "R": {
                "x": 112.24789597724748,
                "y": -214.12414733853092,
                "angle": -0.6330438477631594
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 23,
          "sourceFrame": 23,
          "time": 0.767,
          "pose": {
            "action": "idle",
            "time": 0.767,
            "root": {
              "x": -18.78985595703125,
              "y": 59.1835502650045,
              "a": 0
            },
            "angles": {
              "torso": -0.03439428195774599,
              "head": 0.017197140978872996,
              "chain": 0.008598570489436498
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.250596560469035,
                "y": 100.4744196753673,
                "angle": -0.06510143169656309
              },
              "R": {
                "x": 107.93259011034957,
                "y": -215.20540274305307,
                "angle": -0.6277810700296428
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 24,
          "sourceFrame": 24,
          "time": 0.8,
          "pose": {
            "action": "idle",
            "time": 0.8,
            "root": {
              "x": -19.701243591308593,
              "y": 58.93764417528409,
              "a": 0
            },
            "angles": {
              "torso": -0.03338767275312275,
              "head": 0.016693836376561376,
              "chain": 0.008346918188280688
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.606078016616834,
                "y": 97.86528460718876,
                "angle": -0.05973253586057768
              },
              "R": {
                "x": 103.70138394618652,
                "y": -217.2641141675674,
                "angle": -0.6237250534377311
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 25,
          "sourceFrame": 25,
          "time": 0.833,
          "pose": {
            "action": "idle",
            "time": 0.833,
            "root": {
              "x": -22.42701873779297,
              "y": 58.22212218169827,
              "a": 0
            },
            "angles": {
              "torso": -0.026450940701026614,
              "head": 0.013225470350513307,
              "chain": 0.006612735175256654
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.13649078739013,
                "y": 95.04793349922153,
                "angle": -0.05523609327361613
              },
              "R": {
                "x": 99.30048597477457,
                "y": -220.6009293773064,
                "angle": -0.6218840224974659
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 26,
          "sourceFrame": 26,
          "time": 0.867,
          "pose": {
            "action": "idle",
            "time": 0.867,
            "root": {
              "x": -27.25633087158203,
              "y": 57.02717582099774,
              "a": 0
            },
            "angles": {
              "torso": -0.006223319961568574,
              "head": 0.003111659980784287,
              "chain": 0.0015558299903921434
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.95616437816625,
                "y": 94.24607386437344,
                "angle": -0.058248303732253634
              },
              "R": {
                "x": 98.62601203023405,
                "y": -223.60682253249,
                "angle": -0.6257064968670191
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 27,
          "sourceFrame": 27,
          "time": 0.9,
          "pose": {
            "action": "idle",
            "time": 0.9,
            "root": {
              "x": -30.87826232910156,
              "y": 56.1913942749315,
              "a": 0
            },
            "angles": {
              "torso": 0.00745997209332435,
              "head": -0.003729986046662175,
              "chain": -0.0018649930233310874
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 39.38171355595534,
                "y": 93.69003053900093,
                "angle": -0.06209332151619491
              },
              "R": {
                "x": 97.14988243984635,
                "y": -227.75503270525627,
                "angle": -0.6305702036637423
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 28,
          "sourceFrame": 28,
          "time": 0.933,
          "pose": {
            "action": "idle",
            "time": 0.933,
            "root": {
              "x": -34.04269256591797,
              "y": 56.34767303466797,
              "a": 0
            },
            "angles": {
              "torso": 0.018498401122912823,
              "head": -0.009249200561456412,
              "chain": -0.004624600280728206
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 35.91822492833171,
                "y": 94.76232212863442,
                "angle": -0.06646246274741065
              },
              "R": {
                "x": 95.90748655065954,
                "y": -231.24826093039985,
                "angle": -0.6376040563753164
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 29,
          "sourceFrame": 29,
          "time": 0.967,
          "pose": {
            "action": "idle",
            "time": 0.967,
            "root": {
              "x": -36.996656799316405,
              "y": 59.59376983642578,
              "a": 0
            },
            "angles": {
              "torso": 0.02387935128787531,
              "head": -0.011939675643937655,
              "chain": -0.005969837821968828
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 30.867223271339867,
                "y": 101.19693143672248,
                "angle": -0.07465717686606337
              },
              "R": {
                "x": 94.58424800582316,
                "y": -231.1845178149499,
                "angle": -0.6472145928460863
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 30,
          "sourceFrame": 30,
          "time": 1,
          "pose": {
            "action": "idle",
            "time": 1,
            "root": {
              "x": -38.768193054199216,
              "y": 60.199021911621095,
              "a": 0
            },
            "angles": {
              "torso": 0.023681079367549963,
              "head": -0.011840539683774982,
              "chain": -0.005920269841887491
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.634292618160828,
                "y": 107.19129656448513,
                "angle": -0.08443957012072313
              },
              "R": {
                "x": 95.18649857039054,
                "y": -229.30303151876183,
                "angle": -0.6533021695468456
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 31,
          "sourceFrame": 31,
          "time": 1.033,
          "pose": {
            "action": "idle",
            "time": 1.033,
            "root": {
              "x": -38.521122741699216,
              "y": 58.75801239013672,
              "a": 0
            },
            "angles": {
              "torso": 0.01617071951450117,
              "head": -0.008085359757250585,
              "chain": -0.004042679878625293
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.914912998576085,
                "y": 111.55081634126611,
                "angle": -0.0953465052812288
              },
              "R": {
                "x": 93.81246430094689,
                "y": -228.71370655999,
                "angle": -0.6526539104769115
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 32,
          "sourceFrame": 32,
          "time": 1.067,
          "pose": {
            "action": "idle",
            "time": 1.067,
            "root": {
              "x": -37.25576477050781,
              "y": 55.66029815673828,
              "a": 0
            },
            "angles": {
              "torso": 0.008406964507088827,
              "head": -0.0042034822535444135,
              "chain": -0.0021017411267722067
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.26928181608639,
                "y": 111.12531888049193,
                "angle": -0.09943360183816287
              },
              "R": {
                "x": 92.86398556183894,
                "y": -230.01940334949177,
                "angle": -0.6496579639152723
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 33,
          "sourceFrame": 33,
          "time": 1.1,
          "pose": {
            "action": "idle",
            "time": 1.1,
            "root": {
              "x": -34.94225311279297,
              "y": 55.31459278197218,
              "a": 0
            },
            "angles": {
              "torso": -0.00026510791650716237,
              "head": 0.00013255395825358118,
              "chain": 0.00006627697912679059
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.12386775483833,
                "y": 113.48020913306988,
                "angle": -0.10594878877240473
              },
              "R": {
                "x": 91.81110358616638,
                "y": -227.83268912434772,
                "angle": -0.641136173653701
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 34,
          "sourceFrame": 34,
          "time": 1.133,
          "pose": {
            "action": "idle",
            "time": 1.133,
            "root": {
              "x": -32.16095733642578,
              "y": 55.907716738554996,
              "a": 0
            },
            "angles": {
              "torso": -0.010155222569462373,
              "head": 0.005077611284731187,
              "chain": 0.0025388056423655933
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.961494668148475,
                "y": 114.7077986262268,
                "angle": -0.10959835852147336
              },
              "R": {
                "x": 91.34492855120038,
                "y": -224.44019647073492,
                "angle": -0.6305041023762693
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 35,
          "sourceFrame": 35,
          "time": 1.167,
          "pose": {
            "action": "idle",
            "time": 1.167,
            "root": {
              "x": -29.38573303222656,
              "y": 56.52956967582506,
              "a": 0
            },
            "angles": {
              "torso": -0.020338331179426204,
              "head": 0.010169165589713102,
              "chain": 0.005084582794856551
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 24.552481015855733,
                "y": 114.5749289664007,
                "angle": -0.11113161892572777
              },
              "R": {
                "x": 92.55706399458245,
                "y": -221.30329281354278,
                "angle": -0.6226680812938402
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 36,
          "sourceFrame": 36,
          "time": 1.2,
          "pose": {
            "action": "idle",
            "time": 1.2,
            "root": {
              "x": -28.2349609375,
              "y": 56.79627197985013,
              "a": 0
            },
            "angles": {
              "torso": -0.02058984539645147,
              "head": 0.010294922698225736,
              "chain": 0.005147461349112868
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 27.396342085607444,
                "y": 112.61712770871208,
                "angle": -0.10869504494417305
              },
              "R": {
                "x": 91.8937875992583,
                "y": -217.8301651608062,
                "angle": -0.6090942889109158
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 37,
          "sourceFrame": 37,
          "time": 1.233,
          "pose": {
            "action": "idle",
            "time": 1.233,
            "root": {
              "x": -26.71930389404297,
              "y": 57.15548920958396,
              "a": 0
            },
            "angles": {
              "torso": -0.023005205615954455,
              "head": 0.011502602807977227,
              "chain": 0.005751301403988614
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 31.20475779583603,
                "y": 108.68554228626846,
                "angle": -0.10016476457801941
              },
              "R": {
                "x": 91.13215671242983,
                "y": -214.89111276377076,
                "angle": -0.5973507819454865
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 38,
          "sourceFrame": 38,
          "time": 1.267,
          "pose": {
            "action": "idle",
            "time": 1.267,
            "root": {
              "x": -25.220738220214844,
              "y": 57.519573478487736,
              "a": 0
            },
            "angles": {
              "torso": -0.020275756456100785,
              "head": 0.010137878228050392,
              "chain": 0.005068939114025196
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.99678946871404,
                "y": 103.45314581371935,
                "angle": -0.08625425802475693
              },
              "R": {
                "x": 89.89646994524355,
                "y": -215.03881612603362,
                "angle": -0.5898612785122971
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 39,
          "sourceFrame": 39,
          "time": 1.3,
          "pose": {
            "action": "idle",
            "time": 1.3,
            "root": {
              "x": -23.932638549804686,
              "y": 57.83963826845034,
              "a": 0
            },
            "angles": {
              "torso": -0.013767820763969207,
              "head": 0.006883910381984604,
              "chain": 0.003441955190992302
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.29491747600571,
                "y": 99.24187031732413,
                "angle": -0.07689363691820635
              },
              "R": {
                "x": 89.63275377048035,
                "y": -216.43483406573853,
                "angle": -0.5843300360755866
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 40,
          "sourceFrame": 40,
          "time": 1.333,
          "pose": {
            "action": "idle",
            "time": 1.333,
            "root": {
              "x": -22.119338989257812,
              "y": 58.30139784553256,
              "a": 0
            },
            "angles": {
              "torso": -0.004047841046977217,
              "head": 0.0020239205234886086,
              "chain": 0.0010119602617443043
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.12531560820855,
                "y": 98.08579609462726,
                "angle": -0.06945967971155319
              },
              "R": {
                "x": 89.98186223378298,
                "y": -217.29005558701778,
                "angle": -0.5813663865537729
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 41,
          "sourceFrame": 41,
          "time": 1.367,
          "pose": {
            "action": "idle",
            "time": 1.367,
            "root": {
              "x": -18.826705932617188,
              "y": 59.17354255852045,
              "a": 0
            },
            "angles": {
              "torso": 0.0009118612213590628,
              "head": -0.0004559306106795314,
              "chain": -0.0002279653053397657
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.46134475502231,
                "y": 98.95070539300804,
                "angle": -0.06511441974807204
              },
              "R": {
                "x": 92.09102197020366,
                "y": -218.2195124065875,
                "angle": -0.583595174237357
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 42,
          "sourceFrame": 42,
          "time": 1.4,
          "pose": {
            "action": "idle",
            "time": 1.4,
            "root": {
              "x": -13.953489685058594,
              "y": 60.54485238378637,
              "a": 0
            },
            "angles": {
              "torso": 0.0018593788443934597,
              "head": -0.0009296894221967299,
              "chain": -0.00046484471109836493
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.19737816595534,
                "y": 102.39692401468636,
                "angle": -0.06470602818567638
              },
              "R": {
                "x": 93.35427657192145,
                "y": -217.9046438713247,
                "angle": -0.5844060823467759
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 43,
          "sourceFrame": 43,
          "time": 1.433,
          "pose": {
            "action": "idle",
            "time": 1.433,
            "root": {
              "x": -9.231463623046874,
              "y": 61.96654906420262,
              "a": 0
            },
            "angles": {
              "torso": 0.002163693606158964,
              "head": -0.001081846803079482,
              "chain": -0.000540923401539741
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.91074482165857,
                "y": 106.97451921349665,
                "angle": -0.06942801061056768
              },
              "R": {
                "x": 91.66492356717094,
                "y": -221.05980764778104,
                "angle": -0.5852241055866817
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 44,
          "sourceFrame": 44,
          "time": 1.467,
          "pose": {
            "action": "idle",
            "time": 1.467,
            "root": {
              "x": -6.339302062988281,
              "y": 62.88312515741823,
              "a": 0
            },
            "angles": {
              "torso": 0.013657737960010472,
              "head": -0.006828868980005236,
              "chain": -0.003414434490002618
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.3240024388557,
                "y": 111.518079870708,
                "angle": -0.0759837456802256
              },
              "R": {
                "x": 91.37549277563608,
                "y": -225.52312196960975,
                "angle": -0.5904040664411524
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 45,
          "sourceFrame": 45,
          "time": 1.5,
          "pose": {
            "action": "idle",
            "time": 1.5,
            "root": {
              "x": -5.533480834960937,
              "y": 63.144765272420706,
              "a": 0
            },
            "angles": {
              "torso": 0.02594399292707223,
              "head": -0.012971996463536115,
              "chain": -0.006485998231768058
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.50321191113858,
                "y": 115.56052297463907,
                "angle": -0.08313213960961889
              },
              "R": {
                "x": 92.62609207015657,
                "y": -230.07539493782554,
                "angle": -0.6019083175114585
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 46,
          "sourceFrame": 46,
          "time": 1.533,
          "pose": {
            "action": "idle",
            "time": 1.533,
            "root": {
              "x": -4.69130096435547,
              "y": 63.42114320305196,
              "a": 0
            },
            "angles": {
              "torso": 0.03400048284354112,
              "head": -0.01700024142177056,
              "chain": -0.00850012071088528
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.57664289752017,
                "y": 118.3545561236395,
                "angle": -0.08654859644900774
              },
              "R": {
                "x": 93.92998384010161,
                "y": -230.51488702541047,
                "angle": -0.6051063082242186
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 47,
          "sourceFrame": 47,
          "time": 1.567,
          "pose": {
            "action": "idle",
            "time": 1.567,
            "root": {
              "x": -4.06390380859375,
              "y": 63.62898968817874,
              "a": 0
            },
            "angles": {
              "torso": 0.027254996399404114,
              "head": -0.013627498199702057,
              "chain": -0.0068137490998510285
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 60.661556835930014,
                "y": 116.54545378202431,
                "angle": -0.0817247225114865
              },
              "R": {
                "x": 91.59772256856309,
                "y": -233.35994860507708,
                "angle": -0.6062134135241813
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 48,
          "sourceFrame": 48,
          "time": 1.6,
          "pose": {
            "action": "idle",
            "time": 1.6,
            "root": {
              "x": -4.105421447753908,
              "y": 63.61518393248023,
              "a": 0
            },
            "angles": {
              "torso": 0.01853703303833882,
              "head": -0.00926851651916941,
              "chain": -0.004634258259584705
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.63132511877723,
                "y": 113.88214466419981,
                "angle": -0.07641655524500136
              },
              "R": {
                "x": 90.54991649080989,
                "y": -234.82455249538577,
                "angle": -0.6081397655430664
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 49,
          "sourceFrame": 49,
          "time": 1.633,
          "pose": {
            "action": "idle",
            "time": 1.633,
            "root": {
              "x": -5.4715728759765625,
              "y": 63.164979412389755,
              "a": 0
            },
            "angles": {
              "torso": 0.011776165742098908,
              "head": -0.005888082871049454,
              "chain": -0.002944041435524727
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.885447112824295,
                "y": 110.48638282393637,
                "angle": -0.07029359372333442
              },
              "R": {
                "x": 89.14286732703317,
                "y": -233.11269672651548,
                "angle": -0.6019040123473861
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 50,
          "sourceFrame": 50,
          "time": 1.667,
          "pose": {
            "action": "idle",
            "time": 1.667,
            "root": {
              "x": -7.964666748046877,
              "y": 62.36370531824677,
              "a": 0
            },
            "angles": {
              "torso": 0.012905285749514807,
              "head": -0.006452642874757403,
              "chain": -0.0032263214373787017
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 62.75973384595079,
                "y": 104.94191007062909,
                "angle": -0.06223274043761075
              },
              "R": {
                "x": 90.14985139366127,
                "y": -231.41468957361326,
                "angle": -0.5976738568039187
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 51,
          "sourceFrame": 51,
          "time": 1.7,
          "pose": {
            "action": "idle",
            "time": 1.7,
            "root": {
              "x": -9.623863220214844,
              "y": 61.84488563734633,
              "a": 0
            },
            "angles": {
              "torso": 0.007546815585684396,
              "head": -0.003773407792842198,
              "chain": -0.001886703896421099
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.862798967722824,
                "y": 100.41183492865366,
                "angle": -0.056523846282276066
              },
              "R": {
                "x": 90.78851466396623,
                "y": -229.24674016885456,
                "angle": -0.5940119415968114
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 52,
          "sourceFrame": 52,
          "time": 1.733,
          "pose": {
            "action": "idle",
            "time": 1.733,
            "root": {
              "x": -10.505525207519531,
              "y": 61.57386352089825,
              "a": 0
            },
            "angles": {
              "torso": 0.0033686735403352375,
              "head": -0.0016843367701676187,
              "chain": -0.0008421683850838094
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.464347486328165,
                "y": 97.29971008223572,
                "angle": -0.052521958011567296
              },
              "R": {
                "x": 90.88941579523384,
                "y": -227.9424788749675,
                "angle": -0.5908911607101593
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 53,
          "sourceFrame": 53,
          "time": 1.767,
          "pose": {
            "action": "idle",
            "time": 1.767,
            "root": {
              "x": -11.198374938964845,
              "y": 61.36314656322871,
              "a": 0
            },
            "angles": {
              "torso": -0.003730795988710879,
              "head": 0.0018653979943554395,
              "chain": 0.0009326989971777198
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.88019257764381,
                "y": 97.69188119574454,
                "angle": -0.05298896629722431
              },
              "R": {
                "x": 90.46090380393548,
                "y": -226.55509324717985,
                "angle": -0.5926086548728947
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 54,
          "sourceFrame": 54,
          "time": 1.8,
          "pose": {
            "action": "idle",
            "time": 1.8,
            "root": {
              "x": -12.800787353515625,
              "y": 60.883410225912556,
              "a": 0
            },
            "angles": {
              "torso": -0.005271176131977182,
              "head": 0.002635588065988591,
              "chain": 0.0013177940329942954
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 55.10507284493872,
                "y": 99.7203283504308,
                "angle": -0.05979852545000676
              },
              "R": {
                "x": 89.15380534426072,
                "y": -226.8057843989668,
                "angle": -0.5938684296312396
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 55,
          "sourceFrame": 55,
          "time": 1.833,
          "pose": {
            "action": "idle",
            "time": 1.833,
            "root": {
              "x": -14.422467041015626,
              "y": 60.40867115806806,
              "a": 0
            },
            "angles": {
              "torso": -0.012888562860853825,
              "head": 0.0064442814304269125,
              "chain": 0.0032221407152134562
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 49.65944912517375,
                "y": 103.51035544832024,
                "angle": -0.07088656864074268
              },
              "R": {
                "x": 88.38478568102983,
                "y": -228.540569115628,
                "angle": -0.602742286016657
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 56,
          "sourceFrame": 56,
          "time": 1.867,
          "pose": {
            "action": "idle",
            "time": 1.867,
            "root": {
              "x": -17.730015563964844,
              "y": 59.47373155718316,
              "a": 0
            },
            "angles": {
              "torso": -0.005830183466901798,
              "head": 0.002915091733450899,
              "chain": 0.0014575458667254494
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.57098708504941,
                "y": 105.84357550088106,
                "angle": -0.07672531407986023
              },
              "R": {
                "x": 88.74160117208453,
                "y": -229.36328975979706,
                "angle": -0.6102667081190761
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 57,
          "sourceFrame": 57,
          "time": 1.9,
          "pose": {
            "action": "idle",
            "time": 1.9,
            "root": {
              "x": -21.354017639160155,
              "y": 58.50023078168116,
              "a": 0
            },
            "angles": {
              "torso": -0.0005242599975114823,
              "head": 0.00026212999875574114,
              "chain": 0.00013106499937787057
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.711553758779246,
                "y": 106.46778417692332,
                "angle": -0.07899711737762367
              },
              "R": {
                "x": 90.6776505551436,
                "y": -230.3041521245529,
                "angle": -0.6218817695130109
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 58,
          "sourceFrame": 58,
          "time": 1.933,
          "pose": {
            "action": "idle",
            "time": 1.933,
            "root": {
              "x": -24.32602081298828,
              "y": 57.74119219042821,
              "a": 0
            },
            "angles": {
              "torso": 0.004059150875673288,
              "head": -0.002029575437836644,
              "chain": -0.001014787718918322
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.49423662087395,
                "y": 106.19877504024612,
                "angle": -0.07819517498041655
              },
              "R": {
                "x": 93.74049371694605,
                "y": -230.6858486974063,
                "angle": -0.6332476001103603
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 59,
          "sourceFrame": 59,
          "time": 1.967,
          "pose": {
            "action": "idle",
            "time": 1.967,
            "root": {
              "x": -26.485990905761717,
              "y": 58.05070343017578,
              "a": 0
            },
            "angles": {
              "torso": 0.007305532370084668,
              "head": -0.003652766185042334,
              "chain": -0.001826383092521167
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.01258847409741,
                "y": 106.27903582412148,
                "angle": -0.07813489620066659
              },
              "R": {
                "x": 96.95137365257938,
                "y": -230.25945191805056,
                "angle": -0.6421601760030405
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 60,
          "sourceFrame": 60,
          "time": 2,
          "pose": {
            "action": "idle",
            "time": 2,
            "root": {
              "x": -27.430613708496093,
              "y": 59.22312927246094,
              "a": 0
            },
            "angles": {
              "torso": 0.007370538605279274,
              "head": -0.003685269302639637,
              "chain": -0.0018426346513198185
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.81941565290856,
                "y": 107.82823385854488,
                "angle": -0.08029770911793487
              },
              "R": {
                "x": 99.21791169215453,
                "y": -229.4626896822474,
                "angle": -0.6490778241109342
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 61,
          "sourceFrame": 61,
          "time": 2.033,
          "pose": {
            "action": "idle",
            "time": 2.033,
            "root": {
              "x": -26.70266876220703,
              "y": 57.15948206419315,
              "a": 0
            },
            "angles": {
              "torso": 0.0045015403211679725,
              "head": -0.0022507701605839862,
              "chain": -0.0011253850802919931
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.87004862719465,
                "y": 106.45381481989665,
                "angle": -0.0837517589324372
              },
              "R": {
                "x": 98.69257320489487,
                "y": -230.17619051165815,
                "angle": -0.6445052209521694
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 62,
          "sourceFrame": 62,
          "time": 2.067,
          "pose": {
            "action": "idle",
            "time": 2.067,
            "root": {
              "x": -25.811460876464842,
              "y": 57.374993284702555,
              "a": 0
            },
            "angles": {
              "torso": 0.0009456121445555951,
              "head": -0.00047280607227779756,
              "chain": -0.00023640303613889878
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 35.98620985763148,
                "y": 105.60030002152962,
                "angle": -0.08317388684866268
              },
              "R": {
                "x": 97.6593433390708,
                "y": -230.45781111271208,
                "angle": -0.6421734845079149
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 63,
          "sourceFrame": 63,
          "time": 2.1,
          "pose": {
            "action": "idle",
            "time": 2.1,
            "root": {
              "x": -24.27688751220703,
              "y": 57.75345444259712,
              "a": 0
            },
            "angles": {
              "torso": -0.005076860950049507,
              "head": 0.0025384304750247534,
              "chain": 0.0012692152375123767
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.18592575451771,
                "y": 104.34888126488448,
                "angle": -0.0801249804504421
              },
              "R": {
                "x": 98.35693842269598,
                "y": -229.23884161078962,
                "angle": -0.6405113372672647
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 64,
          "sourceFrame": 64,
          "time": 2.133,
          "pose": {
            "action": "idle",
            "time": 2.133,
            "root": {
              "x": -22.900804138183595,
              "y": 58.1007879828087,
              "a": 0
            },
            "angles": {
              "torso": -0.00798482296889054,
              "head": 0.00399241148444527,
              "chain": 0.001996205742222635
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 37.048879440845894,
                "y": 102.35564865391154,
                "angle": -0.07767485088782679
              },
              "R": {
                "x": 100.42246109392272,
                "y": -228.0991905863027,
                "angle": -0.638466113961431
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 65,
          "sourceFrame": 65,
          "time": 2.167,
          "pose": {
            "action": "idle",
            "time": 2.167,
            "root": {
              "x": -21.690931701660155,
              "y": 58.41241044632292,
              "a": 0
            },
            "angles": {
              "torso": -0.01225623223050347,
              "head": 0.006128116115251735,
              "chain": 0.0030640580576258673
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.48848894252501,
                "y": 100.11387089751128,
                "angle": -0.0743297298907694
              },
              "R": {
                "x": 102.82333913205366,
                "y": -226.9122909877222,
                "angle": -0.6374003235994453
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 66,
          "sourceFrame": 66,
          "time": 2.2,
          "pose": {
            "action": "idle",
            "time": 2.2,
            "root": {
              "x": -20.639303588867186,
              "y": 58.688035843366436,
              "a": 0
            },
            "angles": {
              "torso": -0.013604620313089302,
              "head": 0.006802310156544651,
              "chain": 0.0034011550782723256
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.639169810206226,
                "y": 98.0521640714332,
                "angle": -0.07076785756644431
              },
              "R": {
                "x": 104.06275607505336,
                "y": -225.21387400341513,
                "angle": -0.632587671420589
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 67,
          "sourceFrame": 67,
          "time": 2.233,
          "pose": {
            "action": "idle",
            "time": 2.233,
            "root": {
              "x": -19.767327880859376,
              "y": 58.919943860516526,
              "a": 0
            },
            "angles": {
              "torso": -0.00874992966620295,
              "head": 0.004374964833101475,
              "chain": 0.0021874824165507376
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.340285349639146,
                "y": 98.4979849155693,
                "angle": -0.07135528968815015
              },
              "R": {
                "x": 105.0545751311488,
                "y": -223.8049828873646,
                "angle": -0.6285690991597622
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 68,
          "sourceFrame": 68,
          "time": 2.267,
          "pose": {
            "action": "idle",
            "time": 2.267,
            "root": {
              "x": -18.070790100097657,
              "y": 59.37993261841152,
              "a": 0
            },
            "angles": {
              "torso": -0.009591292733448942,
              "head": 0.004795646366724471,
              "chain": 0.0023978231833622354
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.83944050588735,
                "y": 99.87639760564065,
                "angle": -0.07551905852761105
              },
              "R": {
                "x": 106.23266423909172,
                "y": -224.6987398005865,
                "angle": -0.6297029444151429
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 69,
          "sourceFrame": 69,
          "time": 2.3,
          "pose": {
            "action": "idle",
            "time": 2.3,
            "root": {
              "x": -17.712783813476562,
              "y": 59.47848713135599,
              "a": 0
            },
            "angles": {
              "torso": -0.005693130956783012,
              "head": 0.002846565478391506,
              "chain": 0.001423282739195753
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.42929777768035,
                "y": 101.67744459078114,
                "angle": -0.07930003934345532
              },
              "R": {
                "x": 107.51743820790057,
                "y": -224.93550201596207,
                "angle": -0.6312825917625632
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 70,
          "sourceFrame": 70,
          "time": 2.333,
          "pose": {
            "action": "idle",
            "time": 2.333,
            "root": {
              "x": -17.629222106933593,
              "y": 59.501565345876166,
              "a": 0
            },
            "angles": {
              "torso": 0.009102102961962654,
              "head": -0.004551051480981327,
              "chain": -0.0022755257404906636
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.148409397093474,
                "y": 101.84881463421442,
                "angle": -0.07837253603434945
              },
              "R": {
                "x": 110.9188589951907,
                "y": -226.3520089033264,
                "angle": -0.6367407226108038
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 71,
          "sourceFrame": 71,
          "time": 2.367,
          "pose": {
            "action": "idle",
            "time": 2.367,
            "root": {
              "x": -16.731732177734376,
              "y": 59.75122196868873,
              "a": 0
            },
            "angles": {
              "torso": 0.021842013855820484,
              "head": -0.010921006927910242,
              "chain": -0.005460503463955121
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.72477662975405,
                "y": 102.44035430137916,
                "angle": -0.07660753085439996
              },
              "R": {
                "x": 114.81497158014963,
                "y": -227.6605569132259,
                "angle": -0.6445159323634747
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 72,
          "sourceFrame": 72,
          "time": 2.4,
          "pose": {
            "action": "idle",
            "time": 2.4,
            "root": {
              "x": -14.756748962402344,
              "y": 60.31215267103497,
              "a": 0
            },
            "angles": {
              "torso": 0.029548948108887106,
              "head": -0.014774474054443553,
              "chain": -0.0073872370272217765
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 51.16009183796484,
                "y": 102.84935076050311,
                "angle": -0.07336849434333083
              },
              "R": {
                "x": 117.96591372879493,
                "y": -228.92102748332906,
                "angle": -0.6520892292038291
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 73,
          "sourceFrame": 73,
          "time": 2.433,
          "pose": {
            "action": "idle",
            "time": 2.433,
            "root": {
              "x": -14.807215881347656,
              "y": 60.29762090099739,
              "a": 0
            },
            "angles": {
              "torso": 0.042935027069154905,
              "head": -0.021467513534577452,
              "chain": -0.010733756767288726
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.164733443726334,
                "y": 104.4174699981669,
                "angle": -0.07150959767961386
              },
              "R": {
                "x": 120.9619808884695,
                "y": -229.46040166307807,
                "angle": -0.6604577656500369
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 74,
          "sourceFrame": 74,
          "time": 2.467,
          "pose": {
            "action": "idle",
            "time": 2.467,
            "root": {
              "x": -14.527752685546876,
              "y": 60.777601623535155,
              "a": 0
            },
            "angles": {
              "torso": 0.052620404029573714,
              "head": -0.026310202014786857,
              "chain": -0.013155101007393429
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.36009318429416,
                "y": 106.97882574189089,
                "angle": -0.0726796180595742
              },
              "R": {
                "x": 124.135874009384,
                "y": -227.68276713596958,
                "angle": -0.6641024621583503
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 75,
          "sourceFrame": 75,
          "time": 2.5,
          "pose": {
            "action": "idle",
            "time": 2.5,
            "root": {
              "x": -13.845080566406251,
              "y": 62.269779968261716,
              "a": 0
            },
            "angles": {
              "torso": 0.05462500690423414,
              "head": -0.02731250345211707,
              "chain": -0.013656251726058536
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 55.29762588409221,
                "y": 110.7266216098426,
                "angle": -0.07554422126234388
              },
              "R": {
                "x": 125.08594684845639,
                "y": -224.3264104982378,
                "angle": -0.662132603974981
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 76,
          "sourceFrame": 76,
          "time": 2.533,
          "pose": {
            "action": "idle",
            "time": 2.533,
            "root": {
              "x": -13.408110046386719,
              "y": 62.60588684082031,
              "a": 0
            },
            "angles": {
              "torso": 0.0464047183860478,
              "head": -0.0232023591930239,
              "chain": -0.01160117959651195
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.41865255580473,
                "y": 113.2251291315556,
                "angle": -0.07877460220637576
              },
              "R": {
                "x": 124.07962600317319,
                "y": -222.28277134713187,
                "angle": -0.6599451090207803
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 77,
          "sourceFrame": 77,
          "time": 2.567,
          "pose": {
            "action": "idle",
            "time": 2.567,
            "root": {
              "x": -13.589236450195314,
              "y": 61.135292053222656,
              "a": 0
            },
            "angles": {
              "torso": 0.034329272207963175,
              "head": -0.017164636103981588,
              "chain": -0.008582318051990794
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.6604215038293,
                "y": 112.68479022655868,
                "angle": -0.08037172325570845
              },
              "R": {
                "x": 121.14117714819963,
                "y": -222.96611260261818,
                "angle": -0.6562428690413536
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 78,
          "sourceFrame": 78,
          "time": 2.6,
          "pose": {
            "action": "idle",
            "time": 2.6,
            "root": {
              "x": -15.04056396484375,
              "y": 60.230564585629125,
              "a": 0
            },
            "angles": {
              "torso": 0.023309935065154837,
              "head": -0.011654967532577418,
              "chain": -0.005827483766288709
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 50.82120900413878,
                "y": 111.85700540761184,
                "angle": -0.08252543902858796
              },
              "R": {
                "x": 119.5738724656585,
                "y": -223.15189675162776,
                "angle": -0.6555173213126689
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 79,
          "sourceFrame": 79,
          "time": 2.633,
          "pose": {
            "action": "idle",
            "time": 2.633,
            "root": {
              "x": -16.685897827148438,
              "y": 59.76405961735378,
              "a": 0
            },
            "angles": {
              "torso": 0.011352078395628538,
              "head": -0.005676039197814269,
              "chain": -0.0028380195989071346
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.17865272053092,
                "y": 110.22071981733251,
                "angle": -0.0833644719744641
              },
              "R": {
                "x": 118.53872736635026,
                "y": -223.01012261867248,
                "angle": -0.6547739274111691
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 80,
          "sourceFrame": 80,
          "time": 2.667,
          "pose": {
            "action": "idle",
            "time": 2.667,
            "root": {
              "x": -18.216154479980467,
              "y": 59.34006383396545,
              "a": 0
            },
            "angles": {
              "torso": 0.002623788971116904,
              "head": -0.001311894485558452,
              "chain": -0.000655947242779226
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 47.42205046576265,
                "y": 107.94689495539592,
                "angle": -0.07982404453953092
              },
              "R": {
                "x": 117.63389846572773,
                "y": -219.82808987145893,
                "angle": -0.6485079990021069
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 81,
          "sourceFrame": 81,
          "time": 2.7,
          "pose": {
            "action": "idle",
            "time": 2.7,
            "root": {
              "x": -19.0439453125,
              "y": 59.114656202653315,
              "a": 0
            },
            "angles": {
              "torso": -0.011802682137173297,
              "head": 0.0059013410685866486,
              "chain": 0.0029506705342933243
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 45.92674893505472,
                "y": 106.25600005663563,
                "angle": -0.07699618875894342
              },
              "R": {
                "x": 114.9116513795691,
                "y": -215.73687126436147,
                "angle": -0.6389540230448881
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 82,
          "sourceFrame": 82,
          "time": 2.733,
          "pose": {
            "action": "idle",
            "time": 2.733,
            "root": {
              "x": -19.279153442382814,
              "y": 59.05111389313461,
              "a": 0
            },
            "angles": {
              "torso": -0.024394163208688865,
              "head": 0.012197081604344432,
              "chain": 0.006098540802172216
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 45.270550366671046,
                "y": 104.47395889286088,
                "angle": -0.07272230289251531
              },
              "R": {
                "x": 111.46906683337079,
                "y": -213.06981669463255,
                "angle": -0.6307199530934035
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 83,
          "sourceFrame": 83,
          "time": 2.767,
          "pose": {
            "action": "idle",
            "time": 2.767,
            "root": {
              "x": -20.63716278076172,
              "y": 58.68860146271874,
              "a": 0
            },
            "angles": {
              "torso": -0.024566882605109364,
              "head": 0.012283441302554682,
              "chain": 0.006141720651277341
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.297118700236865,
                "y": 101.07465756841844,
                "angle": -0.06486783604718958
              },
              "R": {
                "x": 106.84716416798346,
                "y": -214.0484974784078,
                "angle": -0.6246417785750086
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 84,
          "sourceFrame": 84,
          "time": 2.8,
          "pose": {
            "action": "idle",
            "time": 2.8,
            "root": {
              "x": -21.68882598876953,
              "y": 58.41295791128822,
              "a": 0
            },
            "angles": {
              "torso": -0.02326242755030229,
              "head": 0.011631213775151144,
              "chain": 0.005815606887575572
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.69085657001045,
                "y": 98.52271232437016,
                "angle": -0.05940305457519436
              },
              "R": {
                "x": 102.48565381346134,
                "y": -216.15953291480042,
                "angle": -0.6206094110846364
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 85,
          "sourceFrame": 85,
          "time": 2.833,
          "pose": {
            "action": "idle",
            "time": 2.833,
            "root": {
              "x": -24.433657836914062,
              "y": 57.71436263156486,
              "a": 0
            },
            "angles": {
              "torso": -0.016003015118623006,
              "head": 0.008001507559311503,
              "chain": 0.0040007537796557515
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.077032780828176,
                "y": 95.86738833646871,
                "angle": -0.0553895331980654
              },
              "R": {
                "x": 98.65112391237926,
                "y": -219.3208698222296,
                "angle": -0.6194406471592643
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 86,
          "sourceFrame": 86,
          "time": 2.867,
          "pose": {
            "action": "idle",
            "time": 2.867,
            "root": {
              "x": -29.079632568359372,
              "y": 56.60000381975723,
              "a": 0
            },
            "angles": {
              "torso": 0.00363012323485197,
              "head": -0.001815061617425985,
              "chain": -0.0009075308087129925
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.0307362394841,
                "y": 95.1734097658786,
                "angle": -0.057787882829672885
              },
              "R": {
                "x": 98.09026061108602,
                "y": -222.689524815595,
                "angle": -0.6248901380687047
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 87,
          "sourceFrame": 87,
          "time": 2.9,
          "pose": {
            "action": "idle",
            "time": 2.9,
            "root": {
              "x": -32.726200866699216,
              "y": 55.78474376997982,
              "a": 0
            },
            "angles": {
              "torso": 0.017542988118761985,
              "head": -0.008771494059380993,
              "chain": -0.004385747029690496
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 39.417359655173186,
                "y": 94.60374211099776,
                "angle": -0.06185920356200557
              },
              "R": {
                "x": 96.56114956700594,
                "y": -226.5360277030257,
                "angle": -0.6287887046830521
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 88,
          "sourceFrame": 88,
          "time": 2.933,
          "pose": {
            "action": "idle",
            "time": 2.933,
            "root": {
              "x": -35.92498931884765,
              "y": 55.11218432301432,
              "a": 0
            },
            "angles": {
              "torso": 0.0287485992778904,
              "head": -0.0143742996389452,
              "chain": -0.0071871498194726
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 35.97093950321579,
                "y": 95.10572923873508,
                "angle": -0.06644275422685621
              },
              "R": {
                "x": 95.38935446768755,
                "y": -230.96788601837852,
                "angle": -0.6365668991096735
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 89,
          "sourceFrame": 89,
          "time": 2.967,
          "pose": {
            "action": "idle",
            "time": 2.967,
            "root": {
              "x": -38.95591735839844,
              "y": 58.03508605957031,
              "a": 0
            },
            "angles": {
              "torso": 0.03458853384879478,
              "head": -0.01729426692439739,
              "chain": -0.008647133462198696
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 30.99681423035645,
                "y": 101.18745069918839,
                "angle": -0.0741950466782537
              },
              "R": {
                "x": 95.06848333347943,
                "y": -230.80914908918578,
                "angle": -0.6475563205934901
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 90,
          "sourceFrame": 90,
          "time": 3,
          "pose": {
            "action": "idle",
            "time": 3,
            "root": {
              "x": -40.61272735595703,
              "y": 58.705404663085936,
              "a": 0
            },
            "angles": {
              "torso": 0.033734639036473564,
              "head": -0.016867319518236782,
              "chain": -0.008433659759118391
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.61026533180535,
                "y": 107.33676577405265,
                "angle": -0.08439042966530451
              },
              "R": {
                "x": 94.77083459989831,
                "y": -229.1113609577675,
                "angle": -0.6524037523893641
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 91,
          "sourceFrame": 91,
          "time": 3.033,
          "pose": {
            "action": "idle",
            "time": 3.033,
            "root": {
              "x": -40.263424682617185,
              "y": 57.238670349121094,
              "a": 0
            },
            "angles": {
              "torso": 0.02608027538581812,
              "head": -0.01304013769290906,
              "chain": -0.00652006884645453
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 23.0615259400858,
                "y": 111.65262297279742,
                "angle": -0.09519983263224509
              },
              "R": {
                "x": 93.67186292817314,
                "y": -228.36765063532164,
                "angle": -0.6517343127153753
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 92,
          "sourceFrame": 92,
          "time": 3.067,
          "pose": {
            "action": "idle",
            "time": 3.067,
            "root": {
              "x": -39.148414611816406,
              "y": 54.47439502857471,
              "a": 0
            },
            "angles": {
              "torso": 0.019140821929231576,
              "head": -0.009570410964615788,
              "chain": -0.004785205482307894
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.196664109163066,
                "y": 111.67364169056668,
                "angle": -0.0995379756285684
              },
              "R": {
                "x": 92.61108493132065,
                "y": -229.3715283246554,
                "angle": -0.6487372568916127
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 93,
          "sourceFrame": 93,
          "time": 3.1,
          "pose": {
            "action": "idle",
            "time": 3.1,
            "root": {
              "x": -36.868594360351565,
              "y": 54.9213433536454,
              "a": 0
            },
            "angles": {
              "torso": 0.010659846452113994,
              "head": -0.005329923226056997,
              "chain": -0.0026649616130284986
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.158816423023836,
                "y": 114.86847695276583,
                "angle": -0.10592164943229539
              },
              "R": {
                "x": 91.77483290562009,
                "y": -226.41746121143376,
                "angle": -0.6408211929906135
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 94,
          "sourceFrame": 94,
          "time": 3.133,
          "pose": {
            "action": "idle",
            "time": 3.133,
            "root": {
              "x": -34.02949676513672,
              "y": 55.50593399187775,
              "a": 0
            },
            "angles": {
              "torso": 0.00009153624984220565,
              "head": -0.000045768124921102826,
              "chain": -0.000022884062460551413
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 22.86498577396344,
                "y": 116.15370903326499,
                "angle": -0.1099590448819069
              },
              "R": {
                "x": 91.18161863156683,
                "y": -222.9313548011708,
                "angle": -0.6296272839725029
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 95,
          "sourceFrame": 95,
          "time": 3.167,
          "pose": {
            "action": "idle",
            "time": 3.167,
            "root": {
              "x": -31.109259033203124,
              "y": 56.13983374461797,
              "a": 0
            },
            "angles": {
              "torso": -0.010575627463016773,
              "head": 0.0052878137315083866,
              "chain": 0.0026439068657541933
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 24.47977622174426,
                "y": 115.76846410423963,
                "angle": -0.11146012512244462
              },
              "R": {
                "x": 92.00675254791531,
                "y": -220.165034857561,
                "angle": -0.6211589523078608
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 96,
          "sourceFrame": 96,
          "time": 3.2,
          "pose": {
            "action": "idle",
            "time": 3.2,
            "root": {
              "x": -30.011480712890624,
              "y": 56.38672711947095,
              "a": 0
            },
            "angles": {
              "torso": -0.01084472849886263,
              "head": 0.005422364249431315,
              "chain": 0.0027111821247156574
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 27.338418777672132,
                "y": 113.71422740688206,
                "angle": -0.10871658775235817
              },
              "R": {
                "x": 91.83603364810779,
                "y": -216.88461725616105,
                "angle": -0.609070368346032
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 97,
          "sourceFrame": 97,
          "time": 3.233,
          "pose": {
            "action": "idle",
            "time": 3.233,
            "root": {
              "x": -28.510528564453125,
              "y": 56.73193292505036,
              "a": 0
            },
            "angles": {
              "torso": -0.013348081883726694,
              "head": 0.006674040941863347,
              "chain": 0.0033370204709316734
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 31.092458787014834,
                "y": 109.80702289519155,
                "angle": -0.10036145322989488
              },
              "R": {
                "x": 91.3658965533225,
                "y": -214.02190506321148,
                "angle": -0.5980221152798416
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 98,
          "sourceFrame": 98,
          "time": 3.267,
          "pose": {
            "action": "idle",
            "time": 3.267,
            "root": {
              "x": -26.908993530273438,
              "y": 57.11003613027769,
              "a": 0
            },
            "angles": {
              "torso": -0.010861059152858886,
              "head": 0.005430529576429443,
              "chain": 0.0027152647882147216
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.843165626438235,
                "y": 104.69241462546256,
                "angle": -0.08689033325442418
              },
              "R": {
                "x": 88.77486305229286,
                "y": -214.5923608891719,
                "angle": -0.5882709731687906
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 99,
          "sourceFrame": 99,
          "time": 3.3,
          "pose": {
            "action": "idle",
            "time": 3.3,
            "root": {
              "x": -25.692628479003904,
              "y": 57.403966626105884,
              "a": 0
            },
            "angles": {
              "torso": -0.004253796594271629,
              "head": 0.0021268982971358145,
              "chain": 0.0010634491485679073
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.259994586378696,
                "y": 100.29124386859843,
                "angle": -0.07696437879817263
              },
              "R": {
                "x": 88.70756021655666,
                "y": -216.31975199751463,
                "angle": -0.5838520690516383
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 100,
          "sourceFrame": 100,
          "time": 3.333,
          "pose": {
            "action": "idle",
            "time": 3.333,
            "root": {
              "x": -24.04834747314453,
              "y": 57.81061758305795,
              "a": 0
            },
            "angles": {
              "torso": 0.006378852601303643,
              "head": -0.0031894263006518216,
              "chain": -0.0015947131503259108
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.04249440437377,
                "y": 99.1040829714338,
                "angle": -0.06972726375073778
              },
              "R": {
                "x": 89.88815708208949,
                "y": -216.81750375220548,
                "angle": -0.5818322267639356
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 101,
          "sourceFrame": 101,
          "time": 3.367,
          "pose": {
            "action": "idle",
            "time": 3.367,
            "root": {
              "x": -20.983026123046876,
              "y": 58.597460181893574,
              "a": 0
            },
            "angles": {
              "torso": 0.012664663211496471,
              "head": -0.0063323316057482355,
              "chain": -0.0031661658028741177
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.34029816696943,
                "y": 99.76213599265543,
                "angle": -0.06556709166716475
              },
              "R": {
                "x": 92.48720208353666,
                "y": -217.60335287132705,
                "angle": -0.5843091736090521
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 102,
          "sourceFrame": 102,
          "time": 3.4,
          "pose": {
            "action": "idle",
            "time": 3.4,
            "root": {
              "x": -16.505368041992188,
              "y": 59.81470692765663,
              "a": 0
            },
            "angles": {
              "torso": 0.015573128336026455,
              "head": -0.007786564168013228,
              "chain": -0.003893282084006614
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.123142159682345,
                "y": 103.25919421688332,
                "angle": -0.06502123023846217
              },
              "R": {
                "x": 93.47031341875481,
                "y": -217.21792098803905,
                "angle": -0.5846015374683614
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 103,
          "sourceFrame": 103,
          "time": 3.433,
          "pose": {
            "action": "idle",
            "time": 3.433,
            "root": {
              "x": -11.889259338378906,
              "y": 61.15500655802954,
              "a": 0
            },
            "angles": {
              "torso": 0.017480082957601065,
              "head": -0.008740041478800533,
              "chain": -0.004370020739400266
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.77478142955215,
                "y": 108.1113645940357,
                "angle": -0.07017304321278188
              },
              "R": {
                "x": 92.44264326081839,
                "y": -219.46933942096297,
                "angle": -0.585067623165871
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 104,
          "sourceFrame": 104,
          "time": 3.467,
          "pose": {
            "action": "idle",
            "time": 3.467,
            "root": {
              "x": -9.139794921875001,
              "y": 61.99506339805911,
              "a": 0
            },
            "angles": {
              "torso": 0.029452731972190248,
              "head": -0.014726365986095124,
              "chain": -0.007363182993047562
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.17967719320757,
                "y": 112.45893305933788,
                "angle": -0.0763877010342353
              },
              "R": {
                "x": 92.4636880032956,
                "y": -224.60836443841487,
                "angle": -0.5926745163428132
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 105,
          "sourceFrame": 105,
          "time": 3.5,
          "pose": {
            "action": "idle",
            "time": 3.5,
            "root": {
              "x": -8.490638732910156,
              "y": 62.197992481563176,
              "a": 0
            },
            "angles": {
              "torso": 0.04312530834361305,
              "head": -0.021562654171806524,
              "chain": -0.010781327085903262
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.366725922639716,
                "y": 116.30276865844775,
                "angle": -0.08342142046139238
              },
              "R": {
                "x": 93.48769857377874,
                "y": -229.63418584509287,
                "angle": -0.6042945622741039
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 106,
          "sourceFrame": 106,
          "time": 3.533,
          "pose": {
            "action": "idle",
            "time": 3.533,
            "root": {
              "x": -7.706997680664063,
              "y": 62.44530928384709,
              "a": 0
            },
            "angles": {
              "torso": 0.05151883701752755,
              "head": -0.025759418508763773,
              "chain": -0.012879709254381887
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.60140302217724,
                "y": 118.8909013821343,
                "angle": -0.08654065714501395
              },
              "R": {
                "x": 94.25883414303667,
                "y": -230.20573389400533,
                "angle": -0.6061231774124408
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 107,
          "sourceFrame": 107,
          "time": 3.567,
          "pose": {
            "action": "idle",
            "time": 3.567,
            "root": {
              "x": -6.960206604003908,
              "y": 62.6833917221749,
              "a": 0
            },
            "angles": {
              "torso": 0.044192944030002325,
              "head": -0.022096472015001162,
              "chain": -0.011048236007500581
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 60.67181129303981,
                "y": 117.11447610627567,
                "angle": -0.08160898107742902
              },
              "R": {
                "x": 91.55090382959497,
                "y": -233.0076067809133,
                "angle": -0.6063092325701372
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 108,
          "sourceFrame": 108,
          "time": 3.6,
          "pose": {
            "action": "idle",
            "time": 3.6,
            "root": {
              "x": -7.041452026367189,
              "y": 62.657376557710656,
              "a": 0
            },
            "angles": {
              "torso": 0.03555647633359458,
              "head": -0.01777823816679729,
              "chain": -0.008889119083398645
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.630257291004,
                "y": 114.33383396452462,
                "angle": -0.07602963366716202
              },
              "R": {
                "x": 90.63935135544057,
                "y": -234.29364165286972,
                "angle": -0.6081488212035101
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 109,
          "sourceFrame": 109,
          "time": 3.633,
          "pose": {
            "action": "idle",
            "time": 3.633,
            "root": {
              "x": -8.36647186279297,
              "y": 62.237008161306946,
              "a": 0
            },
            "angles": {
              "torso": 0.02886699861113807,
              "head": -0.014433499305569034,
              "chain": -0.007216749652784517
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.930645966534144,
                "y": 110.79530615417025,
                "angle": -0.07004685012237209
              },
              "R": {
                "x": 89.050897183507,
                "y": -232.6278881656409,
                "angle": -0.6007938409774666
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 110,
          "sourceFrame": 110,
          "time": 3.667,
          "pose": {
            "action": "idle",
            "time": 3.667,
            "root": {
              "x": -10.751998901367188,
              "y": 61.498675198591194,
              "a": 0
            },
            "angles": {
              "torso": 0.028973500607034915,
              "head": -0.014486750303517457,
              "chain": -0.007243375151758729
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 62.84274898787646,
                "y": 105.29385998122189,
                "angle": -0.06161998598635458
              },
              "R": {
                "x": 90.358660862752,
                "y": -231.2842597587503,
                "angle": -0.5988379816436821
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 111,
          "sourceFrame": 111,
          "time": 3.7,
          "pose": {
            "action": "idle",
            "time": 3.7,
            "root": {
              "x": -12.543679809570312,
              "y": 60.95967036340748,
              "a": 0
            },
            "angles": {
              "torso": 0.02399444203366321,
              "head": -0.011997221016831604,
              "chain": -0.005998610508415802
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.90243407926437,
                "y": 100.72132669769076,
                "angle": -0.05620147795049395
              },
              "R": {
                "x": 90.95731409814289,
                "y": -228.9261820636824,
                "angle": -0.5942167189985915
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 112,
          "sourceFrame": 112,
          "time": 3.733,
          "pose": {
            "action": "idle",
            "time": 3.733,
            "root": {
              "x": -13.281451416015626,
              "y": 60.741571452446294,
              "a": 0
            },
            "angles": {
              "torso": 0.019302751074113188,
              "head": -0.009651375537056594,
              "chain": -0.004825687768528297
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 61.43850017350837,
                "y": 97.75462616068552,
                "angle": -0.05254495163165608
              },
              "R": {
                "x": 91.9066580573367,
                "y": -227.93655043068833,
                "angle": -0.593866478476737
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 113,
          "sourceFrame": 113,
          "time": 3.767,
          "pose": {
            "action": "idle",
            "time": 3.767,
            "root": {
              "x": -13.801492309570312,
              "y": 60.589182780291026,
              "a": 0
            },
            "angles": {
              "torso": 0.011365760441303226,
              "head": -0.005682880220651613,
              "chain": -0.0028414401103258064
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.83907689141313,
                "y": 98.25387173992237,
                "angle": -0.05309084294416032
              },
              "R": {
                "x": 91.97085203353754,
                "y": -226.07052614926135,
                "angle": -0.5958398097312282
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          }
        },
        {
          "index": 114,
          "sourceFrame": 114,
          "time": 3.8,
          "pose": {
            "action": "idle",
            "time": 3.8,
            "root": {
              "x": -16.350483760127315,
              "y": 60.34187459377444,
              "a": 0
            },
            "angles": {
              "torso": 0.010058871381287103,
              "head": -0.0050294356906435515,
              "chain": -0.0025147178453217758
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.05439909289989,
                "y": 101.11904382392466,
                "angle": -0.06098919629541025
              },
              "R": {
                "x": 91.16712113607926,
                "y": -226.95562653294908,
                "angle": -0.6023686560760163
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 0.07407407407407407,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        },
        {
          "index": 115,
          "sourceFrame": 115,
          "time": 3.833,
          "pose": {
            "action": "idle",
            "time": 3.833,
            "root": {
              "x": -19.69500899138274,
              "y": 60.60551140628701,
              "a": 0
            },
            "angles": {
              "torso": 0.0031322167082311557,
              "head": -0.0015661083541155779,
              "chain": -0.0007830541770577889
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 47.33710205720593,
                "y": 105.7918033220783,
                "angle": -0.07236377698359893
              },
              "R": {
                "x": 92.2623249797033,
                "y": -228.41484353510222,
                "angle": -0.6192818334423897
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 0.25925925925925924,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        },
        {
          "index": 116,
          "sourceFrame": 116,
          "time": 3.867,
          "pose": {
            "action": "idle",
            "time": 3.867,
            "root": {
              "x": -23.687489700317382,
              "y": 61.064708192056294,
              "a": 0
            },
            "angles": {
              "torso": 0.0066721436482325225,
              "head": -0.0033360718241162613,
              "chain": -0.0016680359120581306
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.75012594022493,
                "y": 108.28817078371847,
                "angle": -0.07645252195375583
              },
              "R": {
                "x": 95.04054425568745,
                "y": -228.82129482261436,
                "angle": -0.635115859530507
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 0.5,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        },
        {
          "index": 117,
          "sourceFrame": 117,
          "time": 3.9,
          "pose": {
            "action": "idle",
            "time": 3.9,
            "root": {
              "x": -26.14391524703414,
              "y": 61.953160232780185,
              "a": 0
            },
            "angles": {
              "torso": 0.006187046319844477,
              "head": -0.0030935231599222386,
              "chain": -0.0015467615799611193
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.62506560504283,
                "y": 108.97431806790969,
                "angle": -0.07714959885319465
              },
              "R": {
                "x": 97.63062180801641,
                "y": -229.2483019925423,
                "angle": -0.6474176290221597
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 0.7407407407407407,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        },
        {
          "index": 118,
          "sourceFrame": 118,
          "time": 3.933,
          "pose": {
            "action": "idle",
            "time": 3.933,
            "root": {
              "x": -26.951203325059677,
              "y": 62.91913941576831,
              "a": 0
            },
            "angles": {
              "torso": 0.004466549165920784,
              "head": -0.002233274582960392,
              "chain": -0.001116637291480196
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.984504913619155,
                "y": 109.28004788492399,
                "angle": -0.07674790191688777
              },
              "R": {
                "x": 99.15583460163818,
                "y": -229.05794368454033,
                "angle": -0.6531137515191154
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 0.925925925925926,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        },
        {
          "index": 119,
          "sourceFrame": 119,
          "time": 3.967,
          "pose": {
            "action": "idle",
            "time": 3.967,
            "root": {
              "x": -26.93859634399414,
              "y": 63.38768539428711,
              "a": 0
            },
            "angles": {
              "torso": 0.003137188084029803,
              "head": -0.0015685940420149015,
              "chain": -0.0007842970210074508
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.87729611050497,
                "y": 109.4005654394615,
                "angle": -0.07661746865975276
              },
              "R": {
                "x": 99.52085799384486,
                "y": -229.00558265291863,
                "angle": -0.6544959187403222
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "trackedPoints": 24,
              "uncertain": false
            },
            "hip": {
              "trackedPoints": 21,
              "uncertain": false
            },
            "L": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            },
            "R": {
              "method": "fixed glove region visible pixel centroid; separately checked every frame",
              "uncertain": false
            }
          },
          "loopCorrection": {
            "weight": 1,
            "reason": "small phase-seam residual correction; retain 120 original timestamps; endpoint extrapolated from first-frame derivative"
          }
        }
      ]
    },
    "hit": {
      "frames": [
        {
          "index": 0,
          "sourceFrame": 0,
          "time": 0,
          "pose": {
            "action": "hit",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.1,
              "head": 0.07999999999999999,
              "chain": -0.025
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 60.517894433476954,
                "y": 92.49325573377291,
                "angle": 0.020000000000000004
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "L": {
              "cost": 29.02498496127417,
              "uncertain": false,
              "bbox": [
                559,
                107,
                178,
                118
              ],
              "axis": [
                -0.8971645707211341,
                -0.44169642634139955
              ]
            },
            "R": {
              "cost": 24.42534085918105,
              "uncertain": false,
              "bbox": [
                272,
                457,
                137,
                118
              ],
              "axis": [
                -0.8945294629334364,
                0.44700899313550463
              ]
            },
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            }
          },
          "headPitchObservation": {
            "frame": 0,
            "sourceTime": 0,
            "headWorld": 0.18,
            "chestWorld": 0.1,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 1,
          "sourceFrame": 1,
          "time": 0.033,
          "pose": {
            "action": "hit",
            "time": 0.033,
            "root": {
              "x": -26.2,
              "y": 58.7,
              "a": 0
            },
            "angles": {
              "torso": -0.04,
              "head": -0.07999999999999999,
              "chain": 0.01
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -36.08130081572119,
                "y": 130.50455869895893,
                "angle": -0.3108570568305613
              },
              "R": {
                "x": 139.10132090248362,
                "y": -325.34393800384555,
                "angle": -0.9009332671977407
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 57.19613458455901,
              "uncertain": false,
              "bbox": [
                537,
                109,
                228,
                189
              ],
              "axis": [
                0.5807736036495159,
                0.8140651210461944
              ]
            },
            "R": {
              "cost": 129.68378733503448,
              "uncertain": true,
              "bbox": [
                203,
                324,
                173,
                151
              ],
              "axis": [
                -0.8022690088036338,
                0.5969626768176003
              ]
            }
          },
          "headPitchObservation": {
            "frame": 1,
            "sourceTime": 0.033,
            "headWorld": -0.12,
            "chestWorld": -0.04,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 2,
          "sourceFrame": 2,
          "time": 0.067,
          "pose": {
            "action": "hit",
            "time": 0.067,
            "root": {
              "x": -26.2,
              "y": 57.28065095622295,
              "a": 0
            },
            "angles": {
              "torso": -0.13,
              "head": -0.21000000000000002,
              "chain": 0.0325
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -64.0116159659392,
                "y": 131.43476809303888,
                "angle": -0.41804801293347554
              },
              "R": {
                "x": 162.19410008674595,
                "y": -338.9246557342805,
                "angle": -0.9073779490030615
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 33.134405367553235,
              "uncertain": false,
              "bbox": [
                611,
                68,
                156,
                199
              ],
              "axis": [
                0.519479695298802,
                0.8544827945443161
              ]
            },
            "R": {
              "cost": 26.805854552527165,
              "uncertain": false,
              "bbox": [
                179,
                313,
                182,
                135
              ],
              "axis": [
                -0.912350797270442,
                0.40940935836884423
              ]
            }
          },
          "headPitchObservation": {
            "frame": 2,
            "sourceTime": 0.067,
            "headWorld": -0.34,
            "chestWorld": -0.13,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 3,
          "sourceFrame": 3,
          "time": 0.1,
          "pose": {
            "action": "hit",
            "time": 0.1,
            "root": {
              "x": -26.2,
              "y": 58.7,
              "a": 0
            },
            "angles": {
              "torso": -0.16,
              "head": -0.22,
              "chain": 0.04
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -32.13691410070419,
                "y": 98.78474051558248,
                "angle": -0.3480947223718903
              },
              "R": {
                "x": 93.2031202253263,
                "y": -303.1030846191743,
                "angle": -0.645073644318041
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 62.463840048684354,
              "uncertain": false,
              "bbox": [
                561,
                48,
                178,
                161
              ],
              "axis": [
                -0.8257433747256581,
                -0.5640459902318973
              ]
            },
            "R": {
              "cost": 109.79043620795784,
              "uncertain": true,
              "bbox": [
                264,
                405,
                152,
                88
              ],
              "axis": [
                -0.9993602835798613,
                0.03576343947636087
              ]
            }
          },
          "headPitchObservation": {
            "frame": 3,
            "sourceTime": 0.1,
            "headWorld": -0.38,
            "chestWorld": -0.16,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 4,
          "sourceFrame": 4,
          "time": 0.133,
          "pose": {
            "action": "hit",
            "time": 0.133,
            "root": {
              "x": -29.65,
              "y": 64.45,
              "a": 0
            },
            "angles": {
              "torso": -0.1,
              "head": -0.17,
              "chain": 0.025
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 4.085205201161273,
                "y": 109.48120703530412,
                "angle": -0.255497995460668
              },
              "R": {
                "x": 72.84527688315097,
                "y": -267.152747826579,
                "angle": -0.5701728153443523
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 37.41022737513393,
              "uncertain": false,
              "bbox": [
                563,
                80,
                166,
                153
              ],
              "axis": [
                -0.7889662272154572,
                -0.6144365649222121
              ]
            },
            "R": {
              "cost": 48.40299022965703,
              "uncertain": false,
              "bbox": [
                337,
                445,
                81,
                75
              ],
              "axis": [
                0.704450951590284,
                0.7097526729809077
              ]
            }
          },
          "headPitchObservation": {
            "frame": 4,
            "sourceTime": 0.133,
            "headWorld": -0.27,
            "chestWorld": -0.1,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 5,
          "sourceFrame": 5,
          "time": 0.167,
          "pose": {
            "action": "hit",
            "time": 0.167,
            "root": {
              "x": -31.95,
              "y": 72.5,
              "a": 0
            },
            "angles": {
              "torso": 0.02,
              "head": -0.06,
              "chain": -0.005
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -16.094023274140284,
                "y": 141.26113083490782,
                "angle": -0.2131752987146381
              },
              "R": {
                "x": 115.0380167262199,
                "y": -265.4289080737749,
                "angle": -0.7837293711108856
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 106.97947402551362,
              "uncertain": true,
              "bbox": [
                637,
                149,
                116,
                207
              ],
              "axis": [
                0.3147234440625785,
                0.9491834141815739
              ]
            },
            "R": {
              "cost": 66.16721610381967,
              "uncertain": false,
              "bbox": [
                231,
                394,
                181,
                130
              ],
              "axis": [
                -0.9651998080320675,
                0.2615135380336166
              ]
            }
          },
          "headPitchObservation": {
            "frame": 5,
            "sourceTime": 0.167,
            "headWorld": -0.04,
            "chestWorld": 0.02,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 6,
          "sourceFrame": 6,
          "time": 0.2,
          "pose": {
            "action": "hit",
            "time": 0.2,
            "root": {
              "x": -34.25,
              "y": 84,
              "a": 0
            },
            "angles": {
              "torso": 0.17,
              "head": 0.04999999999999999,
              "chain": -0.0425
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -34.689067464105165,
                "y": 148.39391690025172,
                "angle": -0.1563226358625049
              },
              "R": {
                "x": 93.64151149532222,
                "y": -290.24856280183815,
                "angle": -0.8933840862042622
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 85.31470172326718,
              "uncertain": false,
              "bbox": [
                651,
                225,
                133,
                209
              ],
              "axis": [
                0.3453185846158079,
                0.9384855220614408
              ]
            },
            "R": {
              "cost": 35.02608533463502,
              "uncertain": false,
              "bbox": [
                227,
                358,
                204,
                135
              ],
              "axis": [
                -0.9726282973912791,
                0.23236651031020328
              ]
            }
          },
          "headPitchObservation": {
            "frame": 6,
            "sourceTime": 0.2,
            "headWorld": 0.22,
            "chestWorld": 0.17,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 7,
          "sourceFrame": 7,
          "time": 0.233,
          "pose": {
            "action": "hit",
            "time": 0.233,
            "root": {
              "x": -34.25,
              "y": 93.19999999999999,
              "a": 0
            },
            "angles": {
              "torso": 0.27,
              "head": 0.15999999999999998,
              "chain": -0.0675
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 0.9847420857929023,
                "y": 132.90823434165088,
                "angle": 0.042012378316414356
              },
              "R": {
                "x": 119.7598674502201,
                "y": -270.55318175907473,
                "angle": -0.9535637112019498
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 20.286270420546654,
              "uncertain": false,
              "bbox": [
                678,
                242,
                95,
                217
              ],
              "axis": [
                0.04320002339165373,
                0.9990664432253545
              ]
            },
            "R": {
              "cost": 32.99937736061732,
              "uncertain": false,
              "bbox": [
                211,
                369,
                189,
                136
              ],
              "axis": [
                -0.9999369559140083,
                0.011228721985452631
              ]
            }
          },
          "headPitchObservation": {
            "frame": 7,
            "sourceTime": 0.233,
            "headWorld": 0.43,
            "chestWorld": 0.27,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 8,
          "sourceFrame": 8,
          "time": 0.267,
          "pose": {
            "action": "hit",
            "time": 0.267,
            "root": {
              "x": -34.25,
              "y": 101.25,
              "a": 0
            },
            "angles": {
              "torso": 0.35,
              "head": 0.18000000000000005,
              "chain": -0.0875
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 53.65405814386668,
                "y": 131.14631460503392,
                "angle": 0.24270596033550967
              },
              "R": {
                "x": 145.86379855685368,
                "y": -247.619670497073,
                "angle": -0.9717073827229158
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 18.063517295928044,
              "uncertain": false,
              "bbox": [
                652,
                247,
                109,
                211
              ],
              "axis": [
                -0.19244459198497602,
                0.981307841105805
              ]
            },
            "R": {
              "cost": 33.14773973429191,
              "uncertain": false,
              "bbox": [
                197,
                387,
                175,
                137
              ],
              "axis": [
                -0.9971101452041061,
                -0.07596945656674572
              ]
            }
          },
          "headPitchObservation": {
            "frame": 8,
            "sourceTime": 0.267,
            "headWorld": 0.53,
            "chestWorld": 0.35,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 9,
          "sourceFrame": 9,
          "time": 0.3,
          "pose": {
            "action": "hit",
            "time": 0.3,
            "root": {
              "x": -34.25,
              "y": 104.69999999999999,
              "a": 0
            },
            "angles": {
              "torso": 0.38,
              "head": 0.18000000000000005,
              "chain": -0.095
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 75.23709818330269,
                "y": 136.22993459789188,
                "angle": 0.33356880803382244
              },
              "R": {
                "x": 153.71242392410022,
                "y": -238.8312435055734,
                "angle": -0.9820670314011287
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 9.597948944398661,
              "uncertain": false,
              "bbox": [
                592,
                259,
                169,
                204
              ],
              "axis": [
                -0.2231081278331076,
                0.9747937029417074
              ]
            },
            "R": {
              "cost": 11.098143776047657,
              "uncertain": false,
              "bbox": [
                188,
                390,
                172,
                143
              ],
              "axis": [
                -0.9780917503357313,
                -0.20817427296663157
              ]
            }
          },
          "headPitchObservation": {
            "frame": 9,
            "sourceTime": 0.3,
            "headWorld": 0.56,
            "chestWorld": 0.38,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 10,
          "sourceFrame": 10,
          "time": 0.333,
          "pose": {
            "action": "hit",
            "time": 0.333,
            "root": {
              "x": -34.25,
              "y": 104.69999999999999,
              "a": 0
            },
            "angles": {
              "torso": 0.38,
              "head": 0.17000000000000004,
              "chain": -0.095
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 73.11986156457965,
                "y": 140.93317363893505,
                "angle": 0.3359435337085713
              },
              "R": {
                "x": 155.83552211669848,
                "y": -233.7221180658198,
                "angle": -0.9835423465532162
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.939701880023888,
              "uncertain": false,
              "bbox": [
                595,
                260,
                166,
                211
              ],
              "axis": [
                -0.3208254061953979,
                0.9471383524805433
              ]
            },
            "R": {
              "cost": 5.176982132159175,
              "uncertain": false,
              "bbox": [
                185,
                395,
                170,
                145
              ],
              "axis": [
                -0.9616579920254125,
                -0.27425153850735606
              ]
            }
          },
          "headPitchObservation": {
            "frame": 10,
            "sourceTime": 0.333,
            "headWorld": 0.55,
            "chestWorld": 0.38,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 11,
          "sourceFrame": 11,
          "time": 0.367,
          "pose": {
            "action": "hit",
            "time": 0.367,
            "root": {
              "x": -34.25,
              "y": 104.69999999999999,
              "a": 0
            },
            "angles": {
              "torso": 0.37,
              "head": 0.16000000000000003,
              "chain": -0.0925
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 63.93144100331699,
                "y": 147.08218565445827,
                "angle": 0.2897426965943541
              },
              "R": {
                "x": 160.8972283561011,
                "y": -234.44256226479047,
                "angle": -0.9872240725928921
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 10.047207219098823,
              "uncertain": false,
              "bbox": [
                632,
                274,
                129,
                202
              ],
              "axis": [
                -0.4324149226625599,
                0.901674738838087
              ]
            },
            "R": {
              "cost": 5.25033117093775,
              "uncertain": false,
              "bbox": [
                182,
                391,
                165,
                149
              ],
              "axis": [
                -0.9399568098918534,
                -0.3412934156088131
              ]
            }
          },
          "headPitchObservation": {
            "frame": 11,
            "sourceTime": 0.367,
            "headWorld": 0.53,
            "chestWorld": 0.37,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 12,
          "sourceFrame": 12,
          "time": 0.4,
          "pose": {
            "action": "hit",
            "time": 0.4,
            "root": {
              "x": -34.25,
              "y": 101.25,
              "a": 0
            },
            "angles": {
              "torso": 0.34,
              "head": 0.16999999999999998,
              "chain": -0.085
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 52.35821220559717,
                "y": 153.16458801327747,
                "angle": 0.21891686154533496
              },
              "R": {
                "x": 164.84137819038915,
                "y": -237.46085331732354,
                "angle": -0.9834602006518544
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.4504694953740764,
              "uncertain": false,
              "bbox": [
                628,
                274,
                130,
                204
              ],
              "axis": [
                -0.42855161365887273,
                0.9035173016773816
              ]
            },
            "R": {
              "cost": 4.230658031638976,
              "uncertain": false,
              "bbox": [
                179,
                390,
                163,
                148
              ],
              "axis": [
                -0.9486841156902686,
                -0.3162253130870033
              ]
            }
          },
          "headPitchObservation": {
            "frame": 12,
            "sourceTime": 0.4,
            "headWorld": 0.51,
            "chestWorld": 0.34,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 13,
          "sourceFrame": 13,
          "time": 0.433,
          "pose": {
            "action": "hit",
            "time": 0.433,
            "root": {
              "x": -34.25,
              "y": 97.8,
              "a": 0
            },
            "angles": {
              "torso": 0.31,
              "head": 0.18,
              "chain": -0.0775
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 36.8938002387473,
                "y": 159.88315350712878,
                "angle": 0.11266905303889879
              },
              "R": {
                "x": 169.33469587509057,
                "y": -242.86309840718127,
                "angle": -0.9735125787044753
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.758271064115753,
              "uncertain": false,
              "bbox": [
                625,
                277,
                131,
                203
              ],
              "axis": [
                -0.4380941606791956,
                0.898929088626456
              ]
            },
            "R": {
              "cost": 5.330474141810998,
              "uncertain": false,
              "bbox": [
                177,
                389,
                163,
                141
              ],
              "axis": [
                -0.9792194963350802,
                -0.20280329878301293
              ]
            }
          },
          "headPitchObservation": {
            "frame": 13,
            "sourceTime": 0.433,
            "headWorld": 0.49,
            "chestWorld": 0.31,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 14,
          "sourceFrame": 14,
          "time": 0.467,
          "pose": {
            "action": "hit",
            "time": 0.467,
            "root": {
              "x": -34.25,
              "y": 93.19999999999999,
              "a": 0
            },
            "angles": {
              "torso": 0.28,
              "head": 0.18,
              "chain": -0.07
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 24.256628881119354,
                "y": 166.47706549392535,
                "angle": 0.017237027379076564
              },
              "R": {
                "x": 171.15494571513,
                "y": -245.82945361760358,
                "angle": -0.9563954017484225
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.54885910922421,
              "uncertain": false,
              "bbox": [
                625,
                275,
                125,
                205
              ],
              "axis": [
                -0.4021814353109363,
                0.9155599887998792
              ]
            },
            "R": {
              "cost": 1.0607695740200713,
              "uncertain": false,
              "bbox": [
                176,
                391,
                161,
                139
              ],
              "axis": [
                -0.9933109700090251,
                -0.11546998250510614
              ]
            }
          },
          "headPitchObservation": {
            "frame": 14,
            "sourceTime": 0.467,
            "headWorld": 0.46,
            "chestWorld": 0.28,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 15,
          "sourceFrame": 15,
          "time": 0.5,
          "pose": {
            "action": "hit",
            "time": 0.5,
            "root": {
              "x": -33.1,
              "y": 88.6,
              "a": 0
            },
            "angles": {
              "torso": 0.24,
              "head": 0.19,
              "chain": -0.06
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 11.838516400108574,
                "y": 170.2864723222899,
                "angle": -0.08890468506760812
              },
              "R": {
                "x": 173.73414885603938,
                "y": -248.38945252646022,
                "angle": -0.928124851089624
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.524978076322467,
              "uncertain": false,
              "bbox": [
                625,
                270,
                121,
                207
              ],
              "axis": [
                -0.3334926750297221,
                0.9427526906360545
              ]
            },
            "R": {
              "cost": 0.4694239785531319,
              "uncertain": false,
              "bbox": [
                177,
                392,
                160,
                138
              ],
              "axis": [
                -0.9977750447092959,
                -0.06667053438635746
              ]
            }
          },
          "headPitchObservation": {
            "frame": 15,
            "sourceTime": 0.5,
            "headWorld": 0.43,
            "chestWorld": 0.24,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 16,
          "sourceFrame": 16,
          "time": 0.533,
          "pose": {
            "action": "hit",
            "time": 0.533,
            "root": {
              "x": -31.95,
              "y": 84,
              "a": 0
            },
            "angles": {
              "torso": 0.2,
              "head": 0.14,
              "chain": -0.05
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 8.464747569290125,
                "y": 170.24209038297124,
                "angle": -0.13830556168783947
              },
              "R": {
                "x": 173.0490182927415,
                "y": -249.15075422823475,
                "angle": -0.9044045655293022
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 16.149136973588732,
              "uncertain": false,
              "bbox": [
                608,
                247,
                134,
                218
              ],
              "axis": [
                -0.18355081885245492,
                0.9830102221740082
              ]
            },
            "R": {
              "cost": 3.3088159098759253,
              "uncertain": false,
              "bbox": [
                180,
                394,
                167,
                138
              ],
              "axis": [
                -0.9967950152014868,
                -0.07999811041185707
              ]
            }
          },
          "headPitchObservation": {
            "frame": 16,
            "sourceTime": 0.533,
            "headWorld": 0.34,
            "chestWorld": 0.2,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 17,
          "sourceFrame": 17,
          "time": 0.567,
          "pose": {
            "action": "hit",
            "time": 0.567,
            "root": {
              "x": -31.95,
              "y": 78.25,
              "a": 0
            },
            "angles": {
              "torso": 0.16,
              "head": 0.11000000000000001,
              "chain": -0.04
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 6.0544330636435575,
                "y": 168.60993589119744,
                "angle": -0.17889656306695229
              },
              "R": {
                "x": 169.66743696947492,
                "y": -249.34488950677792,
                "angle": -0.8765693650604333
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 20.610407103455273,
              "uncertain": false,
              "bbox": [
                606,
                231,
                130,
                215
              ],
              "axis": [
                -0.06943825792297162,
                0.9975862510763782
              ]
            },
            "R": {
              "cost": 6.413793707952551,
              "uncertain": false,
              "bbox": [
                184,
                396,
                172,
                140
              ],
              "axis": [
                -0.9972214636890021,
                -0.07449397531320337
              ]
            }
          },
          "headPitchObservation": {
            "frame": 17,
            "sourceTime": 0.567,
            "headWorld": 0.27,
            "chestWorld": 0.16,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 18,
          "sourceFrame": 18,
          "time": 0.6,
          "pose": {
            "action": "hit",
            "time": 0.6,
            "root": {
              "x": -31.95,
              "y": 72.5,
              "a": 0
            },
            "angles": {
              "torso": 0.13,
              "head": 0.07999999999999999,
              "chain": -0.0325
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 6.839770408624986,
                "y": 163.14003143871935,
                "angle": -0.19221581379276986
              },
              "R": {
                "x": 162.8147307793547,
                "y": -249.9040985347683,
                "angle": -0.8501112347441019
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 21.55697873172748,
              "uncertain": false,
              "bbox": [
                594,
                208,
                136,
                217
              ],
              "axis": [
                0.05529503605035045,
                0.9984700591345693
              ]
            },
            "R": {
              "cost": 9.348147320011515,
              "uncertain": false,
              "bbox": [
                190,
                398,
                179,
                138
              ],
              "axis": [
                -0.9968022360566026,
                -0.07990808590222447
              ]
            }
          },
          "headPitchObservation": {
            "frame": 18,
            "sourceTime": 0.6,
            "headWorld": 0.21,
            "chestWorld": 0.13,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 19,
          "sourceFrame": 19,
          "time": 0.633,
          "pose": {
            "action": "hit",
            "time": 0.633,
            "root": {
              "x": -31.95,
              "y": 67.9,
              "a": 0
            },
            "angles": {
              "torso": 0.11,
              "head": 0.06000000000000001,
              "chain": -0.0275
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 7.857849899768269,
                "y": 156.55716832659255,
                "angle": -0.19723537902536004
              },
              "R": {
                "x": 154.1369205135686,
                "y": -252.4790692727139,
                "angle": -0.8274265777525297
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 17.632377349774618,
              "uncertain": false,
              "bbox": [
                586,
                191,
                146,
                216
              ],
              "axis": [
                0.15533565153491805,
                0.9878617491138234
              ]
            },
            "R": {
              "cost": 10.560674717417584,
              "uncertain": false,
              "bbox": [
                194,
                398,
                188,
                136
              ],
              "axis": [
                -0.9992214634248237,
                -0.03945208525735402
              ]
            }
          },
          "headPitchObservation": {
            "frame": 19,
            "sourceTime": 0.633,
            "headWorld": 0.17,
            "chestWorld": 0.11,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 20,
          "sourceFrame": 20,
          "time": 0.667,
          "pose": {
            "action": "hit",
            "time": 0.667,
            "root": {
              "x": -31.95,
              "y": 64.45,
              "a": 0
            },
            "angles": {
              "torso": 0.09,
              "head": 0.05000000000000002,
              "chain": -0.0225
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 9.696577324315967,
                "y": 151.9854761277793,
                "angle": -0.19998223231893633
              },
              "R": {
                "x": 143.52529769842567,
                "y": -252.6810093548346,
                "angle": -0.8012607349315738
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 13.78152166737945,
              "uncertain": false,
              "bbox": [
                580,
                178,
                151,
                215
              ],
              "axis": [
                0.21845003188628867,
                0.9758481355051509
              ]
            },
            "R": {
              "cost": 12.987150453296628,
              "uncertain": false,
              "bbox": [
                199,
                402,
                196,
                136
              ],
              "axis": [
                -0.9983631722748793,
                -0.05719244919777235
              ]
            }
          },
          "headPitchObservation": {
            "frame": 20,
            "sourceTime": 0.667,
            "headWorld": 0.14,
            "chestWorld": 0.09,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 21,
          "sourceFrame": 21,
          "time": 0.7,
          "pose": {
            "action": "hit",
            "time": 0.7,
            "root": {
              "x": -31.95,
              "y": 62.15,
              "a": 0
            },
            "angles": {
              "torso": 0.08,
              "head": 0.039999999999999994,
              "chain": -0.02
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 11.733443657376995,
                "y": 148.18053552286642,
                "angle": -0.1836598669302687
              },
              "R": {
                "x": 132.68952262486232,
                "y": -252.30331982027553,
                "angle": -0.7841093683666046
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 9.35249933632842,
              "uncertain": false,
              "bbox": [
                577,
                168,
                154,
                215
              ],
              "axis": [
                0.23169754320008876,
                0.9727878743462232
              ]
            },
            "R": {
              "cost": 12.26489669154975,
              "uncertain": false,
              "bbox": [
                204,
                405,
                203,
                135
              ],
              "axis": [
                -0.9988743711542912,
                -0.047434066356566405
              ]
            }
          },
          "headPitchObservation": {
            "frame": 21,
            "sourceTime": 0.7,
            "headWorld": 0.12,
            "chestWorld": 0.08,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 22,
          "sourceFrame": 22,
          "time": 0.733,
          "pose": {
            "action": "hit",
            "time": 0.733,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.07,
              "head": 0.03,
              "chain": -0.0175
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 13.31595050147132,
                "y": 144.60240989934334,
                "angle": -0.1697860091702174
              },
              "R": {
                "x": 125.47129918450605,
                "y": -251.72369329089895,
                "angle": -0.7710623521251473
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.860940792568526,
              "uncertain": false,
              "bbox": [
                574,
                158,
                157,
                216
              ],
              "axis": [
                0.24349109412270073,
                0.9699031328348878
              ]
            },
            "R": {
              "cost": 8.431036047623367,
              "uncertain": false,
              "bbox": [
                208,
                406,
                210,
                135
              ],
              "axis": [
                -0.9989988516322588,
                -0.04473582945948341
              ]
            }
          },
          "headPitchObservation": {
            "frame": 22,
            "sourceTime": 0.733,
            "headWorld": 0.1,
            "chestWorld": 0.07,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 23,
          "sourceFrame": 23,
          "time": 0.767,
          "pose": {
            "action": "hit",
            "time": 0.767,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.02500000000000001,
              "chain": -0.015
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 15.051705695609314,
                "y": 141.359999493111,
                "angle": -0.1576588023241255
              },
              "R": {
                "x": 119.59333254098942,
                "y": -253.64545508421816,
                "angle": -0.7650147986558403
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.471760538684295,
              "uncertain": false,
              "bbox": [
                571,
                149,
                161,
                216
              ],
              "axis": [
                0.2724116701617548,
                0.9621807948403892
              ]
            },
            "R": {
              "cost": 6.383657496896942,
              "uncertain": false,
              "bbox": [
                211,
                406,
                214,
                134
              ],
              "axis": [
                -0.9999999128378667,
                0.00041752156685270504
              ]
            }
          },
          "headPitchObservation": {
            "frame": 23,
            "sourceTime": 0.767,
            "headWorld": 0.085,
            "chestWorld": 0.06,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 24,
          "sourceFrame": 24,
          "time": 0.8,
          "pose": {
            "action": "hit",
            "time": 0.8,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.055,
              "head": 0.019999999999999997,
              "chain": -0.01375
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 15.412461920134149,
                "y": 138.94657406348665,
                "angle": -0.15032783237681852
              },
              "R": {
                "x": 114.58081600354421,
                "y": -255.17354957899693,
                "angle": -0.7592837076494708
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.111568501290402,
              "uncertain": false,
              "bbox": [
                570,
                144,
                163,
                214
              ],
              "axis": [
                0.30381739152483866,
                0.9527302832423471
              ]
            },
            "R": {
              "cost": 5.478084695382716,
              "uncertain": false,
              "bbox": [
                214,
                405,
                214,
                133
              ],
              "axis": [
                -0.9999208650767687,
                0.012580285534375795
              ]
            }
          },
          "headPitchObservation": {
            "frame": 24,
            "sourceTime": 0.8,
            "headWorld": 0.075,
            "chestWorld": 0.055,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 25,
          "sourceFrame": 25,
          "time": 0.833,
          "pose": {
            "action": "hit",
            "time": 0.833,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.05,
              "head": 0.015,
              "chain": -0.0125
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 14.546394502714293,
                "y": 137.8917692461822,
                "angle": -0.14946120541517566
              },
              "R": {
                "x": 112.74831888001881,
                "y": -256.21546283356804,
                "angle": -0.7581901905674057
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.8170162529436626,
              "uncertain": false,
              "bbox": [
                573,
                141,
                161,
                213
              ],
              "axis": [
                0.3273234742302581,
                0.9449123468437871
              ]
            },
            "R": {
              "cost": 2.0694877616492127,
              "uncertain": false,
              "bbox": [
                216,
                403,
                214,
                134
              ],
              "axis": [
                -0.9993845509830308,
                0.03507875790910952
              ]
            }
          },
          "headPitchObservation": {
            "frame": 25,
            "sourceTime": 0.833,
            "headWorld": 0.065,
            "chestWorld": 0.05,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 26,
          "sourceFrame": 26,
          "time": 0.867,
          "pose": {
            "action": "hit",
            "time": 0.867,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.045,
              "head": 0.015,
              "chain": -0.01125
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 10.372803283087364,
                "y": 139.04101309810756,
                "angle": -0.16085402749923683
              },
              "R": {
                "x": 112.4870609297293,
                "y": -256.8342545357847,
                "angle": -0.7590928504354951
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.9577689026997316,
              "uncertain": false,
              "bbox": [
                577,
                143,
                160,
                212
              ],
              "axis": [
                0.3372453669377492,
                0.9414167846809526
              ]
            },
            "R": {
              "cost": 0.6821882605482406,
              "uncertain": false,
              "bbox": [
                217,
                403,
                212,
                134
              ],
              "axis": [
                -0.9991243808501828,
                0.041838637534447706
              ]
            }
          },
          "headPitchObservation": {
            "frame": 26,
            "sourceTime": 0.867,
            "headWorld": 0.06,
            "chestWorld": 0.045,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 27,
          "sourceFrame": 27,
          "time": 0.9,
          "pose": {
            "action": "hit",
            "time": 0.9,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.04,
              "head": 0.019999999999999997,
              "chain": -0.01
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 5.304326711659314,
                "y": 141.532449037712,
                "angle": -0.17741298223006466
              },
              "R": {
                "x": 112.76242504620359,
                "y": -256.8095247189975,
                "angle": -0.7595553075080542
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 4.566662688281455,
              "uncertain": false,
              "bbox": [
                579,
                146,
                161,
                212
              ],
              "axis": [
                0.32996927902793516,
                0.9439916709896251
              ]
            },
            "R": {
              "cost": 0.3125617992532218,
              "uncertain": false,
              "bbox": [
                218,
                402,
                208,
                134
              ],
              "axis": [
                -0.9972962311583056,
                0.0734862389664869
              ]
            }
          },
          "headPitchObservation": {
            "frame": 27,
            "sourceTime": 0.9,
            "headWorld": 0.06,
            "chestWorld": 0.04,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 28,
          "sourceFrame": 28,
          "time": 0.933,
          "pose": {
            "action": "hit",
            "time": 0.933,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.04,
              "head": 0.019999999999999997,
              "chain": -0.01
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 1.0504640037759714,
                "y": 143.7984399596878,
                "angle": -0.190943882940714
              },
              "R": {
                "x": 113.329696533468,
                "y": -257.22091159834326,
                "angle": -0.7615479888404239
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.246243045511495,
              "uncertain": false,
              "bbox": [
                581,
                150,
                161,
                212
              ],
              "axis": [
                0.3174989664667936,
                0.9482586178319277
              ]
            },
            "R": {
              "cost": 0.9400032306262194,
              "uncertain": false,
              "bbox": [
                220,
                401,
                204,
                134
              ],
              "axis": [
                -0.9925421114593985,
                0.1219022435384968
              ]
            }
          },
          "headPitchObservation": {
            "frame": 28,
            "sourceTime": 0.933,
            "headWorld": 0.06,
            "chestWorld": 0.04,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 29,
          "sourceFrame": 29,
          "time": 0.967,
          "pose": {
            "action": "hit",
            "time": 0.967,
            "root": {
              "x": -31.95,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.04,
              "head": 0.019999999999999997,
              "chain": -0.01
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -5.1882102877058855,
                "y": 146.5533996662623,
                "angle": -0.20859082932757214
              },
              "R": {
                "x": 113.08084489367502,
                "y": -258.4773429042632,
                "angle": -0.7639380721144536
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 7.057534091742859,
              "uncertain": false,
              "bbox": [
                584,
                155,
                162,
                214
              ],
              "axis": [
                0.30154672019629636,
                0.9534514017708803
              ]
            },
            "R": {
              "cost": 1.3987041669529299,
              "uncertain": false,
              "bbox": [
                222,
                400,
                201,
                133
              ],
              "axis": [
                -0.9858569393656145,
                0.1675890661847107
              ]
            }
          },
          "headPitchObservation": {
            "frame": 29,
            "sourceTime": 0.967,
            "headWorld": 0.06,
            "chestWorld": 0.04,
            "method": "full-sequence visual pitch reading; front-oblique depth axis adapted to target +X facing; no time retiming"
          }
        },
        {
          "index": 30,
          "sourceFrame": null,
          "time": 1,
          "pose": {
            "action": "hit",
            "time": 1,
            "root": {
              "x": -31.7029296875,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.03828125,
              "head": 0.019140624999999998,
              "chain": -0.0095703125
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": -3.2933535169767696,
                "y": 144.88454214844833,
                "angle": -0.20306544212990302
              },
              "R": {
                "x": 112.47580858964992,
                "y": -257.2537070763456,
                "angle": -0.7590422955782857
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 31,
          "sourceFrame": null,
          "time": 1.0333333333333334,
          "pose": {
            "action": "hit",
            "time": 1.0333333333333334,
            "root": {
              "x": -31.0515625,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.03375,
              "head": 0.016874999999999998,
              "chain": -0.0084375
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 1.702177969490899,
                "y": 140.48482687421154,
                "angle": -0.188498512245139
              },
              "R": {
                "x": 110.8807128790383,
                "y": -254.02775807547206,
                "angle": -0.7461352483465703
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 32,
          "sourceFrame": null,
          "time": 1.0666666666666667,
          "pose": {
            "action": "hit",
            "time": 1.0666666666666667,
            "root": {
              "x": -30.1306640625,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.02734375,
              "head": 0.013671874999999998,
              "chain": -0.0068359375
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 8.764825933117603,
                "y": 134.2645397623595,
                "angle": -0.167903887235645
              },
              "R": {
                "x": 108.62557756403567,
                "y": -249.46693362596116,
                "angle": -0.7278873539844898
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 33,
          "sourceFrame": null,
          "time": 1.1,
          "pose": {
            "action": "hit",
            "time": 1.1,
            "root": {
              "x": -29.075,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.02,
              "head": 0.009999999999999998,
              "chain": -0.005
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 16.861032135323825,
                "y": 127.13396673169984,
                "angle": -0.14429541466378606
              },
              "R": {
                "x": 106.04042244683751,
                "y": -244.2386714521316,
                "angle": -0.7069690360572268
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 34,
          "sourceFrame": null,
          "time": 1.1333333333333333,
          "pose": {
            "action": "hit",
            "time": 1.1333333333333333,
            "root": {
              "x": -28.0193359375,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.01265625,
              "head": 0.006328124999999999,
              "chain": -0.0031640625
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 24.957238337530047,
                "y": 120.0033937010402,
                "angle": -0.12068694209192711
              },
              "R": {
                "x": 103.45526732963936,
                "y": -239.01040927830203,
                "angle": -0.6860507181299639
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 35,
          "sourceFrame": null,
          "time": 1.1666666666666667,
          "pose": {
            "action": "hit",
            "time": 1.1666666666666667,
            "root": {
              "x": -27.0984375,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.006249999999999999,
              "head": 0.0031249999999999993,
              "chain": -0.0015624999999999997
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 32.01988630115675,
                "y": 113.78310658918815,
                "angle": -0.10009231708243313
              },
              "R": {
                "x": 101.20013201463672,
                "y": -234.44958482879113,
                "angle": -0.6678028237678834
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 36,
          "sourceFrame": null,
          "time": 1.2,
          "pose": {
            "action": "hit",
            "time": 1.2,
            "root": {
              "x": -26.4470703125,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0.001718749999999998,
              "head": 0.000859374999999999,
              "chain": -0.0004296874999999995
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 37.01541778762442,
                "y": 109.38339131495135,
                "angle": -0.0855253871976691
              },
              "R": {
                "x": 99.6050363040251,
                "y": -231.22363582791755,
                "angle": -0.6548957765361679
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        },
        {
          "index": 37,
          "sourceFrame": null,
          "time": 1.2333333333333334,
          "pose": {
            "action": "hit",
            "time": 1.2333333333333334,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.07999999999999999
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "transition": "original guard-recovery bridge, outside source duration"
        }
      ]
    },
    "attack": {
      "frames": [
        {
          "index": 0,
          "sourceFrame": 0,
          "time": 0,
          "pose": {
            "action": "attack",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 1,
          "sourceFrame": 1,
          "time": 0.03333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.03333333333333333,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 2,
          "sourceFrame": 2,
          "time": 0.06666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.06666666666666667,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 3,
          "sourceFrame": 3,
          "time": 0.1,
          "pose": {
            "action": "attack",
            "time": 0.1,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 4,
          "sourceFrame": 4,
          "time": 0.13333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.13333333333333333,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 5,
          "sourceFrame": 5,
          "time": 0.16666666666666666,
          "pose": {
            "action": "attack",
            "time": 0.16666666666666666,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 6,
          "sourceFrame": 6,
          "time": 0.2,
          "pose": {
            "action": "attack",
            "time": 0.2,
            "root": {
              "x": -22.91064332314881,
              "y": 58.09827771302006,
              "a": 0
            },
            "angles": {
              "torso": 0.025975674564269677,
              "head": -0.011544744250786523,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 37.17301661260709,
                "y": 115.10326720512282,
                "angle": -0.08
              },
              "R": {
                "x": 218.78761121807005,
                "y": -229.14288478292406,
                "angle": -1.0598384209029217
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 7,
          "sourceFrame": 7,
          "time": 0.23333333333333334,
          "pose": {
            "action": "attack",
            "time": 0.23333333333333334,
            "root": {
              "x": -19.999271314020852,
              "y": 58.85795826573432,
              "a": 0
            },
            "angles": {
              "torso": 0.04213108192183196,
              "head": -0.018724925298591984,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 29.752173500380096,
                "y": 124.09934156778513,
                "angle": -0.08
              },
              "R": {
                "x": 297.27553514920464,
                "y": -221.91716538506714,
                "angle": -1.3147348481000156
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 8,
          "sourceFrame": 8,
          "time": 0.26666666666666666,
          "pose": {
            "action": "attack",
            "time": 0.26666666666666666,
            "root": {
              "x": -20.20936784166751,
              "y": 58.80199803332978,
              "a": 0
            },
            "angles": {
              "torso": 0.04499977930481509,
              "head": -0.019999901913251152,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.01301337109396,
                "y": 123.16280129504835,
                "angle": -0.08
              },
              "R": {
                "x": 310.79337484142684,
                "y": -220.62509407897394,
                "angle": -1.359996517920416
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 9,
          "sourceFrame": 9,
          "time": 0.3,
          "pose": {
            "action": "attack",
            "time": 0.3,
            "root": {
              "x": -20.24380225708487,
              "y": 58.79284319652634,
              "a": 0
            },
            "angles": {
              "torso": 0.04403648187140307,
              "head": -0.019571769720623588,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 25.662732431174934,
                "y": 122.83042142111952,
                "angle": -0.08
              },
              "R": {
                "x": 306.15154259310134,
                "y": -221.1053947674023,
                "angle": -1.3447978250821375
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 10,
          "sourceFrame": 10,
          "time": 0.3333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.3333333333333333,
            "root": {
              "x": -20.222413640105067,
              "y": 58.79852907714563,
              "a": 0
            },
            "angles": {
              "torso": 0.043812225619948776,
              "head": -0.01947210027553279,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.786830328142543,
                "y": 122.39169986291725,
                "angle": -0.08
              },
              "R": {
                "x": 305.1001721725454,
                "y": -221.20674225712816,
                "angle": -1.341259559781414
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 11,
          "sourceFrame": 11,
          "time": 0.36666666666666664,
          "pose": {
            "action": "attack",
            "time": 0.36666666666666664,
            "root": {
              "x": -20.175930462612754,
              "y": 58.810892359234636,
              "a": 0
            },
            "angles": {
              "torso": 0.044005852039654264,
              "head": -0.019558156462068564,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 27.753090714183188,
                "y": 122.27799685274292,
                "angle": -0.08
              },
              "R": {
                "x": 306.0714610902141,
                "y": -221.10181272071785,
                "angle": -1.344314554403434
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 12,
          "sourceFrame": 12,
          "time": 0.4,
          "pose": {
            "action": "attack",
            "time": 0.4,
            "root": {
              "x": -20.119558232702264,
              "y": 58.82589752702012,
              "a": 0
            },
            "angles": {
              "torso": 0.04436120337137342,
              "head": -0.019716090387277077,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 28.30273749284473,
                "y": 122.13880065160996,
                "angle": -0.08
              },
              "R": {
                "x": 307.8268285547816,
                "y": -220.91525561714445,
                "angle": -1.3499212087483363
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 13,
          "sourceFrame": 13,
          "time": 0.43333333333333335,
          "pose": {
            "action": "attack",
            "time": 0.43333333333333335,
            "root": {
              "x": -20.063887997447054,
              "y": 58.840728385455456,
              "a": 0
            },
            "angles": {
              "torso": 0.04458075658705402,
              "head": -0.019813669594246235,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 28.33096209162092,
                "y": 121.99260434062928,
                "angle": -0.08
              },
              "R": {
                "x": 308.93266549607915,
                "y": -220.79325223922186,
                "angle": -1.3533852705957412
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 14,
          "sourceFrame": 14,
          "time": 0.4666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.4666666666666667,
            "root": {
              "x": -20.019090390136206,
              "y": 58.85267177110336,
              "a": 0
            },
            "angles": {
              "torso": 0.04452123159024881,
              "head": -0.019787214040110582,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 28.07343936927851,
                "y": 121.81738948347417,
                "angle": -0.08
              },
              "R": {
                "x": 308.69203767025147,
                "y": -220.8103501380543,
                "angle": -1.352446098423926
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 15,
          "sourceFrame": 15,
          "time": 0.5,
          "pose": {
            "action": "attack",
            "time": 0.5,
            "root": {
              "x": -19.99927069507543,
              "y": 58.85795843085506,
              "a": 0
            },
            "angles": {
              "torso": 0.043973007737461205,
              "head": -0.019543558994427203,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 27.38986062351725,
                "y": 121.62661245857726,
                "angle": -0.08
              },
              "R": {
                "x": 306.08700064665163,
                "y": -221.06984855244028,
                "angle": -1.3437963443021659
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 16,
          "sourceFrame": 16,
          "time": 0.5333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.5333333333333333,
            "root": {
              "x": -19.99927069507543,
              "y": 58.85795843085506,
              "a": 0
            },
            "angles": {
              "torso": 0.04303988488485909,
              "head": -0.01912883772660404,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.751960344355474,
                "y": 121.31250562670638,
                "angle": -0.08
              },
              "R": {
                "x": 301.62177420607475,
                "y": -221.50727168225927,
                "angle": -1.3290737392944436
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 17,
          "sourceFrame": 17,
          "time": 0.5666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.5666666666666667,
            "root": {
              "x": -19.99927069507543,
              "y": 58.85795843085506,
              "a": 0
            },
            "angles": {
              "torso": 0.041876737332105646,
              "head": -0.018611883258713623,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 26.727724190550028,
                "y": 120.79331403711339,
                "angle": -0.08
              },
              "R": {
                "x": 296.059628454356,
                "y": -222.02903436167057,
                "angle": -1.3107218556843336
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 18,
          "sourceFrame": 18,
          "time": 0.6,
          "pose": {
            "action": "attack",
            "time": 0.6,
            "root": {
              "x": -19.999271314020852,
              "y": 58.85795826573432,
              "a": 0
            },
            "angles": {
              "torso": 0.04028406329653727,
              "head": -0.01790402813179434,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 27.22708964723781,
                "y": 120.12443953034072,
                "angle": -0.08
              },
              "R": {
                "x": 288.45042592921965,
                "y": -222.70119899229354,
                "angle": -1.2855929986786991
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 19,
          "sourceFrame": 19,
          "time": 0.6333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.6333333333333333,
            "root": {
              "x": -20.09894147763298,
              "y": 58.83138849061935,
              "a": 0
            },
            "angles": {
              "torso": 0.03827938555788825,
              "head": -0.017013060247950334,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 28.49579676796492,
                "y": 119.1074121776857,
                "angle": -0.08
              },
              "R": {
                "x": 278.79959054528445,
                "y": -223.52987965053273,
                "angle": -1.253963638802237
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 20,
          "sourceFrame": 20,
          "time": 0.6666666666666666,
          "pose": {
            "action": "attack",
            "time": 0.6666666666666666,
            "root": {
              "x": -20.382125916385696,
              "y": 58.756116103422144,
              "a": 0
            },
            "angles": {
              "torso": 0.03580859008606767,
              "head": -0.015914928927141185,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 30.596036765563028,
                "y": 117.59396299343274,
                "angle": -0.08
              },
              "R": {
                "x": 266.80745350369534,
                "y": -224.56166735590054,
                "angle": -1.2149799769135121
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 21,
          "sourceFrame": 21,
          "time": 0.7,
          "pose": {
            "action": "attack",
            "time": 0.7,
            "root": {
              "x": -20.821420484651334,
              "y": 58.63998642883442,
              "a": 0
            },
            "angles": {
              "torso": 0.03271731982591362,
              "head": -0.014541031033739384,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 33.16106084513429,
                "y": 115.72324659586675,
                "angle": -0.08
              },
              "R": {
                "x": 251.8144714768303,
                "y": -225.81500373959798,
                "angle": -1.1662066016977484
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 22,
          "sourceFrame": 22,
          "time": 0.7333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.7333333333333333,
            "root": {
              "x": -21.38664453651222,
              "y": 58.49170633254619,
              "a": 0
            },
            "angles": {
              "torso": 0.028986830093941703,
              "head": -0.012883035597307425,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 35.84373684886509,
                "y": 113.64465973457406,
                "angle": -0.08
              },
              "R": {
                "x": 233.82253467546357,
                "y": -227.23163959312495,
                "angle": -1.1073477637044136
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 23,
          "sourceFrame": 23,
          "time": 0.7666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.7666666666666667,
            "root": {
              "x": -22.046555019531823,
              "y": 58.32020646897677,
              "a": 0
            },
            "angles": {
              "torso": 0.02469961162708491,
              "head": -0.010977605167593295,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.33087011106687,
                "y": 111.51785480120279,
                "angle": -0.08
              },
              "R": {
                "x": 213.3162663032016,
                "y": -228.70450161898532,
                "angle": -1.039704983449562
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 24,
          "sourceFrame": 24,
          "time": 0.8,
          "pose": {
            "action": "attack",
            "time": 0.8,
            "root": {
              "x": -22.769542729729032,
              "y": 58.13431364614628,
              "a": 0
            },
            "angles": {
              "torso": 0.020006610250231566,
              "head": -0.008891826777880696,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.35617255051333,
                "y": 109.50862254780279,
                "angle": -0.08
              },
              "R": {
                "x": 191.08993099483178,
                "y": -230.10761567803988,
                "angle": -0.9656598506147648
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 25,
          "sourceFrame": 25,
          "time": 0.8333333333333334,
          "pose": {
            "action": "attack",
            "time": 0.8333333333333334,
            "root": {
              "x": -23.52384525780833,
              "y": 57.942593449214556,
              "a": 0
            },
            "angles": {
              "torso": 0.015128901843265007,
              "head": -0.006723956374784448,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.70261020622258,
                "y": 107.78434067889685,
                "angle": -0.08
              },
              "R": {
                "x": 168.23601204454866,
                "y": -231.32231278124482,
                "angle": -0.888700451304848
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 26,
          "sourceFrame": 26,
          "time": 0.8666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.8666666666666667,
            "root": {
              "x": -24.27875969584852,
              "y": 58.73028261449696,
              "a": 0
            },
            "angles": {
              "torso": 0.010384439519352582,
              "head": -0.004615306453045593,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.090001572582906,
                "y": 107.37132747843246,
                "angle": -0.08
              },
              "R": {
                "x": 146.24790386222688,
                "y": -231.2922082737938,
                "angle": -0.8138433790831185
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 27,
          "sourceFrame": 27,
          "time": 0.9,
          "pose": {
            "action": "attack",
            "time": 0.9,
            "root": {
              "x": -25.008975214867412,
              "y": 59.6247850638988,
              "a": 0
            },
            "angles": {
              "torso": 0.006203698146216297,
              "head": -0.002757199176096132,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.39348496263156,
                "y": 107.37816398144359,
                "angle": -0.08
              },
              "R": {
                "x": 127.0709498548303,
                "y": -230.8957939082568,
                "angle": -0.7478805707514127
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 28,
          "sourceFrame": 28,
          "time": 0.9333333333333333,
          "pose": {
            "action": "attack",
            "time": 0.9333333333333333,
            "root": {
              "x": -25.634357363012498,
              "y": 60.3486238238495,
              "a": 0
            },
            "angles": {
              "torso": 0.002932722772999656,
              "head": -0.0013034323435554026,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.20165531262201,
                "y": 107.51519772936105,
                "angle": -0.08
              },
              "R": {
                "x": 112.20896853172759,
                "y": -230.46763515897726,
                "angle": -0.6962718481962168
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 29,
          "sourceFrame": 29,
          "time": 0.9666666666666667,
          "pose": {
            "action": "attack",
            "time": 0.9666666666666667,
            "root": {
              "x": -26.049258674569415,
              "y": 60.82700800967825,
              "a": 0
            },
            "angles": {
              "torso": 0.0007732856116091963,
              "head": -0.0003436824940485317,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 39.282397732842405,
                "y": 107.65279689662502,
                "angle": -0.08
              },
              "R": {
                "x": 102.4721376155505,
                "y": -230.13097202487512,
                "angle": -0.6622007285387229
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        },
        {
          "index": 30,
          "sourceFrame": 30,
          "time": 1,
          "pose": {
            "action": "attack",
            "time": 1,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.91027455835358,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "adaptation": "front right arm; continuous fist axis; +X anatomical facing; source extension phase mapped to own fixed-length reach"
        }
      ]
    },
    "death": {
      "frames": [
        {
          "index": 0,
          "time": 0,
          "sourceFrame": 0,
          "pose": {
            "action": "death",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8681422323823416,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6761806905009282,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "L": {
              "cost": 22.89576770239652,
              "uncertain": false,
              "bbox": [
                600,
                183,
                116,
                159
              ],
              "axis": [
                0.2766661733060586,
                0.9609660912582618
              ]
            },
            "R": {
              "cost": 25.852126971944823,
              "uncertain": false,
              "bbox": [
                317,
                226,
                163,
                175
              ],
              "axis": [
                -0.6657736599517395,
                0.7461537601020753
              ]
            },
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            }
          },
          "sourceObservation": {
            "tilt": 0,
            "hip": [
              480,
              399
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 1,
          "time": 0.033,
          "sourceFrame": 1,
          "pose": {
            "action": "death",
            "time": 0.033,
            "root": {
              "x": -24.674573463201522,
              "y": 60.42685200373334,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.03007887909737289,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8982211114797145,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.7062595695983012,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.182954147393987,
              "uncertain": false,
              "bbox": [
                596,
                178,
                116,
                161
              ],
              "axis": [
                0.2548764998052709,
                0.9669736138318427
              ]
            },
            "R": {
              "cost": 3.5391129214309673,
              "uncertain": false,
              "bbox": [
                314,
                226,
                162,
                175
              ],
              "axis": [
                -0.6581380949276733,
                0.752897236018949
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.03759859887171611,
            "hip": [
              478.67354214191437,
              398.501610438029
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 2,
          "time": 0.067,
          "sourceFrame": 2,
          "pose": {
            "action": "death",
            "time": 0.067,
            "root": {
              "x": -22.789425086975097,
              "y": 59.959076658884705,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.03755107044407682,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.9056933028264185,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.713731760945005,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.6488991497391532,
              "uncertain": false,
              "bbox": [
                596,
                176,
                115,
                164
              ],
              "axis": [
                0.23671801919451413,
                0.971578395904636
              ]
            },
            "R": {
              "cost": 1.981254942284475,
              "uncertain": false,
              "bbox": [
                315,
                224,
                162,
                176
              ],
              "axis": [
                -0.6522060041856335,
                0.7580417720048214
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.04693883805509602,
            "hip": [
              477.0342826843262,
              398.0948492685954
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 3,
          "time": 0.1,
          "sourceFrame": 3,
          "pose": {
            "action": "death",
            "time": 0.1,
            "root": {
              "x": -20.24789652824402,
              "y": 59.43967661857605,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.03479353030985826,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.9029357626921999,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.7109742208107864,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 1.6287359976430225,
              "uncertain": false,
              "bbox": [
                594,
                175,
                115,
                165
              ],
              "axis": [
                0.22942852118802878,
                0.9733255126962791
              ]
            },
            "R": {
              "cost": 2.5739141643169656,
              "uncertain": false,
              "bbox": [
                316,
                221,
                161,
                177
              ],
              "axis": [
                -0.646342073617074,
                0.7630477861001765
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.04349191288732283,
            "hip": [
              474.824257850647,
              397.64319705963135
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 4,
          "time": 0.133,
          "sourceFrame": 4,
          "pose": {
            "action": "death",
            "time": 0.133,
            "root": {
              "x": -17.42950620651245,
              "y": 58.889571555455504,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.029022654892454182,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8971648872747957,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.7052033453933824,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.1627967811184354,
              "uncertain": false,
              "bbox": [
                593,
                174,
                114,
                166
              ],
              "axis": [
                0.201652538602868,
                0.9794571219175542
              ]
            },
            "R": {
              "cost": 2.7114247910486773,
              "uncertain": false,
              "bbox": [
                318,
                218,
                160,
                178
              ],
              "axis": [
                -0.634555631905354,
                0.7728771894791545
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.036278318615567726,
            "hip": [
              472.3734836578369,
              397.1648448308309
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 5,
          "time": 0.167,
          "sourceFrame": 5,
          "pose": {
            "action": "death",
            "time": 0.167,
            "root": {
              "x": -14.641182613372804,
              "y": 58.45502297083539,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.024015558221737857,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8921577906040794,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.7001962487226661,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.2322363500445928,
              "uncertain": false,
              "bbox": [
                591,
                173,
                113,
                168
              ],
              "axis": [
                0.18459941379234365,
                0.9828138462738115
              ]
            },
            "R": {
              "cost": 1.1100150630705223,
              "uncertain": false,
              "bbox": [
                319,
                216,
                158,
                180
              ],
              "axis": [
                -0.6218849031379898,
                0.7831086560938099
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.030019447777172317,
            "hip": [
              469.94885444641113,
              396.7869764963786
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 6,
          "time": 0.2,
          "sourceFrame": 6,
          "pose": {
            "action": "death",
            "time": 0.2,
            "root": {
              "x": -12.025945329666138,
              "y": 58.29536643028259,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.019923970255531206,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8880662026378727,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6961046607564594,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.7451099759267716,
              "uncertain": false,
              "bbox": [
                588,
                172,
                113,
                170
              ],
              "axis": [
                0.1655739040703196,
                0.9861973850558076
              ]
            },
            "R": {
              "cost": 2.9415753154071678,
              "uncertain": false,
              "bbox": [
                322,
                213,
                155,
                180
              ],
              "axis": [
                -0.6014714532755531,
                0.7988942926912134
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.024904962819414008,
            "hip": [
              467.6747350692749,
              396.64814472198486
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 7,
          "time": 0.233,
          "sourceFrame": 7,
          "pose": {
            "action": "death",
            "time": 0.233,
            "root": {
              "x": -9.786654567718507,
              "y": 58.36527756055194,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.0167633898995507,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8849056222818923,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.692944080400479,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.579822360771599,
              "uncertain": false,
              "bbox": [
                586,
                172,
                112,
                171
              ],
              "axis": [
                0.14173711831265504,
                0.9899043334042054
              ]
            },
            "R": {
              "cost": 1.9323673833489123,
              "uncertain": false,
              "bbox": [
                325,
                210,
                152,
                183
              ],
              "axis": [
                -0.5776125079780972,
                0.8163110869192288
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.020954237374438377,
            "hip": [
              465.72752571105957,
              396.7089370091756
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 8,
          "time": 0.267,
          "sourceFrame": 8,
          "pose": {
            "action": "death",
            "time": 0.267,
            "root": {
              "x": -8.104815101623537,
              "y": 58.54345742861432,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.014644582003382723,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8827868143857243,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6908252725043109,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.126868763008517,
              "uncertain": false,
              "bbox": [
                582,
                172,
                113,
                174
              ],
              "axis": [
                0.1115763783252263,
                0.9937558612656461
              ]
            },
            "R": {
              "cost": 2.51049383606097,
              "uncertain": false,
              "bbox": [
                328,
                207,
                148,
                185
              ],
              "axis": [
                -0.5535493886449534,
                0.8328163509026456
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.018305727504228403,
            "hip": [
              464.2650566101074,
              396.863876024882
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 9,
          "time": 0.3,
          "sourceFrame": 9,
          "pose": {
            "action": "death",
            "time": 0.3,
            "root": {
              "x": -6.936666488647461,
              "y": 58.803030776977536,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.013785108116032325,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8819273404983738,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6899657986169605,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.890699015819282,
              "uncertain": false,
              "bbox": [
                579,
                173,
                112,
                175
              ],
              "axis": [
                0.08674107780009786,
                0.9962308896144896
              ]
            },
            "R": {
              "cost": 2.4380782425603513,
              "uncertain": false,
              "bbox": [
                330,
                204,
                146,
                186
              ],
              "axis": [
                -0.5375095718748814,
                0.8432576475448544
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.017231385145040405,
            "hip": [
              463.24927520751953,
              397.08959197998047
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 10,
          "time": 0.333,
          "sourceFrame": 10,
          "pose": {
            "action": "death",
            "time": 0.333,
            "root": {
              "x": -6.151729106903076,
              "y": 59.151902802785216,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.014877936413557034,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8830201687958985,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6910586269144853,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.3598451946815096,
              "uncertain": false,
              "bbox": [
                578,
                174,
                110,
                176
              ],
              "axis": [
                0.06713114184171923,
                0.9977441604915697
              ]
            },
            "R": {
              "cost": 132.73967518021576,
              "uncertain": true,
              "bbox": [
                407,
                155,
                17,
                25
              ],
              "axis": [
                0.436680179455086,
                0.8996168189129602
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.01859742051694629,
            "hip": [
              462.5667209625244,
              397.39295895894367
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 11,
          "time": 0.367,
          "sourceFrame": 11,
          "pose": {
            "action": "death",
            "time": 0.367,
            "root": {
              "x": -5.654539585113525,
              "y": 59.57093454996747,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.017953284566904835,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8860955169492464,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.694133975067833,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.206463705821373,
              "uncertain": false,
              "bbox": [
                576,
                174,
                110,
                176
              ],
              "axis": [
                0.06259637713681307,
                0.9980389238748887
              ]
            },
            "R": {
              "cost": 2.4379923073169816,
              "uncertain": false,
              "bbox": [
                405,
                151,
                19,
                27
              ],
              "axis": [
                0.3265130600987913,
                0.9451926901880501
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.022441605708631043,
            "hip": [
              462.1343822479248,
              397.75733439127606
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 12,
          "time": 0.4,
          "sourceFrame": 12,
          "pose": {
            "action": "death",
            "time": 0.4,
            "root": {
              "x": -5.409278869628906,
              "y": 60.03089828491211,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.021231226123703154,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8893734585060447,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6974119166246314,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.9292354427490098,
              "uncertain": false,
              "bbox": [
                575,
                173,
                109,
                178
              ],
              "axis": [
                0.04797683150261202,
                0.998848448784384
              ]
            },
            "R": {
              "cost": 381.5254508653007,
              "uncertain": true,
              "bbox": [
                345,
                536,
                111,
                21
              ],
              "axis": [
                -0.9956669745112444,
                0.09299073000909748
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.026539032654628942,
            "hip": [
              461.9211120605469,
              398.1573028564453
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 13,
          "time": 0.433,
          "sourceFrame": 13,
          "pose": {
            "action": "death",
            "time": 0.433,
            "root": {
              "x": -5.44474368095398,
              "y": 60.4871210892995,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.02320936461034861,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.8913515969926902,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.6993900551112768,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.6328101586395458,
              "uncertain": false,
              "bbox": [
                576,
                172,
                108,
                179
              ],
              "axis": [
                0.04778679274879785,
                0.9988575586332537
              ]
            },
            "R": {
              "cost": 0.4206879974064065,
              "uncertain": false,
              "bbox": [
                345,
                536,
                111,
                21
              ],
              "axis": [
                -0.9959438749989561,
                0.08997665170511525
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.029011705762935762,
            "hip": [
              461.9519510269165,
              398.5540183385213
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 14,
          "time": 0.467,
          "sourceFrame": 14,
          "pose": {
            "action": "death",
            "time": 0.467,
            "root": {
              "x": -5.721660280227663,
              "y": 60.87068692843121,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.024015196897463374,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47084823886715893,
              "upperArmR": -1.892157429279805,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.086927874832233,
              "upperArmL": -0.7001958873983916,
              "forearmL": 0.12533245163376927
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.49644795042542783,
              "uncertain": false,
              "bbox": [
                577,
                172,
                106,
                180
              ],
              "axis": [
                0.0366514151033704,
                0.999328111168159
              ]
            },
            "R": {
              "cost": 0.5407738407653385,
              "uncertain": false,
              "bbox": [
                345,
                536,
                111,
                20
              ],
              "axis": [
                -0.9960690269665033,
                0.08858043530037069
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.030018996121829216,
            "hip": [
              462.1927480697632,
              398.88755385080975
            ],
            "fall": 0,
            "sag": 0
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 15,
          "time": 0.5,
          "sourceFrame": 15,
          "pose": {
            "action": "death",
            "time": 0.5,
            "root": {
              "x": -6.139363527297974,
              "y": 61.15703792572022,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.0233337712283095,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4706055493159641,
              "upperArmR": -1.8916680899913962,
              "forearmR": -0.8686226134788593,
              "gauntletR": 2.087134453375369,
              "upperArmL": -0.7000370433523789,
              "forearmL": 0.12525021361894895
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.9419464850920695,
              "uncertain": false,
              "bbox": [
                578,
                172,
                106,
                179
              ],
              "axis": [
                0.03402885536584658,
                0.999420850794344
              ]
            },
            "R": {
              "cost": 0.23039521406973676,
              "uncertain": false,
              "bbox": [
                345,
                537,
                111,
                19
              ],
              "axis": [
                -0.9966586611523709,
                0.08167933122867496
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.029167214035386874,
            "hip": [
              462.55596828460693,
              399.1365547180176
            ],
            "fall": 0,
            "sag": 0.0012414065274325284
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 16,
          "time": 0.533,
          "sourceFrame": 16,
          "pose": {
            "action": "death",
            "time": 0.533,
            "root": {
              "x": -6.653948211669924,
              "y": 61.42938812573749,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.020275810096908337,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.47018465386980435,
              "upperArmR": -1.888943263445011,
              "forearmR": -0.8683398730346925,
              "gauntletR": 2.087492721655368,
              "upperArmL": -0.6978853932852327,
              "forearmL": 0.1251075885831009
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 1.7929434881063062,
              "uncertain": false,
              "bbox": [
                579,
                173,
                105,
                181
              ],
              "axis": [
                0.012407514839306341,
                0.9999230238250905
              ]
            },
            "R": {
              "cost": 0.3748563501263804,
              "uncertain": false,
              "bbox": [
                345,
                537,
                111,
                19
              ],
              "axis": [
                -0.9973405082791634,
                0.07288285494860923
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.02534476262113542,
            "hip": [
              463.00343322753906,
              399.37338097890216
            ],
            "fall": 0,
            "sag": 0.0033943725354742002
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 17,
          "time": 0.567,
          "sourceFrame": 17,
          "pose": {
            "action": "death",
            "time": 0.567,
            "root": {
              "x": -7.251060390472414,
              "y": 61.794407240549745,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.015695744951987927,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.46962054602932557,
              "upperArmR": -1.8848096840795325,
              "forearmR": -0.867960928328043,
              "gauntletR": 2.087972893031861,
              "upperArmL": -0.6945200173984728,
              "forearmL": 0.12491643445752276
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.92486317429505,
              "uncertain": false,
              "bbox": [
                581,
                175,
                105,
                180
              ],
              "axis": [
                -0.00021832974438448698,
                0.9999999761660611
              ]
            },
            "R": {
              "cost": 0.4102666895101257,
              "uncertain": false,
              "bbox": [
                345,
                537,
                111,
                18
              ],
              "axis": [
                -0.9978488704113916,
                0.06555632554307343
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.01961968118998491,
            "hip": [
              463.52266120910645,
              399.69078890482587
            ],
            "fall": 0,
            "sag": 0.006279899134780594
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 18,
          "time": 0.6,
          "sourceFrame": 18,
          "pose": {
            "action": "death",
            "time": 0.6,
            "root": {
              "x": -7.981922626495361,
              "y": 62.28876538276673,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.011929735381075602,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.46885655506909146,
              "upperArmR": -1.8816483658014715,
              "forearmR": -0.8674477102701925,
              "gauntletR": 2.08862320590589,
              "upperArmL": -0.6923991039353193,
              "forearmL": 0.12465754774566817
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.8386147318566053,
              "uncertain": false,
              "bbox": [
                584,
                175,
                105,
                180
              ],
              "axis": [
                -0.0037488394916658746,
                0.9999929730765441
              ]
            },
            "R": {
              "cost": 0.742779436935405,
              "uncertain": false,
              "bbox": [
                344,
                537,
                111,
                17
              ],
              "axis": [
                -0.9983992021700481,
                0.05655999563482562
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.014912169226344502,
            "hip": [
              464.15819358825684,
              400.12066555023193
            ],
            "fall": 0,
            "sag": 0.010187868638472123
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 19,
          "time": 0.633,
          "sourceFrame": 19,
          "pose": {
            "action": "death",
            "time": 0.633,
            "root": {
              "x": -8.935582447052003,
              "y": 62.93899892171222,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.010499396621404922,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.46785167115321724,
              "upperArmR": -1.8810133827277753,
              "forearmR": -0.8667726701211416,
              "gauntletR": 2.0894785680520562,
              "upperArmL": -0.6931325743105732,
              "forearmL": 0.12431703181509124
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.5060880853831433,
              "uncertain": false,
              "bbox": [
                587,
                175,
                105,
                181
              ],
              "axis": [
                -0.008305325505732567,
                0.9999655101893484
              ]
            },
            "R": {
              "cost": 0.30293896632700823,
              "uncertain": false,
              "bbox": [
                344,
                536,
                111,
                17
              ],
              "axis": [
                -0.9991881068588497,
                0.040288051725393015
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.013124245776756152,
            "hip": [
              464.9874629974365,
              400.6860860188802
            ],
            "fall": 0,
            "sag": 0.01532805471709263
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 20,
          "time": 0.667,
          "sourceFrame": 20,
          "pose": {
            "action": "death",
            "time": 0.667,
            "root": {
              "x": -10.06007261276245,
              "y": 63.76098844210309,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.010662876735772743,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4665813521084668,
              "upperArmR": -1.8821823078087543,
              "forearmR": -0.8659193214469671,
              "gauntletR": 2.0905598698892827,
              "upperArmL": -0.6960314230679036,
              "forearmL": 0.1238865702813563
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.9231934956624954,
              "uncertain": false,
              "bbox": [
                591,
                174,
                105,
                182
              ],
              "axis": [
                0.0010335878638862656,
                0.9999994658479212
              ]
            },
            "R": {
              "cost": 0.617956917910496,
              "uncertain": false,
              "bbox": [
                344,
                535,
                111,
                18
              ],
              "axis": [
                -0.999636752171367,
                0.026951135565705452
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.013328595919715929,
            "hip": [
              465.9652805328369,
              401.40085951487225
            ],
            "fall": 0,
            "sag": 0.021825995589747745
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 21,
          "time": 0.7,
          "sourceFrame": 21,
          "pose": {
            "action": "death",
            "time": 0.7,
            "root": {
              "x": -11.228815650939941,
              "y": 64.70423521995545,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.010296602857831015,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.46512363967286835,
              "upperArmR": -1.8829697989138658,
              "forearmR": -0.8649400895135511,
              "gauntletR": 2.0918006819051875,
              "upperArmL": -0.6988040306412556,
              "forearmL": 0.12339260844289912
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.9277633881444793,
              "uncertain": false,
              "bbox": [
                593,
                176,
                106,
                181
              ],
              "axis": [
                -0.004417563696520871,
                0.9999902425178895
              ]
            },
            "R": {
              "cost": 0.7963859930136434,
              "uncertain": false,
              "bbox": [
                343,
                533,
                111,
                20
              ],
              "axis": [
                -0.999891091272831,
                0.014758238147796938
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.012870753572288767,
            "hip": [
              466.9815788269043,
              402.2210741043091
            ],
            "fall": 0,
            "sag": 0.02928249185735529
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 22,
          "time": 0.733,
          "sourceFrame": 22,
          "pose": {
            "action": "death",
            "time": 0.733,
            "root": {
              "x": -12.383863878250123,
              "y": 65.71632564862567,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.007990659226316652,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.46355953488241053,
              "upperArmR": -1.8819018287625702,
              "forearmR": -0.8638893875228009,
              "gauntletR": 2.0931320556183706,
              "upperArmL": -0.6998660623351574,
              "forearmL": 0.12286259438870939
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.64606367951723,
              "uncertain": false,
              "bbox": [
                595,
                177,
                107,
                182
              ],
              "axis": [
                -0.009451669156641973,
                0.9999553319774604
              ]
            },
            "R": {
              "cost": 0.8038801972139274,
              "uncertain": false,
              "bbox": [
                342,
                532,
                111,
                21
              ],
              "axis": [
                -0.9999999221614378,
                -0.00039455939760831086
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.009988324032895814,
            "hip": [
              467.9859685897827,
              403.10115273793537
            ],
            "fall": 0,
            "sag": 0.03728320670850332
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 23,
          "time": 0.767,
          "sourceFrame": 23,
          "pose": {
            "action": "death",
            "time": 0.767,
            "root": {
              "x": -13.448159581422805,
              "y": 66.92531714042026,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.004782837752367939,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4616911352509436,
              "upperArmR": -1.8801728271274953,
              "forearmR": -0.8626342726326248,
              "gauntletR": 2.0947224466012706,
              "upperArmL": -0.7006814520265905,
              "forearmL": 0.12222946669191981
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.536430603194732,
              "uncertain": false,
              "bbox": [
                596,
                178,
                108,
                184
              ],
              "axis": [
                -0.01966635969600774,
                0.9998065984460732
              ]
            },
            "R": {
              "cost": 1.5310995147463715,
              "uncertain": false,
              "bbox": [
                341,
                530,
                111,
                22
              ],
              "axis": [
                -0.9998403509721606,
                -0.017868199905607028
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.005978547190459923,
            "hip": [
              468.9114431142807,
              404.15244968732196
            ],
            "fall": 0,
            "sag": 0.04684045170292692
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 24,
          "time": 0.8,
          "sourceFrame": 24,
          "pose": {
            "action": "death",
            "time": 0.8,
            "root": {
              "x": -14.160955321788789,
              "y": 68.75918953418731,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.004879329638097244,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4588570321758379,
              "upperArmR": -1.8825124835816043,
              "forearmR": -0.8607304374412925,
              "gauntletR": 2.097134849119098,
              "upperArmL": -0.7068805971903319,
              "forearmL": 0.12126909979707212
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.099838901488059,
              "uncertain": false,
              "bbox": [
                598,
                179,
                109,
                184
              ],
              "axis": [
                -0.024366168736446446,
                0.9997031008359968
              ]
            },
            "R": {
              "cost": 1.452881100674939,
              "uncertain": false,
              "bbox": [
                341,
                529,
                110,
                23
              ],
              "axis": [
                -0.999414881091734,
                -0.0342037344802462
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.006099162047621555,
            "hip": [
              469.53126549720764,
              405.7471213340759
            ],
            "fall": 0,
            "sag": 0.06133746667341752
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 25,
          "time": 0.833,
          "sourceFrame": 25,
          "pose": {
            "action": "death",
            "time": 0.833,
            "root": {
              "x": -14.251299315690995,
              "y": 71.53591845432919,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.011150630487520961,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.45456581976757215,
              "upperArmR": -1.8921802366328422,
              "forearmR": -0.8578477754562361,
              "gauntletR": 2.10078755028906,
              "upperArmL": -0.7223921341130227,
              "forearmL": 0.11981497543163988
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.713353245858555,
              "uncertain": false,
              "bbox": [
                601,
                177,
                109,
                187
              ],
              "axis": [
                -0.012819843051908275,
                0.9999178224354861
              ]
            },
            "R": {
              "cost": 0.22705707349577714,
              "uncertain": false,
              "bbox": [
                341,
                527,
                110,
                25
              ],
              "axis": [
                -0.9989324576538542,
                -0.04619464304040846
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.0139382881094012,
            "hip": [
              469.6098254919052,
              408.1616682211558
            ],
            "fall": 0,
            "sag": 0.08328789291959837
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 26,
          "time": 0.867,
          "sourceFrame": 26,
          "pose": {
            "action": "death",
            "time": 0.867,
            "root": {
              "x": -13.941618728637696,
              "y": 75.05169959068299,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.02093872116119154,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4491324612831952,
              "upperArmR": -1.9062687768372708,
              "forearmR": -0.8541978661849245,
              "gauntletR": 2.10541245183308,
              "upperArmL": -0.7438798355935662,
              "forearmL": 0.11797382234794673
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.7682771088985416,
              "uncertain": false,
              "bbox": [
                603,
                175,
                111,
                189
              ],
              "axis": [
                -0.009362956528029188,
                0.9999561665618419
              ]
            },
            "R": {
              "cost": 1.7070177283393602,
              "uncertain": false,
              "bbox": [
                340,
                525,
                109,
                26
              ],
              "axis": [
                -0.9979401700401104,
                -0.06415151611860655
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.02617340145148942,
            "hip": [
              469.34053802490234,
              411.21886920928955
            ],
            "fall": 0,
            "sag": 0.11108062917535955
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 27,
          "time": 0.9,
          "sourceFrame": 27,
          "pose": {
            "action": "death",
            "time": 0.9,
            "root": {
              "x": -13.839193344116211,
              "y": 78.97299213409424,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.030805481456689245,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.44307241736005043,
              "upperArmR": -1.9209320019934244,
              "forearmR": -0.8501269751212772,
              "gauntletR": 2.110570791113945,
              "upperArmL": -0.7667956438355991,
              "forearmL": 0.11592031003351067
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.850684559119009,
              "uncertain": false,
              "bbox": [
                605,
                172,
                112,
                193
              ],
              "axis": [
                0.00050883151658842,
                0.9999998705452354
              ]
            },
            "R": {
              "cost": 2.2789170975248614,
              "uncertain": false,
              "bbox": [
                339,
                523,
                109,
                28
              ],
              "axis": [
                -0.9962498588877157,
                -0.08652293722595425
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.038506851820861554,
            "hip": [
              469.25147247314453,
              414.62868881225586
            ],
            "fall": 0,
            "sag": 0.142078989202326
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 28,
          "time": 0.933,
          "sourceFrame": 28,
          "pose": {
            "action": "death",
            "time": 0.933,
            "root": {
              "x": -14.26422381401062,
              "y": 83.30962996482849,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.04045769949949576,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.43637049052289606,
              "upperArmR": -1.9358887288782092,
              "forearmR": -0.845624893219463,
              "gauntletR": 2.1162755042975476,
              "upperArmL": -0.790879071576109,
              "forearmL": 0.1136492886572491
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.704420933186776,
              "uncertain": false,
              "bbox": [
                607,
                168,
                114,
                197
              ],
              "axis": [
                0.006967973551943445,
                0.9999757233776124
              ]
            },
            "R": {
              "cost": 1.195861440648627,
              "uncertain": false,
              "bbox": [
                340,
                521,
                107,
                30
              ],
              "axis": [
                -0.9948468579358792,
                -0.10138899967505619
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.05057212437436969,
            "hip": [
              469.6210641860962,
              418.39967823028564
            ],
            "fall": 0,
            "sag": 0.17636071118441496
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 29,
          "time": 0.967,
          "sourceFrame": 29,
          "pose": {
            "action": "death",
            "time": 0.967,
            "root": {
              "x": -15.154752826690673,
              "y": 88.29775891304016,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.05046808293864315,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.42866173628285253,
              "upperArmR": -1.95200051509607,
              "forearmR": -0.840446465613057,
              "gauntletR": 2.122837233933051,
              "upperArmL": -0.81748865874416,
              "forearmL": 0.1110370927785308
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 4.635761966420121,
              "uncertain": false,
              "bbox": [
                608,
                165,
                118,
                200
              ],
              "axis": [
                0.0018700807962798954,
                0.999998251397379
              ]
            },
            "R": {
              "cost": 1.5356605148292215,
              "uncertain": false,
              "bbox": [
                340,
                518,
                106,
                35
              ],
              "axis": [
                -0.9919386984246151,
                -0.12671865911411861
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.06308510367330393,
            "hip": [
              470.3954372406006,
              422.7371816635132
            ],
            "fall": 0,
            "sag": 0.21579256057739257
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 30,
          "time": 1,
          "sourceFrame": 30,
          "pose": {
            "action": "death",
            "time": 1,
            "root": {
              "x": -16.467612171173094,
              "y": 94.11477103233338,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.06128327021475928,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.41967200941240684,
              "upperArmR": -1.9699309823252413,
              "forearmR": -0.8344075326868852,
              "gauntletR": 2.1304893337904396,
              "upperArmL": -0.8476613586796606,
              "forearmL": 0.10799082528179349
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 4.941496916574739,
              "uncertain": false,
              "bbox": [
                611,
                162,
                120,
                204
              ],
              "axis": [
                -0.003793245740826503,
                0.9999928056174952
              ]
            },
            "R": {
              "cost": 1.778092978344245,
              "uncertain": false,
              "bbox": [
                341,
                515,
                103,
                38
              ],
              "axis": [
                -0.9886135872070629,
                -0.1504764938107707
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.0766040877684491,
            "hip": [
              471.53705406188965,
              427.79545307159424
            ],
            "fall": 0,
            "sag": 0.26177684610540214
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 31,
          "time": 1.033,
          "sourceFrame": 31,
          "pose": {
            "action": "death",
            "time": 1.033,
            "root": {
              "x": -18.25152990818024,
              "y": 100.22809067964553,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.0739084768326515,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.41022436296195686,
              "upperArmR": -1.9900339077171534,
              "forearmR": -0.8280609880090908,
              "gauntletR": 2.138531217053192,
              "upperArmL": -0.8806301128159113,
              "forearmL": 0.1047893867155908
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 4.3426242848565,
              "uncertain": false,
              "bbox": [
                611,
                158,
                123,
                209
              ],
              "axis": [
                -0.017564489355706762,
                0.9998457324575994
              ]
            },
            "R": {
              "cost": 1.9139339648476255,
              "uncertain": false,
              "bbox": [
                343,
                513,
                100,
                41
              ],
              "axis": [
                -0.9853320361632082,
                -0.1706481131172157
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.09238559604081438,
            "hip": [
              473.08828687667847,
              433.1113831996918
            ],
            "fall": 0,
            "sag": 0.31010348363356155
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 32,
          "time": 1.067,
          "sourceFrame": 32,
          "pose": {
            "action": "death",
            "time": 1.067,
            "root": {
              "x": -20.44093337059021,
              "y": 104.8683884859085,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.08843400874482531,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.4030531539253662,
              "upperArmR": -2.0102353806932287,
              "forearmR": -0.8232436614100034,
              "gauntletR": 2.1446353855598685,
              "upperArmL": -0.9105973563294979,
              "forearmL": 0.10235934392171087
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.425296979118051,
              "uncertain": false,
              "bbox": [
                612,
                153,
                125,
                212
              ],
              "axis": [
                -0.016801776956996386,
                0.9998588401824966
              ]
            },
            "R": {
              "cost": 0.46223301738903017,
              "uncertain": false,
              "bbox": [
                345,
                511,
                98,
                44
              ],
              "axis": [
                -0.9808935865844004,
                -0.19454503796702602
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.11054251093103162,
            "hip": [
              474.99211597442627,
              437.1464247703552
            ],
            "fall": 0,
            "sag": 0.34678567973050206
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 33,
          "time": 1.1,
          "sourceFrame": 33,
          "pose": {
            "action": "death",
            "time": 1.1,
            "root": {
              "x": -22.88393156528473,
              "y": 106.96101661920548,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.10333547931275167,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.39981916455522953,
              "upperArmR": -2.027696521879111,
              "forearmR": -0.8210711988678525,
              "gauntletR": 2.147388173264618,
              "upperArmL": -0.9324625523893013,
              "forearmL": 0.10126347117218071
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.4502441029409865,
              "uncertain": false,
              "bbox": [
                612,
                152,
                127,
                213
              ],
              "axis": [
                -0.025202052166981823,
                0.9996823778413686
              ]
            },
            "R": {
              "cost": 28.55295125033435,
              "uncertain": false,
              "bbox": [
                345,
                510,
                39,
                38
              ],
              "axis": [
                -0.8891409773753953,
                -0.45763339295983035
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.12916934914093958,
            "hip": [
              477.1164622306824,
              438.96610140800476
            ],
            "fall": 0,
            "sag": 0.3633281946182251
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 34,
          "time": 1.133,
          "sourceFrame": 34,
          "pose": {
            "action": "death",
            "time": 1.133,
            "root": {
              "x": -25.72103805541992,
              "y": 107.75561752319337,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.11838592661959838,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3985911724260455,
              "upperArmR": -2.0437189128173063,
              "forearmR": -0.8202462836942459,
              "gauntletR": 2.14843344622252,
              "upperArmL": -0.9501572261035657,
              "forearmL": 0.10084735257777921
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.7307815721745348,
              "uncertain": false,
              "bbox": [
                610,
                153,
                129,
                213
              ],
              "axis": [
                -0.035930673541634824,
                0.9993542848754111
              ]
            },
            "R": {
              "cost": 2.021586024977626,
              "uncertain": false,
              "bbox": [
                347,
                513,
                36,
                36
              ],
              "axis": [
                -0.9061524297288804,
                -0.4229512668103106
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.14798240827449796,
            "hip": [
              479.58351135253906,
              439.6570587158203
            ],
            "fall": 0,
            "sag": 0.36960962468927555
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 35,
          "time": 1.167,
          "sourceFrame": 35,
          "pose": {
            "action": "death",
            "time": 1.167,
            "root": {
              "x": -29.493622303009033,
              "y": 108.63504986763,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.13546465115791073,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.39723208009214794,
              "upperArmR": -2.0618733455030513,
              "forearmR": -0.8193333007345676,
              "gauntletR": 2.149590312321377,
              "upperArmL": -0.970162474154532,
              "forearmL": 0.10038680924187116
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.898778775601828,
              "uncertain": false,
              "bbox": [
                606,
                157,
                130,
                210
              ],
              "axis": [
                -0.028687787582198244,
                0.9995884207230687
              ]
            },
            "R": {
              "cost": 1.8858074962391453,
              "uncertain": false,
              "bbox": [
                348,
                519,
                34,
                31
              ],
              "axis": [
                -0.9374378005920838,
                -0.3481527969456463
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.16933081394738841,
            "hip": [
              482.8640193939209,
              440.4217824935913
            ],
            "fall": 0,
            "sag": 0.37656165903264827
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 36,
          "time": 1.2,
          "sourceFrame": 36,
          "pose": {
            "action": "death",
            "time": 1.2,
            "root": {
              "x": -34.14395542144775,
              "y": 110.04346470832824,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.15320403044626846,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.39505548762878234,
              "upperArmR": -2.0813354762101945,
              "forearmR": -0.8178711544332056,
              "gauntletR": 2.1514430385630683,
              "upperArmL": -0.9925886939633104,
              "forearmL": 0.09964924702553823
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 9.682004744585276,
              "uncertain": false,
              "bbox": [
                601,
                168,
                131,
                203
              ],
              "axis": [
                -0.0605318331027441,
                0.9981662673028082
              ]
            },
            "R": {
              "cost": 6.218386429700656,
              "uncertain": false,
              "bbox": [
                356,
                516,
                32,
                35
              ],
              "axis": [
                -0.8379068801110232,
                -0.5458132100477334
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.19150503805783556,
            "hip": [
              486.90778732299805,
              441.6464910507202
            ],
            "fall": 0,
            "sag": 0.3876953731883656
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 37,
          "time": 1.233,
          "sourceFrame": 37,
          "pose": {
            "action": "death",
            "time": 1.233,
            "root": {
              "x": -38.49763526916504,
              "y": 113.27400226593016,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.16571698273906288,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.39006295027593135,
              "upperArmR": -2.0977999724657326,
              "forearmR": -0.8145173708711717,
              "gauntletR": 2.1556927109854147,
              "upperArmL": -1.0158520401671791,
              "forearmL": 0.09795747101460783
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 14.207095372245579,
              "uncertain": false,
              "bbox": [
                594,
                184,
                133,
                193
              ],
              "axis": [
                -0.07739461673616027,
                0.997000538264781
              ]
            },
            "R": {
              "cost": 4.809557127751309,
              "uncertain": false,
              "bbox": [
                359,
                516,
                33,
                38
              ],
              "axis": [
                0.6619370571337281,
                0.7495594255248476
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.2071462284238286,
            "hip": [
              490.69359588623047,
              444.4556541442871
            ],
            "fall": 0,
            "sag": 0.41323321949351915
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 38,
          "time": 1.267,
          "sourceFrame": 38,
          "pose": {
            "action": "death",
            "time": 1.267,
            "root": {
              "x": -40.446788406372065,
              "y": 121.60216474533081,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.16424782215625178,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3771924414155164,
              "upperArmR": -2.1065176924188806,
              "forearmR": -0.8058714864239735,
              "gauntletR": 2.1666481516161067,
              "upperArmL": -1.0420968515201865,
              "forearmL": 0.09359615799887533
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 23.970536348520366,
              "uncertain": false,
              "bbox": [
                590,
                209,
                129,
                174
              ],
              "axis": [
                -0.03703581905393303,
                0.9993139387134578
              ]
            },
            "R": {
              "cost": 14.702606179090347,
              "uncertain": false,
              "bbox": [
                364,
                493,
                44,
                56
              ],
              "axis": [
                0.5036646362567645,
                0.863899261594974
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.20530977769531472,
            "hip": [
              492.38851165771484,
              451.6975345611572
            ],
            "fall": 0,
            "sag": 0.47906849601052026
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 39,
          "time": 1.3,
          "sourceFrame": 39,
          "pose": {
            "action": "death",
            "time": 1.3,
            "root": {
              "x": -37.78491424322128,
              "y": 137.56919514536855,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.13851684579732576,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3525166732918146,
              "upperArmR": -2.1003173426059103,
              "forearmR": -0.7892953088884018,
              "gauntletR": 2.187652287165664,
              "upperArmL": -1.0695000249211308,
              "forearmL": 0.08523450347081796
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 31.26539106190677,
              "uncertain": false,
              "bbox": [
                595,
                248,
                104,
                140
              ],
              "axis": [
                0.24191369962262627,
                0.9702977697258167
              ]
            },
            "R": {
              "cost": 23.300270906637774,
              "uncertain": false,
              "bbox": [
                368,
                472,
                14,
                62
              ],
              "axis": [
                -0.19499602241070302,
                0.9808040330483989
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.1731460572466572,
            "hip": [
              490.07383847236633,
              465.58190882205963
            ],
            "fall": 0,
            "sag": 0.6052900802005421
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 40,
          "time": 1.333,
          "sourceFrame": 40,
          "pose": {
            "action": "death",
            "time": 1.333,
            "root": {
              "x": -34.3618084192276,
              "y": 156.80923105478286,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.10155488473815644,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3227827369932227,
              "upperArmR": -2.0868894982023125,
              "forearmR": -0.7693212596735608,
              "gauntletR": 2.2129619604170365,
              "upperArmL": -1.0965639298986218,
              "forearmL": 0.07515883320832761
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 14.543730351026706,
              "uncertain": false,
              "bbox": [
                607,
                266,
                86,
                141
              ],
              "axis": [
                0.2626702600482043,
                0.9648856587628447
              ]
            },
            "R": {
              "cost": 83.26542207033835,
              "uncertain": false,
              "bbox": [
                437,
                529,
                30,
                21
              ],
              "axis": [
                -0.9178611158413786,
                0.3969017158270034
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.12694360592269555,
            "hip": [
              487.0972247123718,
              482.312374830246
            ],
            "fall": 0,
            "sag": 0.7573852257295088
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 41,
          "time": 1.367,
          "sourceFrame": 41,
          "pose": {
            "action": "death",
            "time": 1.367,
            "root": {
              "x": -39.22681211233139,
              "y": 170.13249861598013,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.0890155296905842,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.30219269283639794,
              "upperArmR": -2.090646959568954,
              "forearmR": -0.7554897053447234,
              "gauntletR": 2.230488307571593,
              "upperArmL": -1.1283609652850406,
              "forearmL": 0.06818167103474371
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 19.400094276716256,
              "uncertain": false,
              "bbox": [
                614,
                287,
                87,
                141
              ],
              "axis": [
                0.2731469036821148,
                0.9619723327668387
              ]
            },
            "R": {
              "cost": 65.37606065904126,
              "uncertain": false,
              "bbox": [
                379,
                411,
                213,
                128
              ],
              "axis": [
                -0.9355122892951853,
                0.3532941502171831
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.11126941211323024,
            "hip": [
              491.3276627063751,
              493.897824883461
            ],
            "fall": 0,
            "sag": 0.8627074989405545
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 42,
          "time": 1.4,
          "sourceFrame": 42,
          "pose": {
            "action": "death",
            "time": 1.4,
            "root": {
              "x": -51.21661381721496,
              "y": 172.17159461975098,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.10801730398902978,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2990414330898832,
              "upperArmR": -2.1121429248060544,
              "forearmR": -0.7533728171993546,
              "gauntletR": 2.2331706754126195,
              "upperArmL": -1.154148323986135,
              "forearmL": 0.06711383212507205
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 14.047805359038621,
              "uncertain": false,
              "bbox": [
                616,
                314,
                93,
                138
              ],
              "axis": [
                -0.3077681741283395,
                0.951461376511789
              ]
            },
            "R": {
              "cost": 30.811055800422626,
              "uncertain": false,
              "bbox": [
                416,
                429,
                202,
                118
              ],
              "axis": [
                -0.9999527641028167,
                -0.00971954541818966
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.13502162998628722,
            "hip": [
              501.75357723236084,
              495.6709518432617
            ],
            "fall": 0,
            "sag": 0.8788268349387429
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 43,
          "time": 1.433,
          "sourceFrame": 43,
          "pose": {
            "action": "death",
            "time": 1.433,
            "root": {
              "x": -59.486015939712516,
              "y": 163.91314988136293,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.13222850482571538,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.31180419875897014,
              "upperArmR": -2.1262525227776585,
              "forearmR": -0.7619463241522131,
              "gauntletR": 2.222306946317871,
              "upperArmL": -1.1508775555073436,
              "forearmL": 0.07143863517932614
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 13.935862394410234,
              "uncertain": false,
              "bbox": [
                606,
                341,
                105,
                98
              ],
              "axis": [
                -0.7539403147097944,
                0.6569429213069398
              ]
            },
            "R": {
              "cost": 23.35383213229354,
              "uncertain": false,
              "bbox": [
                434,
                427,
                206,
                107
              ],
              "axis": [
                -0.9943843744694966,
                0.10582870976681173
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.16528563103214422,
            "hip": [
              508.94436168670654,
              488.48969554901123
            ],
            "fall": 0,
            "sag": 0.813542686809193
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 44,
          "time": 1.467,
          "sourceFrame": 44,
          "pose": {
            "action": "death",
            "time": 1.467,
            "root": {
              "x": -59.73412375450134,
              "y": 152.74764895439148,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.14643339346209877,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3290595872035411,
              "upperArmR": -2.1267999420324664,
              "forearmR": -0.7735377923840656,
              "gauntletR": 2.2076190745550495,
              "upperArmL": -1.1279265432946708,
              "forearmL": 0.07728581270983426
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.18304174182762345,
            "hip": [
              509.16010761260986,
              478.7805643081665
            ],
            "fall": 0,
            "sag": 0.7252778573469683
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 45,
          "time": 1.5,
          "sourceFrame": 45,
          "pose": {
            "action": "death",
            "time": 1.5,
            "root": {
              "x": -54.34220461845398,
              "y": 147.51453785896302,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.1547730144682419,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3371469417535805,
              "upperArmR": -2.1287385018570593,
              "forearmR": -0.7789705482821812,
              "gauntletR": 2.2007350784680875,
              "upperArmL": -1.1188517233128468,
              "forearmL": 0.08002630145386602
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.19346626808530237,
            "hip": [
              504.4714822769165,
              474.2300329208374
            ],
            "fall": 0,
            "sag": 0.683909390189431
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 46,
          "time": 1.533,
          "sourceFrame": 46,
          "pose": {
            "action": "death",
            "time": 1.533,
            "root": {
              "x": -45.144948625564574,
              "y": 149.97621054649352,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.16004344547525926,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.33334262354837374,
              "upperArmR": -2.1370200131171977,
              "forearmR": -0.7764149620222038,
              "gauntletR": 2.2039733328906137,
              "upperArmL": -1.1323139646917364,
              "forearmL": 0.07873716652654517
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.20005430684407405,
            "hip": [
              496.47386837005615,
              476.3706178665161
            ],
            "fall": 0,
            "sag": 0.7033692533319647
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 47,
          "time": 1.567,
          "sourceFrame": 47,
          "pose": {
            "action": "death",
            "time": 1.567,
            "root": {
              "x": -34.105297036965666,
              "y": 156.3421143392722,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.15973654701013287,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.3235046285077914,
              "upperArmR": -2.144499790476522,
              "forearmR": -0.769806197035872,
              "gauntletR": 2.21234748279883,
              "upperArmL": -1.153191148489122,
              "forearmL": 0.07540345406151838
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 27.57801535540987,
              "uncertain": false,
              "bbox": [
                617,
                318,
                124,
                140
              ],
              "axis": [
                0.3584674189472836,
                0.933542237691082
              ]
            },
            "R": {
              "cost": 48.843289302907216,
              "uncertain": false,
              "bbox": [
                389,
                376,
                211,
                131
              ],
              "axis": [
                -0.9969452839975947,
                0.07810314151783526
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.19967068376266608,
            "hip": [
              486.8741713364919,
              481.90618638197583
            ],
            "fall": 0,
            "sag": 0.7536926034725075
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 48,
          "time": 1.6,
          "sourceFrame": 48,
          "pose": {
            "action": "death",
            "time": 1.6,
            "root": {
              "x": -24.638262391090393,
              "y": 164.09695969820024,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.15685345755876337,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.31152013539180023,
              "upperArmR": -2.151102308857809,
              "forearmR": -0.7617555019341586,
              "gauntletR": 2.222548742457257,
              "upperArmL": -1.1761141797967474,
              "forearmL": 0.07134237719341718
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 49.66401393930027,
              "uncertain": false,
              "bbox": [
                652,
                269,
                99,
                146
              ],
              "axis": [
                0.37922839108616113,
                0.9253031002834701
              ]
            },
            "R": {
              "cost": 34.627120525322056,
              "uncertain": false,
              "bbox": [
                369,
                403,
                200,
                116
              ],
              "axis": [
                -0.9972129949280331,
                -0.07460725666222205
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.1960668219484542,
            "hip": [
              478.64196729660034,
              488.649530172348
            ],
            "fall": 0,
            "sag": 0.8149957288395274
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 49,
          "time": 1.633,
          "sourceFrame": 49,
          "pose": {
            "action": "death",
            "time": 1.633,
            "root": {
              "x": -19.447421197096528,
              "y": 173.5471581002077,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.16017537683673866,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2969156097756681,
              "upperArmR": -2.1659835657928577,
              "forearmR": -0.751944775547762,
              "gauntletR": 2.2349801867041164,
              "upperArmL": -1.2108839165193215,
              "forearmL": 0.0663934735914673
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 17.62657059953414,
              "uncertain": false,
              "bbox": [
                653,
                254,
                107,
                145
              ],
              "axis": [
                0.321256436094301,
                0.9469922398140272
              ]
            },
            "R": {
              "cost": 28.738144278742652,
              "uncertain": false,
              "bbox": [
                352,
                435,
                205,
                96
              ],
              "axis": [
                -0.9874255342912339,
                -0.15808483238334803
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.20021922104592332,
            "hip": [
              474.12819234530133,
              496.8670940001806
            ],
            "fall": 0,
            "sag": 0.8897008545470964
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 50,
          "time": 1.667,
          "sourceFrame": 50,
          "pose": {
            "action": "death",
            "time": 1.667,
            "root": {
              "x": -18.32567860285443,
              "y": 182.66481197675066,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.171181823060977,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2828250051201391,
              "upperArmR": -2.188142586314044,
              "forearmR": -0.7424792803630651,
              "gauntletR": 2.2469741788941984,
              "upperArmL": -1.2522315579688006,
              "forearmL": 0.06161871774069416
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 12.856330724686202,
              "uncertain": false,
              "bbox": [
                651,
                244,
                114,
                142
              ],
              "axis": [
                0.2134026432965142,
                0.9769643349857049
              ]
            },
            "R": {
              "cost": 14.633930027534463,
              "uncertain": false,
              "bbox": [
                337,
                437,
                206,
                114
              ],
              "axis": [
                -0.9430673912731541,
                -0.33260170702696024
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.21397727882622125,
            "hip": [
              473.1527640024821,
              504.79548867543537
            ],
            "fall": 0,
            "sag": 0.9617771697766851
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 51,
          "time": 1.7,
          "sourceFrame": 51,
          "pose": {
            "action": "death",
            "time": 1.7,
            "root": {
              "x": -18.731101083755494,
              "y": 186.39923639297484,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.18302987738988005,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.27705375093814544,
              "upperArmR": -2.204558531278215,
              "forearmR": -0.7386023865033051,
              "gauntletR": 2.251886698922829,
              "upperArmL": -1.2765068114215996,
              "forearmL": 0.05966306499580187
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.046579156090815,
              "uncertain": false,
              "bbox": [
                641,
                245,
                120,
                134
              ],
              "axis": [
                -0.12525411128045993,
                0.9921246935780513
              ]
            },
            "R": {
              "cost": 27.670058117760917,
              "uncertain": false,
              "bbox": [
                353,
                444,
                119,
                51
              ],
              "axis": [
                -0.9435815273034343,
                -0.33114030460171734
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.22878734673735004,
            "hip": [
              473.50530529022217,
              508.04281425476074
            ],
            "fall": 0,
            "sag": 0.9912983114069158
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 52,
          "time": 1.733,
          "sourceFrame": 52,
          "pose": {
            "action": "death",
            "time": 1.733,
            "root": {
              "x": -18.935208638509092,
              "y": 184.72294050852457,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.190903814765292,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2796443321241945,
              "upperArmR": -2.210382049253183,
              "forearmR": -0.7403426335928787,
              "gauntletR": 2.249681583438232,
              "upperArmL": -1.2788024694091285,
              "forearmL": 0.06054091182902033
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.836594150035833,
              "uncertain": false,
              "bbox": [
                616,
                257,
                138,
                148
              ],
              "axis": [
                -0.6752703180004845,
                0.7375703340207796
              ]
            },
            "R": {
              "cost": 50.00492364999616,
              "uncertain": false,
              "bbox": [
                324,
                448,
                203,
                123
              ],
              "axis": [
                -0.9998611000594392,
                0.01666675097095717
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.238629768456615,
            "hip": [
              473.6827901204427,
              506.5851656595866
            ],
            "fall": 0,
            "sag": 0.9780469605416965
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 53,
          "time": 1.767,
          "sourceFrame": 53,
          "pose": {
            "action": "death",
            "time": 1.767,
            "root": {
              "x": -19.951973311106386,
              "y": 182.83956969579057,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.19721466995455644,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.28255493104594886,
              "upperArmR": -2.214389194167619,
              "forearmR": -0.7422978555831317,
              "gauntletR": 2.2472040672783926,
              "upperArmL": -1.2788459533771959,
              "forearmL": 0.061527200180063746
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 25.971415679254985,
              "uncertain": false,
              "bbox": [
                611,
                296,
                147,
                97
              ],
              "axis": [
                -0.9276789295981627,
                0.3733789008227529
              ]
            },
            "R": {
              "cost": 8.488878708538133,
              "uncertain": false,
              "bbox": [
                324,
                447,
                202,
                120
              ],
              "axis": [
                -0.9976330395761392,
                0.06876276860390021
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.24651833744319554,
            "hip": [
              474.56693331400555,
              504.9474519093831
            ],
            "fall": 0,
            "sag": 0.9631586537216648
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 54,
          "time": 1.8,
          "sourceFrame": 54,
          "pose": {
            "action": "death",
            "time": 1.8,
            "root": {
              "x": -22.56595630645752,
              "y": 183.68448333740236,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.20401457994507607,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2812491846057772,
              "upperArmR": -2.22222258955802,
              "forearmR": -0.7414207082254394,
              "gauntletR": 2.2483155250893603,
              "upperArmL": -1.2884575175603104,
              "forearmL": 0.06108473368502998
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 36.77051800772848,
              "uncertain": false,
              "bbox": [
                605,
                268,
                161,
                168
              ],
              "axis": [
                -0.9014410854231452,
                -0.43290180123342276
              ]
            },
            "R": {
              "cost": 7.287099635611494,
              "uncertain": false,
              "bbox": [
                326,
                449,
                202,
                130
              ],
              "axis": [
                -0.993231930912419,
                0.11614788597296
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.25501822493134507,
            "hip": [
              476.83996200561523,
              505.6821594238281
            ],
            "fall": 0,
            "sag": 0.969837812943892
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 55,
          "time": 1.833,
          "sourceFrame": 55,
          "pose": {
            "action": "death",
            "time": 1.833,
            "root": {
              "x": -25.386963780721008,
              "y": 185.54266821543376,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.20844164930914932,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2783775085312352,
              "upperArmR": -2.2289225621481115,
              "forearmR": -0.7394916330210677,
              "gauntletR": 2.250759909929651,
              "upperArmL": -1.2990681458653506,
              "forearmL": 0.060111634767442634
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 35.493299923490454,
              "uncertain": false,
              "bbox": [
                600,
                247,
                136,
                231
              ],
              "axis": [
                0.5912764192205247,
                0.8064689678306007
              ]
            },
            "R": {
              "cost": 6.916181875988084,
              "uncertain": false,
              "bbox": [
                327,
                452,
                202,
                130
              ],
              "axis": [
                -0.9954560051762188,
                0.09522259058964977
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.2605520616364366,
            "hip": [
              479.29301198323566,
              507.29797236124676
            ],
            "fall": 0,
            "sag": 0.9845270214658797
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 56,
          "time": 1.867,
          "sourceFrame": 56,
          "pose": {
            "action": "death",
            "time": 1.867,
            "root": {
              "x": -27.256090323130312,
              "y": 185.4366419156392,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.21019085534391846,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.278541363695483,
              "upperArmR": -2.2305420784401138,
              "forearmR": -0.7396017042569079,
              "gauntletR": 2.2506204356055646,
              "upperArmL": -1.3004645237817645,
              "forearmL": 0.06016715888605195
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 23.32294518520223,
              "uncertain": false,
              "bbox": [
                599,
                264,
                151,
                188
              ],
              "axis": [
                -0.8517918409393357,
                -0.5238803868338435
              ]
            },
            "R": {
              "cost": 3.604658596860113,
              "uncertain": false,
              "bbox": [
                323,
                458,
                202,
                96
              ],
              "axis": [
                -0.9995852133540956,
                -0.028799327142264446
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.2627385691798981,
            "hip": [
              480.91833941141766,
              507.2057755788167
            ],
            "fall": 0,
            "sag": 0.9836888688983337
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 57,
          "time": 1.9,
          "sourceFrame": 57,
          "pose": {
            "action": "death",
            "time": 1.9,
            "root": {
              "x": -28.623366260528563,
              "y": 182.84611129760742,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.21251412462213654,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2825448215236681,
              "upperArmR": -2.2296966504221505,
              "forearmR": -0.7422910644171874,
              "gauntletR": 2.247212672553627,
              "upperArmL": -1.2941671768046452,
              "forearmL": 0.0615237744576167
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 12.27375936926092,
              "uncertain": false,
              "bbox": [
                599,
                293,
                141,
                145
              ],
              "axis": [
                -0.9973056889690215,
                0.07335777225369836
              ]
            },
            "R": {
              "cost": 26.98822262544821,
              "uncertain": false,
              "bbox": [
                322,
                531,
                203,
                44
              ],
              "axis": [
                -0.9974947919852256,
                -0.07073994601603278
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.26564265577767066,
            "hip": [
              482.1072750091553,
              504.95314025878906
            ],
            "fall": 0,
            "sag": 0.9632103659889915
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 58,
          "time": 1.933,
          "sourceFrame": 58,
          "pose": {
            "action": "death",
            "time": 1.933,
            "root": {
              "x": -30.68253997166949,
              "y": 179.07487236658733,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.21863109568095915,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.2883729695931243,
              "upperArmR": -2.2312006998961835,
              "forearmR": -0.7462061772768394,
              "gauntletR": 2.2422517241673368,
              "upperArmL": -1.287734439550731,
              "forearmL": 0.06349870631995436
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.038952009901663,
              "uncertain": false,
              "bbox": [
                597,
                307,
                133,
                124
              ],
              "axis": [
                -0.9125242729726949,
                0.40902255590083836
              ]
            },
            "R": {
              "cost": 34.67313492414723,
              "uncertain": false,
              "bbox": [
                319,
                557,
                202,
                61
              ],
              "axis": [
                -0.9923177755862195,
                -0.12371512541163875
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.2732888696011989,
            "hip": [
              483.89786084493,
              501.67380205790204
            ],
            "fall": 0,
            "sag": 0.9333982005263821
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 59,
          "time": 1.967,
          "sourceFrame": 59,
          "pose": {
            "action": "death",
            "time": 1.967,
            "root": {
              "x": -33.80157098372775,
              "y": 175.2503951827685,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.22939705424226317,
              "head": 0,
              "chain": 0,
              "shoulderR": 0,
              "gauntletL": 0.29428339312323026,
              "upperArmR": -2.2372886166589003,
              "forearmR": -0.7501765594450585,
              "gauntletR": 2.2372207425030863,
              "upperArmL": -1.2857735266558528,
              "forearmL": 0.06550151812404881
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.898605336607895,
              "uncertain": false,
              "bbox": [
                590,
                316,
                132,
                117
              ],
              "axis": [
                -0.8375257272545567,
                0.5463978918212677
              ]
            },
            "R": {
              "cost": 20.898406961646675,
              "uncertain": false,
              "bbox": [
                319,
                540,
                202,
                52
              ],
              "axis": [
                -0.9978215555845402,
                -0.06597077543009475
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.28674631780282894,
            "hip": [
              486.61006172498065,
              498.34816972414654
            ],
            "fall": 0,
            "sag": 0.9031651793104232
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 60,
          "time": 2,
          "sourceFrame": 60,
          "pose": {
            "action": "death",
            "time": 2,
            "root": {
              "x": -37.013200354576114,
              "y": 173.44730513095857,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.2400249822250085,
              "head": -8.292854774614004e-7,
              "chain": 0.000001554910270240126,
              "shoulderR": 0,
              "gauntletL": 0.2970627396130271,
              "upperArmR": -2.2457167193692604,
              "forearmR": -0.7520436113891678,
              "gauntletR": 2.2348549490607823,
              "upperArmL": -1.2904167083124407,
              "forearmL": 0.06644333014971493
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 134.65694277417077,
                "y": 18.62072793578318,
                "angle": -0.002921684026167124,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 20.25888678978837,
              "uncertain": false,
              "bbox": [
                584,
                322,
                137,
                130
              ],
              "axis": [
                -0.9474856153009559,
                0.3197983877347874
              ]
            },
            "R": {
              "cost": 10.81431085846265,
              "uncertain": false,
              "bbox": [
                315,
                519,
                203,
                68
              ],
              "axis": [
                -0.9997660994756873,
                -0.021627444120147384
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.302326278161594,
            "hip": [
              489.4027829170227,
              496.7802653312683
            ],
            "fall": 0.0018600124047760723,
            "sag": 0.8889115030115301
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 61,
          "time": 2.033,
          "sourceFrame": 61,
          "pose": {
            "action": "death",
            "time": 2.033,
            "root": {
              "x": -39.47966015736264,
              "y": 176.13887610164375,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.24085939481151514,
              "head": -0.000028527628598012994,
              "chain": 0.00005348930362127436,
              "shoulderR": 0,
              "gauntletL": 0.29132218598024506,
              "upperArmR": -2.2510947234098135,
              "forearmR": -0.7481873409098685,
              "gauntletR": 2.2397413366304817,
              "upperArmL": -1.3036122127563405,
              "forearmL": 0.06449808062246731
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 132.94721442597643,
                "y": 16.78495058736985,
                "angle": -0.017185075580514762,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 17.373612979696922,
              "uncertain": false,
              "bbox": [
                583,
                326,
                144,
                156
              ],
              "axis": [
                -0.9672169155428993,
                -0.2539516455699395
              ]
            },
            "R": {
              "cost": 3.8563157608088883,
              "uncertain": false,
              "bbox": [
                315,
                518,
                203,
                76
              ],
              "axis": [
                -0.9998753380630181,
                0.015789500731976637
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.3136855707915489,
            "hip": [
              491.5475305716197,
              499.8752871354421
            ],
            "fall": 0.010942514037650328,
            "sag": 0.9170480648676552
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 62,
          "time": 2.067,
          "sourceFrame": 62,
          "pose": {
            "action": "death",
            "time": 2.067,
            "root": {
              "x": -41.18167562484741,
              "y": 178.41833935563386,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.24165055261679985,
              "head": -0.00005479012835850143,
              "chain": 0.00010273149067219018,
              "shoulderR": 0,
              "gauntletL": 0.2782477774682698,
              "upperArmR": -2.2622341463096864,
              "forearmR": -0.7394044849687433,
              "gauntletR": 2.250870337650395,
              "upperArmL": -1.3325563981153952,
              "forearmL": 0.06006767397462642
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 132.12900747417194,
                "y": 15.936740937651393,
                "angle": -0.023845712795084326,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.299889969817174,
              "uncertain": false,
              "bbox": [
                585,
                324,
                151,
                149
              ],
              "axis": [
                -0.9189466000022255,
                -0.3943819802480204
              ]
            },
            "R": {
              "cost": 15.874740512017159,
              "uncertain": false,
              "bbox": [
                312,
                536,
                200,
                80
              ],
              "axis": [
                -0.9999776147732264,
                0.006691035229960542
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.3189933251975727,
            "hip": [
              493.02754402160645,
              507.10386657714844
            ],
            "fall": 0.015186412811107478,
            "sag": 0.9827624234286222
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 63,
          "time": 2.1,
          "sourceFrame": 63,
          "pose": {
            "action": "death",
            "time": 2.1,
            "root": {
              "x": -42.11986722946167,
              "y": 178.639403846436,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.24286599407556506,
              "head": -0.00009513673279884072,
              "chain": 0.00017838137399782636,
              "shoulderR": 0,
              "gauntletL": 0.27452834315670105,
              "upperArmR": -2.2663934832588493,
              "forearmR": -0.7369059202565373,
              "gauntletR": 2.2540363384839344,
              "upperArmL": -1.3417808700830447,
              "forearmL": 0.058807302885174106
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 131.17768456014232,
                "y": 14.92777649847153,
                "angle": -0.031464626328870995,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 9.036938314414275,
              "uncertain": false,
              "bbox": [
                587,
                318,
                145,
                139
              ],
              "axis": [
                -0.8678373179243254,
                -0.49684845739713585
              ]
            },
            "R": {
              "cost": 20.8171613927185,
              "uncertain": false,
              "bbox": [
                313,
                554,
                202,
                87
              ],
              "axis": [
                -0.9999344880045851,
                -0.011446383665075993
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.32506891642902525,
            "hip": [
              493.84336280822754,
              512.7724342346191
            ],
            "fall": 0.020044247632162143,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 64,
          "time": 2.133,
          "sourceFrame": 64,
          "pose": {
            "action": "death",
            "time": 2.133,
            "root": {
              "x": -42.43769388198852,
              "y": 177.07991259247368,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.2469648426348664,
              "head": -0.00023119809576320057,
              "chain": 0.000433496429556001,
              "shoulderR": 0,
              "gauntletL": 0.2733495060281733,
              "upperArmR": -2.2714253697523854,
              "forearmR": -0.736114025413384,
              "gauntletR": 2.2550397704628025,
              "upperArmL": -1.3484180999488853,
              "forearmL": 0.058407841001589134
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 128.90092030052466,
                "y": 11.382559480539385,
                "angle": -0.04919175147797157,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 13.461701019533644,
              "uncertain": false,
              "bbox": [
                584,
                308,
                142,
                137
              ],
              "axis": [
                -0.846847363925034,
                -0.5318360106397659
              ]
            },
            "R": {
              "cost": 2.95551026938301,
              "uncertain": false,
              "bbox": [
                310,
                555,
                202,
                89
              ],
              "axis": [
                -0.9994566157833141,
                -0.03296169241657349
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.3392302724197453,
            "hip": [
              494.1197338104248,
              513.1829605102539
            ],
            "fall": 0.03136718323206483,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 65,
          "time": 2.167,
          "sourceFrame": 65,
          "pose": {
            "action": "death",
            "time": 2.167,
            "root": {
              "x": -42.349098205566406,
              "y": 189.7360828399658,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.255658513003951,
              "head": -0.0005197846640315686,
              "chain": 0.000974596245059191,
              "shoulderR": 0,
              "gauntletL": 0.2708491888620259,
              "upperArmR": -2.3820980164424364,
              "forearmR": -0.634434414021612,
              "gauntletR": 2.257168052768398,
              "upperArmL": -1.3624956848566077,
              "forearmL": 0.0575605811210016
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 125.56597757422429,
                "y": 5.963244753020945,
                "angle": -0.07400878940060672,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.10000000000000014,
              "forearmDelta": 0.09999999999999984,
              "bottom": 1173.5411494494033
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 10.974661572718393,
              "uncertain": false,
              "bbox": [
                583,
                296,
                143,
                141
              ],
              "axis": [
                -0.8476620469631315,
                -0.5305365719140138
              ]
            },
            "R": {
              "cost": 9.942769495072215,
              "uncertain": false,
              "bbox": [
                307,
                548,
                202,
                84
              ],
              "axis": [
                -0.9996834917158274,
                -0.025157829613289922
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.3591436282077733,
            "hip": [
              494.0426940917969,
              510.94441986083984
            ],
            "fall": 0.047289221016691266,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 66,
          "time": 2.2,
          "sourceFrame": 66,
          "pose": {
            "action": "death",
            "time": 2.2,
            "root": {
              "x": -41.36965217590332,
              "y": 187.61336193084716,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.266831780648067,
              "head": -0.000890681515288531,
              "chain": 0.0016700278411659955,
              "shoulderR": 0,
              "gauntletL": 0.2676357345088578,
              "upperArmR": -2.3958147014415694,
              "forearmR": -0.607275746068763,
              "gauntletR": 2.2349033609654065,
              "upperArmL": -1.3805884600918055,
              "forearmL": 0.05647166688707883
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 122.30714410255996,
                "y": 0.5318589833616443,
                "angle": -0.09711939314446094,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.10000000000000014,
              "forearmDelta": 0.12499999999999983,
              "bottom": 1173.8406473619045
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 4.022661590778065,
              "uncertain": false,
              "bbox": [
                583,
                293,
                140,
                154
              ],
              "axis": [
                -0.8117812044165524,
                -0.5839617077822923
              ]
            },
            "R": {
              "cost": 6.755646753237871,
              "uncertain": false,
              "bbox": [
                306,
                543,
                202,
                79
              ],
              "axis": [
                -0.9996007474294284,
                -0.028255012626578948
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.37782181676751725,
            "hip": [
              493.19100189208984,
              509.098575592041
            ],
            "fall": 0.06222366135724982,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 67,
          "time": 2.233,
          "sourceFrame": 67,
          "pose": {
            "action": "death",
            "time": 2.233,
            "root": {
              "x": -40.093732464313504,
              "y": 184.59162938594818,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.28802236793091,
              "head": -0.0015941034997812456,
              "chain": 0.0029889440620898353,
              "shoulderR": 0,
              "gauntletL": 0.2660359328996805,
              "upperArmR": -2.468271515883779,
              "forearmR": -0.60620106440688,
              "gauntletR": 2.286265119986772,
              "upperArmL": -1.405223888396901,
              "forearmL": 0.05592955657455234
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 117.38341662454485,
                "y": -7.650004621109588,
                "angle": -0.13023569979818883,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.15000000000000013,
              "forearmDelta": 0.12499999999999983,
              "bottom": 1173.6287857743844
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 9.103525250667502,
              "uncertain": false,
              "bbox": [
                566,
                287,
                151,
                167
              ],
              "axis": [
                -0.754381335510316,
                -0.6564364406655622
              ]
            },
            "R": {
              "cost": 10.06383665044947,
              "uncertain": false,
              "bbox": [
                299,
                536,
                203,
                73
              ],
              "axis": [
                -0.9984758070189084,
                -0.05519114782226859
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.40490440632447106,
            "hip": [
              492.0815064907074,
              506.47098207473755
            ],
            "fall": 0.08387797310768785,
            "sag": 0.9770089279521595
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 68,
          "time": 2.267,
          "sourceFrame": 68,
          "pose": {
            "action": "death",
            "time": 2.267,
            "root": {
              "x": -41.28415420055389,
              "y": 179.6428997516632,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.35102240346375113,
              "head": -0.003685390986348585,
              "chain": 0.006910108099403597,
              "shoulderR": 0,
              "gauntletL": 0.25556486112350596,
              "upperArmR": -2.664559301219226,
              "forearmR": -0.5241670242149209,
              "gauntletR": 2.3451781479352167,
              "upperArmL": -1.490771205664295,
              "forearmL": 0.05238131911779176
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 106.38584763076,
                "y": -24.376547254679508,
                "angle": -0.19806633489798298,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.275,
              "forearmDelta": 0.19999999999999982,
              "bottom": 1173.2021254070835
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 7.977646144595116,
              "uncertain": false,
              "bbox": [
                576,
                309,
                150,
                140
              ],
              "axis": [
                -0.8759211064091587,
                -0.4824543660772026
              ]
            },
            "R": {
              "cost": 9.850186167497343,
              "uncertain": false,
              "bbox": [
                297,
                530,
                203,
                64
              ],
              "axis": [
                -0.9980577333191277,
                -0.06229575396353054
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.46214797248332007,
            "hip": [
              493.1166558265686,
              502.16773891448975
            ],
            "fall": 0.12964796953671343,
            "sag": 0.9378885355862704
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 69,
          "time": 2.3,
          "sourceFrame": 69,
          "pose": {
            "action": "death",
            "time": 2.3,
            "root": {
              "x": -46.013470470905304,
              "y": 175.79103047847747,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.47988204030597026,
              "head": -0.007962889304762499,
              "chain": 0.014930417446429686,
              "shoulderR": 0,
              "gauntletL": 0.22445732498351534,
              "upperArmR": -3.018040245413227,
              "forearmR": -0.22827024648683936,
              "gauntletR": 2.296657036147395,
              "upperArmL": -1.6866144709648803,
              "forearmL": 0.04184018949144308,
              "thighL": -1.5224743877196667,
              "shinL": 1.6641836387017352,
              "footL": -0.14170925098206852,
              "thighR": 1.2043664711902171,
              "shinR": -1.9539348275402653,
              "footR": 0.7495683563500477
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 90.00815741953602,
                "y": -46.39097201586253,
                "angle": -0.28789913771308534,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.4750000000000001,
              "forearmDelta": 0.47499999999999987,
              "bottom": 1172.8739421925295
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.5442683831066462,
            "hip": [
              497.22910475730896,
              498.8182873725891
            ],
            "fall": 0.1953086394284112,
            "sag": 0.9074389761144465
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 70,
          "time": 2.333,
          "sourceFrame": 70,
          "pose": {
            "action": "death",
            "time": 2.333,
            "root": {
              "x": -51.81342000961303,
              "y": 173.05540284834888,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.616359488684026,
              "head": -0.012493261035154388,
              "chain": 0.02342486444091448,
              "shoulderR": 0,
              "gauntletL": 0.1850957300049525,
              "upperArmR": -3.410672007121091,
              "forearmR": 0.07317127230102871,
              "gauntletR": 2.280161819959267,
              "upperArmL": -1.907848951905965,
              "forearmL": 0.028502081545456637,
              "thighL": -1.500406549050174,
              "shinL": 1.6488225563980705,
              "footL": -0.14511732623930562,
              "thighR": 1.1897946599283111,
              "shinR": -1.9314518770367557,
              "footR": 0.7416572171084442
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 76.81846063726567,
                "y": -61.76721244694204,
                "angle": -0.35347020463796236,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.7000000000000001,
              "forearmDelta": 0.75,
              "bottom": 1173.3295915392557
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.6125760537293978,
            "hip": [
              502.27253913879395,
              498.88040924072266
            ],
            "fall": 0.24992511513508933,
            "sag": 0.9080037203702059
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 71,
          "time": 2.367,
          "sourceFrame": 71,
          "pose": {
            "action": "death",
            "time": 2.367,
            "root": {
              "x": -56.7492757320404,
              "y": 169.28956336883311,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.7036403963256657,
              "head": -0.015390552575125834,
              "chain": 0.028857286078360935,
              "shoulderR": 0,
              "gauntletL": 0.1539451307435704,
              "upperArmR": -3.647608306149408,
              "forearmR": 0.2690969780828121,
              "gauntletR": 2.2566773637127984,
              "upperArmL": -2.062206215508096,
              "forearmL": 0.01794635950836021,
              "thighL": -1.4697381736201516,
              "shinL": 1.6274747730398604,
              "footL": -0.14985363653448688,
              "thighR": 1.169543751573912,
              "shinR": -1.9002066075229158,
              "footR": 0.7306628559490034
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 69.87489711704444,
                "y": -69.10016155369954,
                "angle": -0.3861530880884706,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.8250000000000003,
              "forearmDelta": 0.925,
              "bottom": 1173.7221715963128
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 34.013469684104166,
              "uncertain": false,
              "bbox": [
                490,
                308,
                234,
                155
              ],
              "axis": [
                -0.9337200086495192,
                -0.3580041137299149
              ]
            },
            "R": {
              "cost": 27.559084872647773,
              "uncertain": false,
              "bbox": [
                285,
                509,
                202,
                55
              ],
              "axis": [
                -0.9932574239895602,
                -0.11592967562114137
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.6513117649337637,
            "hip": [
              506.5645875930786,
              502.2836961746216
            ],
            "fall": 0.2808968641449215,
            "sag": 0.9389426924965598
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 72,
          "time": 2.4,
          "sourceFrame": 72,
          "pose": {
            "action": "death",
            "time": 2.4,
            "root": {
              "x": -61.39850664138794,
              "y": 165.05475781309048,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.7818147195682111,
              "head": -0.017985550857036056,
              "chain": 0.033722907856942604,
              "shoulderR": 0,
              "gauntletL": 0.12221238892102293,
              "upperArmR": -3.900898780861221,
              "forearmR": 0.4404137435631843,
              "gauntletR": 2.283688430086036,
              "upperArmL": -2.20871041800052,
              "forearmL": 0.007193372082882288,
              "thighL": -1.4348243336065103,
              "shinL": 1.6031717872323767,
              "footL": -0.15524560065329834,
              "thighR": 1.1464894826567442,
              "shinR": -1.8646360131991815,
              "footR": 0.7181465305424368
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 64.47505962356371,
                "y": -74.4847594761809,
                "angle": -0.41083201630183047,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.9750000000000009,
              "forearmDelta": 1.0749999999999997,
              "bottom": 1173.0058183101905
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.2668372164492965,
              "uncertain": false,
              "bbox": [
                494,
                294,
                236,
                174
              ],
              "axis": [
                -0.8855407535439905,
                -0.4645617007596963
              ]
            },
            "R": {
              "cost": 10.164766242867076,
              "uncertain": false,
              "bbox": [
                279,
                499,
                203,
                57
              ],
              "axis": [
                -0.9939545723803822,
                -0.10979211285029347
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.6839008622153917,
            "hip": [
              510.6073970794678,
              507.4882183074951
            ],
            "fall": 0.3069539910203878,
            "sag": 0.9862565300681374
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 73,
          "time": 2.433,
          "sourceFrame": 73,
          "pose": {
            "action": "death",
            "time": 2.433,
            "root": {
              "x": -66.46024451255798,
              "y": 133.01098471427633,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 0.9052659424449268,
              "head": -0.022083516761657318,
              "chain": 0.04140659392810747,
              "shoulderR": 0,
              "gauntletL": 0.08402077944083919,
              "upperArmR": -4.011465861068188,
              "forearmR": 0.5969149879827382,
              "gauntletR": 2.142239218117526,
              "upperArmL": -2.4143993522837306,
              "forearmL": -0.00574827345142781,
              "thighL": -1.3688514528285185,
              "shinL": 1.5572490819498896,
              "footL": -0.16543420797436567,
              "thighR": 1.1029263416759236,
              "shinR": -1.7974221353328352,
              "footR": 0.6944957936569114
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 57.3598488905609,
                "y": -81.19108959445066,
                "angle": -0.4424753301829901,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.9250000000000004,
              "forearmDelta": 1.4749999999999992,
              "bottom": 1196.863508330752
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            },
            "R": {
              "uncertain": true,
              "reason": "glove component occluded; last visible location retained for review"
            }
          },
          "sourceObservation": {
            "tilt": 0.7324948197871841,
            "hip": [
              515.0089082717896,
              513.262619972229
            ],
            "fall": 0.345808056442539,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices",
          "continuityCorrection": "world-angle midpoint of #72/#74; native timestamp unchanged"
        },
        {
          "index": 74,
          "time": 2.467,
          "sourceFrame": 74,
          "pose": {
            "action": "death",
            "time": 2.467,
            "root": {
              "x": -71.60560331344604,
              "y": 77.30968189687303,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 1.0985736339284622,
              "head": -0.028500369590986303,
              "chain": 0.05343819298309931,
              "shoulderR": 0,
              "gauntletL": 0.02842509673777993,
              "upperArmR": -4.191889409881974,
              "forearmR": 0.7534162324022922,
              "gauntletR": 2.0135206358340962,
              "upperArmL": -2.727420817860853,
              "forearmL": -0.024587479983278815,
              "thighL": -1.2458627677697507,
              "shinL": 1.4716385542538104,
              "footL": -0.1844281249023684,
              "thighR": 1.0217145867384585,
              "shinR": -1.6721199451146962,
              "footR": 0.6504053583762373
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 49.37308749514034,
                "y": -88.2352563024192,
                "angle": -0.47694022789453894,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.8750000000000003,
              "forearmDelta": 1.3249999999999988,
              "bottom": 1237.9541601476888
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 226.7985309599006,
              "uncertain": true,
              "bbox": [
                371,
                244,
                108,
                31
              ],
              "axis": [
                -0.9981924367340677,
                -0.06009874580142549
              ]
            },
            "R": {
              "cost": 11.446985732658234,
              "uncertain": false,
              "bbox": [
                270,
                492,
                202,
                60
              ],
              "axis": [
                -0.9979338623689112,
                -0.06424956293599866
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.8039622957070991,
            "hip": [
              519.48313331604,
              518.6706733703613
            ],
            "fall": 0.40295100432543074,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 75,
          "time": 2.5,
          "sourceFrame": 75,
          "pose": {
            "action": "death",
            "time": 2.5,
            "root": {
              "x": -75.6143218755722,
              "y": 17.074286093782803,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 1.358817990607193,
              "head": -0.037139186410197284,
              "chain": 0.0696359745191199,
              "shoulderR": 0,
              "gauntletL": -0.046421706139718744,
              "upperArmR": -4.436374271165507,
              "forearmR": 0.7036952707790411,
              "gauntletR": 2.102230603653899,
              "upperArmL": -3.148832243917277,
              "forearmL": -0.049950139619803435,
              "thighL": -1.053547891189674,
              "shinL": 1.3377711333609075,
              "footL": -0.21412852204081778,
              "thighR": 0.8947254363122454,
              "shinR": -1.476187488112654,
              "footR": 0.5814620518004083
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 44.232259398601514,
                "y": -92.51902824226136,
                "angle": -0.4985961764563184,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.8000000000000002,
              "forearmDelta": 1.2249999999999996,
              "bottom": 1212.2766279125588
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.610907119202905,
              "uncertain": false,
              "bbox": [
                352,
                256,
                146,
                23
              ],
              "axis": [
                -0.9988842281471342,
                -0.04722603899231936
              ]
            },
            "R": {
              "cost": 13.109789838236253,
              "uncertain": false,
              "bbox": [
                258,
                483,
                204,
                67
              ],
              "axis": [
                -0.997736103563021,
                -0.06725078175665108
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.8955004496721728,
            "hip": [
              522.9689755439758,
              522.482768535614
            ],
            "fall": 0.47614177948564235,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 76,
          "time": 2.533,
          "sourceFrame": 76,
          "pose": {
            "action": "death",
            "time": 2.533,
            "root": {
              "x": -77.82304196357727,
              "y": -17.261734349610265,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 1.6292119808614516,
              "head": -0.04611492052652121,
              "chain": 0.08646547598722727,
              "shoulderR": 0,
              "gauntletL": -0.12418756414371979,
              "upperArmR": -4.693319169301862,
              "forearmR": 0.605935211680503,
              "gauntletR": 2.243425285596737,
              "upperArmL": -3.5866788834538275,
              "forearmL": -0.07630195308504817,
              "thighL": -0.8306169639476124,
              "shinL": 1.1825923515741952,
              "footL": -0.24855714863110168,
              "thighR": 0.7475199285656329,
              "shinR": -1.2490630706311325,
              "footR": 0.5015431420654994
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 45.43558745270644,
                "y": -91.53314231383047,
                "angle": -0.4935618911343948,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.7250000000000001,
              "forearmDelta": 1.0749999999999997,
              "bottom": 1181.7880419461585
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 30.422890484219707,
              "uncertain": false,
              "bbox": [
                323,
                268,
                142,
                21
              ],
              "axis": [
                -0.9934816884190973,
                0.11399181889916206
              ]
            },
            "R": {
              "cost": 10.870730500366829,
              "uncertain": false,
              "bbox": [
                249,
                479,
                203,
                73
              ],
              "axis": [
                -0.998795717865553,
                -0.04906234781820663
              ]
            }
          },
          "sourceObservation": {
            "tilt": 0.9892940812171594,
            "hip": [
              524.8896017074585,
              525.1006937026978
            ],
            "fall": 0.5511359573285571,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 77,
          "time": 2.567,
          "sourceFrame": 77,
          "pose": {
            "action": "death",
            "time": 2.567,
            "root": {
              "x": -80.03298490047455,
              "y": -43.36735724847213,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 1.844683876849758,
              "head": -0.05326751458422433,
              "chain": 0.09987658984542062,
              "shoulderR": 0,
              "gauntletL": -0.18615771685134108,
              "upperArmR": -4.78283982857328,
              "forearmR": 0.3975642401281049,
              "gauntletR": 2.3711745852729402,
              "upperArmL": -3.9355906528475755,
              "forearmL": -0.09730121865580754,
              "thighL": -0.6401028983363874,
              "shinL": 1.0499784474357043,
              "footL": -0.277979435194346,
              "thighR": 0.6217198876824741,
              "shinR": -1.0549652991406733,
              "footR": 0.43324541145819917
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 51.20701082064056,
                "y": -86.66070438775387,
                "angle": -0.4691179639891514,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.55,
              "forearmDelta": 0.8250000000000001,
              "bottom": 1173.9629050304718
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 114.40392520361118,
              "uncertain": true,
              "bbox": [
                437,
                259,
                159,
                139
              ],
              "axis": [
                -0.8035331190524556,
                -0.5952600495462735
              ]
            },
            "R": {
              "cost": 5.162516930262359,
              "uncertain": false,
              "bbox": [
                245,
                480,
                204,
                79
              ],
              "axis": [
                -0.9988586006563571,
                -0.04776500701166037
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.065989492391405,
            "hip": [
              526.811291217804,
              527.4479441642761
            ],
            "fall": 0.6124589833228979,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 78,
          "time": 2.6,
          "sourceFrame": 78,
          "pose": {
            "action": "death",
            "time": 2.6,
            "root": {
              "x": -83.52836246490477,
              "y": -51.006540083487664,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.0134246491385897,
              "head": -0.058868868021198,
              "chain": 0.11037912753974624,
              "shoulderR": 0,
              "gauntletL": -0.23468790394965433,
              "upperArmR": -4.8649917642216876,
              "forearmR": 0.20516484624271036,
              "gauntletR": 2.5124837199247305,
              "upperArmL": -4.2088311195827774,
              "forearmL": -0.11374620454900519,
              "thighL": -0.48425567100323175,
              "shinL": 0.9414955950043038,
              "footL": -0.3020479036718411,
              "thighR": 0.5188110157987239,
              "shinR": -0.8961864739590106,
              "footR": 0.3773754581602868
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 58.86690797506873,
                "y": -79.8058220967531,
                "angle": -0.43585087390850774,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.42500000000000004,
              "forearmDelta": 0.6,
              "bottom": 1172.6834727783657
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 36.87860145687748,
              "uncertain": false,
              "bbox": [
                478,
                316,
                95,
                92
              ],
              "axis": [
                -0.7203191603712203,
                -0.693642780689095
              ]
            },
            "R": {
              "cost": 20.75038456341463,
              "uncertain": false,
              "bbox": [
                263,
                492,
                204,
                78
              ],
              "axis": [
                -0.999344162143229,
                -0.03621112522758595
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.129220918619765,
            "hip": [
              529.8507499694824,
              527.9033870697021
            ],
            "fall": 0.6630166677383516,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 79,
          "time": 2.633,
          "sourceFrame": 79,
          "pose": {
            "action": "death",
            "time": 2.633,
            "root": {
              "x": -86.71083054542541,
              "y": -54.69437797427315,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.1754124449032775,
              "head": -0.06424605626234944,
              "chain": 0.1204613554919052,
              "shoulderR": 0,
              "gauntletL": -0.28127592135334156,
              "upperArmR": -4.863853515231315,
              "forearmR": 0.06146078173871772,
              "gauntletR": 2.527139670151961,
              "upperArmL": -4.47113655009478,
              "forearmL": -0.12953306495083305,
              "thighL": -0.3297167507043204,
              "shinL": 0.8339234349307947,
              "footL": -0.3259143220573876,
              "thighR": 0.4167660437948467,
              "shinR": -0.7387405660029471,
              "footR": 0.32197452220810047
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "feet": {
              "L": {
                "x": 69.07419312848413,
                "y": -69.91553544835529,
                "angle": -0.38985135159942913,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.225,
              "forearmDelta": 0.42499999999999993,
              "bottom": 1172.7993715754085
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 12.113359845298627,
              "uncertain": false,
              "bbox": [
                473,
                312,
                82,
                103
              ],
              "axis": [
                0.6149798672294965,
                0.7885428098095822
              ]
            },
            "R": {
              "cost": 24.872627949042204,
              "uncertain": false,
              "bbox": [
                285,
                493,
                203,
                83
              ],
              "axis": [
                -0.9990313288113796,
                -0.044004591276016046
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.1946983790186814,
            "hip": [
              532.6181135177612,
              525.6434559822083
            ],
            "fall": 0.7153702042095728,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 80,
          "time": 2.667,
          "sourceFrame": 80,
          "pose": {
            "action": "death",
            "time": 2.667,
            "root": {
              "x": -87.78095712661742,
              "y": -47.499198259389374,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.3168359140035966,
              "head": -0.0689406112532314,
              "chain": 0.1292636460998089,
              "shoulderR": 0,
              "gauntletL": -0.321949596852368,
              "upperArmR": -4.887469796423262,
              "forearmR": -0.061216297138171005,
              "gauntletR": 2.561761303375191,
              "upperArmL": -4.700142345079163,
              "forearmL": -0.14331578576439474,
              "thighL": -0.1910724738383962,
              "shinL": 0.7374152911217806,
              "footL": -0.34732603059038025,
              "thighR": 0.32521660547914055,
              "shinR": -0.597488291094818,
              "footR": 0.2722716856156776
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 80.65393503812709,
                "y": -57.50294467647939,
                "angle": -0.3349091533740006,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -0.07500000000000015,
              "forearmDelta": 0.2749999999999998,
              "bottom": 1172.9783457270996
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 22.36502996675014,
              "uncertain": false,
              "bbox": [
                462,
                311,
                63,
                73
              ],
              "axis": [
                0.568278863679607,
                0.8228360305036567
              ]
            },
            "R": {
              "cost": 216.22091369668968,
              "uncertain": true,
              "bbox": [
                381,
                282,
                60,
                104
              ],
              "axis": [
                0.47764789045092654,
                0.8785513603357402
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.2584852238522453,
            "hip": [
              533.5486583709717,
              523.95299243927
            ],
            "fall": 0.7663719823334137,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 81,
          "time": 2.7,
          "sourceFrame": 81,
          "pose": {
            "action": "death",
            "time": 2.7,
            "root": {
              "x": -86.22657799720764,
              "y": -37.8508850482541,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.405376927990603,
              "head": -0.0718797320494806,
              "chain": 0.13477449759277613,
              "shoulderR": 0,
              "gauntletL": -0.34741417139697717,
              "upperArmR": -4.921165769440893,
              "forearmR": -0.14411023152743985,
              "gauntletR": 2.608436874841314,
              "upperArmL": -4.843516039882497,
              "forearmL": -0.15194473599518687,
              "thighL": -0.10252672279991715,
              "shinL": 0.6757799588306216,
              "footL": -0.3610007083767868,
              "thighR": 0.2667481713247736,
              "shinR": -0.5072769311284118,
              "footR": 0.2405287598036382
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 89.49242880300551,
                "y": -47.03193471290058,
                "angle": -0.29056149093456113,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": -1.734723475976807e-16,
              "forearmDelta": 0.17499999999999982,
              "bottom": 1173.9288644425335
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 18.247621690219706,
              "uncertain": false,
              "bbox": [
                455,
                332,
                55,
                44
              ],
              "axis": [
                -0.7785450380051588,
                -0.6275887377873711
              ]
            },
            "R": {
              "cost": 13.855761186410412,
              "uncertain": false,
              "bbox": [
                359,
                292,
                78,
                96
              ],
              "axis": [
                0.6745565045129437,
                0.7382232197779198
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.3038117508632907,
            "hip": [
              532.197024345398,
              524.0419507026672
            ],
            "fall": 0.8026135221018961,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 82,
          "time": 2.733,
          "sourceFrame": 82,
          "pose": {
            "action": "death",
            "time": 2.733,
            "root": {
              "x": -83.16421890258789,
              "y": -28.51095692856154,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.4692643814052317,
              "head": -0.07400047739104505,
              "chain": 0.13875089510820945,
              "shoulderR": 0,
              "gauntletL": -0.3657883321015385,
              "upperArmR": -4.9495961894216345,
              "forearmR": -0.18176721758845832,
              "gauntletR": 2.6240770510706097,
              "upperArmL": -4.946968438213686,
              "forearmL": -0.1581710217701353,
              "thighL": -0.03777869767789688,
              "shinL": 0.6307098566880831,
              "footL": -0.3710001535276334,
              "thighR": 0.22399382570036297,
              "shinR": -0.4413109493292602,
              "footR": 0.21731712362889744
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 96.88691138270593,
                "y": -37.49140675148669,
                "angle": -0.25149630599333916,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.04999999999999983,
              "forearmDelta": 0.12499999999999983,
              "bottom": 1173.8084209120682
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.369256705867697,
              "uncertain": false,
              "bbox": [
                455,
                344,
                45,
                36
              ],
              "axis": [
                -0.9290180578106317,
                -0.3700343879449067
              ]
            },
            "R": {
              "cost": 10.356953965087625,
              "uncertain": false,
              "bbox": [
                350,
                293,
                77,
                102
              ],
              "axis": [
                0.6414283815972883,
                0.767182919049612
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.340855316465126,
            "hip": [
              529.5341033935547,
              521.0087013244629
            ],
            "fall": 0.8322322893989835,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 83,
          "time": 2.767,
          "sourceFrame": 83,
          "pose": {
            "action": "death",
            "time": 2.767,
            "root": {
              "x": -80.77198127508163,
              "y": -15.967619212610003,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.5386493295503803,
              "head": -0.07630371218424499,
              "chain": 0.14306946034545934,
              "shoulderR": 0,
              "gauntletL": -0.38574358339982595,
              "upperArmR": -4.984775521708495,
              "forearmR": -0.21836209128685258,
              "gauntletR": 2.641063059412621,
              "upperArmL": -5.059322882005887,
              "forearmL": -0.16493307742491314,
              "thighL": 0.03340757300666408,
              "shinL": 0.581158191060394,
              "footL": -0.3819938974736784,
              "thighR": 0.1769881847588064,
              "shinR": -0.3687856139622332,
              "footR": 0.1917974292034269
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 106.33626019441488,
                "y": -24.44877797085269,
                "angle": -0.19835627387021706,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.09999999999999984,
              "forearmDelta": 0.07499999999999983,
              "bottom": 1173.8050083759256
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 36.449997295096445,
              "uncertain": false,
              "bbox": [
                464,
                354,
                88,
                70
              ],
              "axis": [
                -0.8811194072260345,
                -0.47289384666079304
              ]
            },
            "R": {
              "cost": 19.42303368895611,
              "uncertain": false,
              "bbox": [
                334,
                290,
                80,
                81
              ],
              "axis": [
                -0.7706070189737867,
                -0.6373106168175248
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.3882794166396242,
            "hip": [
              527.4538967609406,
              512.8754954338074
            ],
            "fall": 0.8701509768827993,
            "sag": 1
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 84,
          "time": 2.8,
          "sourceFrame": 84,
          "pose": {
            "action": "death",
            "time": 2.8,
            "root": {
              "x": -80.0716280221939,
              "y": -8.585317796015204,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.583779731879365,
              "head": -0.07780181682587103,
              "chain": 0.14587840654850817,
              "shoulderR": 0,
              "gauntletL": -0.3924805968869838,
              "upperArmR": -5.035238203616098,
              "forearmR": -0.23883643960043566,
              "gauntletR": 2.671797638525785,
              "upperArmL": -5.118960045857608,
              "forearmL": -0.16721598829715312,
              "thighL": 0.0802475902437838,
              "shinL": 0.5485535771396322,
              "footL": -0.3892276962242135,
              "thighR": 0.14605883545069775,
              "shinR": -0.3210645024887506,
              "footR": 0.1750056670380531
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 113.81897355681946,
                "y": -13.291922998356767,
                "angle": -0.1530554143042781,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.09999999999999984,
              "forearmDelta": 0.04999999999999983,
              "bottom": 1168.1565785470048
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 18.140003436132222,
              "uncertain": false,
              "bbox": [
                472,
                355,
                90,
                79
              ],
              "axis": [
                -0.776212382331654,
                -0.630471519987238
              ]
            },
            "R": {
              "cost": 23.95140386092047,
              "uncertain": false,
              "bbox": [
                295,
                294,
                107,
                51
              ],
              "axis": [
                -0.9232864360077032,
                -0.3841121673212048
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.4268268509502233,
            "hip": [
              526.8448939323425,
              505.48747158050537
            ],
            "fall": 0.900972186131858,
            "sag": 0.9680679234591397
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 85,
          "time": 2.833,
          "sourceFrame": 85,
          "pose": {
            "action": "death",
            "time": 2.833,
            "root": {
              "x": -79.99041522741317,
              "y": -7.059777981985576,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.595754070834972,
              "head": -0.07819930525593267,
              "chain": 0.14662369735487377,
              "shoulderR": 0,
              "gauntletL": -0.3908745439123926,
              "upperArmR": -5.070941367518409,
              "forearmR": -0.2649153206753795,
              "gauntletR": 2.7204305583113424,
              "upperArmL": -5.12747608277186,
              "forearmL": -0.1666717596409275,
              "thighL": 0.09275665775430086,
              "shinL": 0.5398462080832875,
              "footL": -0.39115955027264093,
              "thighR": 0.13779886157850862,
              "shinR": -0.30832013046863027,
              "footR": 0.17052126889012187
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 116.11345965909658,
                "y": -9.69493027814633,
                "angle": -0.13846857249651814,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.07499999999999983,
              "forearmDelta": 0.024999999999999828,
              "bottom": 1164.637647480603
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 13.82735514668932,
              "uncertain": false,
              "bbox": [
                507,
                366,
                51,
                54
              ],
              "axis": [
                0.6566242095965342,
                0.7542179044359308
              ]
            },
            "R": {
              "cost": 22.11861791104612,
              "uncertain": false,
              "bbox": [
                269,
                306,
                117,
                36
              ],
              "axis": [
                -0.9781898402506997,
                -0.20771287016049514
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.4389689818385978,
            "hip": [
              526.7742741107941,
              502.6460337638855
            ],
            "fall": 0.9106806184447487,
            "sag": 0.9422366705807772
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 86,
          "time": 2.867,
          "sourceFrame": 86,
          "pose": {
            "action": "death",
            "time": 2.867,
            "root": {
              "x": -78.20162830352783,
              "y": -6.321190569909902,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.60136723267731,
              "head": -0.07838563427974474,
              "chain": 0.14697306427452136,
              "shoulderR": 0,
              "gauntletL": -0.3894820411630864,
              "upperArmR": -5.100452377199786,
              "forearmR": -0.2658507473934272,
              "gauntletR": 2.74424525310208,
              "upperArmL": -5.130090778700117,
              "forearmL": -0.16619989481950848,
              "thighL": 0.09863347853394244,
              "shinL": 0.535755443734681,
              "footL": -0.39206714470407933,
              "thighR": 0.13391828566423158,
              "shinR": -0.3023327624854968,
              "footR": 0.1684144768212653
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 117.25613712933676,
                "y": -7.8567578697359295,
                "angle": -0.13106616551729156,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.04999999999999983,
              "forearmDelta": 0.024999999999999828,
              "bottom": 1160.72127689208
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 8.42445001723091,
              "uncertain": false,
              "bbox": [
                495,
                363,
                66,
                50
              ],
              "axis": [
                -0.9066530106217221,
                -0.4218771365345216
              ]
            },
            "R": {
              "cost": 16.985851423299838,
              "uncertain": false,
              "bbox": [
                259,
                319,
                115,
                31
              ],
              "axis": [
                -0.9818338234934447,
                -0.18974283397336394
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.4450894140028403,
            "hip": [
              525.218807220459,
              500.95415687561035
            ],
            "fall": 0.9155743065410513,
            "sag": 0.9268559715964577
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 87,
          "time": 2.9,
          "sourceFrame": 87,
          "pose": {
            "action": "death",
            "time": 2.9,
            "root": {
              "x": -73.74620084762573,
              "y": -4.4634273461784915,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6155622965857166,
              "head": -0.07885683972068767,
              "chain": 0.1478565744762894,
              "shoulderR": 0,
              "gauntletL": -0.38639512685526256,
              "upperArmR": -5.112204178948198,
              "forearmR": -0.26792441088982033,
              "gauntletR": 2.741617656415876,
              "upperArmL": -5.137638812765095,
              "forearmL": -0.1651538600671021,
              "thighL": 0.11353533689065198,
              "shinL": 0.5253824898571715,
              "footL": -0.3943685325070708,
              "thighR": 0.12407830673934406,
              "shinR": -0.28715058951142214,
              "footR": 0.16307228277207841
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 120.4055779935523,
                "y": -2.616707919593182,
                "angle": -0.1101476196551085,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.04999999999999983,
              "forearmDelta": 0.024999999999999828,
              "bottom": 1158.447170148472
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.445384813429289,
              "uncertain": false,
              "bbox": [
                496,
                357,
                65,
                46
              ],
              "axis": [
                -0.9261385965848606,
                -0.3771833770406974
              ]
            },
            "R": {
              "cost": 19.482217514385358,
              "uncertain": false,
              "bbox": [
                258,
                335,
                115,
                36
              ],
              "axis": [
                -0.9706858644899239,
                -0.24035172659968326
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.462253246963509,
            "hip": [
              521.3445224761963,
              496.920108795166
            ],
            "fall": 0.9292979199710429,
            "sag": 0.890182807228782
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 88,
          "time": 2.933,
          "sourceFrame": 88,
          "pose": {
            "action": "death",
            "time": 2.933,
            "root": {
              "x": -68.36597280502319,
              "y": -2.0818612444032283,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.632739905126585,
              "head": -0.07942705079258373,
              "chain": 0.1489257202360945,
              "shoulderR": 0,
              "gauntletL": -0.3814010005645021,
              "upperArmR": -5.125428985897673,
              "forearmR": -0.2712792618357246,
              "gauntletR": 2.737366631481742,
              "upperArmL": -5.144062605946591,
              "forearmL": -0.16346154562714155,
              "thighL": 0.1316557326243779,
              "shinL": 0.5127691617279635,
              "footL": -0.397166979299997,
              "thighR": 0.11211306670938481,
              "shinR": -0.26868933616953683,
              "footR": 0.15657626946015224
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 125.05034771043967,
                "y": 5.112332724695079,
                "angle": -0.07773600039644035,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.04999999999999983,
              "forearmDelta": 0.024999999999999828,
              "bottom": 1155.9052661858923
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 1.6944052528441884,
              "uncertain": false,
              "bbox": [
                495,
                355,
                63,
                46
              ],
              "axis": [
                -0.930108876870648,
                -0.3672839190141895
              ]
            },
            "R": {
              "cost": 21.723133800807524,
              "uncertain": false,
              "bbox": [
                262,
                347,
                111,
                54
              ],
              "axis": [
                -0.9309918435640858,
                -0.3650399802996173
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.4885328070516608,
            "hip": [
              516.6660633087158,
              491.33027267456055
            ],
            "fall": 0.9503101568406555,
            "sag": 0.8393661152232778
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 89,
          "time": 2.967,
          "sourceFrame": 89,
          "pose": {
            "action": "death",
            "time": 2.967,
            "root": {
              "x": -64.22933053970337,
              "y": -0.3674440989219647,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6445000818640025,
              "head": -0.07981743010336938,
              "chain": 0.14965768144381758,
              "shoulderR": 0,
              "gauntletL": -0.3765680603606638,
              "upperArmR": -5.133363938238148,
              "forearmR": -0.27452583452339197,
              "gauntletR": 2.7332528089399095,
              "upperArmL": -5.145416048138445,
              "forearmL": -0.16182385085968143,
              "thighL": 0.1441326503111353,
              "shinL": 0.5040841716683215,
              "footL": -0.39909386824873694,
              "thighR": 0.103874321973902,
              "shinR": -0.25597771873436304,
              "footR": 0.15210339676046114
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 129.61878585493832,
                "y": 12.557195399263492,
                "angle": -0.04367603260326783,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            },
            "armClearanceR": {
              "upperDelta": 0.04999999999999983,
              "forearmDelta": 0.024999999999999828,
              "bottom": 1154.3743336305536
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.223904863956204,
              "uncertain": false,
              "bbox": [
                495,
                352,
                60,
                60
              ],
              "axis": [
                -0.8724714178997199,
                -0.48866514603361266
              ]
            },
            "R": {
              "cost": 24.61620942259182,
              "uncertain": false,
              "bbox": [
                267,
                365,
                102,
                67
              ],
              "axis": [
                -0.9112762614807904,
                -0.4117955503178662
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5158593077528733,
            "hip": [
              513.0689830780029,
              486.7078113555908
            ],
            "fall": 0.972159491594565,
            "sag": 0.7973437395962801
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 90,
          "time": 3,
          "sourceFrame": 90,
          "pose": {
            "action": "death",
            "time": 3,
            "root": {
              "x": -61.92008295059203,
              "y": 0.3021150385117721,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.648970601819208,
              "head": -0.07996582910603181,
              "chain": 0.14993592957380963,
              "shoulderR": 0,
              "gauntletL": -0.37310544311986193,
              "upperArmR": -5.18509383087579,
              "forearmR": -0.3018518799714416,
              "gauntletR": 2.805305412063855,
              "upperArmL": -5.14243053989175,
              "forearmL": -0.16065050504992406,
              "thighL": 0.14889892306236963,
              "shinL": 0.5007664426822636,
              "footL": -0.39982995375652075,
              "thighR": 0.10072706192755376,
              "shinR": -0.25112178898260296,
              "footR": 0.15039472705504942
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 132.7482760047548,
                "y": 16.576977352320228,
                "angle": -0.018814001009771188,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 5.022575102922069,
              "uncertain": false,
              "bbox": [
                498,
                355,
                59,
                64
              ],
              "axis": [
                -0.8276125841438241,
                -0.5612997510838407
              ]
            },
            "R": {
              "cost": 23.494227491918885,
              "uncertain": false,
              "bbox": [
                268,
                382,
                100,
                80
              ],
              "axis": [
                -0.8533525824439978,
                -0.5213342210484174
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5356954683742048,
            "hip": [
              511.060941696167,
              484.0360469818115
            ],
            "fall": 0.9880198067657849,
            "sag": 0.7730549725619229
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 91,
          "time": 3.033,
          "sourceFrame": 91,
          "pose": {
            "action": "death",
            "time": 3.033,
            "root": {
              "x": -61.00355688333511,
              "y": 0.45594723474260945,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6499885547777753,
              "head": -0.0799996200756108,
              "chain": 0.14999928764177026,
              "shoulderR": 0,
              "gauntletL": -0.3701751800054529,
              "upperArmR": -5.183792509545426,
              "forearmR": -0.3038203115666356,
              "gauntletR": 2.8028111576462265,
              "upperArmL": -5.137138778867907,
              "forearmL": -0.15965755327163844,
              "thighL": 0.14998773635841234,
              "shinL": 0.500008536531855,
              "footL": -0.39999810604862196,
              "thighR": 0.1000080979144935,
              "shinR": -0.25001249432946016,
              "footR": 0.15000439641496677
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 134.76811224921914,
                "y": 18.743218260776302,
                "angle": -0.0019771699651987204,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 3.783593461244004,
              "uncertain": false,
              "bbox": [
                501,
                359,
                58,
                61
              ],
              "axis": [
                -0.8062900264976585,
                -0.5915204080760064
              ]
            },
            "R": {
              "cost": 24.230174739123946,
              "uncertain": false,
              "bbox": [
                274,
                396,
                102,
                99
              ],
              "axis": [
                -0.7720874506044201,
                -0.6355163008288356
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.549104602150227,
            "hip": [
              510.2639625072479,
              482.2225377559662
            ],
            "fall": 0.998741291226445,
            "sag": 0.7565685250542381
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 92,
          "time": 3.067,
          "sourceFrame": 92,
          "pose": {
            "action": "death",
            "time": 3.067,
            "root": {
              "x": -61.07680470943451,
              "y": 0.4576797171313842,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.36699343783831706,
              "upperArmR": -5.181285637294398,
              "forearmR": -0.30595767656254846,
              "gauntletR": 2.8001028430184003,
              "upperArmL": -5.130299002115667,
              "forearmL": -0.15857938505958646,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.243974504298697,
              "uncertain": false,
              "bbox": [
                504,
                361,
                55,
                58
              ],
              "axis": [
                -0.7904758574656355,
                -0.612493198953236
              ]
            },
            "R": {
              "cost": 20.475339777283438,
              "uncertain": false,
              "bbox": [
                274,
                408,
                105,
                115
              ],
              "axis": [
                0.561833554333443,
                0.8272502990178066
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5669867243678295,
            "hip": [
              510.3276562690735,
              480.43040704727173
            ],
            "fall": 1,
            "sag": 0.7402764277024703
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 93,
          "time": 3.1,
          "sourceFrame": 93,
          "pose": {
            "action": "death",
            "time": 3.1,
            "root": {
              "x": -61.693307268619535,
              "y": 0.4576797171314979,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.3647897697477478,
              "upperArmR": -5.179541455784328,
              "forearmR": -0.30743801116918057,
              "gauntletR": 2.798227069869273,
              "upperArmL": -5.125553859846606,
              "forearmL": -0.15783264797016905,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.801343283418416,
              "uncertain": false,
              "bbox": [
                508,
                366,
                53,
                51
              ],
              "axis": [
                -0.797036584329867,
                -0.6039310252336593
              ]
            },
            "R": {
              "cost": 81.28099391150818,
              "uncertain": false,
              "bbox": [
                275,
                422,
                235,
                185
              ],
              "axis": [
                -0.7500662610931161,
                -0.661362687161737
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5878751039657428,
            "hip": [
              510.8637454509735,
              479.1904637813568
            ],
            "fall": 1,
            "sag": 0.7290042161941528
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 94,
          "time": 3.133,
          "sourceFrame": 94,
          "pose": {
            "action": "death",
            "time": 3.133,
            "root": {
              "x": -62.30912656784058,
              "y": 0.45767971713155475,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.3643762311626455,
              "upperArmR": -5.179214144082115,
              "forearmR": -0.3077158095732706,
              "gauntletR": 2.797875063785696,
              "upperArmL": -5.124663390257082,
              "forearmL": -0.15769251588733724,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.5008697260032133,
              "uncertain": false,
              "bbox": [
                511,
                370,
                50,
                47
              ],
              "axis": [
                -0.7798003049092271,
                -0.6260283415816541
              ]
            },
            "R": {
              "cost": 1.768379841573861,
              "uncertain": false,
              "bbox": [
                275,
                424,
                233,
                176
              ],
              "axis": [
                -0.8054745750089407,
                -0.5926303308253521
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5970661218141,
            "hip": [
              511.3992404937744,
              478.95777702331543
            ],
            "fall": 1,
            "sag": 0.7268888820301402
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 95,
          "time": 3.167,
          "sourceFrame": 95,
          "pose": {
            "action": "death",
            "time": 3.167,
            "root": {
              "x": -62.57624282836913,
              "y": 0.45767971713166844,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.3652652985065399,
              "upperArmR": -5.179917832096233,
              "forearmR": -0.30711857028736134,
              "gauntletR": 2.7986318422944834,
              "upperArmL": -5.126577812420567,
              "forearmL": -0.15799378610290038,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 2.082158336663663,
              "uncertain": false,
              "bbox": [
                513,
                374,
                47,
                44
              ],
              "axis": [
                -0.7514297315814589,
                -0.6598131239187478
              ]
            },
            "R": {
              "cost": 6.557653461715669,
              "uncertain": false,
              "bbox": [
                277,
                424,
                232,
                179
              ],
              "axis": [
                -0.8359343187361592,
                -0.5488294951613963
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.591312053766784,
            "hip": [
              511.6315155029297,
              479.4580307006836
            ],
            "fall": 1,
            "sag": 0.7314366427334872
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 96,
          "time": 3.2,
          "sourceFrame": 96,
          "pose": {
            "action": "death",
            "time": 3.2,
            "root": {
              "x": -62.411396217346194,
              "y": 0.45767971713155475,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.36671150030131106,
              "upperArmR": -5.181062486520856,
              "forearmR": -0.30614707073434966,
              "gauntletR": 2.7998628563961367,
              "upperArmL": -5.129691908093747,
              "forearmL": -0.1584838474345327,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 1.8136472060426552,
              "uncertain": false,
              "bbox": [
                515,
                378,
                44,
                41
              ],
              "axis": [
                -0.7274058941623077,
                -0.6862074505118212
              ]
            },
            "R": {
              "cost": 0.6371842080700347,
              "uncertain": false,
              "bbox": [
                279,
                443,
                228,
                155
              ],
              "axis": [
                -0.8624971993404706,
                -0.5060618352828481
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5794055831424911,
            "hip": [
              511.4881706237793,
              480.2717685699463
            ],
            "fall": 1,
            "sag": 0.7388342597267844
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 97,
          "time": 3.233,
          "sourceFrame": 97,
          "pose": {
            "action": "death",
            "time": 3.233,
            "root": {
              "x": -61.98025369644165,
              "y": 0.4576797171313842,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.36789478220098326,
              "upperArmR": -5.181999042447514,
              "forearmR": -0.3053521900746974,
              "gauntletR": 2.800870071786128,
              "upperArmL": -5.132239860293255,
              "forearmL": -0.15888481547754374,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.8469771698380152,
              "uncertain": false,
              "bbox": [
                517,
                380,
                40,
                39
              ],
              "axis": [
                0.6890819133071229,
                0.7246834596932613
              ]
            },
            "R": {
              "cost": 1.4105414458950147,
              "uncertain": false,
              "bbox": [
                281,
                443,
                228,
                156
              ],
              "axis": [
                -0.8626630063020786,
                -0.5057791391090184
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5678916938031788,
            "hip": [
              511.1132640838623,
              480.9375686645508
            ],
            "fall": 1,
            "sag": 0.7448869878595525
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 98,
          "time": 3.267,
          "sourceFrame": 98,
          "pose": {
            "action": "death",
            "time": 3.267,
            "root": {
              "x": -61.46463918685913,
              "y": 0.4576797171313842,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.3681176956418657,
              "upperArmR": -5.1821754762324375,
              "forearmR": -0.3052024458903375,
              "gauntletR": 2.8010598168066134,
              "upperArmL": -5.132719858163716,
              "forearmL": -0.15896035214059667,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.4121744649365498,
              "uncertain": false,
              "bbox": [
                517,
                381,
                39,
                37
              ],
              "axis": [
                0.68836140712812,
                0.7253678881619965
              ]
            },
            "R": {
              "cost": 2.229541799192893,
              "uncertain": false,
              "bbox": [
                282,
                443,
                226,
                160
              ],
              "axis": [
                -0.8483863392445011,
                -0.529377577333338
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5593361926136882,
            "hip": [
              510.66490364074707,
              481.06299591064453
            ],
            "fall": 1,
            "sag": 0.7460272355513139
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 99,
          "time": 3.3,
          "sourceFrame": 99,
          "pose": {
            "action": "death",
            "time": 3.3,
            "root": {
              "x": -61.00734634399414,
              "y": 0.45767971713166844,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.36752913390426967,
              "upperArmR": -5.1817096354351575,
              "forearmR": -0.3055978177306038,
              "gauntletR": 2.8005588301522657,
              "upperArmL": -5.131452512508998,
              "forearmL": -0.15876091154391236,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.29885680465330844,
              "uncertain": false,
              "bbox": [
                517,
                381,
                38,
                37
              ],
              "axis": [
                0.6818711912422379,
                0.7314722677954999
              ]
            },
            "R": {
              "cost": 0.5408967766428081,
              "uncertain": false,
              "bbox": [
                283,
                442,
                225,
                160
              ],
              "axis": [
                -0.8436493431584386,
                -0.5368945760466715
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.5540760297862113,
            "hip": [
              510.2672576904297,
              480.7318284511566
            ],
            "fall": 1,
            "sag": 0.743016622283242
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        },
        {
          "index": 100,
          "time": 3.333,
          "sourceFrame": 100,
          "pose": {
            "action": "death",
            "time": 3.333,
            "root": {
              "x": -60.7,
              "y": 0.45767971713155475,
              "a": 0
            },
            "angles": {
              "pelvis": 0,
              "torso": 2.6500000000000004,
              "head": -0.08,
              "chain": 0.15,
              "shoulderR": 0,
              "gauntletL": -0.3662285042303841,
              "upperArmR": -5.180680199905211,
              "forearmR": -0.3064715278527883,
              "gauntletR": 2.799451727758,
              "upperArmL": -5.128651876211561,
              "forearmL": -0.15832017892122519,
              "thighL": 0.1499999999999999,
              "shinL": 0.5,
              "footL": -0.4,
              "thighR": 0.10000000000000009,
              "shinR": -0.25,
              "footR": 0.15000000000000013
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45,
              "head": 48
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": -6.123233995736766e-17,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          },
          "referenceQuality": {
            "neck": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "hip": {
              "method": "LK motion with manually observed drift correction anchors",
              "sourceJointExact": false
            },
            "L": {
              "cost": 0.3776011757586862,
              "uncertain": false,
              "bbox": [
                517,
                382,
                37,
                36
              ],
              "axis": [
                0.6855333820462541,
                0.728041195331847
              ]
            },
            "R": {
              "cost": 0.8457768053931817,
              "uncertain": false,
              "bbox": [
                283,
                442,
                226,
                160
              ],
              "axis": [
                -0.8455484750586102,
                -0.5338986573555499
              ]
            }
          },
          "sourceObservation": {
            "tilt": 1.550678842582285,
            "hip": [
              510,
              480
            ],
            "fall": 1,
            "sag": 0.7363636363636363
          },
          "adaptation": "v8: pelvis and chest articulated separately; glove prop centroids excluded; source full-frame body timing drives compact collapse, own fixed bones and rigid original slices"
        }
      ]
    },
    "special1": {
      "frames": [
        {
          "index": 0,
          "sourceFrame": null,
          "time": 0,
          "pose": {
            "action": "special1",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 1,
          "sourceFrame": null,
          "time": 0.03333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.03333333333333333,
            "root": {
              "x": -26.2,
              "y": 61.885416666666664,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.019675925925925927,
            "heat": 0.007250000000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 108.32448750084109,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -229.11458333333326,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 2,
          "sourceFrame": null,
          "time": 0.06666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.06666666666666667,
            "root": {
              "x": -26.2,
              "y": 64.33333333333333,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.07407407407407407,
            "heat": 0.028000000000000004,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 110.0108300934337,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -226.66666666666674,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 3,
          "sourceFrame": null,
          "time": 0.1,
          "pose": {
            "action": "special1",
            "time": 0.1,
            "root": {
              "x": -26.2,
              "y": 68.03125,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.15625,
            "heat": 0.06075000000000002,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 112.55828379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -222.96875,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 4,
          "sourceFrame": null,
          "time": 0.13333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.13333333333333333,
            "root": {
              "x": -26.2,
              "y": 72.66666666666667,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.25925925925925924,
            "heat": 0.10400000000000002,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 115.75157083417434,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -218.33333333333326,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 5,
          "sourceFrame": null,
          "time": 0.16666666666666666,
          "pose": {
            "action": "special1",
            "time": 0.16666666666666666,
            "root": {
              "x": -26.2,
              "y": 77.92708333333333,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.3761574074074074,
            "heat": 0.15625,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 119.37541342676707,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -213.07291666666674,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 6,
          "sourceFrame": null,
          "time": 0.2,
          "pose": {
            "action": "special1",
            "time": 0.2,
            "root": {
              "x": -26.2,
              "y": 83.5,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.5,
            "heat": 0.21600000000000005,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 123.21453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -207.5,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 7,
          "sourceFrame": null,
          "time": 0.23333333333333334,
          "pose": {
            "action": "special1",
            "time": 0.23333333333333334,
            "root": {
              "x": -26.2,
              "y": 89.07291666666666,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.6238425925925924,
            "heat": 0.28175000000000006,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 127.05365416750772,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -201.92708333333326,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 8,
          "sourceFrame": null,
          "time": 0.26666666666666666,
          "pose": {
            "action": "special1",
            "time": 0.26666666666666666,
            "root": {
              "x": -26.2,
              "y": 94.33333333333333,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.7407407407407407,
            "heat": 0.3520000000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 130.67749676010044,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -196.66666666666674,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 9,
          "sourceFrame": null,
          "time": 0.3,
          "pose": {
            "action": "special1",
            "time": 0.3,
            "root": {
              "x": -26.2,
              "y": 98.96875,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.84375,
            "heat": 0.4252500000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 133.8707837971374,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -192.03125,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 10,
          "sourceFrame": null,
          "time": 0.3333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.3333333333333333,
            "root": {
              "x": -26.2,
              "y": 102.66666666666666,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.9259259259259258,
            "heat": 0.5,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 136.4182375008411,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -188.33333333333326,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 11,
          "sourceFrame": null,
          "time": 0.36666666666666664,
          "pose": {
            "action": "special1",
            "time": 0.36666666666666664,
            "root": {
              "x": -26.2,
              "y": 105.11458333333333,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.980324074074074,
            "heat": 0.5747500000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 138.1045800934337,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -185.88541666666674,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 12,
          "sourceFrame": null,
          "time": 0.4,
          "pose": {
            "action": "special1",
            "time": 0.4,
            "root": {
              "x": -26.2,
              "y": 106,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 1,
            "heat": 0.6480000000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 138.7145337971374,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -185,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 13,
          "sourceFrame": null,
          "time": 0.43333333333333335,
          "pose": {
            "action": "special1",
            "time": 0.43333333333333335,
            "root": {
              "x": -26.2,
              "y": 108.578125,
              "a": 0
            },
            "angles": {
              "torso": -0.00150390625,
              "head": 0.0006445312499999999,
              "chain": 0,
              "upperArmR": -1.7436647850698517,
              "forearmR": -0.8687502988368717,
              "gauntletR": 2.000915083906724
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.95703125,
            "heat": 0.71825,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.88833399453745,
                "y": 145.76210636493192,
                "angle": -0.13298046875
              },
              "R": {
                "x": 104.03538319786503,
                "y": -169.17976502040688,
                "angle": -0.6130039062499995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 14,
          "sourceFrame": null,
          "time": 0.4666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.4666666666666667,
            "root": {
              "x": -26.2,
              "y": 115.375,
              "a": 0
            },
            "angles": {
              "torso": -0.0054687500000000005,
              "head": 0.00234375,
              "chain": 0,
              "upperArmR": -1.4154969694278325,
              "forearmR": -0.8686571202207287,
              "gauntletR": 1.7741540896485615
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.84375,
            "heat": 0.7840000000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 51.16189286449651,
                "y": 163.31976956397727,
                "angle": -0.27265625
              },
              "R": {
                "x": 108.82971486601627,
                "y": -125.49412713955655,
                "angle": -0.5154687499999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 15,
          "sourceFrame": null,
          "time": 0.5,
          "pose": {
            "action": "special1",
            "time": 0.5,
            "root": {
              "x": -26.2,
              "y": 124.984375,
              "a": 0
            },
            "angles": {
              "torso": -0.011074218750000002,
              "head": 0.0047460937499999994,
              "chain": 0,
              "upperArmR": -0.9515355748994605,
              "forearmR": -0.8685253849358369,
              "gauntletR": 1.4535609598352977
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.68359375,
            "heat": 0.84375,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.75023027922316,
                "y": 187.35196558024325,
                "angle": -0.47012890625
              },
              "R": {
                "x": 94.29790097187333,
                "y": -65.2795282870311,
                "angle": -0.37757421874999975
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 16,
          "sourceFrame": null,
          "time": 0.5333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.5333333333333333,
            "root": {
              "x": -26.2,
              "y": 136,
              "a": 0
            },
            "angles": {
              "torso": -0.0175,
              "head": 0.0075,
              "chain": 0,
              "upperArmR": -0.4196773909279121,
              "forearmR": -0.8683743713165706,
              "gauntletR": 1.086051762244483
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.5,
            "heat": 0.8960000000000001,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.91632853417224,
                "y": 216.9446862941668,
                "angle": -0.6964999999999999
              },
              "R": {
                "x": 50.93696899156612,
                "y": -24.856470711323027,
                "angle": -0.2194999999999998
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 17,
          "sourceFrame": null,
          "time": 0.5666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.5666666666666667,
            "root": {
              "x": -26.2,
              "y": 147.015625,
              "a": 0
            },
            "angles": {
              "torso": -0.023925781250000003,
              "head": 0.01025390625,
              "chain": 0,
              "upperArmR": 0.11218079304363626,
              "forearmR": -0.8682233576973044,
              "gauntletR": 0.7185425646536683
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.31640625,
            "heat": 0.9392499999999999,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.749437473259434,
                "y": 251.92656338565757,
                "angle": -0.9228710937499999
              },
              "R": {
                "x": -9.703813869329451,
                "y": -8.942715768055109,
                "angle": -0.06142578124999987
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 18,
          "sourceFrame": null,
          "time": 0.6,
          "pose": {
            "action": "special1",
            "time": 0.6,
            "root": {
              "x": -26.2,
              "y": 156.625,
              "a": 0
            },
            "angles": {
              "torso": -0.029531250000000002,
              "head": 0.012656249999999999,
              "chain": 0,
              "upperArmR": 0.5761421875720083,
              "forearmR": -0.8680916224124126,
              "gauntletR": 0.39794943484040446
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.15625,
            "heat": 0.972,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.17448231905951,
                "y": 293.89753580552724,
                "angle": -1.12034375
              },
              "R": {
                "x": -64.10482740626105,
                "y": -10.59356542952355,
                "angle": 0.0764687500000002
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 19,
          "sourceFrame": null,
          "time": 0.6333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.6333333333333333,
            "root": {
              "x": -26.2,
              "y": 163.421875,
              "a": 0
            },
            "angles": {
              "torso": -0.033496093750000004,
              "head": 0.01435546875,
              "chain": 0,
              "upperArmR": 0.9043100032140277,
              "forearmR": -0.8679984437962696,
              "gauntletR": 0.17118844058224214
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.04296875,
            "heat": 0.99275,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.62376490515123,
                "y": 322.4103610226467,
                "angle": -1.26001953125
              },
              "R": {
                "x": -96.98252129824675,
                "y": -13.156886607711385,
                "angle": 0.17400390625000028
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 20,
          "sourceFrame": null,
          "time": 0.6666666666666666,
          "pose": {
            "action": "special1",
            "time": 0.6666666666666666,
            "root": {
              "x": -26.2,
              "y": 166,
              "a": 0
            },
            "angles": {
              "torso": -0.035,
              "head": 0.015,
              "chain": 0,
              "upperArmR": 1.0287874505265175,
              "forearmR": -0.8679631001832498,
              "gauntletR": 0.08517564965673241
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 1,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.4409525048095,
                "y": 333.6083271245766,
                "angle": -1.313
              },
              "R": {
                "x": -107.37236903119822,
                "y": -13.31603562214218,
                "angle": 0.21100000000000008
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 21,
          "sourceFrame": null,
          "time": 0.7,
          "pose": {
            "action": "special1",
            "time": 0.7,
            "root": {
              "x": -26.2,
              "y": 166,
              "a": 0
            },
            "angles": {
              "torso": -0.035,
              "head": 0.015,
              "chain": 0,
              "upperArmR": 1.0287874505265175,
              "forearmR": -0.8679631001832498,
              "gauntletR": 0.08517564965673241
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9938232421875,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.4409525048095,
                "y": 333.6083271245766,
                "angle": -1.313
              },
              "R": {
                "x": -107.37236903119822,
                "y": -13.31603562214218,
                "angle": 0.21100000000000008
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 22,
          "sourceFrame": null,
          "time": 0.7333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.7333333333333333,
            "root": {
              "x": -26.2,
              "y": 166,
              "a": 0
            },
            "angles": {
              "torso": -0.035,
              "head": 0.015,
              "chain": 0,
              "upperArmR": 1.0287874505265175,
              "forearmR": -0.8679631001832498,
              "gauntletR": 0.08517564965673241
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9763671875,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.4409525048095,
                "y": 333.6083271245766,
                "angle": -1.313
              },
              "R": {
                "x": -107.37236903119822,
                "y": -13.31603562214218,
                "angle": 0.21100000000000008
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 23,
          "sourceFrame": null,
          "time": 0.7666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.7666666666666667,
            "root": {
              "x": -26.2,
              "y": 166,
              "a": 0
            },
            "angles": {
              "torso": -0.035,
              "head": 0.015,
              "chain": 0,
              "upperArmR": 1.0287874505265175,
              "forearmR": -0.8679631001832498,
              "gauntletR": 0.08517564965673241
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9492431640624999,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.4409525048095,
                "y": 333.6083271245766,
                "angle": -1.313
              },
              "R": {
                "x": -107.37236903119822,
                "y": -13.31603562214218,
                "angle": 0.21100000000000008
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 24,
          "sourceFrame": null,
          "time": 0.8,
          "pose": {
            "action": "special1",
            "time": 0.8,
            "root": {
              "x": -26.2,
              "y": 166,
              "a": 0
            },
            "angles": {
              "torso": -0.035,
              "head": 0.015,
              "chain": 0,
              "upperArmR": 1.0287874505265175,
              "forearmR": -0.8679631001832498,
              "gauntletR": 0.08517564965673241
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9140624999999999,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.4409525048095,
                "y": 333.6083271245766,
                "angle": -1.313
              },
              "R": {
                "x": -107.37236903119822,
                "y": -13.31603562214218,
                "angle": 0.21100000000000008
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 25,
          "sourceFrame": null,
          "time": 0.8333333333333334,
          "pose": {
            "action": "special1",
            "time": 0.8333333333333334,
            "root": {
              "x": -26.2,
              "y": 165.99480887134868,
              "a": 0
            },
            "angles": {
              "torso": -0.0349982696237829,
              "head": 0.014999258410192668,
              "chain": 0,
              "upperArmR": 1.0286442282914907,
              "forearmR": -0.8679631408491806,
              "gauntletR": 0.08527461492653199
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.8724365234374999,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.44346986984294,
                "y": 333.59499746739675,
                "angle": -1.3129390413178372
              },
              "R": {
                "x": -107.3611884750785,
                "y": -13.316003865053517,
                "angle": 0.21095743274505918
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 26,
          "sourceFrame": null,
          "time": 0.8666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.8666666666666667,
            "root": {
              "x": -26.2,
              "y": 165.3889420898968,
              "a": 0
            },
            "angles": {
              "torso": -0.0347963140299656,
              "head": 0.014912706012842399,
              "chain": 0,
              "upperArmR": 1.0119284810240965,
              "forearmR": -0.8679678870495205,
              "gauntletR": 0.09682504519254365
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.8259765625,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 40.7372541207194,
                "y": 332.0471886235284,
                "angle": -1.3058244342556453
              },
              "R": {
                "x": -106.04364292674882,
                "y": -13.30780137808108,
                "angle": 0.20598932513715396
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 27,
          "sourceFrame": null,
          "time": 0.9,
          "pose": {
            "action": "special1",
            "time": 0.9,
            "root": {
              "x": -26.2,
              "y": 163.83513007646434,
              "a": 0
            },
            "angles": {
              "torso": -0.034278376692154784,
              "head": 0.014690732868066336,
              "chain": 0,
              "upperArmR": 0.9690591082300692,
              "forearmR": -0.8679800592024297,
              "gauntletR": 0.12644739429152296
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7762939453124998,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.49014042127834,
                "y": 328.14839334568296,
                "angle": -1.2875782417550528
              },
              "R": {
                "x": -102.55201981771324,
                "y": -13.266802314120696,
                "angle": 0.19324806662700766
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 28,
          "sourceFrame": null,
          "time": 0.9333333333333333,
          "pose": {
            "action": "special1",
            "time": 0.9333333333333333,
            "root": {
              "x": -26.2,
              "y": 161.41801079819246,
              "a": 0
            },
            "angles": {
              "torso": -0.03347267026606415,
              "head": 0.014345430114027493,
              "chain": 0,
              "upperArmR": 0.9023712550457159,
              "forearmR": -0.8679989942764287,
              "gauntletR": 0.172528098041955
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7249999999999999,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 42.65761032548147,
                "y": 322.1701028676997,
                "angle": -1.2591943553730598
              },
              "R": {
                "x": -96.8104612778177,
                "y": -13.151444010591604,
                "angle": 0.1734276885451781
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 29,
          "sourceFrame": null,
          "time": 0.9666666666666667,
          "pose": {
            "action": "special1",
            "time": 0.9666666666666667,
            "root": {
              "x": -26.2,
              "y": 158.22222222222223,
              "a": 0
            },
            "angles": {
              "torso": -0.032407407407407406,
              "head": 0.013888888888888886,
              "chain": 0,
              "upperArmR": 0.8142000666073426,
              "forearmR": -0.8680240292400381,
              "gauntletR": 0.23345359226232532
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.6737060546874999,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 44.18797481235612,
                "y": 313.82730835881205,
                "angle": -1.2216666666666665
              },
              "R": {
                "x": -88.67761999662719,
                "y": -12.76889619414385,
                "angle": 0.14722222222222237
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 30,
          "sourceFrame": null,
          "time": 1,
          "pose": {
            "action": "special1",
            "time": 1,
            "root": {
              "x": -26.2,
              "y": 154.33240231569476,
              "a": 0
            },
            "angles": {
              "torso": -0.031110800771898258,
              "head": 0.013333200330813538,
              "chain": 0,
              "upperArmR": 0.7068806880512557,
              "forearmR": -0.8680545010617785,
              "gauntletR": 0.3076103127711183
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.6240234374999998,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.01771131339228,
                "y": 304.14460920301167,
                "angle": -1.1759890671928728
              },
              "R": {
                "x": -78.02829792350587,
                "y": -11.937493456848415,
                "angle": 0.11532569898869727
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 31,
          "sourceFrame": null,
          "time": 1.0333333333333334,
          "pose": {
            "action": "special1",
            "time": 1.0333333333333334,
            "root": {
              "x": -26.2,
              "y": 149.83318904575123,
              "a": 0
            },
            "angles": {
              "torso": -0.029611063015250412,
              "head": 0.01269045557796446,
              "chain": 0,
              "upperArmR": 0.5827482645137618,
              "forearmR": -0.8680897467101706,
              "gauntletR": 0.3933846953868194
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.5775634765624997,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 48.067840589618356,
                "y": 293.6772872815736,
                "angle": -1.1231554485086788
              },
              "R": {
                "x": -64.83020583095185,
                "y": -10.668774967253853,
                "angle": 0.07843215017516025
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 32,
          "sourceFrame": null,
          "time": 1.0666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.0666666666666667,
            "root": {
              "x": -26.2,
              "y": 144.80922037953275,
              "a": 0
            },
            "angles": {
              "torso": -0.027936406793177587,
              "head": 0.01197274576850468,
              "chain": 0,
              "upperArmR": 0.44413794113116833,
              "forearmR": -0.8681291031537348,
              "gauntletR": 0.48916317592791314
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.5359375,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 50.24234731615792,
                "y": 279.35546742200927,
                "angle": -1.0641597021710845
              },
              "R": {
                "x": -49.20766752698114,
                "y": -8.958729477675774,
                "angle": 0.037235607112169056
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 33,
          "sourceFrame": null,
          "time": 1.1,
          "pose": {
            "action": "special1",
            "time": 1.1,
            "root": {
              "x": -26.2,
              "y": 139.3451342841804,
              "a": 0
            },
            "angles": {
              "torso": -0.026115044761393476,
              "head": 0.011192162040597203,
              "chain": 0,
              "upperArmR": 0.29338486303977995,
              "forearmR": -0.8681719073609919,
              "gauntletR": 0.593332190212885
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.5007568359374999,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 52.42922933566172,
                "y": 264.79523630319,
                "angle": -0.99999571973709
              },
              "R": {
                "x": -31.483506917523528,
                "y": -8.448814085101958,
                "angle": -0.007569898869720482
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 34,
          "sourceFrame": null,
          "time": 1.1333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.1333333333333333,
            "root": {
              "x": -26.2,
              "y": 133.5255687268354,
              "a": 0
            },
            "angles": {
              "torso": -0.0241751895756118,
              "head": 0.010360795532405055,
              "chain": 0,
              "upperArmR": 0.1328241753759054,
              "forearmR": -0.8682174963004625,
              "gauntletR": 0.7042781740602193
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.4736328125,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.50436005965065,
                "y": 250.561979135314,
                "angle": -0.9316573927636955
              },
              "R": {
                "x": -12.191344808100439,
                "y": -8.764043419030827,
                "angle": -0.05529033643994963
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 35,
          "sourceFrame": null,
          "time": 1.1666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.1666666666666667,
            "root": {
              "x": -26.2,
              "y": 127.43516167463872,
              "a": 0
            },
            "angles": {
              "torso": -0.022145053891546248,
              "head": 0.009490737382091247,
              "chain": 0,
              "upperArmR": -0.035208976724151464,
              "forearmR": -0.8682652069406671,
              "gauntletR": 0.8203875632884026
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.4561767578124999,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.337972417297124,
                "y": 236.98264225143328,
                "angle": -0.8601386128079005
              },
              "R": {
                "x": 7.94628163745665,
                "y": -12.76267876116492,
                "angle": -0.1052316742679622
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 36,
          "sourceFrame": null,
          "time": 1.2,
          "pose": {
            "action": "special1",
            "time": 1.2,
            "root": {
              "x": -26.2,
              "y": 121.15855109473165,
              "a": 0
            },
            "angles": {
              "torso": -0.02005285036491055,
              "head": 0.008594078727818807,
              "chain": 0,
              "upperArmR": -0.20837944812408127,
              "forearmR": -0.8683143762501263,
              "gauntletR": 0.9400467937159178
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.44999999999999996,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 57.80323852639896,
                "y": 224.19793680193231,
                "angle": -0.7864332714267058
              },
              "R": {
                "x": 28.07339169952911,
                "y": -18.31508515303551,
                "angle": -0.15669988102320032
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 37,
          "sourceFrame": null,
          "time": 1.2333333333333334,
          "pose": {
            "action": "special1",
            "time": 1.2333333333333334,
            "root": {
              "x": -26.2,
              "y": 114.78037495425517,
              "a": 0
            },
            "angles": {
              "torso": -0.017926791651418392,
              "head": 0.0076829107077507385,
              "chain": 0,
              "upperArmR": -0.38435209368757994,
              "forearmR": -0.8683643411973608,
              "gauntletR": 1.061642301161252
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.44703595724003886,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.78615112329783,
                "y": 211.79729458428233,
                "angle": -0.7115352601771107
              },
              "R": {
                "x": 47.28289677362227,
                "y": -30.36256947114282,
                "angle": -0.20900092537510728
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 38,
          "sourceFrame": null,
          "time": 1.2666666666666666,
          "pose": {
            "action": "special1",
            "time": 1.2666666666666666,
            "root": {
              "x": -26.2,
              "y": 108.38527122035052,
              "a": 0
            },
            "angles": {
              "torso": -0.015795090406783507,
              "head": 0.006769324460050075,
              "chain": 0,
              "upperArmR": -0.5607917682783385,
              "forearmR": -0.8684144387508913,
              "gauntletR": 1.183560521442888
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.4385325558794947,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 59.19573518717226,
                "y": 199.0593500591949,
                "angle": -0.636438470616116
              },
              "R": {
                "x": 64.71349644403676,
                "y": -47.8971138812185,
                "angle": -0.26144077599312543
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 39,
          "sourceFrame": null,
          "time": 1.3,
          "pose": {
            "action": "special1",
            "time": 1.3,
            "root": {
              "x": -26.2,
              "y": 102.0578778601587,
              "a": 0
            },
            "angles": {
              "torso": -0.01368595928671957,
              "head": 0.005865411122879815,
              "chain": 0,
              "upperArmR": -0.7353633267600539,
              "forearmR": -0.8684640058792382,
              "gauntletR": 1.3041878903793132
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.42507288629737605,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.97354898287017,
                "y": 187.09421243265956,
                "angle": -0.5621367943007207
              },
              "R": {
                "x": 79.64542373802306,
                "y": -68.00319445330774,
                "angle": -0.3133254015466984
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 40,
          "sourceFrame": null,
          "time": 1.3333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.3333333333333333,
            "root": {
              "x": -26.2,
              "y": 95.88283284082098,
              "a": 0
            },
            "angles": {
              "torso": -0.011627610946940327,
              "head": 0.0049832618344029965,
              "chain": 0,
              "upperArmR": -0.9057316239964155,
              "forearmR": -0.8685123795509222,
              "gauntletR": 1.4219108437890102
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.40724003887269195,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 58.1014786623025,
                "y": 175.84307925603184,
                "angle": -0.4896241227879263
              },
              "R": {
                "x": 91.57918347147097,
                "y": -89.85175023715078,
                "angle": -0.36396077070526767
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 41,
          "sourceFrame": null,
          "time": 1.3666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.3666666666666667,
            "root": {
              "x": -26.2,
              "y": 89.94477412947833,
              "a": 0
            },
            "angles": {
              "torso": -0.009648258043159446,
              "head": 0.004134967732782619,
              "chain": 0,
              "upperArmR": -1.0695615148511206,
              "forearmR": -0.868558896734464,
              "gauntletR": 1.5351158174904664
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.38561710398445087,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 56.60698023546786,
                "y": 165.03448650175108,
                "angle": -0.4198943476347313
              },
              "R": {
                "x": 100.2847448608195,
                "y": -112.49769297864032,
                "angle": -0.4126528521382775
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 42,
          "sourceFrame": null,
          "time": 1.4,
          "pose": {
            "action": "special1",
            "time": 1.4,
            "root": {
              "x": -26.2,
              "y": 84.32833969327201,
              "a": 0
            },
            "angles": {
              "torso": -0.00777611323109067,
              "head": 0.003332619956181715,
              "chain": 0,
              "upperArmR": -1.2245178541878596,
              "forearmR": -0.8686028943983839,
              "gauntletR": 1.6421892473021649
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.3607871720116618,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 54.56515288328444,
                "y": 154.55961720430082,
                "angle": -0.353941360398137
              },
              "R": {
                "x": 105.81461925556414,
                "y": -134.97343851283244,
                "angle": -0.4587076145151696
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 43,
          "sourceFrame": null,
          "time": 1.4333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.4333333333333333,
            "root": {
              "x": -26.2,
              "y": 79.11816749934304,
              "a": 0
            },
            "angles": {
              "torso": -0.00603938916644768,
              "head": 0.002588309642763291,
              "chain": 0,
              "upperArmR": -1.368265496870328,
              "forearmR": -0.8686437095112028,
              "gauntletR": 1.741517569042592
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.3333333333333333,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 52.09730248847495,
                "y": 144.57648010673495,
                "angle": -0.2927590526351425
              },
              "R": {
                "x": 108.48130393195379,
                "y": -156.37469428680458,
                "angle": -0.5014310265053867
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 44,
          "sourceFrame": null,
          "time": 1.4666666666666666,
          "pose": {
            "action": "special1",
            "time": 1.4666666666666666,
            "root": {
              "x": -26.2,
              "y": 74.39889551483262,
              "a": 0
            },
            "angles": {
              "torso": -0.004466298504944205,
              "head": 0.0019141279306903736,
              "chain": 0,
              "upperArmR": -1.498469297762218,
              "forearmR": -0.8686806790414413,
              "gauntletR": 1.8314872185302313
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.30383867832847433,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 49.36593259767676,
                "y": 135.36381495122532,
                "angle": -0.2373413159027487
              },
              "R": {
                "x": 108.8058735174011,
                "y": -175.92508522367825,
                "angle": -0.5401290567783721
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 45,
          "sourceFrame": null,
          "time": 1.5,
          "pose": {
            "action": "special1",
            "time": 1.5,
            "root": {
              "x": -26.2,
              "y": 70.2551617068818,
              "a": 0
            },
            "angles": {
              "torso": -0.0030850539022939326,
              "head": 0.0013221659581259709,
              "chain": 0,
              "upperArmR": -1.6127941117272246,
              "forearmR": -0.8687131399576199,
              "gauntletR": 1.9104846315835695
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.27288629737609327,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 46.56634217975579,
                "y": 127.10440979647888,
                "angle": -0.1886820417579548
              },
              "R": {
                "x": 107.44852951900407,
                "y": -193.01104122048469,
                "angle": -0.5741076740035689
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 46,
          "sourceFrame": null,
          "time": 1.5333333333333334,
          "pose": {
            "action": "special1",
            "time": 1.5333333333333334,
            "root": {
              "x": -26.2,
              "y": 66.77160404263172,
              "a": 0
            },
            "angles": {
              "torso": -0.0019238680142105748,
              "head": 0.0008245148632331034,
              "chain": 0,
              "upperArmR": -1.7089047936290407,
              "forearmR": -0.8687404292282592,
              "gauntletR": 1.9768962440210909
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.24105928085519907,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 43.91518484144717,
                "y": 119.99093174603968,
                "angle": -0.14777512175776109
              },
              "R": {
                "x": 105.13287566885583,
                "y": -207.18425923563734,
                "angle": -0.6026728468504197
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 47,
          "sourceFrame": null,
          "time": 1.5666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.5666666666666667,
            "root": {
              "x": -26.2,
              "y": 64.03286048922357,
              "a": 0
            },
            "angles": {
              "torso": -0.0010109534964078538,
              "head": 0.00043326578417479444,
              "chain": 0,
              "upperArmR": -1.7844661983313588,
              "forearmR": -0.8687618838218799,
              "gauntletR": 2.02910849166128
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.20894071914480078,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 41.6364369890465,
                "y": 114.25053521165387,
                "angle": -0.1156144474591681
              },
              "R": {
                "x": 102.5736267717507,
                "y": -218.13455287889758,
                "angle": -0.6251305439883663
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 48,
          "sourceFrame": null,
          "time": 1.6,
          "pose": {
            "action": "special1",
            "time": 1.6,
            "root": {
              "x": -26.2,
              "y": 62.1235690137984,
              "a": 0
            },
            "angles": {
              "torso": -0.00037452300459946743,
              "head": 0.00016050985911405746,
              "chain": 0,
              "upperArmR": -1.837143180697873,
              "forearmR": -0.8687768407070025,
              "gauntletR": 2.065507810322622
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.17711370262390658,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 39.94523652601117,
                "y": 110.15850585777821,
                "angle": -0.09319391041917552
              },
              "R": {
                "x": 100.41313841423266,
                "y": -225.64003717458831,
                "angle": -0.6407867340868529
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 49,
          "sourceFrame": null,
          "time": 1.6333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.6333333333333333,
            "root": {
              "x": -26.2,
              "y": 61.12836758349738,
              "a": 0
            },
            "angles": {
              "torso": -0.000042789194499125444,
              "head": 0.0000183382262139109,
              "chain": 0,
              "upperArmR": -1.8646005955922766,
              "forearmR": -0.8687846368521477,
              "gauntletR": 2.0844806358236023
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.1461613216715258,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 39.030014571379525,
                "y": 107.99518052650649,
                "angle": -0.08150740219478347
              },
              "R": {
                "x": 99.16670745775718,
                "y": -229.50414482565418,
                "angle": -0.6489473858153212
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 50,
          "sourceFrame": null,
          "time": 1.6666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.6666666666666667,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.11666666666666653,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 51,
          "sourceFrame": null,
          "time": 1.7,
          "pose": {
            "action": "special1",
            "time": 1.7,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.08921282798833818,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 52,
          "sourceFrame": null,
          "time": 1.7333333333333334,
          "pose": {
            "action": "special1",
            "time": 1.7333333333333334,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.06438289601554903,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 53,
          "sourceFrame": null,
          "time": 1.7666666666666666,
          "pose": {
            "action": "special1",
            "time": 1.7666666666666666,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.042759961127308066,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 54,
          "sourceFrame": null,
          "time": 1.8,
          "pose": {
            "action": "special1",
            "time": 1.8,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.02492711370262385,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 55,
          "sourceFrame": null,
          "time": 1.8333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.8333333333333333,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.011467444120505321,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 56,
          "sourceFrame": null,
          "time": 1.8666666666666667,
          "pose": {
            "action": "special1",
            "time": 1.8666666666666667,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.0029640427599611496,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 57,
          "sourceFrame": null,
          "time": 1.9,
          "pose": {
            "action": "special1",
            "time": 1.9,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 58,
          "sourceFrame": null,
          "time": 1.9333333333333333,
          "pose": {
            "action": "special1",
            "time": 1.9333333333333333,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 59,
          "sourceFrame": null,
          "time": 1.9666666666666666,
          "pose": {
            "action": "special1",
            "time": 1.9666666666666666,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 60,
          "sourceFrame": null,
          "time": 2,
          "pose": {
            "action": "special1",
            "time": 2,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0,
              "upperArmR": -1.8681422323823418,
              "forearmR": -0.8687856424498914,
              "gauntletR": 2.0869278748322335
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.6499999999999995
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        }
      ]
    },
    "special2": {
      "frames": [
        {
          "index": 0,
          "sourceFrame": null,
          "time": 0,
          "pose": {
            "action": "special2",
            "time": 0,
            "root": {
              "x": -26.2,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 1,
          "sourceFrame": null,
          "time": 0.03333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.03333333333333333,
            "root": {
              "x": -26.2,
              "y": 62.219907407407405,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.019675925925925927,
            "heat": 0.008026955267521386,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 108.93444120454478,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -228.78009259259258,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 2,
          "sourceFrame": null,
          "time": 0.06666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.06666666666666667,
            "root": {
              "x": -26.2,
              "y": 65.5925925925926,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.07407407407407407,
            "heat": 0.030939626743358765,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 112.30712638973,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -225.40740740740742,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 3,
          "sourceFrame": null,
          "time": 0.1,
          "pose": {
            "action": "special2",
            "time": 0.1,
            "root": {
              "x": -26.2,
              "y": 70.6875,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.15625,
            "heat": 0.06698572293742197,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 117.40203379713739,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -220.3125,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 4,
          "sourceFrame": null,
          "time": 0.13333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.13333333333333333,
            "root": {
              "x": -26.2,
              "y": 77.07407407407408,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.25925925925925924,
            "heat": 0.1144129523596208,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 123.78860787121141,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -213.92592592592592,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 5,
          "sourceFrame": null,
          "time": 0.16666666666666666,
          "pose": {
            "action": "special2",
            "time": 0.16666666666666666,
            "root": {
              "x": -26.2,
              "y": 84.32175925925927,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.3761574074074074,
            "heat": 0.17146902351986512,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 131.03629305639663,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -206.67824074074073,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 6,
          "sourceFrame": null,
          "time": 0.2,
          "pose": {
            "action": "special2",
            "time": 0.2,
            "root": {
              "x": -26.2,
              "y": 92,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.5,
            "heat": 0.2364016449280648,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 138.7145337971374,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -199,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 7,
          "sourceFrame": null,
          "time": 0.23333333333333334,
          "pose": {
            "action": "special2",
            "time": 0.23333333333333334,
            "root": {
              "x": -26.2,
              "y": 99.67824074074073,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.6238425925925924,
            "heat": 0.30745852509412963,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 146.39277453787815,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -191.32175925925927,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 8,
          "sourceFrame": null,
          "time": 0.26666666666666666,
          "pose": {
            "action": "special2",
            "time": 0.26666666666666666,
            "root": {
              "x": -26.2,
              "y": 106.92592592592592,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.7407407407407407,
            "heat": 0.3828873725279694,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 153.64045972306326,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -184.07407407407408,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 9,
          "sourceFrame": null,
          "time": 0.3,
          "pose": {
            "action": "special2",
            "time": 0.3,
            "root": {
              "x": -26.2,
              "y": 113.3125,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.84375,
            "heat": 0.46093589573949384,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 160.0270337971374,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -177.6875,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 10,
          "sourceFrame": null,
          "time": 0.3333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.3333333333333333,
            "root": {
              "x": -26.2,
              "y": 118.40740740740739,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.9259259259259258,
            "heat": 0.539851803238613,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 165.12194120454478,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -172.5925925925926,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 135,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 11,
          "sourceFrame": null,
          "time": 0.36666666666666664,
          "pose": {
            "action": "special2",
            "time": 0.36666666666666664,
            "root": {
              "x": -26.2,
              "y": 121.78009259259258,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.980324074074074,
            "heat": 0.6178828035352367,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 168.49462638973,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -169.21990740740742,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 136.54187556769452,
                "y": 18.51562966587221,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 12,
          "sourceFrame": null,
          "time": 0.4,
          "pose": {
            "action": "special2",
            "time": 0.4,
            "root": {
              "x": -26.2,
              "y": 123,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 1,
            "heat": 0.6932766051392748,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 38.910274558353535,
                "y": 169.7145337971374,
                "angle": -0.08
              },
              "R": {
                "x": 99,
                "y": -168,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 148.0484096542251,
                "y": 14.915349365935299,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -135,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 13,
          "sourceFrame": null,
          "time": 0.43333333333333335,
          "pose": {
            "action": "special2",
            "time": 0.43333333333333335,
            "root": {
              "x": -18.34485813196636,
              "y": 122.24554183813443,
              "a": 0
            },
            "angles": {
              "torso": 0.003332629651305483,
              "head": 0.0013885956880439513,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.9259259259259259,
            "heat": 0.7642809165606368,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 47.76520532177881,
                "y": 168.1269182224454,
                "angle": -0.08
              },
              "R": {
                "x": 117.91120404870338,
                "y": -169.07596688618088,
                "angle": -0.6894361175404482
              }
            },
            "feet": {
              "L": {
                "x": 168.9442755533321,
                "y": 8.592027508114597,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -129.49074074074073,
                "y": 51.88806102613535,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 14,
          "sourceFrame": null,
          "time": 0.4666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.4666666666666667,
            "root": {
              "x": 2.973834009700905,
              "y": 120.2235939643347,
              "a": 0
            },
            "angles": {
              "torso": 0.01192508701795552,
              "head": 0.004968786257481467,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.7407407407407407,
            "heat": 0.829143446309233,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 71.66163467344109,
                "y": 163.95685600698323,
                "angle": -0.08
              },
              "R": {
                "x": 167.89731613158284,
                "y": -171.19467879797165,
                "angle": -0.7911135297124737
              }
            },
            "feet": {
              "L": {
                "x": 197.02021871828077,
                "y": 1.0506072693494843,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -114.25925925925927,
                "y": 48.84891432663608,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 15,
          "sourceFrame": null,
          "time": 0.5,
          "pose": {
            "action": "special2",
            "time": 0.5,
            "root": {
              "x": 34.38597623135132,
              "y": 117.2962962962963,
              "a": 0
            },
            "angles": {
              "torso": 0.02366922471905049,
              "head": 0.009862176966271037,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.5,
            "heat": 0.8861119028949728,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 106.59701820542,
                "y": 158.0935239136711,
                "angle": -0.08
              },
              "R": {
                "x": 238.8488459297709,
                "y": -172.5432622294436,
                "angle": -0.9300858258420974
              }
            },
            "feet": {
              "L": {
                "x": 230.0669846023364,
                "y": -5.516428191001523,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -91.25000000000001,
                "y": 44.514858737132045,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 16,
          "sourceFrame": null,
          "time": 0.5333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.5333333333333333,
            "root": {
              "x": 72.52146833933443,
              "y": 113.82578875171467,
              "a": 0
            },
            "angles": {
              "torso": 0.03645689537369077,
              "head": 0.015190373072371156,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.2592592592592593,
            "heat": 0.9334339948277662,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 148.56881150979518,
                "y": 151.42609870542935,
                "angle": -0.08
              },
              "R": {
                "x": 320.4684973648868,
                "y": -172.0399089731301,
                "angle": -1.0814065952553409
              }
            },
            "feet": {
              "L": {
                "x": 265.8753186587641,
                "y": -8.853388592126066,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -62.40740740740743,
                "y": 39.907274451685225,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 17,
          "sourceFrame": null,
          "time": 0.5666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.5666666666666667,
            "root": {
              "x": 114.01021013999973,
              "y": 110.17421124828532,
              "a": 0
            },
            "angles": {
              "torso": 0.04817995160097674,
              "head": 0.02007497983374031,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0.07407407407407396,
            "heat": 0.969357430617523,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 193.57447017864627,
                "y": 144.84375714517853,
                "angle": -0.08
              },
              "R": {
                "x": 402.1789482299156,
                "y": -169.97608259350494,
                "angle": -1.2201294272782248
              }
            },
            "feet": {
              "L": {
                "x": 302.23596634082924,
                "y": -7.702775903247698,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": -29.675925925925966,
                "y": 36.345231831303636,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 18,
          "sourceFrame": null,
          "time": 0.6,
          "pose": {
            "action": "special2",
            "time": 0.6,
            "root": {
              "x": 155.48210143969686,
              "y": 106.70370370370371,
              "a": 0
            },
            "angles": {
              "torso": 0.0567302460200088,
              "head": 0.023637602508337,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9921299187741531,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 237.6114498040531,
                "y": 139.23567599583885,
                "angle": -0.08
              },
              "R": {
                "x": 473.1819766802038,
                "y": -168.02427189538648,
                "angle": -1.321307911236771
              }
            },
            "feet": {
              "L": {
                "x": 336.9396731017971,
                "y": -2.5061938428018493,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": 4.999999999999943,
                "y": 35,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 19,
          "sourceFrame": null,
          "time": 0.6333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.6333333333333333,
            "root": {
              "x": 193.56704204477523,
              "y": 103.7764060356653,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.999998832022113,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 276.6773166031288,
                "y": 135.49093983280272,
                "angle": -0.08
              },
              "R": {
                "x": 522.6002653074984,
                "y": -168.59793816049125,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 367.7771843949329,
                "y": 4.848962153570028,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": 39.67592592592587,
                "y": 36.345231831303636,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 20,
          "sourceFrame": null,
          "time": 0.6666666666666666,
          "pose": {
            "action": "special2",
            "time": 0.6666666666666666,
            "root": {
              "x": 224.89493176158436,
              "y": 101.75445816186557,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9890779225831022,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 308.0052063199379,
                "y": 133.468991959003,
                "angle": -0.08
              },
              "R": {
                "x": 553.9281550243072,
                "y": -170.61988603429097,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 392.5392456735017,
                "y": 12.018197882614913,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": 72.40740740740736,
                "y": 39.907274451685225,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 21,
          "sourceFrame": null,
          "time": 0.7,
          "pose": {
            "action": "special2",
            "time": 0.7,
            "root": {
              "x": 246.0956703964739,
              "y": 101,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9606738289464055,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 329.2059449548275,
                "y": 132.7145337971374,
                "angle": -0.08
              },
              "R": {
                "x": 575.1288936591968,
                "y": -171.37434419615658,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 409.01660239076904,
                "y": 17.121671855971726,
                "angle": 0,
                "contact": false
              },
              "R": {
                "x": 101.24999999999994,
                "y": 44.514858737132045,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 22,
          "sourceFrame": null,
          "time": 0.7333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.7333333333333333,
            "root": {
              "x": 253.8,
              "y": 100.16077231527112,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.9206240082731869,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 336.91027455835354,
                "y": 131.87530611240857,
                "angle": -0.08
              },
              "R": {
                "x": 582.8332232627231,
                "y": -172.21357188088552,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 124.25925925925918,
                "y": 48.84891432663608,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 23,
          "sourceFrame": null,
          "time": 0.7666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.7666666666666667,
            "root": {
              "x": 253.8,
              "y": 97.9441574887899,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.8747659177246099,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 336.91027455835354,
                "y": 129.65869128592726,
                "angle": -0.08
              },
              "R": {
                "x": 582.8332232627231,
                "y": -174.43018670736672,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 139.49074074074076,
                "y": 51.88806102613535,
                "angle": 0,
                "contact": false
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 24,
          "sourceFrame": null,
          "time": 0.8,
          "pose": {
            "action": "special2",
            "time": 0.8,
            "root": {
              "x": 253.8,
              "y": 94.8017578621145,
              "a": 0
            },
            "angles": {
              "torso": 0.06,
              "head": 0.025,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.8289370144618389,
            "active": true,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 336.91027455835354,
                "y": 126.51629165925192,
                "angle": -0.08
              },
              "R": {
                "x": 582.8332232627231,
                "y": -177.57258633404206,
                "angle": -1.36
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 25,
          "sourceFrame": null,
          "time": 0.8333333333333334,
          "pose": {
            "action": "special2",
            "time": 0.8333333333333334,
            "root": {
              "x": 253.8,
              "y": 91.18517577680306,
              "a": 0
            },
            "angles": {
              "torso": 0.059604794298671854,
              "head": 0.02483533095777994,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7889747556460377,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 336.79171284795507,
                "y": 122.99851099927241,
                "angle": -0.08
              },
              "R": {
                "x": 581.4622589653715,
                "y": -181.48188422328187,
                "angle": -1.3553233992009504
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 26,
          "sourceFrame": null,
          "time": 0.8666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.8666666666666667,
            "root": {
              "x": 253.8,
              "y": 87.5460135744137,
              "a": 0
            },
            "angles": {
              "torso": 0.058471007450599286,
              "head": 0.024362919771083038,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7607165984383701,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 336.45157679353326,
                "y": 119.64279550890126,
                "angle": -0.08
              },
              "R": {
                "x": 577.5308861995779,
                "y": -185.9482305696264,
                "angle": -1.3419069214987585
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 27,
          "sourceFrame": null,
          "time": 0.9,
          "pose": {
            "action": "special2",
            "time": 0.9,
            "root": {
              "x": 253.8,
              "y": 84.3358735965046,
              "a": 0
            },
            "angles": {
              "torso": 0.056676384839650144,
              "head": 0.02361516034985423,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.75,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 335.9131900102486,
                "y": 116.88131118372951,
                "angle": -0.08
              },
              "R": {
                "x": 571.3133669160825,
                "y": -190.4295742820535,
                "angle": -1.32067055393586
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 28,
          "sourceFrame": null,
          "time": 0.9333333333333333,
          "pose": {
            "action": "special2",
            "time": 0.9333333333333333,
            "root": {
              "x": 253.8,
              "y": 82.00635818463385,
              "a": 0
            },
            "angles": {
              "torso": 0.05429867184969226,
              "head": 0.022624446604038444,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7456872427983539,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 335.1998761132612,
                "y": 115.14622401934821,
                "angle": -0.08
              },
              "R": {
                "x": 563.0858767179473,
                "y": -194.3714069645051,
                "angle": -1.2925342835546918
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 29,
          "sourceFrame": null,
          "time": 0.9666666666666667,
          "pose": {
            "action": "special2",
            "time": 0.9666666666666667,
            "root": {
              "x": 253.8,
              "y": 81.00906968035963,
              "a": 0
            },
            "angles": {
              "torso": 0.05141561386459346,
              "head": 0.021423172443580607,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7332757201646091,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 334.3349587177315,
                "y": 114.86970001134864,
                "angle": -0.08
              },
              "R": {
                "x": 553.1256874471449,
                "y": -197.21380025095857,
                "angle": -1.2584180973976893
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 30,
          "sourceFrame": null,
          "time": 1,
          "pose": {
            "action": "special2",
            "time": 1,
            "root": {
              "x": 253.8,
              "y": 80.81501507956233,
              "a": 0
            },
            "angles": {
              "torso": 0.048104956268221574,
              "head": 0.02004373177842566,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.7135555555555555,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 333.34176143881996,
                "y": 115.50330980964429,
                "angle": -0.08
              },
              "R": {
                "x": 541.7104190788644,
                "y": -199.3781553618018,
                "angle": -1.2192419825072887
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 31,
          "sourceFrame": null,
          "time": 1.0333333333333334,
          "pose": {
            "action": "special2",
            "time": 1.0333333333333334,
            "root": {
              "x": 253.8,
              "y": 80.2114843001145,
              "a": 0
            },
            "angles": {
              "torso": 0.04444444444444444,
              "head": 0.018518518518518517,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.6873168724279834,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 332.2436078916869,
                "y": 115.81490698614084,
                "angle": -0.08
              },
              "R": {
                "x": 529.1173295065267,
                "y": -201.9755908724905,
                "angle": -1.175925925925926
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 32,
          "sourceFrame": null,
          "time": 1.0666666666666667,
          "pose": {
            "action": "special2",
            "time": 1.0666666666666667,
            "root": {
              "x": 253.8,
              "y": 79.24673064689992,
              "a": 0
            },
            "angles": {
              "torso": 0.040511823777129904,
              "head": 0.01687992657380413,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.6553497942386831,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 331.06382169149254,
                "y": 115.83330849975482,
                "angle": -0.08
              },
              "R": {
                "x": 515.6226294694306,
                "y": -204.8666372433437,
                "angle": -1.1293899146960373
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 33,
          "sourceFrame": null,
          "time": 1.1,
          "pose": {
            "action": "special2",
            "time": 1.1,
            "root": {
              "x": 253.8,
              "y": 77.98046038004527,
              "a": 0
            },
            "angles": {
              "torso": 0.03638483965014576,
              "head": 0.0151603498542274,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.6184444444444444,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 329.82572645339724,
                "y": 115.59878426464627,
                "angle": -0.08
              },
              "R": {
                "x": 501.5008256544532,
                "y": -207.91423034580566,
                "angle": -1.0805539358600582
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 34,
          "sourceFrame": null,
          "time": 1.1333333333333333,
          "pose": {
            "action": "special2",
            "time": 1.1333333333333333,
            "root": {
              "x": 253.8,
              "y": 76.47237975967732,
              "a": 0
            },
            "angles": {
              "torso": 0.0321412374473599,
              "head": 0.013392182269733294,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.5773909465020577,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 328.5526457925615,
                "y": 115.15160419497477,
                "angle": -0.08
              },
              "R": {
                "x": 487.0241078762929,
                "y": -210.99775667621387,
                "angle": -1.0303379764604257
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 35,
          "sourceFrame": null,
          "time": 1.1666666666666667,
          "pose": {
            "action": "special2",
            "time": 1.1666666666666667,
            "root": {
              "x": 253.8,
              "y": 74.78219504592282,
              "a": 0
            },
            "angles": {
              "torso": 0.0278587625526401,
              "head": 0.01160781773026671,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.5329794238683127,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 327.26790332414555,
                "y": 114.53203820490012,
                "angle": -0.08
              },
              "R": {
                "x": 472.4618062002133,
                "y": -214.0147576882802,
                "angle": -0.9796620235395745
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 36,
          "sourceFrame": null,
          "time": 1.2,
          "pose": {
            "action": "special2",
            "time": 1.2,
            "root": {
              "x": 253.8,
              "y": 72.96961249890849,
              "a": 0
            },
            "angles": {
              "torso": 0.02361516034985424,
              "head": 0.0098396501457726,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.486,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 325.99482266330983,
                "y": 113.78035620858236,
                "angle": -0.08
              },
              "R": {
                "x": 458.07995091971156,
                "y": -216.88175081969607,
                "angle": -0.9294460641399418
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 37,
          "sourceFrame": null,
          "time": 1.2333333333333334,
          "pose": {
            "action": "special2",
            "time": 1.2333333333333334,
            "root": {
              "x": 253.8,
              "y": 71.09433837876108,
              "a": 0
            },
            "angles": {
              "torso": 0.0194881762228701,
              "head": 0.008120073426195876,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.43724279835390933,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 324.75672742521454,
                "y": 112.93682812018096,
                "angle": -0.08
              },
              "R": {
                "x": 444.14097245073907,
                "y": -219.53417330158254,
                "angle": -0.8806100853039629
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 38,
          "sourceFrame": null,
          "time": 1.2666666666666666,
          "pose": {
            "action": "special2",
            "time": 1.2666666666666666,
            "root": {
              "x": 253.8,
              "y": 69.21607894560735,
              "a": 0
            },
            "angles": {
              "torso": 0.015555555555555564,
              "head": 0.006481481481481486,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.38749794238683133,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 323.57694122502016,
                "y": 112.04172385385584,
                "angle": -0.08
              },
              "R": {
                "x": 430.90357947421785,
                "y": -221.92545592795997,
                "angle": -0.8340740740740742
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 39,
          "sourceFrame": null,
          "time": 1.3,
          "pose": {
            "action": "special2",
            "time": 1.3,
            "root": {
              "x": 253.8,
              "y": 67.39454045957402,
              "a": 0
            },
            "angles": {
              "torso": 0.011895043731778427,
              "head": 0.0049562682215743455,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.3375555555555555,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 322.4787876778871,
                "y": 111.13531332376681,
                "angle": -0.08
              },
              "R": {
                "x": 418.62285207662825,
                "y": -224.025234516791,
                "angle": -0.7907580174927115
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 40,
          "sourceFrame": null,
          "time": 1.3333333333333333,
          "pose": {
            "action": "special2",
            "time": 1.3333333333333333,
            "root": {
              "x": 253.8,
              "y": 65.68942918078783,
              "a": 0
            },
            "angles": {
              "torso": 0.00858438613540655,
              "head": 0.003576827556419396,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.2882057613168725,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 321.48559039897555,
                "y": 110.25786644407356,
                "angle": -0.08
              },
              "R": {
                "x": 407.5505822356876,
                "y": -225.8167066613415,
                "angle": -0.7515819026023108
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 41,
          "sourceFrame": null,
          "time": 1.3666666666666667,
          "pose": {
            "action": "special2",
            "time": 1.3666666666666667,
            "root": {
              "x": 253.8,
              "y": 64.16045136937551,
              "a": 0
            },
            "angles": {
              "torso": 0.005701328150307745,
              "head": 0.0023755533959615607,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.2402386831275718,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 320.62067300344586,
                "y": 109.449653128936,
                "angle": -0.08
              },
              "R": {
                "x": 397.935886806534,
                "y": -227.29314041443047,
                "angle": -0.7174657164453083
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 42,
          "sourceFrame": null,
          "time": 1.4,
          "pose": {
            "action": "special2",
            "time": 1.4,
            "root": {
              "x": 253.8,
              "y": 62.86731328546384,
              "a": 0
            },
            "angles": {
              "torso": 0.0033236151603498595,
              "head": 0.001384839650145775,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.19444444444444442,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 319.90735910645844,
                "y": 108.75094329251374,
                "angle": -0.08
              },
              "R": {
                "x": 390.0261082114162,
                "y": -228.45353966534898,
                "angle": -0.68932944606414
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 43,
          "sourceFrame": null,
          "time": 1.4333333333333333,
          "pose": {
            "action": "special2",
            "time": 1.4333333333333333,
            "root": {
              "x": 253.8,
              "y": 61.86972118917953,
              "a": 0
            },
            "angles": {
              "torso": 0.0015289925494007073,
              "head": 0.0006370802289169614,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.15161316872427966,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 319.3689723231737,
                "y": 108.20200684896679,
                "angle": -0.08
              },
              "R": {
                "x": 384.0680053414455,
                "y": -229.29746810521291,
                "angle": -0.6680930785012418
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 44,
          "sourceFrame": null,
          "time": 1.4666666666666666,
          "pose": {
            "action": "special2",
            "time": 1.4666666666666666,
            "root": {
              "x": 253.8,
              "y": 61.227381340649345,
              "a": 0
            },
            "angles": {
              "torso": 0.000395205701328154,
              "head": 0.0001646690422200642,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.11253497942386836,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 319.028836268752,
                "y": 107.84311371245474,
                "angle": -0.08
              },
              "R": {
                "x": 380.3092217462923,
                "y": -229.8190298409047,
                "angle": -0.6546766007990499
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 45,
          "sourceFrame": null,
          "time": 1.5,
          "pose": {
            "action": "special2",
            "time": 1.5,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.07799999999999985,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 46,
          "sourceFrame": null,
          "time": 1.5333333333333334,
          "pose": {
            "action": "special2",
            "time": 1.5333333333333334,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.04879835390946485,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 47,
          "sourceFrame": null,
          "time": 1.5666666666666667,
          "pose": {
            "action": "special2",
            "time": 1.5666666666666667,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.025720164609053464,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 48,
          "sourceFrame": null,
          "time": 1.6,
          "pose": {
            "action": "special2",
            "time": 1.6,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.00955555555555554,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 49,
          "sourceFrame": null,
          "time": 1.6333333333333333,
          "pose": {
            "action": "special2",
            "time": 1.6333333333333333,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0.0010946502057612717,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 50,
          "sourceFrame": null,
          "time": 1.6666666666666667,
          "pose": {
            "action": "special2",
            "time": 1.6666666666666667,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 51,
          "sourceFrame": null,
          "time": 1.7,
          "pose": {
            "action": "special2",
            "time": 1.7,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 52,
          "sourceFrame": null,
          "time": 1.7333333333333334,
          "pose": {
            "action": "special2",
            "time": 1.7333333333333334,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 53,
          "sourceFrame": null,
          "time": 1.7666666666666666,
          "pose": {
            "action": "special2",
            "time": 1.7666666666666666,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        },
        {
          "index": 54,
          "sourceFrame": null,
          "time": 1.8,
          "pose": {
            "action": "special2",
            "time": 1.8,
            "root": {
              "x": 253.8,
              "y": 61,
              "a": 0
            },
            "angles": {
              "torso": 0,
              "head": 0,
              "chain": 0
            },
            "rearView": 0,
            "settle": false,
            "charge": 0,
            "heat": 0,
            "active": false,
            "depth": {
              "upperArmL": 23,
              "forearmL": 37,
              "gauntletL": 40,
              "upperArmR": 25,
              "forearmR": 34,
              "gauntletR": 45
            },
            "hands": {
              "L": {
                "x": 318.91027455835354,
                "y": 107.71453379713739,
                "angle": -0.08
              },
              "R": {
                "x": 379,
                "y": -230,
                "angle": -0.65
              }
            },
            "feet": {
              "L": {
                "x": 415,
                "y": 19,
                "angle": 0,
                "contact": true
              },
              "R": {
                "x": 145,
                "y": 53,
                "angle": 0,
                "contact": true
              }
            },
            "fitAdjustments": {
              "L": 0,
              "R": 0
            }
          }
        }
      ]
    }
  },
  "events": {
    "idle": [],
    "attack": [
      {
        "time": 0.3,
        "type": "punch"
      }
    ],
    "hit": [
      {
        "time": 0.067,
        "type": "hurt"
      }
    ],
    "death": [
      {
        "time": 2.567,
        "frame": 77,
        "type": "bodyImpact",
        "anchor": "shoulderR",
        "basis": "first physical shoulder contact independently alpha-checked"
      }
    ],
    "special1": [
      {
        "time": 0.6666666666666666,
        "type": "groundSmash"
      }
    ],
    "special2": [
      {
        "time": 0.4,
        "type": "dashStart"
      },
      {
        "time": 0.633,
        "type": "dashPunch"
      },
      {
        "time": 0.9,
        "type": "brake"
      }
    ]
  },
  "revision": "unfinished-actions-v8"
};
