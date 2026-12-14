(() => {
  'use strict';
  // One script for captions, recorded narration, chapter navigation and shot timing.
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
      shots:[[0,'gate'],[18,'camp'],[30,'escape','西行途中'],[36,'oasis'],[48,'river','大月氏 · 妫水流域'],[54,'market'],[72,'snow'],[78,'hall','长安 · 汉廷']],
      chapters:[
        {id:'departure',title:'出长安',date:'约公元前 138 年',place:'长安 · 西门',quote:'乃募能使者。',lines:[
          '长安城门外，一支百余人的队伍，正要远行。',
          '汉武帝想找一个盟友，和汉朝一同对抗匈奴。',
          '这个盟友，叫大月氏。张骞要去哪里找他们呢？'
        ]},
        {id:'steppe',title:'十年持节',date:'出塞后十余年',place:'匈奴 · 草原营地',quote:'然骞持汉节不失。',lines:[
          '才出陇西，使团就被匈奴扣下了。这一留，便是十多年。',
          '张骞有了妻儿。那根汉节，他始终带在身边。',
          '等到看守松了，他带着同伴逃了出来，继续向西。'
        ]},
        {id:'dayuan',title:'求盟未果',date:'约公元前 129 年',place:'大宛 · 费尔干纳盆地',quote:'殊无报胡之心。',lines:[
          '又走了几十天，远处，终于露出了大宛的城墙。',
          '大宛派来向导。辗转经过康居，他们见到了大月氏人。',
          '可这里土地肥沃，人们安居已久，早就无心再战。'
        ]},
        {id:'bactria',title:'异乡的蜀布',date:'在西域停留的一年多',place:'大夏 · 市集',quote:'见邛竹杖、蜀布。',lines:[
          '结盟的事没成。在大夏的市集上，张骞却停住了脚步。',
          '蜀地的布，邛山的竹杖，怎么会在这里？',
          '商人从古印度带来了它们。莫非蜀地也有路通往西方？'
        ]},
        {id:'return',title:'归汉',date:'公元前 126 年',place:'归途 · 南山一线',quote:'骞行时百余人，去十三岁，唯二人得还。',lines:[
          '归途中，他们又被扣了一年多，才趁匈奴内乱脱身。',
          '十三年了。当年的百余人，只有张骞和甘父归来。',
          '他们带回了远方的消息。后来，更多的人走上了这条路。'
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
        {id:'flotilla',title:'顺江而下',date:'建安十三年秋',place:'荆州 · 江陵',quote:'《武帝纪》记载，刘琮归降后，曹操进至江陵。',lines:[
          '建安十三年，秋天。江陵城下，船帆一面接着一面。',
          '荆州的刘琮已经归降。曹操的目光，越过了长江。',
          '刘备刚在长坂吃了败仗。江东的孙权，会怎么选？'
        ]},
        {id:'meeting',title:'相遇赤壁',date:'建安十三年冬',place:'长江 · 赤壁',quote:'《周瑜传》记述孙权派周瑜、程普与刘备合兵，双方在赤壁相遇。',lines:[
          '孙权决定和刘备联手。周瑜、程普，率领船队逆流而上。',
          '两支船队相遇的地方，名叫赤壁。',
          '曹军中已经有了疫病。初战失利，他们退到了北岸。'
        ]},
        {id:'light',title:'江上火起',date:'建安十三年冬',place:'长江北岸 · 乌林',quote:'《周瑜传》写到黄盖与江上大火。《武帝纪》另记军中疾疫。',lines:[
          '隔着江水，两军遥遥相望。风，渐渐大了起来。',
          '黄盖的船渐渐驶近。不久，北岸的船队里升起了火光。',
          '浓烟越过江面，大火蔓延到岸上。曹军败退了。'
        ]},
        {id:'rain',title:'北归',date:'建安十三年冬',place:'乌林 · 华容一带',quote:'《武帝纪》及裴松之注记载曹军撤离。周瑜、刘备等随后向南郡推进。',lines:[
          '火光散了，回去的路，却比来时难走得多。',
          '泥泞、饥饿，还有夺去许多人性命的疫病。',
          '曹操留下曹仁守江陵，自己带着余部，回了北方。'
        ]},
        {id:'current',title:'大江两岸',date:'建安十四年',place:'南郡 · 江陵',quote:'《周瑜传》和《先主传》分别记述江陵易手、刘备取得荆州南部诸郡。',lines:[
          '到了第二年，江陵还在争夺中。后来，周瑜拿下了这座城。',
          '刘备也在荆州南部，渐渐站稳了脚跟。',
          '长江依旧东流。后来三国的轮廓，在这里渐渐清晰。'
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
        {id:'rooftop',title:'镜筒的那一头',date:'1609 年末',place:'帕多瓦 · 夜晚',quote:'伽利略改进了望远镜，在帕多瓦展开一系列天文观测。',lines:[
          '夜深了。帕多瓦的屋顶上，还有一点灯火。',
          '在这里，伽利略把改良过的望远镜，对准了夜空。',
          '先看看月亮吧。你猜，它的表面，是光滑的吗？'
        ]},
        {id:'moonlight',title:'暗处的光',date:'1609 年末',place:'月面 · 放大示意',quote:'月面暗区的亮点渐渐与亮区连成一片。伽利略据此推想，月球表面也有山谷。',lines:[
          '沿着月亮的明暗交界，仔细看。暗处，也有亮点。',
          '想想清晨的山谷。谷底还很暗，山尖却先亮了。',
          '伽利略明白了。月亮上，也有高山和低谷。'
        ]},
        {id:'lights',title:'三颗小星',date:'1610 年 1 月',place:'帕多瓦',quote:'一月七日，三颗小星与木星几乎排成直线。次日晚，三颗都出现在木星西边。',lines:[
          '一月七日，望远镜转向了木星。看，两边还有光。',
          '一颗，两颗，三颗。它们和木星，几乎排成一条直线。',
          '可到了第二天晚上，三颗小星，竟全在木星的同一边。'
        ]},
        {id:'satellites',title:'谁绕着谁转',date:'1610 年 1 月',place:'木星系 · 轨道示意',quote:'连日观测后，伽利略辨认出四个天体。它们的位置虽不断变化，却始终追随木星。',lines:[
          '一晚，又一晚。伽利略还看见了第四颗。',
          '它们时而靠近，时而分开，却始终跟着木星。',
          '答案就在眼前。这四颗小星，都在绕着木星转。'
        ]},
        {id:'messenger',title:'把夜空写进书里',date:'1610 年 3 月',place:'帕多瓦 · 观测笔记',quote:'《星际信使》于三月在威尼斯出版。木星有自己的卫星，这为重新理解地球的位置提供了证据。',lines:[
          '这些夜晚，变成了纸上的一幅幅小图。',
          '三月，伽利略的《星际信使》，在威尼斯出版了。',
          '从此，人们知道了。并非天上所有的星，都围着地球转。'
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
      return {chapter,stage,place:place||story.chapters[chapter].place,index,start,end,seconds:time-start,line:Math.floor(time/6)%3};
    }
    return {...story,length,duration,locate};
  });
})();
