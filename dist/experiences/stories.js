(() => {
  'use strict';
  // Cue times are relative to the chapter and come from the recorded take.
  // The final cue clears the subtitle, independently of cuts in the picture.
  const stories = [
    {
      id:'zhang-qian', title:'张骞初使西域', era:'西汉', dates:'约公元前 138 — 前 126 年',
      hook:'百余人从长安出发。十三年后，原使团只有两人归来。',
      cover:'pass', map:'?year=-138&view=china&channels=event&track=zhang-qian-mission&node=zhang-qian-departure',
      ending:['公元前 126 年 · 长安','十三年后','“骞行时百余人，去十三岁，唯二人得还。”','《史记》卷一二三 · 大宛列传'],
      note:'故事采用虚构随员的视角，出发与抵达大月氏的年份取约数。',
      sources:[
        ['司马迁《史记 · 大宛列传》','https://zh.wikisource.org/zh-hans/史記/卷123'],
        ['中国科学院地理科学与资源研究所 · 张骞','https://igsnrr.cas.cn/cbkx/kpyd/dlxj/202009/t20200910_5692662.html']
      ],
      shots:[[0,'gate'],[18,'camp'],[30,'escape','西行途中'],[36,'oasis'],[42,'river','大月氏 · 妫水流域'],[54,'market'],[72,'snow'],[78,'hall','长安 · 汉廷']],
      chapters:[
        {id:'departure',title:'出长安',date:'约公元前 138 年',place:'长安 · 西门',quote:'乃募能使者。',cues:[1.57,5.95,11.33,13.49,16.01],lines:[
          '跟着张骞走出长安的，有一百多人。',
          '这一趟，他们要去西边，找大月氏结盟。',
          '可要见到这个盟友，',
          '就得先穿过匈奴的地盘。'
        ]},
        {id:'steppe',title:'十年持节',date:'出塞后十余年',place:'匈奴 · 草原营地',quote:'然骞持汉节不失。',cues:[0.28,4.91,8.55,12.94,17.78],lines:[
          '刚出陇西，张骞就被匈奴扣住了。',
          '一晃，十多年过去了。',
          '他成了家，却一直留着那根汉节。',
          '后来，他终于逃了出来，继续往西走。'
        ]},
        {id:'dayuan',title:'求盟未果',date:'约公元前 129 年',place:'大宛 · 费尔干纳盆地',quote:'殊无报胡之心。',cues:[2.02,4.42,8.5,11.08,13.82],lines:[
          '从大宛，经过康居，',
          '张骞终于见到了大月氏。',
          '可人家早已安了家，',
          '谁还愿意回去打仗呢？'
        ]},
        {id:'bactria',title:'异乡的蜀布',date:'在西域停留的一年多',place:'大夏 · 市集',quote:'见邛竹杖、蜀布。',cues:[0.28,3.61,7.13,10.2,13.95,17.78],lines:[
          '盟没结成，倒是在大夏的集市上，',
          '张骞一眼认出了两样东西。',
          '蜀地的布，邛山的竹杖。',
          '一打听，竟是从古印度买来的。',
          '难道从蜀地走，也能到这儿？'
        ]},
        {id:'return',title:'归汉',date:'公元前 126 年',place:'归途 · 南山一线',quote:'骞行时百余人，去十三岁，唯二人得还。',cues:[0.32,6.86,9.16,12.78,17.72],lines:[
          '再见到长安的城门，已经是十三年后了。',
          '当年同行的一百多人，',
          '只回来了张骞和甘父。',
          '可这条路，后来走的人越来越多了。'
        ]}
      ]
    },
    {
      id:'chibi', title:'赤壁之战', era:'东汉', dates:'公元 208 — 209 年',
      hook:'那年冬天，江面上的一场大火，改变了长江两岸的命运。',
      cover:'sunset',map:'?year=208&view=china&channels=war&track=red-cliffs-campaign&node=red-cliffs-alliance',
      ending:['建安十四年 · 长江中游','江流依旧','曹操北还，孙权与刘备各自在长江沿岸立足。','赤壁之后，三方的角逐仍在继续。'],
      note:'以普通船员的视角串起赤壁前后的江上见闻。史料手记据《三国志》各传整理，江岸、船型、雨夜与火光为艺术演绎。',
      sources:[
        ['陈寿《三国志 · 周瑜传》','https://zh.wikisource.org/wiki/三國志/卷54'],
        ['陈寿《三国志 · 武帝纪》','https://zh.wikisource.org/zh-hans/三國志/卷01'],
        ['武汉经开区 · 赤壁之战与军山','https://www.whkfq.gov.cn/xwzx/yw/kfqyw/qnxw/202206/t20220618_1989688.html']
      ],
      shots:[[0,'fleet'],[18,'banks'],[36,'blaze'],[54,'mist'],[72,'dawn']],
      chapters:[
        {id:'flotilla',title:'顺江而下',date:'建安十三年秋',place:'荆州 · 江陵',quote:'《武帝纪》记载，刘琮归降后，曹操进至江陵。',cues:[0.28,4.17,7.58,12.05,14.78,17.78],lines:[
          '要是站在江陵的岸边，往江心望去，',
          '你会看见一面又一面的船帆。',
          '这年秋天，荆州的刘琮归降了曹操。',
          '刘备刚在长坂吃了败仗。',
          '江东的孙权，会怎么选呢？'
        ]},
        {id:'meeting',title:'相遇赤壁',date:'建安十三年冬',place:'长江 · 赤壁',quote:'《周瑜传》记述孙权派周瑜、程普与刘备合兵，双方在赤壁相遇。',cues:[0.86,3.42,7.02,9.4,12.92,16.98],lines:[
          '孙权决定跟刘备联手。',
          '周瑜和程普带着船队，逆流而上。',
          '两边在赤壁遇上了。',
          '这时候，曹军里已经有人染了病。',
          '头一仗打下来，曹军退到了北岸。'
        ]},
        {id:'light',title:'江上火起',date:'建安十三年冬',place:'长江北岸 · 乌林',quote:'《周瑜传》写到黄盖与江上大火。《武帝纪》另记军中疾疫。',cues:[1.97,5.27,7.27,11.41,13.57,15.45],lines:[
          '你看，往北岸去的那几条船，',
          '是黄盖的船。',
          '风一起，江上的火就连成了一片，',
          '直烧到岸上。',
          '曹军败退了。'
        ]},
        {id:'rain',title:'北归',date:'建安十三年冬',place:'乌林 · 华容一带',quote:'《武帝纪》及裴松之注记载曹军撤离。周瑜、刘备等随后向南郡推进。',cues:[1.16,5.36,9.7,13.24,16.56],lines:[
          '回家的路，比来时难走多了。',
          '一路泥泞，军中又有疫病。',
          '曹操留下曹仁守江陵，',
          '带着余部，回了北方。'
        ]},
        {id:'current',title:'大江两岸',date:'建安十四年',place:'南郡 · 江陵',quote:'《周瑜传》和《先主传》分别记述江陵易手、刘备取得荆州南部诸郡。',cues:[2.02,6.08,9.92,11.96,15.02],lines:[
          '一年以后，周瑜进了江陵。',
          '刘备也在荆州南部站稳了脚跟。',
          '再看长江两岸，',
          '三国的轮廓，已经隐约可见。'
        ]}
      ]
    },
    {
      id:'galileo',title:'伽利略的星空',era:'帕多瓦',dates:'1609 — 1610 年',
      hook:'昨晚还在木星两边的三颗小星，今晚怎么都在同一边？',
      cover:'terrace',map:'?year=1610&view=europe&channels=person&track=galileo&node=galileo-jupiter',
      ending:['1610 年 · 威尼斯','星际信使','木星身旁的四个光点，如今被称为伽利略卫星。','木卫一 · 木卫二 · 木卫三 · 木卫四'],
      note:'露台、望远镜和笔记为艺术重建。镜中光点按两晚观测记录排列。月面特写、木星云带和卫星轨道采用现代视角，天体大小、距离和时间经过缩放。',
      sources:[
        ['伽利略博物馆 · 《星际信使》','https://catalogue.museogalileo.it/object/GalileoGalileiSidereusNunciusFacsimile.html'],
        ['伽利略博物馆 · 望远镜','https://catalogue.museogalileo.it/object/GalileosTelescope_n01.html'],
        ['莱斯大学 · 伽利略的月面观测','https://galileo.library.rice.edu/sci/observations/moon.html'],
        ['莱斯大学 · 木星的卫星','https://galileo.library.rice.edu/sci/observations/jupiter_satellites.html']
      ],
      shots:[[0,'scope'],[18,'luna'],[36,'eyepiece','帕多瓦 · 1 月 7 日'],[48,'second','帕多瓦 · 1 月 8 日'],
        [54,'moons'],[72,'notebook'],[84,'infinity','木星系 · 轨道示意']],
      chapters:[
        {id:'rooftop',title:'镜筒的那一头',date:'1609 年末',place:'帕多瓦 · 夜晚',quote:'伽利略改进了望远镜，在帕多瓦展开一系列天文观测。',cues:[0.42,2.6,6.94,10.74,14.38,17.58],lines:[
          '四百多年前的一个晚上，',
          '意大利的帕多瓦，渐渐安静了下来。',
          '这时，要是你也在伽利略身边，',
          '凑到他的望远镜前看一眼，',
          '你会看见一个很不一样的月亮。'
        ]},
        {id:'moonlight',title:'暗处的光',date:'1609 年末',place:'月面 · 放大示意',quote:'月面暗区的亮点渐渐与亮区连成一片。伽利略据此推想，月球表面也有山谷。',cues:[0.28,4.31,6.14,9.67,12.18,15.38,17.78],lines:[
          '你看，月亮上那条明暗交界的线，',
          '怎么坑坑洼洼的？',
          '暗的那一边，还有几处亮点。',
          '想想清晨的山谷吧。',
          '谷底还是黑的，山尖上，',
          '已经有了阳光。'
        ]},
        {id:'lights',title:'三颗小星',date:'1610 年 1 月',place:'帕多瓦',quote:'一月七日，三颗小星与木星几乎排成直线。次日晚，三颗都出现在木星西边。',cues:[1.1,3.34,6.5,9.0,11.78,16.66],lines:[
          '再看看木星。',
          '一月七号这天，伽利略发现，',
          '木星旁边有三颗小星。',
          '左边两颗，右边一颗。',
          '可第二天晚上，三颗竟然都在右边了。'
        ]},
        {id:'satellites',title:'谁绕着谁转',date:'1610 年 1 月',place:'木星系 · 轨道示意',quote:'连日观测后，伽利略辨认出四个天体。它们的位置虽不断变化，却始终追随木星。',cues:[0.28,2.24,5.02,10.45,12.26,15.09,17.78],lines:[
          '接下来的几个晚上，',
          '伽利略又看见了第四颗。',
          '这些小星，今天在这边，明天在那边，',
          '却从来没走远。',
          '慢慢地，他看明白了。',
          '它们都在绕着木星转。'
        ]},
        {id:'messenger',title:'把夜空写进书里',date:'1610 年 3 月',place:'帕多瓦 · 观测笔记',quote:'《星际信使》于三月在威尼斯出版。木星有自己的卫星，这为重新理解地球的位置提供了证据。',cues:[0.28,2.74,7.34,12.25,14.18,17.78],lines:[
          '翻开伽利略的观测笔记，',
          '每一行小小的圆点，都是一个夜晚。',
          '这一年三月，《星际信使》在威尼斯出版了。',
          '从此，人们知道，',
          '天上的星，并不都围着地球转。'
        ]}
      ]
    }
  ];
  window.atlasEpisodes=stories.map(story=>{
    const length=18,duration=length*story.chapters.length;
    function locate(seconds){
      const time=Math.max(0,Math.min(seconds,duration-.001));
      const chapter=Math.floor(time/length),shots=story.shots;
      const index=shots.findIndex((_,i)=>!shots[i+1] || time<shots[i+1][0]);
      const [start,stage,place]=shots[index],end=shots[index+1]?.[0] ?? duration;
      const section=story.chapters[chapter],local=time-chapter*length;
      const {cues}=section;
      let line=0;
      while(line+1<section.lines.length && local>=cues[line+1])line++;
      const speaking=local>=cues[0] && local<cues[cues.length-1];
      return {chapter,stage,place:place||section.place,index,start,end,seconds:time-start,line,speaking};
    }
    return {...story,length,duration,locate};
  });
})();
