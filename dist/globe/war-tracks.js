// Nodes are ordered within a war, including events in the same civil year.
// A chronicleTitle reuses the dated record, location and sources in the atlas.
window.ATLAS_WAR_TRACKS = [
  {
    id: 'greco-persian-wars', name: '希波战争', scope: 'world', nodes: [
      {
        id: 'ionian-revolt', year: -499, phase: '爆发', place: '米利都', area: 'westasia', location: [27.28, 37.53],
        title: '伊奥尼亚起义从米利都兴起', detail: '小亚细亚西岸的希腊城邦起兵反抗波斯统治。米利都的阿里斯塔戈拉斯向希腊本土求援，雅典等城邦加入冲突。',
        source: '《伊朗百科全书》· 伊奥尼亚起义', sourceUrl: 'https://www.iranicaonline.org/articles/ionian-revolt/',
      },
      {
        id: 'greco-persian-wars-sardis', year: -498, phase: '起义扩大', place: '萨第斯', area: 'westasia', location: [28.04, 38.49],
        title: '起义者与雅典等城邦的援军进入萨第斯', detail: '波斯总督仍守住城堡。城区大火和随后的撤退，使这场沿海起义牵动更多城邦。',
        source: '《世界历史百科全书》· 阿尔塔弗涅斯年表', sourceUrl: 'https://www.worldhistory.org/timeline/artaphernes/',
      },
      {
        id: 'greco-persian-wars-miletus', year: -494, phase: '起义受挫', place: '米利都', area: 'westasia', location: [27.28, 37.53],
        title: '拉德海战后米利都陷落', detail: '伊奥尼亚城邦的联合舰队失利，起义中心米利都被波斯占领。部分居民被迁往远方。',
        source: '《世界历史百科全书》· 伊奥尼亚', sourceUrl: 'https://www.worldhistory.org/ionia/',
      },
      {
        id: 'marathon', year: -490, phase: '会战', place: '马拉松平原', area: 'europe', location: [23.98, 38.12],
        title: '雅典与普拉提亚军队在马拉松获胜', detail: '在雅典东北的平原上，雅典人和普拉提亚盟军击败波斯远征军。大流士一世此次对雅典的远征告终。',
        source: '希腊文化部 · 马拉松胜利纪念碑', sourceUrl: 'https://2500years.culture.gov.gr/en/chapters/persiki-polemi/to-tropaio-ton-athinaion-ston-marathona',
      },
      {
        id: 'greco-persian-wars-thermopylae', year: -480, phase: '关口失守', place: '温泉关', area: 'europe', location: [22.54, 38.8],
        title: '薛西斯率领的大军通过温泉关', detail: '列奥尼达斯与一部分希腊守军战死。通往中希腊的道路打开，雅典居民大批撤离。',
        source: '《世界历史百科全书》· 温泉关年表', sourceUrl: 'https://www.worldhistory.org/timeline/thermopylae/',
      },
      {
        id: 'salamis', year: -480, phase: '转折', place: '萨拉米斯海峡', area: 'europe', location: [23.57, 37.95],
        title: '希腊城邦联合舰队在萨拉米斯获胜', detail: '薛西斯一世的军队进入雅典后，希腊城邦舰队在附近海峡击败波斯舰队。波斯的部分陆军继续留在希腊作战。',
        source: '希腊文化部 · 萨拉米斯海战', sourceUrl: 'https://2500years.culture.gov.gr/en/chapters/i-naumachia-tis-salaminas/epitimvia-stili',
      },
      {
        id: 'plataea', year: -479, phase: '决战', place: '普拉提亚', area: 'europe', location: [23.27, 38.22],
        title: '希腊联军在普拉提亚击败波斯主力', detail: '联军在维奥蒂亚击败马尔多尼奥斯率领的波斯军队，结束了这次对希腊本土的入侵。此后双方仍在爱琴海和小亚细亚交战。',
        source: '希腊文化部 · 普拉提亚纪念三脚鼎', sourceUrl: 'https://2500years.culture.gov.gr/en/chapters/persiki-polemi/o-tripodas-ton-plataion',
      },
    ],
  },
  {
    id: 'qin-unification', name: '秦统一六国战争', scope: 'huaxia', nodes: [
      {
        id: 'qin-annexes-han', year: -230, phase: '灭韩', place: '新郑', area: 'china', location: [113.72, 34.40],
        title: '秦灭韩，新郑失去国都地位', detail: '秦俘获韩王安，将韩地纳入郡县。新郑作为韩国都城的历史结束，韩成为六国中第一个被秦吞并的国家。',
        source: '郑州市人大常委会 · 郑韩故城史迹', sourceUrl: 'https://www.zzrd.gov.cn/html/news/4/2014-05/29/6330.html',
      },
      {
        id: 'handan-falls', year: -228, phase: '破赵', place: '邯郸', area: 'china', location: [114.46, 36.57],
        title: '秦攻取邯郸，俘赵王迁', detail: '赵都邯郸落入秦手。赵公子嘉率余部退到代地，仍维持政权，直至公元前222年被秦吞并。',
        source: '北京市国防动员办公室 · 秦灭赵之战', sourceUrl: 'https://gdb.beijing.gov.cn/rf_rfwh/rf_fkfzzs/201911/t20191121_518041.html',
      },
      {
        id: 'qin-unification-ji', year: -226, phase: '燕都失守', place: '蓟城', area: 'china', location: [116.35, 39.89],
        title: '秦军取得燕都蓟城', detail: '王翦等击败燕、代联军后进入蓟城。燕王喜率余部退往辽东，燕国尚未完全消亡。',
        source: '《史记》卷六 · 秦始皇本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/秦始皇本纪',
      },
      {
        id: 'daliang-falls', year: -225, phase: '灭魏', place: '大梁', area: 'china', location: [114.35, 34.80],
        title: '大梁陷落，魏国灭亡', detail: '魏都大梁失守，魏王假降秦。秦取得魏地，战国时期以大梁为中心的魏国政权终结。',
        source: '陕西地方志 · 秦王政二十二年大事记', sourceUrl: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsz/szdylpdf/201404/P020240923616206405975.pdf#page=50',
      },
      {
        id: 'qin-unification-chu', year: -223, phase: '楚国灭亡', place: '寿春一带', area: 'china', location: [116.78, 32.57],
        title: '秦军控制楚地，楚国王统终结', detail: '楚王负刍被俘后，项燕等继续拥立昌平君。昌平君败亡，楚地陆续设郡。',
        source: '《史记》卷六 · 秦始皇本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/秦始皇本纪',
      },
      {
        id: 'qin-unification-liaodong', year: -222, phase: '燕国灭亡', place: '辽东·襄平一带', area: 'china', location: [123.17, 41.27],
        title: '秦军在辽东俘获燕王喜', detail: '燕王离开蓟城数年后，王贲进入辽东。燕的残余政权至此终结。',
        source: '《史记》卷六 · 秦始皇本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/秦始皇本纪',
      },
      {
        id: 'qin-unification-dai', year: -222, phase: '代国灭亡', place: '代地（今蔚县一带）', area: 'china', location: [114.57, 39.84],
        title: '王贲回师，代王嘉被俘', detail: '邯郸失守后赵公子嘉在北方延续的政权也告结束。东方六国只余齐国。',
        source: '《史记》卷六 · 秦始皇本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/秦始皇本纪',
      },
      {
        id: 'qin-unification-linzi', year: -221, phase: '齐国归降', place: '临淄', area: 'china', location: [118.34, 36.86],
        title: '秦军进入临淄，齐王建降秦', detail: '齐国首都易手，延续数代的诸侯国兼并战争由此结束，秦王政随后改用皇帝称号。',
        source: '《史记》卷六 · 秦始皇本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/秦始皇本纪',
      },
      {
        id: 'qin-unifies', phase: '结束', place: '咸阳', chronicleTitle: '秦统一六国',
      },
    ],
  },
  {
    id: 'second-punic-war', name: '第二次布匿战争', scope: 'world', nodes: [
      {
        id: 'saguntum-falls', year: -219, phase: '导火索', place: '萨贡托', area: 'europe', location: [-0.28, 39.68],
        title: '汉尼拔攻下萨贡托', detail: '迦太基军队夺取伊比利亚半岛东岸的萨贡托。罗马就这座城市的命运向迦太基交涉，双方次年正式开战。',
        source: '世界历史百科 · 第二次布匿战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Second_Punic_War/',
      },
      {
        id: 'rome-carthage-war', year: -218, phase: '开战', place: '迦太基', area: 'africa', location: [10.32, 36.85],
        title: '罗马使团在迦太基宣布开战', detail: '罗马派使节到迦太基追究萨贡托陷落的责任。交涉破裂，两国进入战争状态。',
        source: '美国中西部及南部古典学会 · 李维与波利比乌斯笔下的使团', sourceUrl: 'https://camws.org/sites/default/files/26862%20Livius%20Criticus.pdf#page=1',
      },
      {ref: 'hannibal-trebia'},
      {ref: 'hannibal-trasimene'},
      {
        id: 'cannae', year: -216, phase: '会战', place: '坎尼', area: 'europe', location: [16.15, 41.30],
        title: '汉尼拔在坎尼击败罗马军队', detail: '罗马在意大利南部蒙受重创。汉尼拔赢得了这场会战，罗马仍继续作战，战争又延续了十多年。',
        source: '意大利文化部 · 坎尼考古公园', sourceUrl: 'https://cultura.gov.it/luogo/parco-archeologico-di-canne-della-battaglia-e-antiquarium',
      },
      {
        id: 'second-punic-war-syracuse', year: -212, phase: '西西里', place: '叙拉古', area: 'europe', location: [15.29, 37.06],
        title: '罗马军队攻占叙拉古', detail: '叙拉古在希耶隆二世去世后改变阵营。马塞卢斯围城多时，破城时学者阿基米德遇难。',
        source: '《世界历史百科全书》· 第二次布匿战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Second_Punic_War/',
      },
      {
        id: 'second-punic-war-carthago-nova', year: -209, phase: '伊比利亚', place: '新迦太基（今卡塔赫纳）', area: 'europe', location: [-0.99, 37.6],
        title: '西庇阿占领新迦太基', detail: '迦太基在伊比利亚的重要港口及城内财物落入罗马手中，半岛战局逐渐逆转。',
        source: '《世界历史百科全书》· 第二次布匿战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Second_Punic_War/',
      },
      {
        id: 'second-punic-war-metaurus', year: -207, phase: '意大利', place: '梅陶罗河下游一带', area: 'europe', location: [12.87, 43.75],
        title: '哈斯德鲁巴在梅陶罗河战败身亡', detail: '汉尼拔的弟弟从伊比利亚进入意大利，未能与汉尼拔会师。罗马的北方压力减轻。',
        source: '《世界历史百科全书》· 第二次布匿战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Second_Punic_War/',
      },
      {
        id: 'second-punic-war-ilipa', year: -206, phase: '伊比利亚', place: '伊利帕（今塞维利亚附近）', area: 'europe', location: [-5.99, 37.51],
        title: '西庇阿在伊利帕获胜', detail: '迦太基在伊比利亚的主力战败，随后退出主要据点。罗马开始把战争重心转向北非。',
        source: '《世界历史百科全书》· 第二次布匿战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Second_Punic_War/',
      },
      {
        id: 'zama', year: -202, phase: '转折', place: '扎马一带', area: 'africa', location: [9.29, 36.11],
        title: '西庇阿在北非击败汉尼拔', detail: '战事转至北非后，罗马统帅西庇阿与努米底亚盟军获胜。迦太基随后接受议和。',
        source: '芝加哥大学 · 弗兰克《罗马史》第七章', sourceUrl: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/secondary/FRAAHR/7%2A.html',
      },
      {
        id: 'carthage-peace', year: -201, phase: '和约', place: '迦太基', area: 'africa', location: [10.32, 36.85],
        title: '迦太基与罗马缔结和约', detail: '迦太基放弃海外领地，承担赔款，其对外用兵也受到约束。第二次布匿战争结束。',
        source: '阿庇安《罗马史》· 布匿战争', sourceUrl: 'https://www.livius.org/sources/content/appian/appian-the-punic-wars/appian-the-punic-wars-14',
      },
    ],
  },
  {
    id: 'chen-sheng-uprising', name: '陈胜、吴广起义', scope: 'huaxia', nodes: [
      {
        id: 'dazexiang-uprising', phase: '爆发', place: '大泽乡', chronicleTitle: '陈胜、吴广在大泽乡起事',
      },
      {
        id: 'chen-sheng-king', year: -209, phase: '建政', place: '陈县', area: 'china', location: [114.89, 33.73],
        title: '陈胜在陈县称王', detail: '进入陈县后，陈胜召集当地三老豪杰议事，称王，号张楚。大泽乡出发的起义军由此有了自己的政权。',
        source: '司马迁《史记》· 陈涉世家', sourceUrl: 'https://www.shidianguji.com/book/SK0698/chapter/1l9z5yz6kndij',
      },
      {
        id: 'chen-sheng-death', year: -208, phase: '败亡', place: '下城父一带', area: 'china', location: [116.22, 33.50],
        title: '陈胜退至下城父遇害', detail: '秦军攻破张楚军队后，陈胜在退途中被随从杀害。陈胜所遣各部及其他反秦势力仍在继续起兵。',
        source: '周口市人民政府 · 陈胜、吴广', sourceUrl: 'https://www.zhoukou.gov.cn/page_pc/zjzk/zkyx/rwzk/articleADD58E749CE0480F8AFED38AA38900CA.html',
      },
    ],
  },
  {
    id: 'first-jewish-roman-war', name: '第一次犹太战争', scope: 'world', nodes: [
      {
        id: 'jerusalem-revolt', year: 66, phase: '爆发', place: '耶路撒冷', area: 'westasia', location: [35.235, 31.778],
        title: '耶路撒冷圣殿停止为罗马皇帝献祭', detail: '圣殿原来每日为皇帝举行献祭。祭司停止这一仪式，公开打破与罗马的政治关系，成为起义爆发的标志。',
        source: '《哈佛神学评论》· 公元66年的献祭争议', sourceUrl: 'https://www.cambridge.org/core/journals/harvard-theological-review/article/abs/debate-on-the-loyal-sacrifices-ad-66/17834B5C6DCDD7B5E97838350BBB9B3C',
      },
      {
        id: 'jerusalem-second-temple', phase: '转折', place: '耶路撒冷', chronicleTitle: '耶路撒冷第二圣殿被毁',
      },
      {
        id: 'masada-falls', year: 73, phase: '结束', place: '马萨达', area: 'westasia', location: [35.35, 31.315],
        title: '马萨达要塞陷落', detail: '耶路撒冷失守后，死海西岸的马萨达仍由起义者据守。罗马军队最终占领要塞，战争结束。',
        approximate: true,
        source: '大都会艺术博物馆 · 罗马与帕提亚之间的世界', sourceUrl: 'https://www.metmuseum.org/exhibitions/listings/2019/world-between-empires-art-and-identity-ancient-middle-east/exhibition-galleries',
      },
    ],
  },
  {
    id: 'an-shi-rebellion', name: '安史之乱', scope: 'huaxia', nodes: [
      {
        id: 'fanyang-revolt', phase: '爆发', place: '范阳', chronicleTitle: '安禄山从范阳起兵，安史之乱爆发',
      },
      {
        id: 'an-lushan-luoyang', year: 756, phase: '建政', place: '洛阳', area: 'china', location: [112.47, 34.68],
        title: '安禄山在洛阳称帝', detail: '安禄山以洛阳为都，建立燕政权。唐的东都成为与朝廷相抗的政治中心。',
        source: '陕西师范大学 · 武则天的洛阳、玄宗的长安', sourceUrl: 'https://www.snu.edu.cn/info/1016/2855.htm',
      },
      {
        id: 'an-shi-rebellion-mawei', year: 756, phase: '西行', place: '马嵬坡', area: 'china', location: [108.38, 34.32],
        title: '唐玄宗西行途中发生马嵬坡事变', detail: '潼关失守后，玄宗离开长安。随行军士在马嵬哗变，杨国忠等人被杀，杨贵妃身亡。',
        source: '《兴平县志》· 马嵬坡事变', sourceUrl: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923610153985830.pdf#page=35',
      },
      {
        id: 'tang-recovers-changan', year: 757, phase: '转折', place: '长安', area: 'china', location: [108.94, 34.25],
        title: '唐军收复长安', detail: '唐军与回纥援军收复长安，随后收复洛阳。朝廷得以返回都城，河北等地的战事仍在继续。',
        source: '陕西地方志 · 《武功县志》', sourceUrl: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923609703350740.pdf#page=47',
      },
      {
        id: 'an-shi-rebellion-yecheng', year: 759, phase: '相州失利', place: '邺城', area: 'china', location: [114.62, 36.34],
        title: '唐军围攻邺城失败', detail: '安庆绪被围期间，史思明率部南下。相州战事结束后，史思明杀安庆绪，夺取燕政权。',
        source: '《资治通鉴》卷二百二十一 · 唐纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/資治通鑑_(維基文庫點校本)/卷221',
      },
      {
        id: 'an-shi-rebellion-luoyang', year: 762, phase: '东都易手', place: '洛阳', area: 'china', location: [112.46, 34.68],
        title: '唐与回纥联军重新取得洛阳', detail: '史朝义从东都败退河北，多名燕将随后向唐廷归降。叛乱进入最后阶段。',
        source: '《资治通鉴》卷二百二十二 · 唐纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/資治通鑑_(四部叢刊本)/卷第二百二十二',
      },
      {
        id: 'shi-chaoyi-defeat', year: 763, phase: '结束', place: '幽州一带', area: 'china', location: [116.3, 40.0],
        title: '史朝义败亡，安史之乱结束', detail: '史朝义败走河北，部将相继归降唐廷。燕政权瓦解，河北部分旧将获准继续出任地方节度使。',
        source: '清华大学出版社 · 安史之乱与河北藩镇', sourceUrl: 'https://www.tup.tsinghua.edu.cn/upload/books/yz/078987-01.pdf#page=12',
      },
    ],
  },
  {
    id: 'hundred-years-war', name: '英法百年战争', scope: 'world', nodes: [
      {
        id: 'guyenne-dispute', year: 1337, phase: '爆发', place: '圣马凯尔', area: 'europe', location: [-0.23, 44.57],
        title: '英法围绕吉耶讷领地开战', detail: '法国官员试图接管波尔多上游的圣马凯尔。随后腓力六世宣布收回英王在西南法兰西的封地，两国就当地归属展开长期战争。',
        source: '明尼苏达大学 · 百年战争初期的加斯科涅', sourceUrl: 'https://conservancy.umn.edu/server/api/core/bitstreams/44c787c9-9c84-48f5-ae40-ac2bc7115101/content#page=22',
      },
      {
        id: 'crecy', year: 1346, phase: '会战', place: '克雷西', area: 'europe', location: [1.89, 50.26],
        title: '英军赢得克雷西会战', detail: '战争初期，爱德华三世的军队在法国北部击败法军。英军次年占领加来，在海峡对岸取得长期据点。',
        source: '英国皇家军械博物馆 · 百年战争', sourceUrl: 'https://royalarmouries.org/objects-and-stories/stories/the-hundred-years-war-1337-1453',
      },
      {
        id: 'agincourt', year: 1415, phase: '会战', place: '阿金库尔', area: 'europe', location: [2.14, 50.46],
        title: '亨利五世在阿金库尔获胜', detail: '亨利五世在法兰西北部取得胜利。此后数年，英格兰王室把在法国北部的控制扩展到诺曼底的大部分地区。',
        source: '英国皇家军械博物馆 · 百年战争', sourceUrl: 'https://royalarmouries.org/objects-and-stories/stories/the-hundred-years-war-1337-1453',
      },
      {
        id: 'orleans-relieved', year: 1429, phase: '转折', place: '奥尔良', area: 'europe', location: [1.91, 47.90],
        title: '贞德参与解除奥尔良之围', detail: '贞德随援军进入奥尔良。英军于五月撤围，法军掌握卢瓦尔河中段局势，王太子查理同年得以赴兰斯加冕。',
        source: '英国皇家军械博物馆 · 百年战争', sourceUrl: 'https://royalarmouries.org/objects-and-stories/stories/the-hundred-years-war-1337-1453',
      },
      {
        id: 'castillon', year: 1453, phase: '决战', place: '卡斯蒂永', area: 'europe', location: [-0.01, 44.86],
        title: '法军在卡斯蒂永击败英军', detail: '英格兰统帅塔尔博特在卡斯蒂永阵亡。波尔多的英方守军失去外援，法军得以围城。',
        source: '加斯科涅卷宗项目 · 1453年阿基坦纪年', sourceUrl: 'https://www.gasconrolls.org/en/edition/calendars/C61_140/chronological.html',
      },
      {
        id: 'bordeaux-surrenders', year: 1453, phase: '结束', place: '波尔多', area: 'europe', location: [-0.57, 44.84],
        title: '波尔多向法国国王投降', detail: '十月，波尔多的守军与法方议定撤离。英格兰失去在西南法兰西的统治，百年战争的主要战事结束。',
        source: '加斯科涅卷宗项目 · 1453年阿基坦纪年', sourceUrl: 'https://www.gasconrolls.org/en/edition/calendars/C61_140/chronological.html',
      },
    ],
  },
  {
    id: 'conquest-of-tenochtitlan', name: '特诺奇蒂特兰征服战争', scope: 'world', nodes: [
      {
        id: 'tenochtitlan-entry', year: 1519, phase: '入城', place: '特诺奇蒂特兰', area: 'northamerica', location: [-99.13, 19.43],
        title: '蒙特祖马二世与科尔特斯在都城相见', detail: '十一月，科尔特斯及其原住民盟友进入墨西加都城。蒙特祖马二世最初接待来者，后来遭西班牙人扣押。',
        source: '墨西哥国立自治大学 · 蒙特祖马与科尔特斯的会面', sourceUrl: 'https://e1.portalacademico.cch.unam.mx/alumno/historiademexico1/unidad3/conquistademexico/conquistadetenochtitlan',
      },
      {
        id: 'tenochtitlan-retreat', year: 1520, phase: '转折', place: '特诺奇蒂特兰西堤', area: 'northamerica', location: [-99.17, 19.44],
        title: '墨西加人迫使科尔特斯一行撤出都城', detail: '城中交战后，西班牙人及盟友连夜沿通往特拉科潘的堤道撤退，损失惨重。退至特拉斯卡拉后，他们重新集结。',
        source: '墨西哥国立自治大学 · 特诺奇蒂特兰的征服', sourceUrl: 'https://e1.portalacademico.cch.unam.mx/alumno/historiademexico1/unidad3/conquistademexico/conquistadetenochtitlan',
      },
      {
        id: 'tenochtitlan-fall', phase: '陷落', place: '特诺奇蒂特兰', chronicleTitle: '特诺奇蒂特兰陷落',
      },
    ],
  },
  {
    id: 'babur-northern-india', name: '巴布尔征服北印度', scope: 'world', nodes: [
      {
        id: 'panipat-babur', phase: '建政', place: '帕尼帕特', chronicleTitle: '巴布尔在帕尼帕特奠立莫卧儿政权',
      },
      {
        id: 'khanua', year: 1527, phase: '会战', place: '坎瓦', area: 'southasia', location: [77.54, 27.04],
        title: '巴布尔在坎瓦击败拉杰普特联军', detail: '梅瓦尔君主拉纳·桑伽率领诸部与巴布尔争夺北印度。坎瓦一役巩固了新兴莫卧儿政权在阿格拉周边的地位。',
        source: '印度高校信息与图书馆网络中心 · 莫卧儿帝国的建立', sourceUrl: 'https://ebooks.inflibnet.ac.in/icp01/chapter/origin-and-foundation-of-mughal-empire-babar-humayun-and-sher-shah-interregnum/',
      },
      {
        id: 'ghaghra', year: 1529, phase: '东进', place: '加格拉河口一带', area: 'southasia', location: [84.76, 25.73],
        title: '巴布尔在加格拉河一带击败阿富汗诸部', detail: '巴布尔继续沿恒河向东扩张，在比哈尔与阿富汗势力交战并获胜。莫卧儿政权的影响由德里、阿格拉一带延伸到恒河中游。',
        source: '北孟加拉大学 · 莫卧儿统治下的比哈尔', sourceUrl: 'https://ir.nbu.ac.in/server/api/core/bitstreams/29ffb832-06ae-48f4-87b3-0b1d42370e0a/content#page=24',
      },
    ],
  },
  {
    id: 'moroccan-invasion-songhai', name: '摩洛哥入侵桑海', scope: 'world', nodes: [
      {
        id: 'marrakesh-expedition', year: 1590, phase: '出征', place: '马拉喀什', area: 'africa', location: [-7.99, 31.63],
        title: '萨阿德王朝的远征军从马拉喀什出发', detail: '摩洛哥苏丹派出的军队在十月离开马拉喀什，穿越撒哈拉沙漠，前往桑海控制的尼日尔河流域。',
        source: '联合国教科文组织 · 《非洲通史》第五卷', sourceUrl: 'https://unesdoc.unesco.org/ark:/48223/pf0000121577',
      },
      {
        id: 'tondibi', year: 1591, phase: '转折', place: '通迪比', area: 'africa', location: [-0.23, 16.65],
        title: '桑海军在通迪比战败', detail: '摩洛哥远征军在桑海都城加奥以北的尼日尔河畔获胜。桑海王廷失去保卫河湾主要城市的能力。',
        source: '大都会艺术博物馆 · 撒哈拉南缘的艺术与帝国', sourceUrl: 'https://www.metmuseum.org/exhibitions/sahel-art-empire-sahara/inside-the-exhibition',
      },
      {
        id: 'gao-occupied', year: 1591, phase: '陷落', place: '加奥', area: 'africa', location: [-0.04, 16.27],
        title: '摩洛哥远征军占领桑海都城加奥', detail: '通迪比战败后，加奥落入远征军之手，尼日尔河沿岸多个商贸中心也相继易手。桑海势力退往南方，继续抵抗。',
        source: '联合国教科文组织 · 《非洲通史》第五卷', sourceUrl: 'https://unesdoc.unesco.org/ark:/48223/pf0000121577',
      },
    ],
  },
  {
    id: 'imjin-war', name: '壬辰战争（万历朝鲜之役）', scope: 'huaxia', nodes: [
      {
        id: 'busan-invasion', year: 1592, phase: '爆发', place: '釜山', area: 'eastasia', location: [129.05, 35.14],
        title: '日军在釜山登陆，侵朝战争爆发', detail: '丰臣秀吉派出的军队在朝鲜半岛东南沿海登陆，迅速向汉城推进。朝鲜朝廷撤向北方，并向明廷求援。',
        source: '《成均东亚研究学刊》· 壬辰战争首年', sourceUrl: 'https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART003203357',
      },
      {
        id: 'pyongyang-recovers', year: 1593, phase: '转折', place: '平壤', area: 'eastasia', location: [125.75, 39.03],
        title: '朝鲜与明朝联军收复平壤', detail: '联军夺回平壤城，日军向汉城方向撤退。朝鲜北部的重要城市由此回到朝鲜王朝控制下。',
        source: '韩国国立中央博物馆 · 壬辰倭乱', sourceUrl: 'https://modu.museum.go.kr/explore/video/632',
      },
      {
        id: "namwon-1597", year: 1597, phase: "南原陷落", place: "南原", area: "eastasia", location: [127.38, 35.41],
        title: "日军再度侵朝，明军与朝鲜守军在南原战败", detail: "日军在第二次侵朝中攻陷全罗道南原，明将杨元率部守城失利。战事再次逼近朝鲜首都方向。",
        source: "韩国国史编纂委员会 · 万历二十五年南原之战记载", sourceUrl: "https://db.history.go.kr/item/compareViewer.do?levelId=jo_023_0010_0010_0820",
      },
      {
        id: 'noryang', year: 1598, phase: '结束', place: '露梁海峡', area: 'eastasia', location: [127.87, 34.95],
        title: '露梁海战后，日军撤离朝鲜', detail: '朝鲜与明朝水师在露梁与撤退的日军交战，朝鲜将领李舜臣阵亡。此役成为这场战争的最后一次海上大战。',
        source: '韩国学中央研究院 · 露梁海战', sourceUrl: 'https://encykorea.aks.ac.kr/Article/E0012716',
      },
    ],
  },
  {
    id: 'chu-han-contention', name: '楚汉战争', scope: 'huaxia', nodes: [
      {
        id: 'hongmen-banquet', year: -206, phase: '前奏', place: '鸿门', area: 'china', location: [109.28, 34.46],
        title: '刘邦到鸿门会见项羽',
        detail: '秦都陷落后，项羽率军进入关中。刘邦到鸿门赴宴，暂时缓和了双方围绕关中归属的冲突。',
        source: '中国新闻网 · 鸿门宴史迹', sourceUrl: 'https://www.chinanews.com/cul/news/2008/12-04/1473780.shtml',
      },
      {
        id: 'chu-han-pengcheng', year: -205, phase: '转折', place: '彭城', area: 'china', location: [117.185, 34.265],
        title: '项羽在彭城击败刘邦联军',
        detail: '刘邦率诸侯联军占领彭城，项羽回师击败联军。刘邦退向荥阳，争夺楚都的战事转为楚汉长期对峙。',
        source: '司马迁《史记》· 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記/卷008',
      },
      {
        id: 'chu-han-contention-xingyang', year: -204, phase: '被围', place: '荥阳一带', area: 'china', location: [113.4, 34.95],
        title: '刘邦在荥阳被围后脱身', detail: '楚汉围绕成皋和荥阳反复交战。刘邦离开荥阳，汉方守臣周苛等人随后遇害。',
        source: '《史记》卷七 · 项羽本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記/卷007',
      },
      {
        id: 'chu-han-contention-chenggao', year: -203, phase: '成皋易手', place: '成皋（今荥阳汜水一带）', area: 'china', location: [113.19, 34.82],
        title: '汉军再度取得成皋', detail: '项羽东往处理彭越的活动，曹咎等战败。刘邦得以重新控制成皋及其附近的粮仓。',
        source: '《史记》卷七 · 项羽本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記/卷007',
      },
      {
        id: 'chu-han-contention-honggou', year: -203, phase: '议和', place: '鸿沟（荥阳一带）', area: 'china', location: [113.48, 34.9],
        title: '楚汉约定以鸿沟为界', detail: '两方议定分界，项羽送还刘邦的家属。协议未能持久，楚汉双方很快重新交战。',
        source: '《史记》卷七 · 项羽本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記/卷007',
      },
      {
        id: 'chu-han-gaixia', year: -202, phase: '决战', place: '垓下一带', area: 'china', location: [117.64, 33.33],
        title: '垓下决战后楚军瓦解',
        detail: '刘邦会合韩信、彭越等部，在垓下击败项羽。项羽突围后身亡，刘邦在随后数月建立汉朝。',
        source: '西北师范大学历史文化学院 · 楚汉战争示意图', sourceUrl: 'https://lswh.nwnu.edu.cn/_upload/article/files/e1/cf/8a68957a4b0780ad4ffaf79bfcdf/2e8385fb-47c5-4e70-80d5-3a74ad18dedc.pdf#page=40',
      },
    ],
  },
  {
    id: 'red-cliffs-campaign', name: '赤壁之战与荆州争夺', scope: 'huaxia', nodes: [
      {
        id: 'changban-liu-bei', year: 208, phase: '前奏', place: '当阳长坂', area: 'china', location: [111.78, 30.82],
        title: '刘备在当阳长坂败退',
        detail: '刘备南撤途中在当阳被曹操追及，部众离散。刘备重新收拢力量，转而与孙权方面联合。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://www.shidianguji.com/zh/book/7514547545549307939/chapter/1levou4k3bb4f',
      },
      {
        id: 'red-cliffs-alliance', phase: '转折', place: '赤壁、乌林一带',
        chronicleTitle: '孙权、刘备联军在赤壁击退曹军',
      },
      {
        id: 'zhou-yu-jiangling', year: 209, phase: '战后格局', place: '江陵', area: 'china', location: [112.18, 30.35],
        title: '周瑜取得江陵',
        detail: '赤壁之战后，周瑜与曹仁在江陵一带相持。曹仁撤离，孙权一方取得南郡治所，曹操仍掌握襄阳及汉水北部。',
        source: '澳大利亚国立大学 · 张磊夫论江陵的争夺', sourceUrl: 'https://openresearch-repository.anu.edu.au/bitstream/1885/159522/1/EAH01_01.pdf#page=14',
      },
      {
        id:'xiang-river-accord',year:215,phase:'划界',place:'益阳一带',area:'china',location:[112.36,28.56],
        title:'孙刘双方以湘水为界分治荆州',
        detail:'孙权和刘备两方在益阳一带对峙。双方重新议和，约定以湘水为界划分荆州诸郡。地图标出对峙地区。',
        source:'《三国志》卷五十四 · 吕蒙传',sourceUrl:'https://zh.wikisource.org/zh-hans/三國志/卷54',
      },
      {
        id:'jiangling-219',year:219,phase:'荆州易手',place:'江陵',area:'china',location:[112.18,30.35],
        title:'吕蒙进入江陵，孙刘联盟破裂',
        detail:'关羽北上后，吕蒙率部进入江陵。孙权一方取得关羽所守的荆州地区，赤壁时的联盟走向破裂。',
        source:'《三国志》卷五十四 · 吕蒙传',sourceUrl:'https://zh.wikisource.org/zh-hans/三國志/卷54',
      },
    ],
  },
  {
    id: 'goryeo-khitan-wars', name: '高丽与契丹的战争', scope: 'huaxia', nodes: [
      {
        id: 'seo-hui-negotiation', year: 993, phase: '第一次入侵', place: '安戎镇一带', area: 'eastasia', location: [125.66, 39.62],
        title: '徐熙与契丹交涉停战',
        detail: '契丹第一次大举入侵高丽期间，徐熙同萧逊宁交涉。双方休兵，高丽随后向鸭绿江以南拓展据点。',
        source: '韩国国史编纂委员会 · 高丽与契丹的关系', sourceUrl: 'https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_h31_0050_0010_0030',
      },
      {
        id: 'khitan-gaegyeong', year: 1011, phase: '都城易手', place: '开京', area: 'eastasia', location: [126.55, 37.98],
        title: '契丹军进入高丽都城开京',
        detail: '第二次入侵中，高丽显宗南避。契丹军一度进入开京，高丽王廷此后返回都城。',
        source: '韩国国史编纂委员会 · 契丹第二次入侵', sourceUrl: 'https://contents.history.go.kr/mobile/hm/view.do?levelId=hm_048_0050',
      },
      {
        id: 'gang-gamchan-gwiju', year: 1019, phase: '决战', place: '龟州一带', area: 'eastasia', location: [125.24, 39.97],
        title: '姜邯赞在龟州击败契丹军',
        detail: '契丹第三次入侵期间，姜邯赞统领高丽军在龟州获胜。此后高丽与辽逐渐恢复交往。',
        source: '韩国学中央研究院 · 龟州大捷', sourceUrl: 'https://encykorea.aks.ac.kr/Article/E0006043',
      },
    ],
  },
  {
    id: 'jin-song-early-wars', name: '宋金战争（靖康至绍兴和议）', scope: 'huaxia', nodes: [
      {
        id: 'jingkang-kaifeng', phase: '北宋覆亡', place: '东京开封府',
        chronicleTitle: '靖康之变与南宋建立',
      },
      {
        id: 'jin-song-early-wars-huangtiandang', year: 1130, phase: '江南', place: '黄天荡一带', area: 'china', location: [119.06, 32.18],
        title: '韩世忠与完颜宗弼在黄天荡相持', detail: '金军南下后准备渡江北还，在镇江、建康之间与宋军周旋，最后由建康一带北渡。',
        source: '《宋史纪事本末》卷六十四', sourceUrl: 'https://zh.wikisource.org/zh-hans/宋史紀事本末/卷64',
      },
      {ref: 'yue-fei-xiangyang'},
      {
        id: 'yue-fei-yancheng', year: 1140, phase: '会战', place: '郾城', area: 'china', location: [114.01, 33.58],
        title: '岳飞所部在郾城击退金军',
        detail: '宋金在河南多地交战。岳飞驻军郾城，其部击退进攻的金军。此后宋廷召回北进的各路部队。',
        source: '香港教育局 · 郾城之战', sourceUrl: 'https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/pshe/references-and-resources/chinese-history/war5.pdf#page=13',
      },
      {
        id: 'shaoxing-peace', phase: '和议', place: '临安',
        chronicleTitle: '宋金议定绍兴和议',
      },
    ],
  },
  {
    id: 'genpei-war', name: '源平战争', scope: 'world', nodes: [
      {
        id: 'genpei-war-uji', year: 1180, phase: '开战', place: '宇治', area: 'eastasia', location: [135.81, 34.89],
        title: '以仁王与源赖政在宇治败亡', detail: '反对平氏掌权的呼吁传到各地。宇治的失败并未终止起事，源赖朝随后在东国举兵。',
        source: '《世界历史百科全书》· 源平战争', sourceUrl: 'https://www.worldhistory.org/Genpei_War/',
      },
      {
        id: 'genpei-war-kurikara', year: 1183, phase: '北陆', place: '俱利伽罗山', area: 'eastasia', location: [136.8, 36.68],
        title: '木曾义仲击败平氏北陆军', detail: '北陆战场的失利使平氏难以维持在京都的优势，源氏一方沿西南方向前进。',
        source: '《世界历史百科全书》· 源平战争', sourceUrl: 'https://www.worldhistory.org/Genpei_War/',
      },
      {
        id: 'genpei-war-kyoto', year: 1183, phase: '离京', place: '平安京', area: 'eastasia', location: [135.75, 35.01],
        title: '平氏带着安德天皇离开京都', detail: '木曾义仲进入平安京，后鸟羽天皇随后即位。平氏继续拥戴安德天皇，出现两位天皇并立的局面。',
        source: '《世界历史百科全书》· 源平战争', sourceUrl: 'https://www.worldhistory.org/Genpei_War/',
      },
      {
        id: 'genpei-ichinotani', year: 1184, phase: '转折', place: '一之谷', area: 'eastasia', location: [135.106, 34.636],
        title: '源氏在一之谷击败平氏',
        detail: '平氏试图重返京都，在摄津福原一带布阵。一之谷战败后，平氏将主要据点移至四国屋岛。',
        source: '兵库县立历史博物馆 · 一之谷', sourceUrl: 'https://rekihaku.pref.hyogo.lg.jp/digital_museum/trip/road_sanyou/ichinotani/',
      },
      {
        id: 'genpei-yashima', year: 1185, phase: '会战', place: '屋岛', area: 'eastasia', location: [134.11, 34.36],
        title: '源义经占领屋岛',
        detail: '源义经率军抵达赞岐后，平氏撤离在屋岛的据点，继续向濑户内海西部退去。',
        source: '香川县观光协会 · 源平合战中的屋岛', sourceUrl: 'https://www.my-kagawa.jp/feature/yashima/genpei',
      },
      {
        id: 'genpei-dannoura', year: 1185, phase: '结束', place: '坛之浦', area: 'eastasia', location: [130.96, 33.964],
        title: '坛之浦海战结束源平战争',
        detail: '源义经率领的源氏军队在关门海峡获胜。安德天皇身亡，掌握朝政的平氏集团覆灭。',
        source: '日本国土交通省 · 坛之浦之战', sourceUrl: 'https://www.pa.qsr.mlit.go.jp/kanmon/100nen/fall_of_Heike.html',
      },
    ],
  },
  {
    id: 'mongol-song-war', name: '蒙古、元与南宋的战争', scope: 'huaxia', nodes: [
      {
        id: 'diaoyucheng-mongke', year: 1259, phase: '转折', place: '合州钓鱼城', area: 'china', location: [106.31, 30],
        title: '蒙哥在围攻钓鱼城期间去世',
        detail: '蒙古大汗蒙哥在四川战场去世，围城的蒙古军队随后撤离。汗位继承问题改变了蒙古对宋战争的进程。',
        source: '中国社会科学网 · 宋蒙战争与钓鱼城考古', sourceUrl: 'https://www.cssn.cn/kgxc/kgxc_kgxl/202210/t20221010_5546122.shtml',
      },
      {
        id: 'xiangyang-submission', year: 1273, phase: '襄樊失守', place: '襄阳', area: 'china', location: [112.144, 32.015],
        title: '襄阳守将吕文焕降元',
        detail: '樊城失守后，长期被围的襄阳投降。汉水中游的南宋防线崩溃，元军获得向长江流域推进的通道。',
        source: '湖北日报 · 襄阳保卫战', sourceUrl: 'https://news.hubeidaily.net/pc/c_2111904.html',
      },
      {
        id: 'mongol-song-war-ezhou', year: 1274, phase: '长江中游', place: '鄂州（今武汉武昌）', area: 'china', location: [114.31, 30.55],
        title: '伯颜率元军进入鄂州', detail: '襄阳归元后，宋元争夺转到长江中游。鄂州、汉阳等地守臣先后归降。',
        source: '《元史》卷一百二十七 · 伯颜传', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷127',
      },
      {ref: 'wen-tianxiang-ganzhou'},
      {
        id: 'mongol-song-war-dingjiazhou', year: 1275, phase: '江南', place: '丁家洲（今铜陵一带）', area: 'china', location: [117.85, 30.96],
        title: '贾似道所部在丁家洲失利', detail: '元军继续东下，宋朝廷罢免贾似道。长江下游州府相继面临去留抉择。',
        source: '《元史》卷一百二十七 · 伯颜传', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷127',
      },
      {
        id: 'mongol-song-war-changzhou', year: 1275, phase: '常州失守', place: '常州', area: 'china', location: [119.95, 31.78],
        title: '常州反复易手后被元军攻陷', detail: '当地军民在姚訔等人带领下抵抗数月，城破后遭到屠戮。临安附近的局势愈发危急。',
        source: '《元史》卷一百二十七 · 伯颜传', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷127',
      },
      {
        id: 'linan-submission', year: 1276, phase: '都城易手', place: '临安', area: 'china', location: [120.17, 30.21],
        title: '宋恭帝在临安降元',
        detail: '元军迫近临安，宋廷投降，宋恭帝随后被送往北方。南宋其他宗室和臣民在东南沿海继续抵抗。',
        source: '澳门文化局《文化杂志》· 宋元崖山之战', sourceUrl: 'https://www.icm.gov.mo/rc/viewer/pdfViewerParts/10048/3428#page=1',
      },
      {ref: 'wen-tianxiang-wupoling'},
      {
        id: 'song-yamen', phase: '结束', place: '崖山海域',
        chronicleTitle: '崖山海战后南宋覆亡',
      },
    ],
  },
  {
    id: 'dai-viet-mongol-wars', name: '大越陈朝抗蒙元战争', scope: 'huaxia', nodes: [
      {
        id: 'dong-bo-dau', year: 1258, phase: '第一次入侵', place: '升龙东步头', area: 'eastasia', location: [105.85, 21.048],
        title: '陈朝军在东步头反攻',
        detail: '蒙古军进入升龙后，陈朝军队在红河畔的东步头反攻。蒙古军撤出，陈朝恢复对都城的控制。',
        source: '越南国家历史博物馆 · 白藤江胜利学术研讨', sourceUrl: 'https://vnmh.com.vn/vi/Articles/1508/51869/hoi-thao-khoa-hoc-725-nam-chien-thang-bach-djang.html',
      },
      {
        id: 'chuong-duong', year: 1285, phase: '第二次入侵', place: '章阳渡', area: 'eastasia', location: [105.91, 20.83],
        title: '陈光启等在章阳渡取胜',
        detail: '陈朝军在红河沿线反攻。章阳渡等地的胜利使陈朝得以收复升龙，元军随后撤出。',
        source: '越南国家历史博物馆 · 陈光启', sourceUrl: 'https://baotanglichsu.vn/VI/Articles/3098/17651/chieu-minh-vuong-tran-quang-khai.html',
      },
      {
        id: 'tran-bach-dang', year: 1288, phase: '决战', place: '白藤江', area: 'eastasia', location: [106.81, 20.95],
        title: '陈国峻在白藤江击败元军水师',
        detail: '陈国峻率领的陈朝军队在白藤江获胜。元军从大越撤出，陈朝得以延续。',
        source: '越南国家历史博物馆 · 白藤江遗存', sourceUrl: 'https://baotanglichsu.vn/en/Articles/1005/28187/bach-dang-wooden-stakes.html',
      },
    ],
  },
  {
    id: 'lam-son-uprising', name: '蓝山起义', scope: 'huaxia', nodes: [
      {
        id: 'le-loi-lam-son', year: 1418, phase: '爆发', place: '蓝山', area: 'eastasia', location: [105.414, 19.924],
        title: '黎利在蓝山举兵',
        detail: '黎利在清化蓝山号召起兵反抗明廷统治。此后各地力量陆续加入，起义逐渐由清化扩展到更广地区。',
        source: '越南国家历史博物馆 · 蓝京与黎氏开国', sourceUrl: 'https://baotanglichsu.vn/VI/Articles/3091/76211/du-xuan-lam-kinh-ve-mien-djia-linh-tri-an-bac-khai-quoc.html',
      },
      {
        id: 'lam-son-chi-lang', year: 1427, phase: '转折', place: '支棱关', area: 'eastasia', location: [106.54, 21.64],
        title: '支棱之战后，明朝援军受挫',
        detail: '明朝为东关派出援军。柳升在支棱一带战死，援军随后相继受挫，驻东关的明军处境更加孤立。',
        source: '越南国家历史博物馆 · 东关会盟', sourceUrl: 'https://baotanglichsu.vn/vi/Articles/2002/68094/ngay-10-12-1427-hoi-the-djong-quan-ket-thuc-thang-loi-cuoc-khang-chien-chong-quan-minh.html',
      },
      {
        id: 'lam-son-dong-quan', year: 1427, phase: '和议', place: '东关', area: 'eastasia', location: [105.845, 21.03],
        title: '黎利与王通在东关会盟',
        detail: '黎利与明将王通达成协议，明军获准撤离。次年剩余明军撤回，黎利在升龙即位。',
        source: '越南国家历史博物馆 · 东关会盟', sourceUrl: 'https://baotanglichsu.vn/vi/Articles/2002/68094/ngay-10-12-1427-hoi-the-djong-quan-ket-thuc-thang-loi-cuoc-khang-chien-chong-quan-minh.html',
      },
    ],
  },
  {
    id: 'egypt-hatti-syria', name: '埃及与赫梯争夺叙利亚', scope: 'world', nodes: [
      {
        id: 'qadesh-ramesses', year: -1274, phase: '会战', place: '卡迭石一带', area: 'westasia', location: [36.519, 34.558],
        title: '拉美西斯二世与赫梯军在卡迭石交战',
        detail: '埃及和赫梯为控制叙利亚的城邦而交战。埃及王室在神庙铭文中宣扬法老获胜，但卡迭石仍在赫梯的势力范围内。',
        approximate: true,
        source: '福特汉姆大学古代史料库 · 卡迭石战役', sourceUrl: 'https://sourcebooks.fordham.edu/ancient/1294BC-egypt-kadesh.asp',
      },
      {
        id: 'pi-ramesses-treaty', year: -1259, phase: '和约', place: '皮拉美西斯', area: 'nile', location: [31.83, 30.8],
        title: '赫梯使者把和约文本送到埃及王都',
        detail: '赫梯王哈图西里三世向拉美西斯二世派遣使者，双方约定和平与互助。埃及王廷接到文本的地点是尼罗河三角洲的王都，条约后来也刻在卡纳克神庙等处。',
        approximate: true,
        source: '彼得·布兰德 · 《拉美西斯二世》', sourceUrl: 'https://www.jstor.org/stable/jj.890651',
      },
    ],
  },
  {
    id: 'alexander-persian-campaign', name: '亚历山大征服波斯帝国', scope: 'world', nodes: [
      {
        id: 'alexander-granicus', year: -334, phase: '会战', place: '格拉尼库斯河一带', area: 'westasia', location: [27.03, 40.4],
        title: '亚历山大在格拉尼库斯河击败波斯军',
        detail: '马其顿军渡海进入小亚细亚，在格拉尼库斯河与波斯总督的军队交战。此后，小亚细亚西部多座城市相继转入亚历山大控制。',
        source: '剑桥大学出版社 · 《亚历山大的征服》年表', sourceUrl: 'https://assets.cambridge.org/97811076/45394/frontmatter/9781107645394_frontmatter.pdf#page=11',
      },
      {
        id: 'alexander-issus', year: -333, phase: '转折', place: '伊苏斯一带', area: 'westasia', location: [36.16, 36.86],
        title: '大流士三世在伊苏斯失利',
        detail: '大流士三世亲自领军与亚历山大交战，败后撤走。亚历山大继续南下，腓尼基沿岸与埃及随后失去波斯的保护。',
        source: '剑桥大学出版社 · 《亚历山大的征服》年表', sourceUrl: 'https://assets.cambridge.org/97811076/45394/frontmatter/9781107645394_frontmatter.pdf#page=11',
      },
      {
        id: 'alexander-persian-campaign-tyre', year: -332, phase: '地中海岸', place: '推罗', area: 'westasia', location: [35.2, 33.27],
        title: '推罗在数月围城后陷落', detail: '腓尼基港口推罗抵抗到夏季，城破后许多居民遭到奴役。亚历山大继续南行，进入埃及。',
        source: '《世界历史百科全书》· 推罗之围', sourceUrl: 'https://www.worldhistory.org/article/107/alexanders-siege-of-tyre-332-bce/',
      },
      {ref: 'alexander-founds-alexandria'},
      {
        id: 'alexander-gaugamela', year: -331, phase: '转折', place: '高加米拉一带', area: 'westasia', location: [43.49, 36.58],
        title: '亚历山大在高加米拉击败大流士三世',
        detail: '马其顿军在阿尔贝拉附近获胜，大流士三世逃离。巴比伦随即向亚历山大投降，波斯帝国的主要王都陆续易手。',
        source: '《遥感》· 高加米拉战场地点考证', sourceUrl: 'https://www.mdpi.com/2072-4292/13/5/904',
      },
      {
        id: 'alexander-persian-campaign-susa', year: -331, phase: '波斯王都', place: '苏萨', area: 'westasia', location: [48.25, 32.19],
        title: '亚历山大接收苏萨', detail: '高加米拉会战之后，波斯的王都之一苏萨归降。阿契美尼德王室积累的大批财物随之易手。',
        source: '《世界历史百科全书》· 亚历山大年表', sourceUrl: 'https://www.worldhistory.org/timeline/Alexander_the_Great/',
      },
      {
        id: 'alexander-persepolis', year: -330, phase: '王朝覆亡', place: '波斯波利斯', area: 'westasia', location: [52.89, 29.93],
        title: '亚历山大占领波斯波利斯',
        detail: '亚历山大进入阿契美尼德王室的礼仪中心。宫殿群随后遭焚，大流士三世也在这一年死于东逃途中，阿契美尼德王朝终结。',
        source: '剑桥大学出版社 · 《亚历山大的征服》年表', sourceUrl: 'https://assets.cambridge.org/97811076/45394/frontmatter/9781107645394_frontmatter.pdf#page=11',
      },
    ],
  },
  {
    id: 'octavian-antony-war', name: '屋大维与安东尼的内战', scope: 'world', nodes: [
      {
        id: 'rome-declares-cleopatra', year: -32, phase: '宣战', place: '罗马', area: 'europe', location: [12.48, 41.89],
        title: '罗马对克娄巴特拉宣战',
        detail: '屋大维推动罗马向埃及女王宣战。宣战把女王列为公开的敌人，实际对立也包括掌握罗马东部军队的安东尼。',
        source: '芝加哥大学古典文献库 · 卡西乌斯·狄奥《罗马史》第五十卷', sourceUrl: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/50%2A.html',
      },
      {
        id: 'actium-engagement', year: -31, phase: '转折', place: '阿克提乌姆近海', area: 'europe', location: [20.75, 38.94],
        title: '屋大维一方在阿克提乌姆海战获胜',
        detail: '希腊西岸的海战使形势倒向屋大维，安东尼与克娄巴特拉撤回埃及。罗马东西两方的对峙进入最后阶段。',
        source: '华威大学古典学系 · 克娄巴特拉时代史料指南', sourceUrl: 'https://warwick.ac.uk/fac/arts/classics/warwickclassicsnetwork/stoa/anchist/gcse/cleopatra/teachersguide/',
      },
      {
        id: 'octavian-alexandria', year: -30, phase: '结束', place: '亚历山大里亚', area: 'nile', location: [29.9, 31.2],
        title: '屋大维进入亚历山大里亚',
        detail: '屋大维进入埃及王都，安东尼和克娄巴特拉相继死亡。托勒密王朝结束，埃及并入罗马统治。',
        source: '华威大学古典学系 · 克娄巴特拉时代史料指南', sourceUrl: 'https://warwick.ac.uk/fac/arts/classics/warwickclassicsnetwork/stoa/anchist/gcse/cleopatra/teachersguide/',
      },
    ],
  },
  {
    id: 'vandalic-war', name: '东罗马与汪达尔王国的战争', scope: 'world', nodes: [
      {
        id: 'belisarius-africa-expedition', year: 533, phase: '出征', place: '君士坦丁堡', area: 'europe', location: [28.98, 41.01],
        title: '贝利撒留率北非远征军启程',
        detail: '查士丁尼派出贝利撒留，自首都经地中海前往北非。汪达尔王室的政变为帝国干预提供了理由。',
        source: '剑桥古代史 · 北非的拜占庭征服与统治', sourceUrl: 'https://www.columbia.edu/itc/history/conant/cameron_vandal.pdf#page=5',
      },
      {
        id: 'belisarius-carthage', year: 533, phase: '转折', place: '迦太基', area: 'africa', location: [10.32, 36.85],
        title: '贝利撒留进入迦太基',
        detail: '东罗马军占领汪达尔王国的首都。盖利默退入内陆，东罗马开始在迦太基重建帝国的行政机构。',
        source: '剑桥古代史 · 北非的拜占庭征服与统治', sourceUrl: 'https://www.columbia.edu/itc/history/conant/cameron_vandal.pdf#page=5',
      },
      {
        id: 'vandal-triumph', year: 534, phase: '战后', place: '君士坦丁堡 · 竞技场', area: 'europe', location: [28.975, 41.006],
        title: '贝利撒留携汪达尔末王返回君士坦丁堡',
        detail: '盖利默投降后被带回东罗马首都。查士丁尼在竞技场接见凯旋队伍，北非汪达尔王国的覆亡由此在帝都公开展示。',
        source: '芝加哥大学古典文献库 · 普罗科皮乌斯《战争史》', sourceUrl: 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Wars/4B%2A.html',
      },
    ],
  },
  {
    id: 'norman-conquest-england', name: '诺曼征服英格兰', scope: 'world', nodes: [
      {
        id: 'william-pevensey', year: 1066, phase: '登陆', place: '佩文西湾', area: 'europe', location: [0.34, 50.82],
        title: '诺曼公爵威廉在佩文西登陆',
        detail: '威廉带领军队渡过英吉利海峡，在英格兰南岸登陆。他对英格兰王位的主张由此演变为对哈罗德二世的直接挑战。',
        source: '英格兰遗产委员会 · 佩文西城堡史', sourceUrl: 'https://www.english-heritage.org.uk/visit/places/pevensey-castle/history',
      },
      {
        id: 'william-hastings', year: 1066, phase: '转折', place: '黑斯廷斯战场（今巴特尔）', area: 'europe', location: [0.486, 50.91],
        title: '威廉在黑斯廷斯击败哈罗德二世',
        detail: '十月，英格兰国王哈罗德二世在战斗中阵亡。威廉的军队随即向英格兰政治中心伦敦推进。',
        source: '英格兰遗产委员会 · 黑斯廷斯之战之后', sourceUrl: 'https://www.english-heritage.org.uk/learn/histories/1066-and-the-norman-conquest/after-the-battle/',
      },
      {
        id: 'william-westminster', year: 1066, phase: '加冕', place: '威斯敏斯特教堂', area: 'europe', location: [-0.1275, 51.499],
        title: '威廉在威斯敏斯特加冕',
        detail: '圣诞节，威廉在伦敦附近的威斯敏斯特教堂加冕为英格兰国王。诺曼王朝由此建立，各地反抗仍持续数年。',
        source: '英国王室 · 征服者威廉', sourceUrl: 'https://www.royal.uk/william-the-conqueror',
      },
    ],
  },
  {
    id: 'first-crusade', name: '第一次十字军东征', scope: 'world', nodes: [
      {
        id: 'urban-clermont', year: 1095, phase: '号召', place: '克莱芒', area: 'europe', location: [3.086, 45.778],
        title: '乌尔班二世在克莱芒号召东征',
        detail: '教宗在法国中部召开会议并号召武装远征，前往地中海东岸。这一呼吁促成西欧多地陆续组织东征队伍。',
        source: '劳特利奇中世纪史料库 · 十字军东征年表', sourceUrl: 'https://routledgetextbooks.com/textbooks/medievalportal/9781405872935.php',
      },
      {
        id: 'first-crusade-constantinople', year: 1096, phase: '汇合', place: '君士坦丁堡', area: 'westasia', location: [28.98, 41.01],
        title: '西欧各路远征者陆续抵达拜占庭首都', detail: '皇帝阿莱克修斯一世与诸侯分别交涉，要求归还过去属于帝国的城市。',
        source: '《世界历史百科全书》· 第一次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/First_Crusade/',
      },
      {
        id: 'nicaea-surrender', year: 1097, phase: '易手', place: '尼西亚', area: 'westasia', location: [29.72, 40.43],
        title: '尼西亚向拜占庭方面投降',
        detail: '六月，鲁姆苏丹国原先的都城在十字军与拜占庭方面围攻后投降，由拜占庭接管。东征队伍继续向小亚细亚内陆前进。',
        source: '劳特利奇中世纪史料库 · 十字军东征年表', sourceUrl: 'https://routledgetextbooks.com/textbooks/medievalportal/9781405872935.php',
      },
      {
        id: 'first-crusade-dorylaion', year: 1097, phase: '小亚细亚', place: '多里莱翁一带', area: 'westasia', location: [30.56, 39.79],
        title: '十字军在多里莱翁击败塞尔柱军', detail: '尼西亚易手后，远征者向安纳托利亚内陆行进。夏季缺水和食物匮乏困扰着队伍。',
        source: '《世界历史百科全书》· 第一次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/First_Crusade/',
      },
      {
        id: 'first-crusade-edessa', year: 1098, phase: '建立伯国', place: '埃德萨', area: 'westasia', location: [38.79, 37.16],
        title: '鲍德温在埃德萨建立伯国', detail: '远征队主力围困安条克时，鲍德温在幼发拉底河以东取得政权，建立第一个十字军国家。',
        source: '《世界历史百科全书》· 第一次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/First_Crusade/',
      },
      {
        id: 'antioch-1098', year: 1098, phase: '转折', place: '安条克', area: 'westasia', location: [36.16, 36.2],
        title: '十字军占领安条克',
        detail: '六月，十字军在长期围城后夺取安条克，并抵抗随后到来的援军。以这座城市为中心的安条克公国逐渐形成。',
        source: '劳特利奇中世纪史料库 · 十字军东征年表', sourceUrl: 'https://routledgetextbooks.com/textbooks/medievalportal/9781405872935.php',
      },
      {
        id: 'jerusalem-1099', phase: '陷落', place: '耶路撒冷',
        chronicleTitle: '第一次十字军攻占耶路撒冷',
      },
    ],
  },
  {
    id: 'third-crusade', name: '第三次十字军东征', scope: 'world', nodes: [
      {
        id: 'saladin-hattin', year: 1187, phase: '背景', place: '哈丁角', area: 'westasia', location: [35.46, 32.8],
        title: '萨拉丁在哈丁击败耶路撒冷王国军队',
        detail: '萨拉丁的军队在加利利湖西侧获胜，耶路撒冷国王居伊被俘。王国迅速失去多个城市，战局引起西欧关注。',
        source: '剑桥大学出版社 · 《十字军东征文学指南》年表', sourceUrl: 'https://assets.cambridge.org/97811084/74511/frontmatter/9781108474511_frontmatter.pdf#page=13',
      },
      {
        id: 'saladin-jerusalem', year: 1187, phase: '导火索', place: '耶路撒冷', area: 'westasia', location: [35.23, 31.78],
        title: '耶路撒冷向萨拉丁投降',
        detail: '十月，萨拉丁接收耶路撒冷，结束该城自1099年以来的十字军统治。收复耶路撒冷成为新一轮欧洲远征的目标。',
        source: '剑桥大学出版社 · 《十字军东征文学指南》年表', sourceUrl: 'https://assets.cambridge.org/97811084/74511/frontmatter/9781108474511_frontmatter.pdf#page=13',
      },
      {
        id: 'third-crusade-siege', year: 1189, phase: '围城开始', place: '阿卡', area: 'westasia', location: [35.08, 32.92],
        title: '居伊从推罗前往阿卡', detail: '失去耶路撒冷王位实际控制权的居伊率部围城，各地十字军陆续抵达，僵局延续近两年。',
        source: '《世界历史百科全书》· 第三次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/Third_Crusade/',
      },
      {
        id: 'third-crusade-cyprus', year: 1191, phase: '岛屿易手', place: '利马索尔', area: 'westasia', location: [33.04, 34.67],
        title: '理查一世取得塞浦路斯', detail: '英格兰船队途中遭遇风暴，理查与岛上统治者发生冲突。此后他从塞浦路斯赶赴阿卡。',
        source: '《世界历史百科全书》· 第三次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/Third_Crusade/',
      },
      {
        id: 'acre-1191', year: 1191, phase: '转折', place: '阿卡', area: 'westasia', location: [35.069, 32.922],
        title: '阿卡守军向十字军投降',
        detail: '在长期围城后，阿卡守军向十字军投降。法王腓力二世和英王理查一世都曾参与围城，这座港口成为十字军控制海岸的重要据点。',
        source: '耶鲁大学出版社 · 阿卡之围', sourceUrl: 'https://yalebooks.yale.edu/2020/04/14/the-siege-of-acre/',
      },
      {
        id: 'third-crusade-arsuf', year: 1191, phase: '海岸交战', place: '阿尔苏夫', area: 'westasia', location: [34.81, 32.2],
        title: '理查一世在阿尔苏夫获胜', detail: '十字军沿地中海岸南下，在阿尔苏夫与萨拉丁交战。会战之后，雅法成为双方争夺的焦点。',
        source: '《世界历史百科全书》· 第三次十字军东征年表', sourceUrl: 'https://www.worldhistory.org/timeline/Third_Crusade/',
      },
      {
        id: 'richard-ends-crusade', year: 1192, phase: '结束', place: '阿卡港', area: 'westasia', location: [35.07, 32.92],
        title: '休战后理查一世从阿卡启程归国',
        detail: '理查与萨拉丁通过使者达成休战。耶路撒冷留在萨拉丁的统治下，基督徒获准朝圣。十月，理查从阿卡离开东方。',
        source: '福特汉姆大学中世纪史料库 · 理查与萨拉丁议和', sourceUrl: 'https://sourcebooks.web.fordham.edu/source/1192peace.asp',
      },
    ],
  },
  {
    id: 'wars-of-the-roses', name: '英格兰玫瑰战争', scope: 'world', nodes: [
      {
        id: 'first-st-albans', year: 1455, phase: '爆发', place: '圣奥尔本斯', area: 'europe', location: [-0.338, 51.751],
        title: '约克公爵在圣奥尔本斯击败王军',
        detail: '约克派在城中击败亨利六世一方，国王落入对手之手。这场战斗通常被视为玫瑰战争的开端。',
        source: '英国国家档案馆 · 玫瑰战争', sourceUrl: 'https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/medieval/the-wars-of-the-roses/',
      },
      {
        id: 'wars-of-the-roses-wakefield', year: 1460, phase: '约克家族受挫', place: '韦克菲尔德', area: 'europe', location: [-1.49, 53.66],
        title: '约克公爵理查在韦克菲尔德战死', detail: '继承英格兰王位的主张转由长子爱德华继续争取。兰开斯特一方一度占据优势。',
        source: '英国历史网 · 玫瑰战争', sourceUrl: 'https://www.historic-uk.com/HistoryUK/HistoryofEngland/The-Wars-of-the-Roses/',
      },
      {
        id: 'wars-of-the-roses-towton', year: 1461, phase: '王位易手', place: '陶顿', area: 'europe', location: [-1.27, 53.85],
        title: '爱德华四世在陶顿取得决定性胜利', detail: '约克家族把兰开斯特军逐出战场，亨利六世一方退往苏格兰，爱德华得以巩固王位。',
        source: '英国王室 · 爱德华四世', sourceUrl: 'https://www.royal.uk/edward-iv',
      },
      {
        id: 'wars-of-the-roses-barnet', year: 1471, phase: '复辟失败', place: '巴尼特', area: 'europe', location: [-0.2, 51.66],
        title: '爱德华四世在巴尼特击败沃里克伯爵', detail: '曾帮助约克家族登上王位的沃里克改而拥立亨利六世。爱德华从流亡中归来，沃里克战死。',
        source: '英国王室 · 爱德华四世', sourceUrl: 'https://www.royal.uk/edward-iv',
      },
      {
        id: 'wars-of-the-roses-tewkesbury', year: 1471, phase: '继承危机', place: '图克斯伯里', area: 'europe', location: [-2.16, 51.98],
        title: '兰开斯特王储在图克斯伯里战死', detail: '玛格丽特王后被俘，亨利六世不久死于伦敦塔。约克王朝由此获得一段相对稳定的统治。',
        source: '英国王室 · 爱德华四世', sourceUrl: 'https://www.royal.uk/edward-iv',
      },
      {
        id: 'battle-bosworth', year: 1485, phase: '王朝更替', place: '博斯沃思原野', area: 'europe', location: [-1.44, 52.578],
        title: '亨利·都铎在博斯沃思获胜',
        detail: '理查三世在莱斯特郡战场阵亡，亨利·都铎取得王位，成为亨利七世。都铎王朝建立后仍须面对王位竞争者。',
        source: '英国国家彩票遗产基金 · 博斯沃思战场考古', sourceUrl: 'https://www.heritagefund.org.uk/news/true-location-bosworth-battlefield-pinpointed',
      },
      {
        id: 'battle-stoke-field', year: 1487, phase: '结束', place: '斯托克原野', area: 'europe', location: [-0.89, 53.032],
        title: '都铎王军在斯托克原野获胜',
        detail: '约克派残部拥立冒称王位继承人的兰伯特·西姆内尔。王军在诺丁汉郡获胜，这一役通常被视为玫瑰战争最后一场大会战。',
        source: '诺丁汉郡议会 · 斯托克原野会战', sourceUrl: 'https://www.nottinghamshire.gov.uk/culture-leisure/heritage/battle-of-stoke-field',
      },
    ],
  },
  {
    id: 'constantinople-1453', name: '奥斯曼攻取君士坦丁堡', scope: 'world', nodes: [
      {
        id: 'rumeli-fortress', year: 1452, phase: '围城前夕', place: '博斯普鲁斯海峡 · 鲁梅利堡', area: 'europe', location: [29.056, 41.085],
        title: '奥斯曼在博斯普鲁斯海峡修建鲁梅利堡',
        detail: '穆罕默德二世下令在海峡欧洲一岸筑堡。君士坦丁堡与黑海间的通航自此更受奥斯曼控制。',
        source: '土耳其博物馆 · 鲁梅利堡博物馆', sourceUrl: 'https://turkishmuseums.kprod.kultur.gov.tr/museum/detail/2077-istanbul-rumeli-hisari-fortress/2077/4',
      },
      {
        id: 'conquest-constantinople', phase: '陷落', place: '君士坦丁堡',
        chronicleTitle: '君士坦丁堡易主',
      },
    ],
  },
  {
    id: 'piye-egypt-campaign', name: '库施王皮耶北征埃及', scope: 'world', nodes: [
      {
        id: 'piye-hermopolis', year: -728, phase: '受降', place: '赫尔莫波利斯', area: 'nile', location: [30.8, 27.78],
        title: '赫尔莫波利斯向皮耶投降',
        detail: '库施王皮耶沿尼罗河北进。在他自己的《胜利碑》中，当地君主尼姆洛特接受了皮耶的权威；皮耶进城参拜当地神庙。',
        approximate: true,
        source: '《皮耶胜利碑》· 里特纳译文', sourceUrl: 'https://www.attalus.org/egypt/piye.html',
      },
      {
        id: 'piye-memphis', year: -728, phase: '转折', place: '孟斐斯', area: 'nile', location: [31.25, 29.85],
        title: '皮耶占领孟斐斯',
        detail: '孟斐斯是进入尼罗河三角洲的重镇。《胜利碑》记载，皮耶占领这座城市后进入卜塔神庙献祭。',
        approximate: true,
        source: '《皮耶胜利碑》· 里特纳译文', sourceUrl: 'https://www.attalus.org/egypt/piye.html',
      },
      {
        id: 'piye-heliopolis', year: -728, phase: '巩固', place: '赫利奥波利斯', area: 'nile', location: [31.31, 30.13],
        title: '皮耶在赫利奥波利斯礼拜太阳神',
        detail: '孟斐斯易手后，皮耶继续北行，在太阳神圣地举行王室祭礼。碑文以这些礼仪申明库施统治者在埃及的王权。',
        approximate: true,
        source: '《皮耶胜利碑》· 里特纳译文', sourceUrl: 'https://www.attalus.org/egypt/piye.html',
      },
    ],
  },
  {
    id: 'kush-roman-border-war', name: '库施与罗马的尼罗河边境战争', scope: 'world', nodes: [
      {
        id: 'kush-syene', year: -25, phase: '爆发', place: '塞恩（今阿斯旺）', area: 'nile', location: [32.9, 24.09],
        title: '库施军进入罗马埃及南部的塞恩',
        detail: '库施军进抵第一瀑布一带，一度占领塞恩和邻近岛屿。罗马并入埃及之后建立的南部驻防受到挑战。',
        approximate: true,
        source: '布里尔出版社 · 希腊化时期的女王与库施战争', sourceUrl: 'https://research-portal.uu.nl/files/189286057/9789004534513-BP000003.pdf#page=16',
      },
      {
        id: 'kush-primis', year: -23, phase: '边境争夺', place: '普里米斯（今伊布里姆堡）', area: 'nile', location: [31.99, 22.65],
        title: '罗马军驻守普里米斯',
        detail: '罗马埃及总督佩特罗尼乌斯在尼罗河上的普里米斯设防。当地保存了短期罗马驻军留下的实物，之后又回到库施控制之下。',
        approximate: true,
        source: '伦敦大学学院埃及学资料库 · 普里米斯', sourceUrl: 'https://www.ucl.ac.uk/museums-static/digitalegypt/qasr/index.html',
      },
      {
        id: 'kush-samos', year: -20, phase: '和议', place: '萨摩斯岛', area: 'europe', location: [26.94, 37.69],
        title: '库施使者在萨摩斯与奥古斯都议和',
        detail: '库施使者跨越地中海，面见正在萨摩斯的奥古斯都。谈判使库施免于此前提出的贡赋，也为尼罗河边境带来长期稳定。',
        approximate: true,
        source: '日内瓦大学学术档案 · 罗马埃及的南部边界', sourceUrl: 'https://access.archive-ouverte.unige.ch/access/metadata/8864cd30-9da3-43cb-8ba8-01533c04d188/download#page=9',
      },
    ],
  },
  {
    id: 'quirigua-copan-conflict', name: '基里瓜摆脱科潘统治', scope: 'world', nodes: [
      {
        id: 'quirigua-accession', year: 724, phase: '缘起', place: '基里瓜', area: 'northamerica', location: [-89.04, 15.27],
        title: '卡克·蒂利乌在科潘王扶持下即位',
        detail: '基里瓜的铭文追述，卡克·蒂利乌·昌·约帕特在科潘王主持下取得王位。彼时莫塔瓜河谷的这座城仍处于科潘影响下。',
        source: '沙勒、特拉克斯勒《科潘与基里瓜》', sourceUrl: 'https://bazhum.muzhp.pl/media/texts/contributions-in-new-world-archaeology/2012-tom-4/contributions_in_new_world_archaeology-r2012-t4-s141-158.pdf#page=13',
      },
      {
        id: 'quirigua-calakmul-visit', year: 736, phase: '外交', place: '基里瓜', area: 'northamerica', location: [-89.04, 15.27],
        title: '基里瓜接待卡拉克穆尔来客',
        detail: '据基里瓜后立的石碑，卡拉克穆尔的瓦马乌·卡维尔到访当地。这次接触留下了基里瓜与科潘之外的玛雅强权来往的记录。',
        source: '沙勒、特拉克斯勒《科潘与基里瓜》', sourceUrl: 'https://bazhum.muzhp.pl/media/texts/contributions-in-new-world-archaeology/2012-tom-4/contributions_in_new_world_archaeology-r2012-t4-s141-158.pdf#page=13',
      },
      {
        id: 'quirigua-copan-break', year: 738, phase: '转折', place: '基里瓜', area: 'northamerica', location: [-89.04, 15.27],
        title: '科潘王在基里瓜被处死',
        detail: '基里瓜俘获科潘的第十三位君主，并在自己的都城将其处死。两座玛雅城市的权力关系随之逆转，基里瓜开始以独立王权营建纪念碑。',
        source: '《莫利的考古日记》· 基里瓜发掘史', sourceUrl: 'https://www.mesoweb.org/publications/Morley/Morley_Diaries_Quirigua.pdf#page=11',
      },
    ],
  },
  {
    id: 'mongol-khwarazm', name: '蒙古西征花剌子模', scope: 'world', nodes: [
      {
        id: 'khwarazm-otrar', year: 1218, phase: '导火索', place: '讹答剌', area: 'centralasia', location: [68.3, 42.85],
        title: '蒙古商队在讹答剌遇害',
        detail: '花剌子模的边城长官杀害了从蒙古一方到来的商人。随后交涉破裂，第二年蒙古军开始大规模西征。',
        source: '《伊朗百科全书》· 讹答剌', sourceUrl: 'https://www.iranicaonline.org/articles/otrar/',
      },
      {
        id: 'khwarazm-bukhara', year: 1220, phase: '陷落', place: '不花剌（今布哈拉）', area: 'centralasia', location: [64.42, 39.77],
        title: '成吉思汗进入不花剌',
        detail: '成吉思汗亲率部众抵达河中重镇不花剌，城内守军随后也告失败。河中城市成为此轮西征的中心。',
        source: '牛津学术文库 · 蒙古统治下的布哈拉', sourceUrl: 'https://academic.oup.com/edited-volume/61799/chapter-abstract/546330701',
      },
      {
        id: 'khwarazm-samarkand', year: 1220, phase: '陷落', place: '撒马尔罕', area: 'centralasia', location: [66.99, 39.67],
        title: '蒙古军攻占撒马尔罕',
        detail: '不花剌失守后，成吉思汗转向撒马尔罕，花剌子模在河中的另一处统治中心也落入蒙古军之手。',
        source: '《剑桥蒙古帝国史》· 成吉思汗西征', sourceUrl: 'https://api.pageplace.de/preview/DT0400.9781009301985_A49234927/preview-9781009301985_A49234927.pdf#page=66',
      },
      {
        id: 'khwarazm-gurganj', year: 1221, phase: '政权中心陷落', place: '玉龙杰赤（今库尼亚乌尔根奇）', area: 'centralasia', location: [59.14, 42.33],
        title: '蒙古军攻陷花剌子模旧都玉龙杰赤',
        detail: '阿姆河下游的王朝旧都经历围困后陷落。花剌子模丧失河中和故都，札兰丁随后仍在其他地区抵抗蒙古军。',
        source: '《伊朗百科全书》· 札兰丁', sourceUrl: 'https://www.iranicaonline.org/articles/jalal-al-din-kvarazmsahi-mengbirni/',
      },
      {
        id: 'khwarazm-parwan', year: 1221, phase: '会战', place: '八鲁湾（帕尔旺一带）', area: 'centralasia', location: [69.17, 35.02],
        title: '札兰丁在八鲁湾击败蒙古军',
        detail: '花剌子模沙阿札兰丁在今阿富汗境内重新集结部众，取得一次对蒙古军的胜利。此后他仍被迫退向印度河。',
        source: '《伊朗百科全书》· 札兰丁', sourceUrl: 'https://www.iranicaonline.org/articles/jalal-al-din-kvarazmsahi-mengbirni/',
      },
      {
        id: 'chinggis-indus', year: 1221, phase: '会战', place: '印度河上游', area: 'southasia', location: [72.2, 33.74],
        title: '成吉思汗在印度河畔击败札兰丁',
        detail: '从八鲁湾撤出后，札兰丁在印度河畔遭遇成吉思汗率领的蒙古军。军队溃败，他渡河逃往印度。',
        source: '《伊朗百科全书》· 札兰丁渡印度河', sourceUrl: 'https://www.iranicaonline.org/articles/jalal-al-din-kvarazmsahi-mengbirni/',
      },
    ],
  },
  {
    id: 'ethiopia-adal-war', name: '埃塞俄比亚与阿达尔战争', scope: 'world', nodes: [
      {
        id: 'adal-shimbra', year: 1529, phase: '转折', place: '欣布拉库雷一带', area: 'africa', location: [39.1, 8.58],
        title: '阿达尔在欣布拉库雷获胜',
        detail: '艾哈迈德·伊本·易卜拉欣领导的阿达尔军击败埃塞俄比亚王国军队，进而向高原腹地扩张。',
        source: '美国国会图书馆 · 《埃塞俄比亚国别研究》', sourceUrl: 'https://tile.loc.gov/storage-services/master/frd/frdcstdy/et/ethiopiacountrys00ofca_0/ethiopiacountrys00ofca_0.pdf#page=59',
      },
      {
        id: 'adal-wofla', year: 1542, phase: '会战', place: '沃夫拉一带', area: 'africa', location: [39.53, 12.53],
        title: '阿达尔在沃夫拉击败葡萄牙援军',
        detail: '受埃塞俄比亚方面邀请而来的葡萄牙军队在沃夫拉失利，其指挥者克里斯托旺·达·伽马遇害。部分幸存者随后投奔埃塞俄比亚国王。',
        source: '埃塞俄比亚教育部 · 九年级历史教科书', sourceUrl: 'https://anrseb.gov.et/wp-content/uploads/New_Text_Books/Grade9/G9-History-STB-2023-ANRSEB.pdf#page=137',
      },
      {
        id: 'adal-wayna-daga', year: 1543, phase: '转折', place: '塔纳湖北部一带', area: 'africa', location: [37.45, 12.28],
        title: '埃塞俄比亚与葡萄牙联军在塔纳湖一带获胜',
        detail: '国王格拉沃德沃斯联合葡萄牙援军击败阿达尔军，艾哈迈德阵亡。其在埃塞俄比亚高原的大规模征服随之瓦解。',
        source: '埃塞俄比亚教育部 · 十一年级历史教科书', sourceUrl: 'https://mettu.et/wp-content/uploads/2025/01/G11-History-STB-2023-web.pdf#page=198',
      },
    ],
  },
  {
    id: 'mughal-sur-contest', name: '莫卧儿与苏尔王朝争夺北印度', scope: 'world', nodes: [
      {
        id: 'sur-chausa', year: 1539, phase: '会战', place: '乔萨', area: 'southasia', location: [83.9, 25.51],
        title: '舍尔汗在乔萨击败胡马雍',
        detail: '莫卧儿君主胡马雍在乔萨战败，逃离战场。舍尔汗的胜利动摇了莫卧儿在北印度的统治。',
        source: '印度国家开放学校 · 莫卧儿政权的建立', sourceUrl: 'https://digital.nios.ac.in/content/315en/315_History_Eng_Lesson10.pdf#page=6',
      },
      {
        id: 'sur-kannauj', year: 1540, phase: '易代', place: '曲女城一带（今卡瑙杰）', area: 'southasia', location: [79.92, 27.03],
        title: '舍尔沙在曲女城附近再次击败胡马雍',
        detail: '胡马雍的军队再度失利，德里和阿格拉由苏尔王朝掌控。胡马雍开始了长达多年的流亡。',
        source: '印度国家开放学校 · 莫卧儿政权的建立', sourceUrl: 'https://digital.nios.ac.in/content/315en/315_History_Eng_Lesson10.pdf#page=6',
      },
      {
        id: 'sur-delhi-restoration', year: 1555, phase: '复位', place: '德里', area: 'southasia', location: [77.22, 28.64],
        title: '胡马雍重返德里',
        detail: '莫卧儿部众在西尔欣德击败苏尔王朝的一支军队后，胡马雍于七月进入德里。他在失去北印度统治十五年后复位。',
        source: '《伊朗百科全书》· 胡马雍', sourceUrl: 'https://www.iranicaonline.org/articles/homayun-padesah/',
      },
    ],
  },
  {
    id: 'vilcabamba-resistance', name: '印加人的比尔卡班巴抵抗', scope: 'world', nodes: [
      {
        id: 'manco-yucay', year: 1536, phase: '起事', place: '尤凯谷地', area: 'andes', location: [-72.08, -13.32],
        title: '曼科·印卡在尤凯谷地召集抵抗力量',
        detail: '脱离西班牙人的控制后，曼科·印卡在库斯科以北的谷地召集支持者。当地领袖和来自安第斯各地的人马加入反抗。',
        source: '《秘鲁：人与历史》第二卷', sourceUrl: 'https://fundacionbbva.pe/wp-content/uploads/2016/04/libro_000050-1.pdf#page=360',
      },
      {
        id: 'manco-cusco-siege', year: 1536, phase: '围城', place: '库斯科', area: 'andes', location: [-71.98, -13.52],
        title: '印加军围攻库斯科',
        detail: '来自不同地区的印加军队向库斯科集结，围困驻城的西班牙人及其盟友。库斯科未被夺回，抵抗延伸到乌鲁班巴河谷。',
        source: '《秘鲁：人与历史》第二卷', sourceUrl: 'https://fundacionbbva.pe/wp-content/uploads/2016/04/libro_000050-1.pdf#page=360',
      },
      {
        id: 'manco-ollantaytambo', year: 1537, phase: '会战', place: '奥扬泰坦博', area: 'andes', location: [-72.27, -13.26],
        title: '曼科·印卡在奥扬泰坦博守住据点',
        detail: '曼科·印卡退到乌鲁班巴河谷，在奥扬泰坦博击退追来的西班牙军及其盟友。此后，抵抗的政治中心逐渐转移到比尔卡班巴。',
        source: '芝加哥大学 · 奥扬泰坦博考古研究', sourceUrl: 'https://knowledge.uchicago.edu/records/7gps5-yp552',
      },
      {
        id: 'vilcabamba-tupac-amaru', year: 1572, phase: '结束', place: '库斯科主广场', area: 'andes', location: [-71.979, -13.516],
        title: '比尔卡班巴末代君主图帕克·阿马鲁在库斯科遇害',
        detail: '西班牙人占领比尔卡班巴后，将被俘的图帕克·阿马鲁押至库斯科处死。自曼科·印卡以来延续数十年的独立政权至此结束。',
        source: '秘鲁文化部库斯科分局 · 比尔卡班巴的抵抗', sourceUrl: 'https://www.culturacusco.gob.pe/wp-content/uploads/2017/07/DDC-Z.A.-DE-CHOQUEQUIRAO-2021.pdf#page=9',
      },
    ],
  },
  {
    id: 'hammurabi-conquests', name: '汉谟拉比扩张战争', scope: 'world', nodes: [
      {
        id: 'hammurabi-larsa', year: -1763, phase: '兼并', place: '拉尔萨', area: 'westasia', location: [45.854, 31.286],
        title: '巴比伦兼并拉尔萨',
        detail: '汉谟拉比击败长期统治拉尔萨的里姆辛。拉尔萨旧王国的城市随之纳入巴比伦的统治。',
        approximate: true,
        source: '哥伦比亚大学国际事务网络 · 两河流域的政权变迁', sourceUrl: 'https://ciaotest.cc.columbia.edu/isa/wid01/',
      },
      {
        id: 'hammurabi-mari-taken', year: -1761, phase: '易手', place: '马里', area: 'westasia', location: [40.89, 34.55],
        title: '巴比伦控制幼发拉底河畔的马里',
        detail: '马里曾与巴比伦结盟。汉谟拉比攻占马里后，末代君主齐姆里·利姆的统治结束。',
        approximate: true,
        source: '《世界历史的重要文献》· 汉谟拉比年代', sourceUrl: 'https://dhjhkxawhe8q4.cloudfront.net/schlagergroup-wp/wp-content/uploads/2022/03/02120651/MDWH_sample-pages.pdf#page=17',
      },
      {
        id: 'mari-palace-destroyed', year: -1759, phase: '王都被毁', place: '马里王宫', area: 'westasia', location: [40.889, 34.55],
        title: '马里王宫遭毁',
        detail: '巴比伦军队毁坏了马里王宫。遗址中保存的大量行政记录和外交书信，使人们还能追溯王国末年的政治生活。',
        approximate: true,
        source: '法国文化部 · 马里王国政治史', sourceUrl: 'https://archeologie.culture.gouv.fr/mari/en/political-history',
      },
    ],
  },
  {
    id: 'peloponnesian-war', name: '伯罗奔尼撒战争', scope: 'world', nodes: [
      {
        id: 'plataea-war-begins', year: -431, phase: '爆发', place: '普拉提亚', area: 'europe', location: [23.268, 38.214],
        title: '底比斯人进攻普拉提亚',
        detail: '底比斯人试图让普拉提亚脱离与雅典的同盟，遭到当地居民抵抗。修昔底德以此事记述战争正式爆发。',
        source: '剑桥大学出版社 · 修昔底德《伯罗奔尼撒战争史》第二卷', sourceUrl: 'https://www.cambridge.org/core/books/abs/thucydides/first-year-of-the-war-43130-ii-1471/4997917E81E1DC5FE20C77AD67101BB4',
      },
      {
        id: 'peloponnesian-war-pylos', year: -425, phase: '西岸', place: '皮洛斯', area: 'europe', location: [21.66, 36.94],
        title: '雅典在皮洛斯附近俘获斯巴达人', detail: '斯法克特里亚岛上的一批斯巴达公民投降，雅典获得了罕见的谈判筹码。',
        source: '《世界历史百科全书》· 伯罗奔尼撒战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Peloponnesian_War/',
      },
      {
        id: 'peloponnesian-war-amphipolis', year: -422, phase: '北方战局', place: '安菲波利斯', area: 'europe', location: [23.85, 40.82],
        title: '双方重要将领在安菲波利斯身亡', detail: '雅典的克里昂和斯巴达的伯拉西达斯先后战死，主张议和的一派随后占据上风。',
        source: '《世界历史百科全书》· 伯罗奔尼撒战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Peloponnesian_War/',
      },
      {
        id: 'peloponnesian-war-nicias', year: -421, phase: '和约', place: '雅典', area: 'europe', location: [23.73, 37.98],
        title: '雅典与斯巴达议定尼基阿斯和约', detail: '双方原拟停战五十年，部分盟邦却拒绝接受，原有争端并未完全解决。',
        source: '《世界历史百科全书》· 伯罗奔尼撒战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Peloponnesian_War/',
      },
      {
        id: 'athens-syracuse-defeat', year: -413, phase: '转折', place: '叙拉古一带', area: 'europe', location: [15.28, 37.04],
        title: '雅典的西西里远征失败',
        detail: '雅典围攻叙拉古的远征军溃败，大批人员被俘。雅典损失船只和人力，西西里的战事也改变了爱琴海两大同盟的实力对比。',
        source: '利维乌斯古代史资料库 · 西西里远征', sourceUrl: 'https://www.livius.org/articles/concept/peloponnesian-war/sicilian-expedition/',
      },
      {
        id: 'peloponnesian-war-goatriver', year: -405, phase: '海战', place: '羊河口一带', area: 'europe', location: [26.56, 40.34],
        title: '雅典舰队在羊河口遭到重创', detail: '斯巴达将领吕山德获得海上优势。雅典与黑海粮食产地的联系中断，次年接受投降条件。',
        source: '《世界历史百科全书》· 伯罗奔尼撒战争年表', sourceUrl: 'https://www.worldhistory.org/timeline/Peloponnesian_War/',
      },
      {
        id: 'athens-surrenders-sparta', year: -404, phase: '结束', place: '雅典', area: 'europe', location: [23.726, 37.974],
        title: '雅典向斯巴达投降',
        detail: '围城和粮食短缺迫使雅典接受和约。雅典交出大部分舰船，拆除长墙，在爱琴海建立的海上霸权瓦解。',
        source: '剑桥大学出版社 · 希腊古典史年代', sourceUrl: 'https://assets.cambridge.org/97811070/15371/frontmatter/9781107015371_frontmatter.pdf#page=24',
      },
    ],
  },
  {
    id: 'thirty-years-war', name: '三十年战争', scope: 'world', nodes: [
      {
        id: 'prague-defenestration', phase: '爆发', place: '布拉格城堡',
        chronicleTitle: '布拉格掷出窗外事件引爆三十年战争',
      },
      {
        id: 'white-mountain', year: 1620, phase: '转折', place: '布拉格近郊 · 白山', area: 'europe', location: [14.32, 50.08],
        title: '波希米亚起义军在白山战败',
        detail: '皇帝及其盟军在布拉格西侧获胜。波希米亚起义政权失去首都，哈布斯堡君主随后在当地重建统治。',
        source: '德国历史博物馆 · 白山之战', sourceUrl: 'https://www.dhm.de/archiv/ausstellungen/mythen/english/freiheib.html',
      },
      {
        id: 'lutzen-king-dies', year: 1632, phase: '会战', place: '吕岑', area: 'europe', location: [12.15, 51.26],
        title: '瑞典国王古斯塔夫二世·阿道夫在吕岑阵亡',
        detail: '瑞典国王在与皇帝军队的会战中阵亡。瑞典此后由新的军政领导人继续参与战争。',
        source: '吕岑1632博物馆 · 吕岑之战', sourceUrl: 'https://museum-luetzen-1632.de/en',
      },
      {
        id: 'rocroi-french-victory', year: 1643, phase: '会战', place: '罗克鲁瓦', area: 'europe', location: [4.52, 49.93],
        title: '法军在罗克鲁瓦取胜',
        detail: '昂吉安公爵率法军击败西班牙军队。这场胜利使这位后来称为大孔代的统帅崭露头角，法国与西班牙之间的战争仍在继续。',
        source: '法国陆军博物馆 · 大孔代', sourceUrl: 'https://www.musee-armee.fr/fileadmin/user_upload/Documents/Support-Visite-Fiches-Objets/Fiches-periode-louis-XIV/MA_fiche-conde.pdf#page=1',
      },
      {
        id: 'munster-french-envoys', year: 1644, phase: '和谈', place: '明斯特', area: 'europe', location: [7.628, 51.96],
        title: '法国使节抵达明斯特参加和谈',
        detail: '法国代表抵达明斯特，与皇帝一方展开交涉。和谈分在明斯特和奥斯纳布吕克两城举行，谈判与战事仍在同时进行。',
        source: '《剑桥近代史》· 威斯特伐利亚和议', sourceUrl: 'https://www.cristoraul.org/ENGLISH/READINGHALL/THIRDMILLENNIUMLIBRARY/THE-THIRTY-YEARS-WAR/14-THE-PEACE-OF-WESTPHALIA.html',
      },
      {id: 'westphalia', phase: '结束', place: '明斯特市政厅', chronicleTitle: '威斯特伐利亚和约结束三十年战争'},
    ],
  },
  {
    id: "american-independence", name: "美国独立战争", scope: 'world', nodes: [
      {
        id: "lexington", year: 1775, phase: "爆发", place: "列克星敦", area: "northamerica", location: [-71.231, 42.449],
        title: "英军与当地民兵在列克星敦交火", detail: "马萨诸塞的列克星敦与康科德接连发生冲突，独立战争由此展开。",
        source: "美国国家公园管理局 · 美国革命年表", sourceUrl: "https://www.nps.gov/subjects/americanrevolution/timeline.htm",
      },
      {id: "us-declaration", phase: "宣告独立", place: "费城·独立厅", chronicleTitle: "北美十三殖民地宣布独立"},
      {
        id: "saratoga", year: 1777, phase: "转折", place: "萨拉托加", area: "northamerica", location: [-73.58, 43.102],
        title: "伯戈因率部在萨拉托加投降", detail: "英军这次失利加强了法国公开支持美国独立的意愿。",
        source: "美国国家公园管理局 · 美国革命年表", sourceUrl: "https://www.nps.gov/subjects/americanrevolution/timeline.htm",
      },
      {
        id: "yorktown", year: 1781, phase: "会战", place: "约克镇", area: "northamerica", location: [-76.507, 37.239],
        title: "英军在约克镇投降", detail: "华盛顿率领的大陆军与法军在弗吉尼亚取得胜利，战争的外交解决渐成定局。",
        source: "弗农山庄 · 华盛顿与独立战争", sourceUrl: "https://www.mountvernon.org/george-washington/the-revolutionary-war/timeline",
      },
      {
        id: "paris-1783", year: 1783, phase: "结束", place: "巴黎", area: "europe", location: [2.335, 48.855],
        title: "英美签订《巴黎条约》", detail: "英国承认美国独立，双方约定边界及战后安排。",
        source: "美国国家公园管理局 · 美国革命年表", sourceUrl: "https://www.nps.gov/subjects/americanrevolution/timeline.htm",
      },
    ],
  },
  {
    id: "napoleonic-wars", name: "拿破仑战争", scope: 'world', nodes: [
      {
        id: "austerlitz", year: 1805, phase: "会战", place: "奥斯特里茨附近", area: "europe", location: [16.76, 49.13],
        title: "拿破仑在奥斯特里茨击败俄奥联军", detail: "法国击败第三次反法同盟的主要陆军，奥地利随后与法国签订和约。",
        source: "麦吉尔大学 · 拿破仑年表", sourceUrl: "https://digital.library.mcgill.ca/napoleon/english/timeline.htm",
      },
      {
        id: "moscow-1812", year: 1812, phase: "转折", place: "莫斯科", area: "europe", location: [37.62, 55.75],
        title: "法军进入莫斯科", detail: "拿破仑进入莫斯科后仍未能迫使沙皇议和。法军随后撤离，在退却途中损失惨重。",
        source: "麦吉尔大学 · 拿破仑年表", sourceUrl: "https://digital.library.mcgill.ca/napoleon/english/timeline.htm",
      },
      {
        id: "waterloo", year: 1815, phase: "终局", place: "滑铁卢附近", area: "europe", location: [4.414, 50.679],
        title: "拿破仑在滑铁卢战败", detail: "英荷等国军队与普军共同击败法军。拿破仑再次退位，百日王朝结束。",
        source: "麦吉尔大学 · 拿破仑年表", sourceUrl: "https://digital.library.mcgill.ca/napoleon/english/timeline.htm",
      },
    ],
  },
  {
    id: "first-opium-war", name: "第一次鸦片战争", scope: 'huaxia', nodes: [
      {
        id: "humen-destruction", year: 1839, phase: "前奏", place: "虎门", area: "china", location: [113.671, 22.821],
        title: "林则徐主持虎门销烟", detail: "广东当局在虎门公开销毁收缴的鸦片。随后中英冲突升级。",
        source: "中国国家博物馆 · 虎门销烟池文物", sourceUrl: "https://www.chnmuseum.cn/zp/zpml/gmww/202104/t20210402_249493.shtml",
      },
      {
        id: "dinghai-1840", year: 1840, phase: "开战", place: "定海", area: "china", location: [122.108, 30.017],
        title: "英军攻占定海", detail: "英国远征军来到浙江海面，攻占舟山岛上的定海县城，战事从华南延伸到东南沿海。",
        source: "浙江政务资料 · 鸦片战争定海保卫战简介", sourceUrl: "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web2785/site/attach/0/cb01e2b07d574bd7968d99024e031045.pdf#page=1",
      },
      {id: "treaty-nanjing", phase: "结束", place: "南京·长江江面", chronicleTitle: "中英签订《南京条约》"},
    ],
  },
  {
    id: "us-civil-war", name: "美国内战", scope: 'world', nodes: [
      {
        id: "fort-sumter", year: 1861, phase: "爆发", place: "查尔斯顿港·萨姆特堡", area: "northamerica", location: [-79.875, 32.752],
        title: "南方邦联炮击萨姆特堡", detail: "港内联邦守军投降，南北双方随即大规模动员。",
        source: "美国国家公园管理局 · 南北战争年表", sourceUrl: "https://home.nps.gov/gett/learn/historyculture/civil-war-timeline.htm",
      },
      {
        id: "gettysburg", year: 1863, phase: "转折", place: "葛底斯堡", area: "northamerica", location: [-77.231, 39.81],
        title: "北军在葛底斯堡击退南军", detail: "三日战斗后，李率部撤回弗吉尼亚，南军这次向北方腹地的进军告终。",
        source: "美国国家公园管理局 · 南北战争年表", sourceUrl: "https://home.nps.gov/gett/learn/historyculture/civil-war-timeline.htm",
      },
      {
        id: "appomattox", year: 1865, phase: "受降", place: "阿波马托克斯法院村", area: "northamerica", location: [-78.797, 37.377],
        title: "李向格兰特投降", detail: "北弗吉尼亚军团在弗吉尼亚州投降。其他战场上的邦联部队在随后数周陆续放下武器。",
        source: "美国国家公园管理局 · 南北战争年表", sourceUrl: "https://home.nps.gov/gett/learn/historyculture/civil-war-timeline.htm",
      },
    ],
  },
  {
    id: "sino-japanese-1894", name: "甲午战争", scope: 'huaxia', nodes: [
      {
        id: "pungdo-1894", year: 1894, phase: "爆发", place: "丰岛附近海域", area: "eastasia", location: [126.38, 37.09],
        title: "中日海军在丰岛附近交战", detail: "交战发生在两国正式宣战之前，朝鲜半岛及其周边海域成为主要战场。",
        source: "日本亚洲历史资料中心、大英图书馆 · 甲午战争", sourceUrl: "https://www.jacar.go.jp/english/exhibition/jacarbl-fsjwar-e/smart/about/index.html",
      },
      {
        id: "weihai-1895", year: 1895, phase: "转折", place: "威海卫·刘公岛", area: "china", location: [122.19, 37.5],
        title: "北洋舰队在威海卫覆没", detail: "威海卫守军停止抵抗，北洋舰队残余舰船落入日军手中。",
        source: "日本亚洲历史资料中心、大英图书馆 · 甲午战争", sourceUrl: "https://www.jacar.go.jp/english/exhibition/jacarbl-fsjwar-e/smart/about/index.html",
      },
      {id: "shimonoseki", phase: "结束", place: "马关·春帆楼", chronicleTitle: "清日签订《马关条约》"},
    ],
  },
  {
    id: "world-war-one", name: "第一次世界大战", scope: 'world', nodes: [
      {id: "sarajevo", phase: "导火线", place: "萨拉热窝", chronicleTitle: "萨拉热窝刺杀事件引发七月危机"},
      {
        id: "marne-1914", year: 1914, phase: "转折", place: "马恩河·莫城一带", area: "europe", location: [2.88, 48.959],
        title: "法英军在马恩河遏止德军推进", detail: "德军从巴黎以东一带后撤，西线逐渐演变为漫长的阵地战。",
        source: "美国国家一战博物馆 · 一战大事年表", sourceUrl: "https://www.theworldwar.org/learn/about-wwi/key-dates",
      },
      {
        id: "verdun", year: 1916, phase: "会战", place: "凡尔登", area: "europe", location: [5.43, 49.18],
        title: "凡尔登战役开始", detail: "德法两军在凡尔登一带长期争夺，双方均付出严重伤亡。",
        source: "美国国家一战博物馆 · 一战大事年表", sourceUrl: "https://www.theworldwar.org/learn/about-wwi/key-dates",
      },
      {id: "western-front-armistice", phase: "停战", place: "贡比涅附近·雷通德", chronicleTitle: "协约国与德国签订停战协定"},
    ],
  },
  {
    id: "chinese-resistance", name: "中国抗日战争", scope: 'huaxia', nodes: [
      {
        id: "mukden-1931", year: 1931, phase: "爆发", place: "沈阳·柳条湖", area: "china", location: [123.456, 41.835],
        title: "九一八事变发生", detail: "日本关东军以铁路爆炸为借口进攻北大营与沈阳，随后扩大对中国东北的占领。",
        source: "辽宁省政府 · 沈阳九一八历史博物馆", sourceUrl: "https://www.ln.gov.cn/web/sqgk/whly/ajjq/4ajq/2025101516265941156/",
      },
      {
        id: "lugou-1937", year: 1937, phase: "全面爆发", place: "北平·卢沟桥", area: "china", location: [116.213, 39.849],
        title: "卢沟桥事变爆发", detail: "日军与中国守军在卢沟桥、宛平一带交火，抗日战争进入全国性战争阶段。",
        source: "中国共产党一百年大事记", sourceUrl: "https://www.mem.gov.cn/xw/ztzl/2021/dsxxjy/xxfd/202106/t20210628_390140.shtml",
      },
      {
        id: "taierzhuang-1938", year: 1938, phase: "会战", place: "台儿庄", area: "china", location: [117.731, 34.562],
        title: "中国军队在台儿庄获胜", detail: "中国军队在山东南部击退进犯的日军，取得徐州会战期间的一场重要胜利。",
        source: "中国共产党一百年大事记", sourceUrl: "https://www.mem.gov.cn/xw/ztzl/2021/dsxxjy/xxfd/202106/t20210628_390140.shtml",
      },
      {id: "china-surrender", phase: "受降", place: "南京·中央军校礼堂", chronicleTitle: "中国战区日军在南京签署投降书"},
    ],
  },
  {
    id: "second-world-war", name: "第二次世界大战", scope: 'world', nodes: [
      {
        id: "poland-1939", year: 1939, phase: "欧洲战事爆发", place: "但泽·西盘半岛", area: "europe", location: [18.672, 54.407],
        title: "德国入侵波兰", detail: "9月1日，德国从多个方向入侵波兰。但泽港外西盘半岛的波兰守军也受到攻击。",
        source: "美国大屠杀纪念馆 · 第二次世界大战年表", sourceUrl: "https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates",
      },
      {
        id: "stalingrad", year: 1943, phase: "转折", place: "斯大林格勒", area: "europe", location: [44.51, 48.71],
        title: "斯大林格勒战役结束", detail: "城内被围的德国第六集团军余部投降。苏军取得东线战争中的重大胜利。",
        source: "美国大屠杀纪念馆 · 第二次世界大战年表", sourceUrl: "https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates",
      },
      {
        id: "normandy-1944", year: 1944, phase: "登陆", place: "法国·诺曼底海岸", area: "europe", location: [-0.88, 49.36],
        title: "盟军在诺曼底登陆", detail: "美、英、加等国军队登陆法国北岸，欧洲西线的地面战事由此扩大。",
        source: "美国大屠杀纪念馆 · 第二次世界大战年表", sourceUrl: "https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates",
      },
      {id: "hiroshima-bombing", phase: "核轰炸", place: "广岛", chronicleTitle: "广岛遭受原子弹轰炸"},
      {
        id: "tokyo-surrender", year: 1945, phase: "结束", place: "东京湾", area: "eastasia", location: [139.75, 35.35],
        title: "日本代表在东京湾签署投降书", detail: "9月2日，日本代表在盟军各国代表面前签字，第二次世界大战正式结束。",
        source: "美国国家档案馆 · 日本投降书", sourceUrl: "https://www.archives.gov/milestone-documents/surrender-of-japan",
      },
    ],
  },
  {
    id: "korean-war", name: "朝鲜战争", scope: 'huaxia', nodes: [
      {
        id: "seoul-june-1950", year: 1950, phase: "初期", place: "汉城", area: "eastasia", location: [126.98, 37.566],
        title: "朝鲜人民军攻占汉城", detail: "半岛战争于6月25日爆发。数日后，韩国首都汉城落入朝鲜人民军手中。",
        source: "英国国家陆军博物馆 · 朝鲜战争", sourceUrl: "https://www.nam.ac.uk/explore/korean-war",
      },
      {
        id: "inchon-1950", year: 1950, phase: "转折", place: "仁川", area: "eastasia", location: [126.6, 37.47],
        title: "联合国军在仁川登陆", detail: "9月的登陆改变了半岛战局。此后汉城再次易手，战线向北推移。",
        source: "英国国家陆军博物馆 · 朝鲜战争", sourceUrl: "https://www.nam.ac.uk/explore/korean-war",
      },
      {
        id: "unsan-1950", year: 1950, phase: "志愿军参战", place: "云山", area: "eastasia", location: [125.9, 39.82],
        title: "中国人民志愿军在云山参战", detail: "中国人民志愿军入朝后，在朝鲜西北部云山与韩国军队和美军交战。参战改变了朝鲜半岛的战局。",
        source: "中国驻朝鲜大使馆 · 云山中国人民志愿军烈士陵园", sourceUrl: "https://kp.china-embassy.gov.cn/dssghd/202407/t20240726_11460801.htm",
      },
      {
        id: "panmunjom-1953", year: 1953, phase: "停战", place: "板门店", area: "eastasia", location: [126.666, 37.962],
        title: "交战方签署朝鲜停战协定", detail: "停战协定规定军事分界线与非军事区，朝鲜半岛的大规模战斗停止。",
        source: "英国国家陆军博物馆 · 朝鲜战争", sourceUrl: "https://www.nam.ac.uk/explore/korean-war",
      },
    ],
  },
  {
    id: "vietnam-war", name: "越南战争", scope: 'world', nodes: [
      {
        id: "tet-1968", year: 1968, phase: "转折", place: "西贡", area: "eastasia", location: [106.697, 10.779],
        title: "春节攻势波及西贡等城市", detail: "春节期间，越南南方民族解放阵线和越南人民军在南方多地发动攻势，战争在美国国内引起更激烈的争论。",
        source: "美国越战退伍军人纪念馆 · 越南战争年表", sourceUrl: "https://www.vietnamveteransmemorial.org/about-vietnam/vietnam-war-timeline/",
      },
      {
        id: "paris-1973", year: 1973, phase: "和谈", place: "巴黎", area: "europe", location: [2.292, 48.872],
        title: "《巴黎和平协定》签署", detail: "各方签署关于在越南结束战争、恢复和平的协定。美军撤出，越南南北之间的交战仍在继续。",
        source: "美国越战退伍军人纪念馆 · 越南战争年表", sourceUrl: "https://www.vietnamveteransmemorial.org/about-vietnam/vietnam-war-timeline/",
      },
      {
        id: "saigon-1975", year: 1975, phase: "结束", place: "西贡·独立宫", area: "eastasia", location: [106.696, 10.777],
        title: "西贡易手，越南战争结束", detail: "4月30日，越南共和国政府宣布投降。越南在次年完成国家统一。",
        source: "美国越战退伍军人纪念馆 · 越南战争年表", sourceUrl: "https://www.vietnamveteransmemorial.org/about-vietnam/vietnam-war-timeline/",
      },
    ],
  },
  {
    id: "gulf-war", name: "海湾战争", scope: 'world', nodes: [
      {
        id: "kuwait-invasion", year: 1990, phase: "爆发", place: "科威特城", area: "westasia", location: [47.978, 29.375],
        title: "伊拉克入侵科威特", detail: "伊拉克军队进入科威特并占领首都。联合国安理会通过决议，要求伊军撤出。",
        source: "澳大利亚战争纪念馆 · 海湾战争", sourceUrl: "https://www.awm.gov.au/articles/atwar/gulf",
      },
      {
        id: "kuwait-liberation", year: 1991, phase: "转折", place: "科威特城", area: "westasia", location: [47.978, 29.375],
        title: "科威特城结束被占领状态", detail: "多国部队与科威特部队进入科威特城，伊拉克部队撤出。大规模作战随后停止。",
        source: "澳大利亚战争纪念馆 · 海湾战争", sourceUrl: "https://www.awm.gov.au/articles/atwar/gulf",
      },
    ],
  },
  {
    id: "taiping-rebellion", name: "太平天国战争", scope: 'huaxia', nodes: [
      {
        id: "jintian-1851", year: 1851, phase: "爆发", place: "桂平·金田", area: "china", location: [110.086, 23.6],
        title: "太平军在金田起义", detail: "洪秀全等人在广西起兵，太平天国战争从南方扩展到长江流域。",
        source: "哥伦比亚大学 · 太平天国运动", sourceUrl: "https://afe.easia.columbia.edu/special/china_1750_taiping.htm",
      },
      {
        id: "tianjing-1853", year: 1853, phase: "建都", place: "江宁", area: "china", location: [118.79, 32.05],
        title: "太平军占领江宁，改称天京", detail: "太平军把长江下游的江宁设为都城，与清廷长期对峙。",
        source: "哥伦比亚大学 · 太平天国运动", sourceUrl: "https://afe.easia.columbia.edu/special/china_1750_taiping.htm",
      },
      {
        id: "tianjing-1864", year: 1864, phase: "都城陷落", place: "天京", area: "china", location: [118.79, 32.05],
        title: "湘军攻陷天京", detail: "清军攻入太平天国都城，城内政权瓦解，余部仍在其他地区活动。",
        source: "哥伦比亚大学 · 太平天国运动", sourceUrl: "https://afe.easia.columbia.edu/special/china_1750_taiping.htm",
      },
    ],
  },
  {
    id: "wu-yue-conflict", name: "吴越战争", scope: 'huaxia', nodes: [
      {
        id: "zuili-496", year: -496, phase: "交战", place: "槜李一带", area: "china", location: [120.69, 30.68],
        title: "阖闾在槜李战败负伤", detail: "吴军伐越，在今嘉兴一带战败。吴王阖闾伤重而死，夫差继位。",
        source: "《史记·越王勾践世家》", sourceUrl: "https://zh.wikisource.org/zh-hans/史記/卷041",
      },
      {
        id: "kuaiji-494", year: -494, phase: "求和", place: "会稽山", area: "china", location: [120.62, 29.97],
        title: "勾践退守会稽，向吴求和", detail: "吴军在夫椒取胜后深入越地。勾践率余部退保会稽，越国在屈服于吴的条件下得以延续。",
        source: "《史记·越王勾践世家》", sourceUrl: "https://zh.wikisource.org/zh-hans/史記/卷041",
      },
      {
        id: "wu-capital-473", year: -473, phase: "吴亡", place: "吴都（今苏州）", area: "china", location: [120.62, 31.31],
        title: "越军灭吴，夫差自尽", detail: "越军多年围攻吴都，吴国终于覆亡。勾践随后北上，越国的势力伸向江淮。",
        source: "《史记·越王勾践世家》", sourceUrl: "https://zh.wikisource.org/zh-hans/史記/卷041",
      },
    ],
  },
  {
    id: "han-xiongnu-wudi", name: "汉武帝时期的汉匈战争", scope: 'huaxia', nodes: [
      {
        id: "han-shuofang", year: -127, phase: "收取河南地", place: "朔方一带", area: "china", location: [107.14, 40.32],
        title: "汉军取得黄河以南的河套地区", detail: "卫青等击退匈奴白羊、楼烦二王，汉廷在这一带设置朔方郡，迁民经营北部边地。",
        source: "《史记·卫将军骠骑列传》", sourceUrl: "https://zh.wikisource.org/zh-hans/史記/卷111",
      },
      {
        id: "hexi-121-campaign", phase: "河西之战", place: "河西走廊·张掖一带", chronicleTitle: "河西之战使汉廷掌握西行走廊",
      },
      {
        id: "wei-qing-dingxiang", year: -119, phase: "漠北之战", place: "定襄郡一带", area: "china", location: [111.81, 40.37],
        title: "卫青从定襄出塞，霍去病从代郡北进", detail: "两军分头越过大漠。此点标示卫青军出发的边郡，漠北会战使匈奴单于庭进一步北移。",
        source: "《史记·卫将军骠骑列传》", sourceUrl: "https://zh.wikisource.org/zh-hans/史記/卷111",
      },
    ],
  },
  {
    id: "xin-han-civil-wars", name: "新莽末年起义与东汉统一战争", scope: 'huaxia', nodes: [
      {
        id: "kunyang-23", year: 23, phase: "转折", place: "昆阳", area: "china", location: [113.35, 33.62],
        title: "昆阳之战中，新朝主力败于汉军", detail: "刘秀等援助被围的昆阳守军，新军溃败。更始政权向洛阳和关中扩展。",
        source: "《后汉书·光武帝纪上》", sourceUrl: "https://zh.wikisource.org/zh-hans/後漢書/卷1上",
      },
      {
        id: "xin-changan-23", year: 23, phase: "新朝覆亡", place: "长安", area: "china", location: [108.86, 34.39],
        title: "起义军进入长安，王莽死于宫中", detail: "昆阳败后，各地相继响应更始政权。长安易手，新朝结束，关中随后又成为各方争夺的中心。",
        source: "《后汉书·光武帝纪上》", sourceUrl: "https://zh.wikisource.org/zh-hans/後漢書/卷1上",
      },
      {
        id: "yiyang-chimei-27", year: 27, phase: "赤眉归降", place: "宜阳（今宜阳韩城一带）", area: "china", location: [111.93, 34.49],
        title: "赤眉军在宜阳向刘秀投降", detail: "赤眉军撤出关中后，在宜阳向东汉投降。刘秀由此得以把力量转向陇、蜀等地。",
        source: "《后汉书·光武帝纪上》", sourceUrl: "https://zh.wikisource.org/zh-hans/後漢書/卷1上",
      },
      {
        id: "chengdu-36", year: 36, phase: "平蜀", place: "成都", area: "china", location: [104.07, 30.66],
        title: "成都投降，公孙述政权结束", detail: "公孙述在成都城外交战受伤而死，城内将领随即投降。东汉结束了对巴蜀政权的战争。",
        source: "《后汉书·光武帝纪下》", sourceUrl: "https://zh.wikisource.org/zh-hans/後漢書/卷1下",
      },
    ],
  },
  {
    id: "cao-yuan-wars", name: "官渡之战与曹袁河北之争", scope: 'huaxia', nodes: [
      {
        id: "baima-200", year: 200, phase: "交战", place: "白马（今滑县东）", area: "china", location: [114.65, 35.57],
        title: "曹军解白马之围", detail: "袁绍围攻黄河南岸的白马。曹操率军赴援，颜良阵亡，两军继续在黄河中下游争夺。",
        source: "《三国志·魏书·武帝纪》", sourceUrl: "https://zh.wikisource.org/zh-hans/三國志/卷01",
      },
      {ref: "cao-cao-guandu"},
      {
        id: "ye-204", year: 204, phase: "邺城易手", place: "邺城", area: "china", location: [114.4, 36.31],
        title: "曹操取得袁氏在河北的中心邺城", detail: "袁绍死后诸子相争。曹操围攻邺城，袁尚救援不成，守军献城。",
        source: "《三国志·魏书·武帝纪》", sourceUrl: "https://zh.wikisource.org/zh-hans/三國志/卷01",
      },
      {
        id: "nanpi-205", year: 205, phase: "袁谭败亡", place: "南皮", area: "china", location: [116.71, 38.03],
        title: "袁谭败于南皮", detail: "曹操攻陷袁谭据守的南皮，袁谭战死。袁氏在河北的地盘进一步缩小。",
        source: "《三国志·魏书·武帝纪》", sourceUrl: "https://zh.wikisource.org/zh-hans/三國志/卷01",
      },
    ],
  },
  {
    id: "zhuge-northern-expeditions", name: "诸葛亮北伐", scope: 'huaxia', nodes: [
      {ref: "zhuge-liang-qishan"},
      {
        id: "wudu-yinping-229", year: 229, phase: "取两郡", place: "建威一带", area: "china", location: [105.3, 34.01],
        title: "蜀汉取得武都、阴平二郡", detail: "陈式进攻两郡，诸葛亮到建威策应。魏将郭淮撤退，蜀汉扩大了汉中西面的辖地。",
        source: "甘肃省地方史志办公室 ·《西和备志》", sourceUrl: "https://gsdfszw.org.cn/gsdqzl/gk/202107/P020210701596639384340.pdf#page=56",
      },
      {ref: "zhuge-liang-wuzhang"},
    ],
  },
  {
    id: "jin-conquest-of-wu", name: "西晋灭吴之战", scope: 'huaxia', nodes: [
      {
        id: "jin-launches-against-wu", year: 279, phase: "出师", place: "洛阳", area: "china", location: [112.62, 34.73],
        title: "晋武帝下令分路伐吴", detail: "晋廷命诸军沿长江上中下游进击东吴，益州水军也由上游东下。",
        source: "《资治通鉴》卷八十 · 晋纪", sourceUrl: "https://zh.wikisource.org/zh-hans/資治通鑑/卷080",
      },
      {
        id: "xiling-280", year: 280, phase: "西陵失守", place: "西陵（今宜昌）", area: "china", location: [111.29, 30.7],
        title: "王濬、唐彬军取得西陵", detail: "晋军顺江东进，占领东吴控制长江峡口的西陵，江陵与下游防区相继受到威胁。",
        source: "《资治通鉴》卷八十一 · 晋纪", sourceUrl: "https://zh.wikisource.org/zh-hans/資治通鑑/卷081",
      },
      {
        id: "jin-takes-jianye", phase: "吴亡", place: "建业", chronicleTitle: "西晋攻取建业，三国分立结束",
      },
    ],
  },
  {
    id: "qin-jin-fei-campaign", name: "前秦攻晋与淝水之战", scope: 'huaxia', nodes: [
      {
        id: "qin-occupies-xiangyang", year: 379, phase: "襄阳陷落", place: "襄阳", area: "china", location: [112.14, 32.02],
        title: "前秦攻取东晋襄阳", detail: "苻丕等围攻襄阳跨年，守将朱序被俘。前秦控制了汉水中游的重要据点。",
        source: "《资治通鉴》卷一百四 · 晋纪", sourceUrl: "https://zh.wikisource.org/zh-hans/資治通鑑/卷104",
      },
      {
        id: "qin-takes-shouyang", year: 383, phase: "寿阳陷落", place: "寿阳", area: "china", location: [116.79, 32.58],
        title: "前秦军攻占寿阳", detail: "前秦南下，苻融所部占领淮河边的寿阳。谢石、谢玄等所率晋军在寿阳附近与秦军相遇。",
        source: "香港教育局 · 淝水之战", sourceUrl: "https://www.edb.gov.hk/attachment/sc/curriculum-development/kla/pshe/references-and-resources/chinese-history/war3_sc.pdf",
      },
      {
        id: "battle-fei-river", phase: "转折", place: "寿阳·淝水", chronicleTitle: "东晋在淝水击败前秦",
      },
    ],
  },
  {
    id: "sui-conquest-of-chen", name: "隋灭陈之战", scope: 'huaxia', nodes: [
      {
        id: "sui-orders-chen-campaign", year: 588, phase: "出师", place: "大兴城", area: "china", location: [108.94, 34.25],
        title: "隋文帝诏令伐陈", detail: "隋文帝在京师任命杨广、杨俊、杨素等统领各路军队。次年，隋军分别从京口、采石等处进入江南。",
        source: "《隋书·高祖纪下》", sourceUrl: "https://zh.wikisource.org/zh-hans/隋書/卷02",
      },
      {
        id: "jingkou-589", year: 589, phase: "渡江", place: "京口", area: "china", location: [119.45, 32.2],
        title: "贺若弼渡江占领京口", detail: "京口失守后，隋军从长江南岸向建康推进。另一路韩擒虎军自采石入境。",
        source: "《隋书·韩擒虎贺若弼传》", sourceUrl: "https://zh.wikisource.org/zh-hans/隋書/卷52",
      },
      {
        id: "sui-captures-jiankang", phase: "陈亡", place: "建康", chronicleTitle: "隋军攻入建康，统一南北",
      },
    ],
  },
  {
    id: "huang-chao-rebellion", name: "唐末黄巢起义", scope: 'huaxia', nodes: [
      {
        id: "guangzhou-huang-879", year: 879, phase: "广州易手", place: "广州", area: "china", location: [113.26, 23.13],
        title: "黄巢军攻入广州", detail: "黄巢转战东南，在广州俘获岭南东道节度使李迢，随后挥军北返。",
        source: "《资治通鉴》卷二百五十三 · 唐纪", sourceUrl: "https://zh.wikisource.org/zh-hans/資治通鑑/卷253",
      },
      {
        id: "huang-chao-changan", phase: "占领京师", place: "长安", chronicleTitle: "黄巢军攻入长安",
      },
      {
        id: "huang-chao-defeat", year: 884, phase: "败亡", place: "泰山·狼虎谷一带", area: "china", location: [117.3, 36.38],
        title: "黄巢在山东败亡", detail: "黄巢离开长安后辗转河南、山东，最终在泰山一带败亡。各地藩镇已在平乱期间扩军自重。",
        source: "山东省地方史志 · 泰安五千年大事记", sourceUrl: "https://shandong-chorography.org/database/f9/section/1/article/2/",
      },
    ],
  },
  {
    id: "song-liao-frontier-wars", name: "宋辽战争与澶渊之盟", scope: 'huaxia', nodes: [
      {
        id: "gaolianghe-979", year: 979, phase: "北伐受挫", place: "幽州·高梁河一带", area: "china", location: [116.33, 39.94],
        title: "宋军在高梁河战败", detail: "宋太宗灭北汉后进攻辽南京幽州。辽军在城外取胜，宋军退回河北。",
        source: "《续资治通鉴长编》卷二十 · 太平兴国四年", sourceUrl: "https://zh.wikisource.org/zh-hans/續資治通鑑長編/卷020",
      },
      {
        id: "qigou-pass-986", year: 986, phase: "雍熙北伐", place: "岐沟关一带", area: "china", location: [115.83, 39.39],
        title: "宋东路军在岐沟关失利", detail: "宋廷再度北伐。曹彬所部从涿州南撤时在岐沟关战败，其他各路随后撤回。",
        source: "《续资治通鉴长编》卷二十七 · 雍熙三年", sourceUrl: "https://zh.wikisource.org/zh-hans/續資治通鑑長編/卷027",
      },
      {
        id: "chanyuan-treaty", phase: "议和", place: "澶州", chronicleTitle: "宋辽订立澶渊之盟",
      },
    ],
  },
  {
    id: "rise-of-ming-campaigns", name: "元末群雄战争与明军北伐", scope: 'huaxia', nodes: [
      {ref: "zhu-yuanzhang-jiqing"},
      {ref: "zhu-yuanzhang-poyang"},
      {
        id: "suzhou-zhang-shicheng-1367", year: 1367, phase: "平吴", place: "平江（今苏州）", area: "china", location: [120.62, 31.31],
        title: "徐达攻取平江，张士诚政权覆亡", detail: "平江失守后，朱元璋取得江南东部的主要城邑。徐达随后受命率军北上。",
        source: "张廷玉等《明史·太祖本纪》", sourceUrl: "https://www.shidianguji.com/book/LS0024/chapter/LS0024_3",
      },
      {
        id: "dadu-taken-1368", year: 1368, phase: "大都易手", place: "大都", area: "china", location: [116.39, 39.92],
        title: "徐达率明军进入大都", detail: "元顺帝北撤后，明军入城。元廷在中原的统治结束，北方战事继续。",
        source: "故宫博物院 · 明北京城的形成", sourceUrl: "https://www.dpm.org.cn/explode/others/378719.html",
      },
    ],
  },
  {
    id: "jingnan-war", name: "靖难之役", scope: 'huaxia', nodes: [
      {
        id: "beiping-jingnan-1399", year: 1399, phase: "起兵", place: "北平", area: "china", location: [116.39, 39.92],
        title: "燕王朱棣在北平起兵", detail: "建文朝廷削藩之际，朱棣夺取北平，以靖难为名与南京朝廷开战。",
        source: "故宫博物院 · 靖难之役", sourceUrl: "https://www.dpm.org.cn/lemmas/243017.html",
      },
      {
        id: "jinan-1400", year: 1400, phase: "守城", place: "济南", area: "china", location: [117.02, 36.67],
        title: "铁铉等守住济南", detail: "燕军在白沟河取胜后围攻济南。守军坚持抵抗，朱棣久攻未克，撤围北返。",
        source: "《明史·成祖本纪一》", sourceUrl: "https://zh.wikisource.org/zh-hans/明史/卷5",
      },
      {
        id: "nanjing-jingnan-1402", year: 1402, phase: "京师易手", place: "应天府", area: "china", location: [118.8, 32.05],
        title: "燕军进入南京，朱棣即位", detail: "朱棣率军渡江，进入建文朝京师。建文政权覆亡，朱棣随后即皇帝位。",
        source: "故宫博物院 · 靖难之役", sourceUrl: "https://www.dpm.org.cn/lemmas/243017.html",
      },
    ],
  },
  {
    id: "koxinga-taiwan-campaign", name: "郑成功攻取台湾", scope: 'huaxia', nodes: [
      {
        id: "koxinga-landing-1661", year: 1661, phase: "登陆", place: "鹿耳门、禾寮港一带", area: "china", location: [120.17, 23.02],
        title: "郑军经鹿耳门，登陆台江", detail: "郑成功率军自金门经澎湖渡海，由鹿耳门航道进入台江，在禾寮港一带登陆。",
        source: "国史馆台湾文献馆 · 郑成功的登陆地点", sourceUrl: "https://www.th.gov.tw/News_Content/128/4309/",
      },
      {
        id: "proventia-1661", year: 1661, phase: "赤嵌易手", place: "普罗民遮城（赤嵌）", area: "china", location: [120.202, 22.997],
        title: "普罗民遮城交给郑军", detail: "荷兰东印度公司驻守赤嵌的人员投降。郑军随后持续围攻大员的热兰遮城。",
        source: "国立台湾博物馆 · 安平城开城条约文", sourceUrl: "https://collections.culture.tw/ntm_collectionsweb/Collection?GID=MCM6MIM7M2",
      },
      {
        id: "fort-zeelandia-surrenders", year: 1662, phase: "受降", place: "大员·热兰遮城", area: "china", location: [120.16, 23.002],
        title: "揆一交出热兰遮城", detail: "荷兰东印度公司长官揆一与郑成功议定投降条款，驻军撤离。郑氏政权接管台湾西南部原荷方据点。",
        source: "国立台湾博物馆 · 安平城开城条约文", sourceUrl: "https://collections.culture.tw/ntm_collectionsweb/Collection?GID=MCM6MIM7M2",
      },
    ],
  },
  {
    id: "three-feudatories", name: "三藩之乱", scope: 'huaxia', nodes: [
      {
        id: "wu-sangui-kunming-1673", year: 1673, phase: "起兵", place: "云南府（今昆明）", area: "china", location: [102.71, 25.04],
        title: "吴三桂在云南起兵反清", detail: "清廷决定撤藩后，平西王吴三桂在云南反叛。战事迅速波及贵州、湖南等地。",
        source: "故宫博物院 · 平定三藩", sourceUrl: "https://www.dpm.org.cn/court/event/160317.html",
      },
      {
        id: "wu-sangui-hengzhou", year: 1678, phase: "称帝", place: "衡州", area: "china", location: [112.61, 26.9],
        title: "吴三桂在衡州称帝", detail: "吴三桂建国号周，当年病死于衡州。其孙吴世璠继位，清军继续向西南推进。",
        source: "故宫博物院 ·《平定三逆方略》", sourceUrl: "https://www.dpm.org.cn/ancient/mingqing/163983.html",
      },
      {
        id: "qing-kunming-1681", year: 1681, phase: "结束", place: "云南府", area: "china", location: [102.71, 25.04],
        title: "清军进入昆明，吴周政权覆亡", detail: "清军围攻云南府，吴世璠自尽。持续多年的三藩之乱至此平定。",
        source: "中国国家博物馆 · 三藩平定诏谕", sourceUrl: "https://www.chnmuseum.cn/zp/zpml/201812/t20181218_24762.shtml",
      },
    ],
  },
  {
    id: "second-opium-war", name: "第二次鸦片战争", scope: 'huaxia', nodes: [
      {
        id: "arrow-war-canton-1856", year: 1856, phase: "爆发", place: "广州", area: "china", location: [113.26, 23.12],
        title: "亚罗号事件后英军进攻广州", detail: "英国以亚罗号事件为由再度对清开战。次年法国加入，战事从广州扩展到北方。",
        source: "故宫博物院 · 第二次鸦片战争", sourceUrl: "https://www.dpm.org.cn/lemmas/241730.html",
      },
      {
        id: "tianjin-treaties-1858", year: 1858, phase: "订约", place: "天津", area: "china", location: [117.2, 39.14],
        title: "清廷与英法等国签订《天津条约》", detail: "英法联军攻陷大沽炮台后抵达天津，清廷被迫订约。围绕进京换约的争执很快引发新的战斗。",
        source: "英国国家陆军博物馆 · 第二次鸦片战争", sourceUrl: "https://www.nam.ac.uk/explore/second-china-war",
      },
      {
        id: "dagu-1859", year: 1859, phase: "交战", place: "大沽口", area: "china", location: [117.72, 38.97],
        title: "清军在大沽口击退英法舰队", detail: "英法舰队试图通过大沽口前往天津，在炮台前受挫，次年两国再派远征军。",
        source: "英国国家陆军博物馆 · 第二次鸦片战争", sourceUrl: "https://www.nam.ac.uk/explore/second-china-war",
      },
      {
        id: "beijing-conventions-1860", year: 1860, phase: "结束", place: "北京", area: "china", location: [116.39, 39.91],
        title: "北京陷落后，清廷与英法分别订约", detail: "英法联军进入北京，清廷与两国分别签订《北京条约》，确认此前的《天津条约》并接受新增条款。",
        source: "故宫博物院 · 第二次鸦片战争", sourceUrl: "https://www.dpm.org.cn/lemmas/241730.html",
      },
    ],
  },
  {
    id: "sino-french-war", name: "中法战争", scope: 'huaxia', nodes: [
      {
        id: "majiang-1884", year: 1884, phase: "海战", place: "马尾·马江", area: "china", location: [119.46, 25.98],
        title: "法军在马江重创福建水师", detail: "法国舰队在福州马尾袭击清朝福建水师，福建水师多艘舰船沉没，船政设施也受损。",
        source: "福州市马尾区人民政府 · 马江海战遗址", sourceUrl: "https://www.mawei.gov.cn/xjwz/zwgk/zfxxgkzdgz/ggtywh/whycbh/202105/t20210506_4091931.htm",
      },
      {
        id: "zhennanguan-1885", year: 1885, phase: "会战", place: "镇南关", area: "china", location: [106.71, 21.98],
        title: "冯子材等在镇南关击败法军", detail: "清军在广西与越南交界处取得胜利，法军退往谅山方向。",
        source: "文化和旅游部 · 友谊关", sourceUrl: "https://zhuanti.mct.gov.cn/guangxi_detail/354.html",
      },
      {
        id: "tianjin-france-1885", year: 1885, phase: "订约", place: "天津", area: "china", location: [117.2, 39.14],
        title: "中法在天津签订《中法新约》", detail: "清廷接受法国与越南此前缔结的条约，两国议定撤兵及边界通商等事项。",
        source: "《中法会订越南条约十款》", sourceUrl: "https://zh.wikisource.org/zh-hans/中法和約",
      },
    ],
  },
  {
    id: "qing-ming-transition-wars", name: "清军入关与南明战争", scope: 'huaxia', nodes: [
      {
        id: "shanhai-pass-1644", year: 1644, phase: "入关", place: "山海关", area: "china", location: [119.75, 40.01],
        title: "山海关之战后清军入关", detail: "吴三桂联合多尔衮所率清军击败李自成的大顺军。大顺军撤离北京，清军随即进入京城。",
        source: "故宫博物院 · 清廷迁都北京", sourceUrl: "https://www.dpm.org.cn/court/event/159873.html",
      },
      {
        id: "hongguang-nanjing-1645", year: 1645, phase: "南京陷落", place: "南京", area: "china", location: [118.79, 32.04],
        title: "清军取得南京，弘光政权覆亡", detail: "清军南下攻占扬州，继而渡过长江。南京失守后，弘光帝在逃亡途中被俘。",
        source: "故宫博物院 · 南明弘光政权及其覆灭", sourceUrl: "https://www.dpm.org.cn/court/event/159031.html",
      },
      {
        id: "longwu-fuzhou-1646", year: 1646, phase: "福州易手", place: "福州", area: "china", location: [119.3, 26.08],
        title: "清军进入隆武朝廷原驻地福州", detail: "清军攻入福建，隆武帝离开福州后在汀州败亡。南明的主要抵抗力量逐渐转向西南。",
        source: "福州市委党史和地方志研究室 · 福州大事记", sourceUrl: "https://fz.fjdsfzw.org.cn/wap/2010-06-13/content_8613.html",
      },
      {
        id: "yongli-kunming-1662", year: 1662, phase: "永历政权终结", place: "云南府（今昆明）", area: "china", location: [102.71, 25.04],
        title: "永历帝在昆明被杀", detail: "永历帝从缅甸被押回云南后遇害。以郑氏为代表的南明残余势力仍在东南沿海活动。",
        source: "故宫博物院 · 南明政权的兴亡", sourceUrl: "https://www.dpm.org.cn/court/event/159928.html",
      },
    ],
  },
  {
    id: "xinhai-revolution", name: "辛亥革命与各省起义", scope: 'huaxia', nodes: [
      {
        id: "guangzhou-uprising-1911", year: 1911, phase: "广州起义", place: "广州·两广总督署", area: "china", location: [113.27, 23.13],
        title: "黄兴率起义者进攻两广总督署", detail: "同盟会在广州再度起义。行动失败后，部分牺牲者安葬在黄花岗。",
        source: "广州市文化广电旅游局 · 三二九起义指挥部旧址", sourceUrl: "https://wglj.gz.gov.cn/visitgz/f/res/doc/北京路文化核心区导游词.pdf#page=75",
      },
      {
        id: "wuchang-1911", phase: "武昌首义", place: "武昌", chronicleTitle: "武昌起义引发辛亥革命",
      },
      {ref: "roc-inaugurated"},
      {
        id: "qing-abdicates-1912", year: 1912, phase: "清帝退位", place: "北京·紫禁城", area: "china", location: [116.397, 39.916],
        title: "清廷颁布退位诏书", detail: "南北议和后，隆裕太后以宣统帝名义颁布退位诏书。清朝对全国的统治正式结束。",
        source: "故宫博物院 · 辛亥革命", sourceUrl: "https://www.dpm.org.cn/lemmas/241798.html",
      },
    ],
  },
  {
    id: "national-revolutionary-army-expedition", name: "国民革命军北伐", scope: 'huaxia', nodes: [
      {
        id: "guangzhou-northern-expedition", year: 1926, phase: "誓师", place: "广州", area: "china", location: [113.25, 23.12],
        title: "国民革命军在广州誓师北伐", detail: "广州国民政府出师北伐，国共合作下的国民革命军及地方武装进入湖南、湖北等地。",
        source: "应急管理部 · 1926年北伐战争", sourceUrl: "https://www.mem.gov.cn/xw/ztzl/2021/dsxxjy/xxfd/202103/t20210329_382246.shtml",
      },
      {
        id: "wuchang-northern-expedition", year: 1926, phase: "武汉易手", place: "武昌", area: "china", location: [114.3, 30.55],
        title: "北伐军取得武昌", detail: "北伐军已先后占领汉阳、汉口，围攻武昌后取得全城。吴佩孚失去武汉三镇。",
        source: "应急管理部 · 1926年北伐战争", sourceUrl: "https://www.mem.gov.cn/xw/ztzl/2021/dsxxjy/xxfd/202103/t20210329_382246.shtml",
      },
      {
        id: "beijing-northern-expedition", year: 1928, phase: "北京易手", place: "北京", area: "china", location: [116.4, 39.91],
        title: "北伐军进入北京", detail: "第二期北伐期间，奉军撤出北京。国民革命军进城，北京政府结束，北京随后改称北平。",
        source: "北京市人大常委会 · 近代北京的发展脉络", sourceUrl: "https://www.bjrd.gov.cn/fwhd/bjrdzz/2025n/d4q/bjsq04/202504/t20250430_4079476.html",
      },
    ],
  },
  {
    id: "chinese-civil-war-mainland", name: "国共内战（1946年以后）", scope: 'huaxia', nodes: [
      {
        id: "xuanhuadian-1946", year: 1946, phase: "全面内战", place: "宣化店", area: "china", location: [114.62, 31.83],
        title: "中原解放区部队从宣化店等地突围", detail: "国民党军对中原解放区发动大规模进攻，中共部队突围转移。抗战结束后的国共冲突发展为全面内战。",
        source: "武汉市供销合作总社 · 宣化店中原突围纪念馆", sourceUrl: "https://gxs.wuhan.gov.cn/sy/djdt/202403/t20240325_2377387.shtml",
      },
      {
        id: "jinzhou-1948", year: 1948, phase: "辽沈战役", place: "锦州", area: "china", location: [121.13, 41.1],
        title: "东北野战军攻克锦州", detail: "锦州失守切断了国民党东北驻军经辽西走廊撤入关内的主要陆路。辽沈战役随后以沈阳易手告终。",
        source: "辽宁省民政厅 · 辽沈战役纪念馆", sourceUrl: "https://mzt.ln.gov.cn/mzt/hdzl/decqgdmpczl/D98C976659C94F3FB01D54067339830D/",
      },
      {
        id: "chen-guanzhuang-1949", year: 1949, phase: "淮海战役", place: "永城·陈官庄", area: "china", location: [116.58, 34.02],
        title: "陈官庄战斗结束，淮海战役告终", detail: "杜聿明集团在徐州以西的陈官庄地区被击败，国民党军失去长江以北的重要主力。",
        source: "中共邯郸市委党史研究室 · 淮海战役", sourceUrl: "https://www.handandangshi.gov.cn/dangshishijian/1571.html",
      },
      {
        id: "nanjing-crossing-1949", year: 1949, phase: "渡江战役", place: "南京", area: "china", location: [118.79, 32.05],
        title: "人民解放军渡江后进入南京", detail: "4月23日，人民解放军取得国民政府原首都南京，国民党军继续向南方及西南撤退。",
        source: "中国共产党新闻网 · 1949年大事记", sourceUrl: "https://cpc.people.com.cn/GB/64162/64164/4416007.html",
      },
      {
        id: "haikou-1950", year: 1950, phase: "海南战役", place: "海口", area: "china", location: [110.33, 20.04],
        title: "人民解放军进入海口", detail: "渡海部队与琼崖纵队会合后向海口推进。国民党军随后撤离海南，沿海岛屿的争夺仍在继续。",
        source: "海口市纪委监委 · 海口解放", sourceUrl: "https://www.ycqfw.gov.cn/html/2020/tt_0423/12705.html",
      },
    ],
  },
  {
    id: "taiwan-strait-crises", name: "两次台海危机与金门炮战", scope: 'huaxia', nodes: [
      {
        id: "kinmen-1954", year: 1954, phase: "第一次危机", place: "金门", area: "china", location: [118.35, 24.45],
        title: "金门遭到炮击，第一次台海危机扩大", detail: "解放军炮击国民党军驻守的金门。金门及浙江沿海外岛的战事使海峡两岸与美国的关系趋于紧张。",
        source: "美国国务院历史办公室 · 两次台海危机", sourceUrl: "https://history.state.gov/milestones/1953-1960/taiwan-strait-crises",
      },
      {
        id: "yijiangshan-1955", year: 1955, phase: "浙东岛屿易手", place: "一江山岛", area: "china", location: [121.81, 28.61],
        title: "解放军攻占一江山岛", detail: "浙江沿海的一江山岛易手后，国民党军在美国协助下撤出附近的大陈岛。",
        source: "美国国务院历史办公室 · 两次台海危机", sourceUrl: "https://history.state.gov/milestones/1953-1960/taiwan-strait-crises",
      },
      {
        id: "kinmen-1958", year: 1958, phase: "第二次危机", place: "金门", area: "china", location: [118.35, 24.45],
        title: "八二三炮战爆发", detail: "8月23日，解放军再次大规模炮击金门，守军长期补给受到影响。密集交火后来转为间歇炮击。",
        source: "档案管理局 · 八二三炮战", sourceUrl: "https://art.archives.gov.tw/tw/art/1526.html",
      },
      {
        id: "kinmen-1979", year: 1979, phase: "炮击停止", place: "金门", area: "china", location: [118.35, 24.45],
        title: "金门等岛屿的例行炮击停止", detail: "自1958年延续下来的间歇炮击在元旦停止，金门与厦门两岸长期炮战至此结束。",
        source: "国家新闻出版署 · 中国共产党一百年大事记", sourceUrl: "https://www.nppa.gov.cn/xxfb/tt/202106/t20210628_665643.html",
      },
    ],
  },
  {
    id: 'jin-chu-hegemony', name: '春秋晋楚争霸与弭兵', scope: 'huaxia', nodes: [
      {
        id: 'chengpu-632', year: -632, phase: '城濮之战', place: '城濮（今鄄城临濮一带）', area: 'china', location: [115.37, 35.47],
        title: '晋文公率联军在城濮击败楚军', detail: '晋国出兵援宋，在城濮会战中获胜。战后晋文公在践土与诸侯会盟，确立霸主地位。',
        source: '山东省地方史志 · 菏泽城濮之战旧址', sourceUrl: 'https://shandong-chorography.org/database/bh/section/22/article/66/',
      },
      {
        id: 'bi-597', year: -597, phase: '邲之战', place: '邲（今郑州东部一带）', area: 'china', location: [113.78, 34.80],
        title: '楚庄王在邲击败晋军', detail: '楚军攻下郑国都城后，晋军渡过黄河救郑。晋军在邲交战失利，仓促退回黄河北岸。',
        source: '郑州市二七区人民政府 · 晋楚邲之战', sourceUrl: 'https://www.erqi.gov.cn/lssj/538561.jhtml',
      },
      {
        id: 'yanling-575', year: -575, phase: '鄢陵之战', place: '鄢陵故城一带', area: 'china', location: [114.12, 34.15],
        title: '晋军在鄢陵击败楚、郑联军', detail: '晋厉公伐郑，楚共王率军来援。双方在郑地鄢陵会战，楚军败退，晋国重新取得争夺中原的优势。',
        source: '长江大学荆楚文化网 · 楚国历史大事记', sourceUrl: 'https://chu.yangtzeu.edu.cn/info/1009/1554.htm',
      },
      {
        id: 'song-armistice-546', year: -546, phase: '弭兵之会', place: '宋都商丘', area: 'china', location: [115.60, 34.38],
        title: '宋国向戌促成晋楚弭兵', detail: '晋、楚及中原诸国的代表在宋都会盟，商议止战与交聘。持续数代的晋楚争霸进入缓和时期。',
        source: '长江大学荆楚文化网 · 楚国历史大事记', sourceUrl: 'https://chu.yangtzeu.edu.cn/info/1009/1554.htm',
      },
    ],
  },
  {
    id: 'seven-states', name: '七国之乱', scope: 'huaxia', nodes: [
      {id: 'event-吴、楚等七国起兵后被汉廷平定', phase: '起兵', place: '广陵', chronicleTitle: '吴、楚等七国起兵后被汉廷平定'},
      {
        id: 'seven-states-chao-cuo', year: -154, phase: '朝议', place: '长安', area: 'china', location: [108.86, 34.35],
        title: '景帝处死晁错，诸王并未罢兵', detail: '吴楚以诛晁错为起兵名义，长安朝廷试图借此结束叛乱，但双方已难以和解。',
        source: '《史记》卷一百六 · 吴王濞列传', sourceUrl: 'https://zh.wikisource.org/wiki/史記/卷106',
      },
      {
        id: 'seven-states-suiyang', year: -154, phase: '梁国受围', place: '睢阳', area: 'china', location: [115.6, 34.38],
        title: '梁孝王守住睢阳', detail: '吴楚联军进入梁国，梁王刘武派使者向汉廷求援，睢阳成为诸王西进受阻之地。',
        source: '《史记》卷一百六 · 吴王濞列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷106',
      },
      {
        id: 'seven-states-changyi', year: -154, phase: '汉廷应战', place: '昌邑（今巨野南）', area: 'china', location: [116.06, 35.25],
        title: '周亚夫在昌邑主持平乱', detail: '梁国屡次告急，汉军仍驻昌邑，景帝与周亚夫对如何救梁出现分歧。',
        source: '《史记》卷一百六 · 吴王濞列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷106',
      },
      {
        id: 'seven-states-xiayi', year: -154, phase: '溃退', place: '下邑（今砀山一带）', area: 'china', location: [116.35, 34.43],
        title: '吴楚联军在下邑失利', detail: '梁都久攻不下，诸侯军转向汉军驻地，失败后吴王南逃，楚王一方瓦解。',
        source: '《史记》卷一百六 · 吴王濞列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷106',
      },
      {
        id: 'seven-states-dantu', year: -154, phase: '结局', place: '丹徒一带', area: 'china', location: [119.5, 32.18],
        title: '吴王刘濞在丹徒身亡', detail: '刘濞过江投奔东越，东瓯人随后将他杀死。吴国原有封地被重新处置。',
        source: '《史记》卷一百六 · 吴王濞列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷106',
      },
    ],
  },
  {
    id: 'han-nanyue', name: '汉与南越之战', scope: 'huaxia', nodes: [
      {
        id: 'han-nanyue-court', year: -112, phase: '内变', place: '番禺', area: 'china', location: [113.27, 23.13],
        title: '吕嘉另立南越王', detail: '南越王赵兴和太后支持归汉，丞相吕嘉反对，政变后改立赵建德，汉使也遇害。',
        source: '《史记》卷一百一十三 · 南越列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷113',
      },
      {
        id: 'han-nanyue-hanqianqiu', year: -112, phase: '失利', place: '番禺外围（方位示意）', area: 'china', location: [113.28, 23.21],
        title: '韩千秋一行未能进入番禺', detail: '汉廷最初派出的一支队伍在王都附近覆没。吕嘉把汉使的符节送到边界。',
        source: '《史记》卷一百一十三 · 南越列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷113',
      },
      {
        id: 'han-nanyue-hengpu', year: -112, phase: '南下', place: '横浦关（今大庾岭一带）', area: 'china', location: [114.33, 25.33],
        title: '杨仆经横浦进入岭南', detail: '汉武帝决定出兵，杨仆从豫章南下，路博德则从桂阳进入南越境内。',
        source: '《史记》卷一百一十三 · 南越列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷113',
      },
      {
        id: 'han-nanyue-shimen', year: -111, phase: '逼近王都', place: '石门（今广州西北）', area: 'china', location: [113.22, 23.22],
        title: '石门失守，番禺形势紧迫', detail: '杨仆所部越过石门，与路博德等人会合，战事转到南越王都附近。',
        source: '《史记》卷一百一十三 · 南越列传', sourceUrl: 'https://zh.wikisource.org/zh-hans/史記三家註/卷113',
      },
      {id: 'event-汉军攻取番禺，南越故地纳入汉朝郡县', phase: '归入汉朝', place: '番禺', chronicleTitle: '汉军攻取番禺，南越故地纳入汉朝郡县'},
    ],
  },
  {
    id: 'yellow-turban-184', name: '黄巾起义（中平元年）', scope: 'huaxia', nodes: [
      {ref: 'event-张角等发动黄巾起义'},
      {
        id: 'yellow-turban-184-changshe', year: 184, phase: '颍川', place: '长社（今长葛一带）', area: 'china', location: [113.75, 34.21],
        title: '波才所部在长社失利', detail: '五月，皇甫嵩和朱儁在长社击败颍川黄巾。曹操此时也奉命赶到颍川。',
        source: '《后汉书》卷八 · 孝灵帝纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8',
      },
      {
        id: 'yellow-turban-184-cangting', year: 184, phase: '东郡', place: '仓亭（今阳谷一带）', area: 'china', location: [115.88, 36.1],
        title: '皇甫嵩在仓亭击败卜己', detail: '战事从颍川延及黄河下游，东郡黄巾首领卜己等被俘。',
        source: '《后汉书》卷八 · 孝灵帝纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8',
      },
      {
        id: 'yellow-turban-184-guangzong', year: 184, phase: '冀州', place: '广宗一带', area: 'china', location: [115.14, 37.13],
        title: '张梁在广宗败亡', detail: '张角病死后，弟弟张梁率众留在广宗。十月，广宗黄巾遭到重创。',
        source: '《后汉书》卷八 · 孝灵帝纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8',
      },
      {
        id: 'yellow-turban-184-xiaquyang', year: 184, phase: '巨鹿郡', place: '下曲阳（今晋州一带）', area: 'china', location: [115.05, 38.02],
        title: '张宝所部在下曲阳瓦解', detail: '皇甫嵩与巨鹿太守郭典击败张宝，冀州黄巾的主要据点相继失守。',
        source: '《后汉书》卷八 · 孝灵帝纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8',
      },
      {
        id: 'yellow-turban-184-wan', year: 184, phase: '南阳', place: '宛城', area: 'china', location: [112.53, 32.99],
        title: '朱儁收复宛城', detail: '孙夏离开宛城，南阳黄巾的主力随后解体。其他地方仍有人以黄巾名义起事。',
        source: '《后汉书》卷八 · 孝灵帝纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8',
      },
    ],
  },
  {
    id: 'liu-bei-yizhou', name: '刘备入蜀与益州之争', scope: 'huaxia', nodes: [
      {
        id: 'liu-bei-yizhou-fu', year: 211, phase: '相会', place: '涪县（今绵阳）', area: 'sichuan', location: [104.75, 31.47],
        title: '刘璋在涪县迎接刘备', detail: '益州牧刘璋请刘备入蜀应对汉中的张鲁。两人在涪县宴会相见，此时尚以盟友相待。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'liu-bei-yizhou-jiameng', year: 211, phase: '驻留', place: '葭萌（今昭化）', area: 'sichuan', location: [105.71, 32.32],
        title: '刘备驻留葭萌', detail: '刘璋回到成都后，刘备北上葭萌，没有立即前往汉中，转而结交益州当地人士。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'liu-bei-yizhou-split', year: 212, phase: '决裂', place: '涪县', area: 'sichuan', location: [104.75, 31.47],
        title: '刘备与刘璋公开决裂', detail: '张松与刘备联络一事败露，刘璋下令断绝往来。刘备南返并占据涪县。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'liu-bei-yizhou-luo', year: 213, phase: '雒城', place: '雒县（今广汉）', area: 'sichuan', location: [104.28, 30.98],
        title: '刘循据守雒城', detail: '刘璋之子刘循退守雒城。围城延续到次年，其间庞统身亡，荆州方面也派人入蜀增援。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'liu-bei-yizhou-chengdu', year: 214, phase: '交接', place: '成都', area: 'sichuan', location: [104.07, 30.66],
        title: '刘璋交出成都', detail: '简雍入城劝说，刘璋出降，随后迁往荆州。刘备取得益州，任用一批原刘璋属官。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
    ],
  },
  {
    id: 'hanzhong-219', name: '汉中之争', scope: 'huaxia', nodes: [
      {
        id: 'hanzhong-219-nanzheng', year: 215, phase: '张鲁归降', place: '南郑', area: 'china', location: [107.03, 33.07],
        title: '曹操接管汉中', detail: '张鲁归降，汉中由张氏长期经营的地方政权转入曹操控制，益州北部局势随之改变。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'hanzhong-219-xiabian', year: 218, phase: '西线', place: '下辨（今成县一带）', area: 'china', location: [105.73, 33.74],
        title: '刘备一方在下辨失利', detail: '张飞、马超等与曹洪在武都一带交战，吴兰和雷铜先后身亡。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'hanzhong-219-yangping', year: 218, phase: '对峙', place: '阳平关（今勉县西）', area: 'china', location: [106.61, 33.15],
        title: '刘备与夏侯渊相持于阳平', detail: '刘备亲赴汉中，战事延续到次年。汉中郡治南郑仍由曹方控制。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'hanzhong-219-dingjun', year: 219, phase: '转折', place: '定军山', area: 'china', location: [106.67, 33.11],
        title: '夏侯渊在定军山之战中身亡', detail: '黄忠所部获胜，张郃等接掌曹军。曹操随后从长安来到汉中。',
        source: '《资治通鉴》卷六十八 · 汉纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷068',
      },
      {
        id: 'hanzhong-219-mianyang', year: 219, phase: '称王', place: '沔阳（今勉县）', area: 'china', location: [106.68, 33.15],
        title: '刘备在沔阳称汉中王', detail: '曹操退回长安后，刘备在沔阳接受群臣推戴，回到成都前任命魏延镇守汉中。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
    ],
  },
  {
    id: 'yiling-222', name: '夷陵之战', scope: 'huaxia', nodes: [
      {
        id: 'yiling-222-east', year: 221, phase: '出师', place: '成都', area: 'china', location: [104.07, 30.66],
        title: '刘备决定东征孙权', detail: '荆州易手后双方关系破裂。刘备在成都称帝不久亲自东行，孙权派人求和未果。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'yiling-222-zigui', year: 221, phase: '峡口', place: '秭归故城一带', area: 'china', location: [110.69, 31.02],
        title: '蜀军进至秭归', detail: '吴方李异、刘阿等退却，刘备驻留秭归。孙权委任陆逊统领迎战诸军。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {
        id: 'yiling-222-yidao', year: 222, phase: '相持', place: '夷道（今宜都）', area: 'china', location: [111.45, 30.39],
        title: '孙桓在夷道受围', detail: '吴军将领孙桓与蜀军交战后被围，陆逊与诸将对是否立刻救援意见不一。',
        source: '《三国志》卷五十八 · 陆逊传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷58',
      },
      {
        id: 'yiling-222-xiaoting', year: 222, phase: '转折', place: '猇亭一带', area: 'china', location: [111.43, 30.55],
        title: '蜀军在猇亭败退', detail: '数月相持之后，陆逊所部在夷陵一带获胜。蜀将冯习、张南等人战死。',
        source: '《三国志》卷五十八 · 陆逊传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷58',
      },
      {
        id: 'yiling-222-baidi', year: 222, phase: '西撤', place: '白帝城', area: 'china', location: [109.57, 31.04],
        title: '刘备退回白帝城', detail: '吴军止步于峡口附近，刘备留在永安。孙权再次遣使议和，双方往来逐渐恢复。',
        source: '《三国志》卷三十二 · 先主传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷32',
      },
      {ref: 'zhuge-liang-regency'},
    ],
  },
  {
    id: 'wei-conquest-shu', name: '魏灭蜀之战', scope: 'huaxia', nodes: [
      {
        id: 'wei-conquest-shu-hanzhong', year: 263, phase: '汉中', place: '汉城（今勉县一带）', area: 'china', location: [106.7, 33.15],
        title: '魏军进入汉中', detail: '钟会所部进入汉中盆地，汉城、乐城的蜀军仍在坚守，蜀汉朝廷急派援军。',
        source: '《资治通鉴》卷七十八 · 魏纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷078',
      },
      {
        id: 'wei-conquest-shu-yanganguan', year: 263, phase: '关口失守', place: '阳安关口一带', area: 'china', location: [106.37, 33.1],
        title: '阳安关口守将蒋舒降魏', detail: '另一名守将傅佥战死，钟会取得关中储粮。姜维此时仍在从西北赶回。',
        source: '《三国志》卷二十八 · 邓艾、钟会传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷28',
      },
      {
        id: 'wei-conquest-shu-jiange', year: 263, phase: '对峙', place: '剑阁', area: 'china', location: [105.57, 32.21],
        title: '姜维在剑阁与钟会相持', detail: '姜维和张翼、廖化等会合，魏军一度未能继续前进。邓艾则进入蜀地。',
        source: '《三国志》卷二十八 · 邓艾、钟会传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷28',
      },
      {
        id: 'wei-conquest-shu-mianzhu', year: 263, phase: '绵竹', place: '绵竹故城（今德阳一带）', area: 'china', location: [104.38, 31.14],
        title: '诸葛瞻在绵竹战死', detail: '诸葛亮之子诸葛瞻与邓艾所部交战失利，成都朝廷开始讨论去留。',
        source: '《三国志》卷二十八 · 邓艾、钟会传', sourceUrl: 'https://zh.wikisource.org/zh-hans/三國志/卷28',
      },
      {
        id: 'wei-conquest-shu-chengdu', year: 263, phase: '投降', place: '成都', area: 'china', location: [104.07, 30.66],
        title: '刘禅接受谯周建议降魏', detail: '邓艾抵达成都，刘禅出降并命令姜维等人停止抵抗。蜀汉政权结束。',
        source: '《资治通鉴》卷七十八 · 魏纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷078',
      },
    ],
  },
  {
    id: 'early-tang-unification', name: '李渊起兵与唐初统一战争', scope: 'huaxia', nodes: [
      {
        id: 'early-tang-unification-jinyang', year: 617, phase: '起兵', place: '晋阳', area: 'china', location: [112.46, 37.72],
        title: '李渊在晋阳起兵', detail: '隋末各地政权并起，太原留守李渊与诸子起事，举兵西向关中。',
        source: '《旧唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/舊唐書/卷1',
      },
      {
        id: 'early-tang-unification-changan', year: 617, phase: '入关', place: '长安', area: 'china', location: [108.95, 34.26],
        title: '李渊进入隋都', detail: '李渊拥立隋炀帝之孙杨侑，自己以大丞相掌握朝政，受封唐王。',
        source: '《旧唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/舊唐書/卷1',
      },
      {
        id: 'early-tang-unification-qianshui', year: 618, phase: '陇右', place: '浅水原（今长武一带）', area: 'china', location: [107.8, 35.21],
        title: '薛仁杲向唐军投降', detail: '李渊建唐后，关中西北仍有薛氏政权。李世民获胜后，唐朝取得陇右多地。',
        source: '《旧唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/舊唐書/卷1',
      },
      {
        id: 'early-tang-unification-jiexiu', year: 620, phase: '河东', place: '介休', area: 'china', location: [111.92, 37.03],
        title: '刘武周势力退出河东', detail: '李世民在介休一带取胜，刘武周和宋金刚北走突厥，唐朝收回晋阳等地。',
        source: '《新唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/新唐書/卷001',
      },
      {ref: 'taizong-hulao'},
      {
        id: 'early-tang-unification-luoyang', year: 621, phase: '中原', place: '洛阳', area: 'china', location: [112.47, 34.68],
        title: '王世充在洛阳降唐', detail: '窦建德被俘的消息传来后，王世充放弃抵抗，唐朝接收以洛阳为中心的郑政权。',
        source: '《旧唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/舊唐書/卷1',
      },
      {
        id: 'early-tang-unification-jiangling', year: 621, phase: '长江中游', place: '江陵', area: 'china', location: [112.19, 30.36],
        title: '萧铣在江陵降唐', detail: '李孝恭等进入荆州，萧铣为避免城中百姓继续受困，交出梁政权的都城。',
        source: '《旧唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/舊唐書/卷1',
      },
      {
        id: 'early-tang-unification-danyang', year: 624, phase: '江南', place: '丹阳（今南京）', area: 'china', location: [118.78, 32.06],
        title: '辅公祏建立的宋政权覆灭', detail: '唐军进入丹阳，辅公祏离城后被俘。东南地区的大规模割据告一段落。',
        source: '《新唐书》卷一 · 高祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/新唐書/卷001',
      },
    ],
  },
  {
    id: 'jin-conquest-liao', name: '金辽战争', scope: 'huaxia', nodes: [
      {
        id: 'jin-conquest-liao-ningjiang', year: 1114, phase: '起兵', place: '宁江州（今扶余一带）', area: 'china', location: [124.87, 45.43],
        title: '完颜阿骨打攻取宁江州', detail: '女真各部与辽朝的矛盾转为公开战争，辽廷派兵前往松花江流域。',
        source: '《金史》卷二 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷2',
      },
      {
        id: 'jin-conquest-liao-chuhudian', year: 1114, phase: '转折', place: '出河店（今松原一带）', area: 'china', location: [124.78, 45.19],
        title: '辽军在出河店失利', detail: '女真军在混同江一带击败辽朝援军。阿骨打随后得到更多部众拥戴。',
        source: '《金史》卷二 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷2',
      },
      {ref: 'event-完颜阿骨打建立金朝'},
      {
        id: 'jin-conquest-liao-huanglong', year: 1115, phase: '府城易手', place: '黄龙府（今农安）', area: 'china', location: [125.18, 44.43],
        title: '金军取得黄龙府', detail: '黄龙府是辽朝东北部的重镇，城池易手后，辽廷开始筹划由皇帝亲征。',
        source: '《金史》卷二 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷2',
      },
      {
        id: 'jin-conquest-liao-shangjing', year: 1120, phase: '上京失守', place: '辽上京临潢府', area: 'china', location: [119.38, 43.98],
        title: '辽上京归金', detail: '阿骨打抵临辽上京，守将降服。辽朝五京中最具象征意义的一座都城转入金朝控制。',
        source: '《金史》卷二 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷2',
      },
      {
        id: 'jin-conquest-liao-zhongjing', year: 1122, phase: '中京失守', place: '辽中京大定府', area: 'china', location: [118.99, 41.59],
        title: '金军进入辽中京', detail: '大定府失守后，天祚帝辗转西逃，留在南京析津府的辽臣另立耶律淳。',
        source: '《金史》卷二 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷2',
      },
      {
        id: 'jin-conquest-liao-yingzhou', year: 1125, phase: '终局', place: '应州附近（今山西北部一带）', area: 'china', location: [113.19, 39.56],
        title: '天祚帝被俘', detail: '金军在应州附近俘获耶律延禧，辽朝在北方的统治结束。耶律大石一支此后在中亚立足。',
        source: '《金史》卷三 · 太宗本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/金史/卷3',
      },
    ],
  },
  {
    id: 'mongol-jin-war', name: '蒙金战争', scope: 'huaxia', nodes: [
      {
        id: 'mongol-jin-war-yehuling', year: 1211, phase: '开战', place: '野狐岭（今张北南）', area: 'china', location: [114.7, 41.04],
        title: '蒙古军在野狐岭击败金军', detail: '成吉思汗南下，金朝在宣德州一带失利。燕山以北多个州县先后易手。',
        source: '《元史》卷一 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷001',
      },
      {
        id: 'mongol-jin-war-kaifeng', year: 1214, phase: '迁都', place: '汴京', area: 'china', location: [114.35, 34.8],
        title: '金宣宗从中都迁往汴京', detail: '金蒙一度议和，蒙古军撤走后金廷决定南迁，中都从京师变成留守重镇。',
        source: '《元史》卷一 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷001',
      },
      {
        id: 'mongol-jin-war-zhongdu', year: 1215, phase: '中都失守', place: '金中都（今北京西南）', area: 'china', location: [116.34, 39.86],
        title: '金中都被蒙古军占领', detail: '围困期间城中粮食匮乏，守臣完颜承晖去世。金朝的统治中心转到黄河以南。',
        source: '《元史》卷一 · 太祖本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷001',
      },
      {
        id: 'mongol-jin-war-sanfeng', year: 1232, phase: '转折', place: '三峰山（今禹州一带）', area: 'china', location: [113.45, 34.17],
        title: '金军在三峰山失利', detail: '拖雷所部与金军在钧州附近会战，完颜合达等重臣败亡。汴京面临围困。',
        source: '《元史》卷二 · 太宗本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷002',
      },
      {
        id: 'mongol-jin-war-bianjing', year: 1233, phase: '汴京易手', place: '汴京', area: 'china', location: [114.35, 34.8],
        title: '崔立以汴京降蒙古', detail: '金哀宗已经离开都城，留守城中的崔立发动政变。金廷经归德辗转退到蔡州。',
        source: '《元史》卷二 · 太宗本纪', sourceUrl: 'https://zh.wikisource.org/zh-hans/元史/卷002',
      },
      {id: 'event-蒙古与南宋合兵攻破蔡州', phase: '终局', place: '蔡州', chronicleTitle: '蒙古与南宋合兵攻破蔡州'},
    ],
  },
  {
    id: 'albazin', name: '清俄雅克萨之战与边界谈判', scope: 'huaxia', nodes: [
      {
        id: 'albazin-aigun', year: 1683, phase: '设官', place: '瑷珲旧城一带', area: 'china', location: [127.51, 50.03],
        title: '清廷设黑龙江将军', detail: '清廷调整东北行政区划，任命萨布素为首任黑龙江将军，驻守黑龙江沿岸。',
        source: '黑龙江省人民政府 · 黑龙江历史沿革', sourceUrl: 'https://www.hlj.gov.cn/hlj/c108496/list_left_tt.shtml',
      },
      {
        id: 'albazin-first', year: 1685, phase: '首次围城', place: '雅克萨', area: 'china', location: [124.07, 53.39],
        title: '雅克萨俄军同意撤离', detail: '清军围城后，俄方守军同意退出，一批被扣留的达斡尔、索伦等族人获释。',
        source: '吉林省地方志 · 1685年编年史', sourceUrl: 'https://dfz.jl.gov.cn/zsjl/201712/t20171212_5216426.html',
      },
      {
        id: 'albazin-return', year: 1685, phase: '再度占领', place: '雅克萨', area: 'china', location: [124.07, 53.39],
        title: '俄军重返雅克萨', detail: '得知清军已撤往瑷珲，尼布楚方面重新派人占据雅克萨，争端再起。',
        source: '吉林省地方志 · 1685年编年史', sourceUrl: 'https://dfz.jl.gov.cn/zsjl/201712/t20171212_5216426.html',
      },
      {
        id: 'albazin-second', year: 1686, phase: '再次围城', place: '雅克萨', area: 'china', location: [124.07, 53.39],
        title: '雅克萨再度被围', detail: '双方在黑龙江上游相持数月。俄国使者启程前往北京，要求议定两国边界。',
        source: '吉林省地方志 · 1686年编年史', sourceUrl: 'https://dfz.jl.gov.cn/zsjl/201712/t20171218_5216427.html',
      },
      {
        id: 'albazin-envoy', year: 1686, phase: '交涉', place: '北京', area: 'china', location: [116.39, 39.91],
        title: '俄国使者抵达北京请求解围', detail: '俄方带来沙皇信件，同意议界。清廷随后命令停止进攻，为双方正式会谈创造条件。',
        source: '吉林省地方志 · 1686年编年史', sourceUrl: 'https://dfz.jl.gov.cn/zsjl/201712/t20171218_5216427.html',
      },
      {id: 'event-清俄签订《尼布楚条约》', phase: '议界', place: '尼布楚', chronicleTitle: '清俄签订《尼布楚条约》'},
    ],
  },
  {
    id: 'boxer-intervention', name: '庚子事变与八国联军侵华战争', scope: 'huaxia', nodes: [
      {
        id: 'boxer-intervention-tianjin', year: 1900, phase: '集结', place: '天津', area: 'china', location: [117.2, 39.13],
        title: '外国军队在天津集结', detail: '义和团运动波及京津之际，各国向直隶增派军队。清廷内部对剿抚与对外交涉意见分歧。',
        source: '外交部驻港公署 · 中国近代外交史', sourceUrl: 'https://quiz.hk.ocmfa.gov.cn/chn/dyjjs/ckzl/jxdwj/200611/t20061117_7418813.htm',
      },
      {
        id: 'boxer-intervention-dagu', year: 1900, phase: '大沽失守', place: '大沽口', area: 'china', location: [117.72, 38.97],
        title: '联军占领大沽口', detail: '六月十七日，联军夺取天津海口。京津地区的冲突随之扩大，清廷数日后发布宣战上谕。',
        source: '盐田区档案史志信息网 · 1900年6月17日', sourceUrl: 'https://www.yantian.gov.cn/ytdayszxxw/lsjt/content/post_11736640.html',
      },
      {
        id: 'boxer-intervention-tientsin', year: 1900, phase: '天津陷落', place: '天津旧城', area: 'china', location: [117.18, 39.14],
        title: '联军占领天津城', detail: '七月，天津旧城陷落，市区遭受严重破坏。联军在当地设立临时行政机构，随后继续向北京推进。',
        source: '英国国家陆军博物馆 · 庚子事变', sourceUrl: 'https://www.nam.ac.uk/explore/boxer-rebellion',
      },
      {
        id: 'boxer-intervention-beijing', year: 1900, phase: '京城陷落', place: '北京', area: 'china', location: [116.4, 39.91],
        title: '八国联军进入北京', detail: '八月中旬，使馆区围困解除，慈禧太后与光绪帝离京西行。城中居民遭到抢掠和报复。',
        source: '英国国家陆军博物馆 · 庚子事变', sourceUrl: 'https://www.nam.ac.uk/explore/boxer-rebellion',
      },
      {
        id: 'boxer-intervention-protocol', year: 1901, phase: '议和', place: '北京', area: 'china', location: [116.41, 39.9],
        title: '清政府签订《辛丑条约》', detail: '九月七日，奕劻、李鸿章与十一国代表签约。赔款、使馆区管理和外国驻军等条款成为长期负担。',
        source: '外交部驻港公署 · 辛丑条约', sourceUrl: 'https://quiz.hk.ocmfa.gov.cn/dsjjs/ckzl/200902/t20090223_7418977.htm',
      },
    ],
  },
  {
    id: 'yuan-japan', name: '元朝两次东征日本', scope: 'huaxia', nodes: [
      {
        id: 'yuan-japan-tsushima', year: 1274, phase: '文永之役', place: '对马岛', area: 'eastasia', location: [129.28, 34.29],
        title: '元与高丽联军抵达对马', detail: '元朝要求日本通好的国书未能促成双方建交。文永十一年，对马岛首先卷入战事。',
        source: '日本国立公文书馆 · 文永之役与弘安之役', sourceUrl: 'https://www.archives.go.jp/about/activity/international/jp_mn50/ch01.html',
      },
      {
        id: 'yuan-japan-iki', year: 1274, phase: '岛屿易手', place: '壹岐岛', area: 'eastasia', location: [129.69, 33.78],
        title: '战事延伸到壹岐', detail: '继对马之后，海峡中的壹岐岛也遭到袭击，九州北部接到岛上告急的消息。',
        source: '日本国立公文书馆 · 文永之役与弘安之役', sourceUrl: 'https://www.archives.go.jp/about/activity/international/jp_mn50/ch01.html',
      },
      {
        id: 'yuan-japan-hakata', year: 1274, phase: '首次撤离', place: '博多湾', area: 'eastasia', location: [130.35, 33.61],
        title: '第一次远征止于博多湾', detail: '元军与九州武士在博多一带交战后撤离。这次远征在日本史籍中称为文永之役。',
        source: '日本国立公文书馆 · 蒙古来袭档案', sourceUrl: 'https://www.archives.go.jp/about/activity/international/jp_mn50/english/ch01.html',
      },
      {
        id: 'yuan-japan-second', year: 1281, phase: '弘安之役', place: '博多湾', area: 'eastasia', location: [130.35, 33.61],
        title: '元军第二次抵达博多湾', detail: '来自高丽方向和江南的船队参加远征，九州沿海再次陷入数月战事。',
        source: '日本国立公文书馆 · 蒙古来袭档案', sourceUrl: 'https://www.archives.go.jp/about/activity/international/jp_mn50/english/ch01.html',
      },
      {
        id: 'yuan-japan-takashima', year: 1281, phase: '风灾', place: '鹰岛近海', area: 'eastasia', location: [129.76, 33.42],
        title: '风暴使远征船队遭受重大损失', detail: '伊万里湾鹰岛附近留下沉船和大量生活器物，成为研究第二次远征的重要水下遗址。',
        source: '日本文化厅 · 鹰岛水下遗址', sourceUrl: 'https://kunishitei.bunka.go.jp/bsys/maindetails/401/00003771',
      },
    ],
  },
  {
    id: 'boshin-war', name: '日本戊辰战争', scope: 'world', nodes: [
      {
        id: 'boshin-war-fushimi', year: 1868, phase: '开战', place: '京都南郊·伏见', area: 'eastasia', location: [135.76, 34.93],
        title: '鸟羽、伏见爆发冲突', detail: '幕府军与萨摩、长州等藩支持的新政府军在京都附近交战。德川庆喜随后离开大阪。',
        source: '日本国立公文书馆 · 鸟羽伏见之战', sourceUrl: 'https://www.archives.go.jp/ayumi/kobetsu/m01_1868_01.html',
      },
      {
        id: 'boshin-war-edo', year: 1868, phase: '交城', place: '江户城', area: 'eastasia', location: [139.75, 35.69],
        title: '江户城和平移交', detail: '胜海舟与西乡隆盛等人交涉后，德川方面交出江户城。幕府支持者在其他地区继续抵抗。',
        source: '日本国立国会图书馆 · 会津战争与若松城', sourceUrl: 'https://www.ndl.go.jp/landmarks/column/aizuwar',
      },
      {
        id: 'boshin-war-ueno', year: 1868, phase: '江户市内', place: '上野', area: 'eastasia', location: [139.77, 35.71],
        title: '彰义队在上野败退', detail: '江户城交接后，聚集在宽永寺一带的旧幕府支持者仍拒绝解散，冲突波及市区。',
        source: '日本国立国会图书馆 · 戊辰战争年表', sourceUrl: 'https://www.kodomo.go.jp/yareki/theme/theme_06.pdf#page=1',
      },
      {
        id: 'boshin-war-aizu', year: 1868, phase: '东北', place: '会津若松', area: 'eastasia', location: [139.93, 37.49],
        title: '会津藩交出若松城', detail: '奥羽越列藩同盟逐渐瓦解。会津在围城约一个月后投降，本州的战事趋于结束。',
        source: '日本国立国会图书馆 · 会津战争与若松城', sourceUrl: 'https://www.ndl.go.jp/landmarks/column/aizuwar',
      },
      {
        id: 'boshin-war-goryokaku', year: 1869, phase: '终局', place: '箱馆·五棱郭', area: 'eastasia', location: [140.76, 41.8],
        title: '旧幕府势力在箱馆投降', detail: '榎本武扬等人退往虾夷地后继续抵抗。明治二年五棱郭交接，戊辰战争结束。',
        source: '日本国立公文书馆 · 戊辰战争', sourceUrl: 'https://www.archives.go.jp/exhibition/digital/modean_state/contents/boshin-war/index.html',
      },
    ],
  },
  {
    id: 'first-punic-war', name: '第一次布匿战争', scope: 'world', nodes: [
      {
        id: 'first-punic-war-messana', year: -264, phase: '起因', place: '墨萨纳（今墨西拿）', area: 'europe', location: [15.55, 38.19],
        title: '罗马军队渡海进入墨萨纳', detail: '当地雇佣兵集团先后向迦太基和罗马求援，西西里海峡两岸的争端演变成持续二十多年的战争。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-syracuse', year: -263, phase: '结盟', place: '叙拉古', area: 'europe', location: [15.29, 37.06],
        title: '叙拉古与罗马议和', detail: '希耶隆二世退出原来与迦太基的合作。罗马在西西里东部获得长期盟友。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-mylae', year: -260, phase: '海战', place: '米拉（今米拉佐）', area: 'europe', location: [15.24, 38.23],
        title: '罗马在米拉海面获胜', detail: '执政官杜伊利乌斯击败迦太基舰队，罗马为这场海上胜利举行凯旋式。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-ecnomus', year: -256, phase: '渡海', place: '埃克诺穆斯角附近', area: 'europe', location: [13.95, 37.06],
        title: '罗马舰队从西西里南岸驶向北非', detail: '双方舰队在岛南相遇，罗马获胜。战事首次大规模转到迦太基本土。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-tunis', year: -255, phase: '非洲战场', place: '突尼斯一带', area: 'africa', location: [10.18, 36.8],
        title: '雷古鲁斯在北非被俘', detail: '罗马的非洲远征遭到挫折，幸存者撤回。此后双方又在西西里反复争夺。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-lilybaeum', year: -250, phase: '围城', place: '利利俾（今马尔萨拉）', area: 'europe', location: [12.44, 37.8],
        title: '罗马开始围困利利俾', detail: '迦太基仍控制西西里西端的港口，围城延续到战争结束，双方均为此付出沉重代价。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
      {
        id: 'first-punic-war-aegates', year: -241, phase: '议和', place: '埃加迪群岛', area: 'europe', location: [12.27, 37.95],
        title: '埃加迪群岛之战促成议和', detail: '迦太基舰队失利后接受和约，撤出西西里并支付赔款。罗马开始在意大利半岛外建立行省。',
        source: 'Livius 古代史资料库 · 第一次布匿战争', sourceUrl: 'https://www.livius.org/articles/concept/first-punic-war',
      },
    ],
  },
  {
    id: 'third-punic-war', name: '第三次布匿战争', scope: 'world', nodes: [
      {
        id: 'third-punic-war-utica', year: -149, phase: '倒向罗马', place: '乌提卡', area: 'africa', location: [10.06, 37.06],
        title: '乌提卡转向罗马', detail: '迦太基与努米底亚的纠纷升级后，同在北非海岸的乌提卡倒向罗马。罗马执政官随后率军渡海。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
      {
        id: 'third-punic-war-demand', year: -149, phase: '谈判破裂', place: '迦太基', area: 'africa', location: [10.32, 36.85],
        title: '迦太基拒绝弃城内迁', detail: '罗马要求居民放弃海滨城市，迦太基人拒绝这一条件，长达数年的围城开始。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
      {
        id: 'third-punic-war-summer', year: -148, phase: '相持', place: '迦太基港', area: 'africa', location: [10.32, 36.84],
        title: '围城延续到第二个夏季', detail: '城内仍有商船抵达，围城一方却遭遇疫病。罗马未能在预期时间内结束战争。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
      {
        id: 'third-punic-war-scipio', year: -147, phase: '换帅', place: '罗马', area: 'europe', location: [12.49, 41.89],
        title: '小西庇阿当选执政官', detail: '围城迟迟未有结果，罗马选出尚未达到通常任职年龄的小西庇阿，把非洲战事交给他。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
      {
        id: 'third-punic-war-nepheris', year: -147, phase: '城外战事', place: '涅斐里斯一带', area: 'africa', location: [10.43, 36.64],
        title: '迦太基城外的援军失利', detail: '公元前147年至前146年之交，涅斐里斯失守，迦太基城内居民愈发孤立。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
      {
        id: 'third-punic-war-end', year: -146, phase: '陷落', place: '迦太基·比尔萨山', area: 'africa', location: [10.32, 36.85],
        title: '迦太基城被毁', detail: '大批幸存者被卖为奴，罗马在北非设立阿非利加行省。迦太基作为独立城邦的历史至此结束。',
        source: '《世界历史百科全书》· 第三次布匿战争', sourceUrl: 'https://www.worldhistory.org/Third_Punic_War/',
      },
    ],
  },
  {
    id: 'caesar-pompey-war', name: '恺撒与庞培派的内战', scope: 'world', nodes: [
      {
        id: 'caesar-pompey-war-rubicon', year: -49, phase: '决裂', place: '卢比孔河一带', area: 'europe', location: [12.39, 44.13],
        title: '恺撒率部渡过卢比孔河', detail: '元老院要求恺撒放弃军权，双方谈判破裂。庞培和一批元老随后离开罗马。',
        source: '《世界历史百科全书》· 恺撒年表', sourceUrl: 'https://www.worldhistory.org/timeline/Julius_Caesar/',
      },
      {ref: 'caesar-pharsalus'},
      {ref: 'caesar-cleopatra-alexandria'},
      {
        id: 'caesar-pompey-war-zela', year: -47, phase: '本都', place: '泽拉（今济莱）', area: 'westasia', location: [35.89, 40.3],
        title: '恺撒在泽拉击败法尔纳克二世', detail: '罗马内战期间，本都王室后裔试图重建势力。恺撒离开埃及后赴小亚细亚处理这场冲突。',
        source: '《世界历史百科全书》· 恺撒年表', sourceUrl: 'https://www.worldhistory.org/timeline/Julius_Caesar/',
      },
      {ref: 'caesar-thapsus'},
      {
        id: 'caesar-pompey-war-munda', year: -45, phase: '终局', place: '蒙达（今安达卢西亚，确址有争议）', area: 'europe', location: [-5.1, 37.3],
        title: '庞培诸子一方在蒙达失利', detail: '庞培派在伊比利亚半岛南部的主力瓦解。恺撒返回罗马后，围绕其权力的争论仍未停止。蒙达的确切遗址尚有争议。',
        source: '迪金森学院古典文献库 · 《罗马史纲》蒙达之战', sourceUrl: 'https://dcc.dickinson.edu/eutropius/6-24',
      },
    ],
  },
  {
    id: 'second-crusade', name: '第二次十字军东征', scope: 'world', nodes: [
      {
        id: 'second-crusade-edessa', year: 1144, phase: '前因', place: '埃德萨（今尚勒乌尔法）', area: 'westasia', location: [38.79, 37.16],
        title: '赞吉取得埃德萨', detail: '埃德萨伯国失去首府。消息传到欧洲，教廷号召援助地中海东岸的拉丁基督教政权。',
        source: '《世界历史百科全书》· 第二次十字军东征', sourceUrl: 'https://www.worldhistory.org/Second_Crusade/',
      },
      {
        id: 'second-crusade-vezelay', year: 1146, phase: '响应', place: '韦兹莱', area: 'europe', location: [3.75, 47.47],
        title: '克莱尔沃的伯尔纳铎在韦兹莱布道', detail: '法王路易七世和阿基坦的埃莉诺等人响应号召，随后德意志国王康拉德三世也决定参加。',
        source: '《世界历史百科全书》· 第二次十字军东征', sourceUrl: 'https://www.worldhistory.org/Second_Crusade/',
      },
      {
        id: 'second-crusade-dorylaeum', year: 1147, phase: '小亚细亚', place: '多里莱翁一带', area: 'westasia', location: [30.56, 39.79],
        title: '康拉德三世的队伍在小亚细亚受挫', detail: '前往叙利亚途中，德意志十字军遭受严重损失，国王退回尼西亚。',
        source: '《世界历史百科全书》· 第二次十字军东征', sourceUrl: 'https://www.worldhistory.org/Second_Crusade/',
      },
      {
        id: 'second-crusade-acre', year: 1148, phase: '会商', place: '阿卡', area: 'westasia', location: [35.08, 32.92],
        title: '各方代表在阿卡附近会商', detail: '路易七世、康拉德三世和耶路撒冷王国的代表决定转向大马士革，引发后世争议。',
        source: '《世界历史百科全书》· 第二次十字军东征', sourceUrl: 'https://www.worldhistory.org/Second_Crusade/',
      },
      {
        id: 'second-crusade-damascus', year: 1148, phase: '失败', place: '大马士革', area: 'westasia', location: [36.29, 33.51],
        title: '大马士革围城数日即告结束', detail: '十字军内部意见分歧，很快撤离。西欧君主相继回国，埃德萨也未能恢复。',
        source: '《世界历史百科全书》· 第二次十字军东征', sourceUrl: 'https://www.worldhistory.org/Second_Crusade/',
      },
    ],
  },
  {
    id: 'fourth-crusade', name: '第四次十字军东征', scope: 'world', nodes: [
      {
        id: 'fourth-crusade-venice', year: 1202, phase: '启程', place: '威尼斯', area: 'europe', location: [12.34, 45.44],
        title: '远征者集结威尼斯，欠下大笔船费', detail: '实际抵达人数少于预期，十字军筹不到约定的运费，接受了威尼斯提出的改道要求。',
        source: '《世界历史百科全书》· 第四次十字军东征', sourceUrl: 'https://www.worldhistory.org/Fourth_Crusade/',
      },
      {
        id: 'fourth-crusade-zara', year: 1202, phase: '改道', place: '扎拉（今扎达尔）', area: 'europe', location: [15.23, 44.12],
        title: '十字军攻占基督教城市扎拉', detail: '达尔马提亚海岸的扎拉受匈牙利国王保护。教宗英诺森三世谴责这次行动。',
        source: '《世界历史百科全书》· 第四次十字军东征', sourceUrl: 'https://www.worldhistory.org/Fourth_Crusade/',
      },
      {
        id: 'fourth-crusade-restoration', year: 1203, phase: '复位', place: '君士坦丁堡', area: 'europe', location: [28.98, 41.01],
        title: '伊萨克二世复位', detail: '十字军接受拜占庭流亡皇子的请求来到博斯普鲁斯海峡。伊萨克二世和儿子阿莱克修斯四世共同执政。',
        source: '《世界历史百科全书》· 第四次十字军东征', sourceUrl: 'https://www.worldhistory.org/Fourth_Crusade/',
      },
      {
        id: 'fourth-crusade-sack', year: 1204, phase: '洗劫', place: '君士坦丁堡', area: 'europe', location: [28.98, 41.01],
        title: '十字军洗劫君士坦丁堡', detail: '皇位再次易手后，双方关系破裂。四月城破，大量艺术品和宗教遗物被带往西欧。',
        source: '《世界历史百科全书》· 第四次十字军东征', sourceUrl: 'https://www.worldhistory.org/Fourth_Crusade/',
      },
      {
        id: 'fourth-crusade-latin', year: 1204, phase: '政权更替', place: '圣索菲亚大教堂', area: 'europe', location: [28.98, 41.009],
        title: '佛兰德伯爵鲍德温加冕', detail: '十字军建立拉丁帝国，威尼斯分得一批港口和岛屿。拜占庭旧臣则在尼西亚等地另立政权。',
        source: '《世界历史百科全书》· 第四次十字军东征', sourceUrl: 'https://www.worldhistory.org/Fourth_Crusade/',
      },
    ],
  },
  {
    id: 'granada-war', name: '格拉纳达战争', scope: 'world', nodes: [
      {
        id: 'granada-war-alhama', year: 1482, phase: '开战', place: '阿拉马', area: 'europe', location: [-3.99, 37],
        title: '卡斯蒂利亚人夺取阿拉马', detail: '格拉纳达王国内部正经历王位纷争。阿拉马的归属成为战争头几年的核心争端。',
        source: '安达卢西亚政府 · 马拉加易手档案', sourceUrl: 'https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5',
      },
      {
        id: 'granada-war-ronda', year: 1485, phase: '西线', place: '龙达', area: 'europe', location: [-5.16, 36.74],
        title: '龙达归入卡斯蒂利亚', detail: '山城龙达易手，纳斯里王朝在王国西部的控制范围缩小，战事逐步转向海滨。',
        source: '安达卢西亚政府 · 马拉加易手档案', sourceUrl: 'https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5',
      },
      {
        id: 'granada-war-malaga', year: 1487, phase: '海港', place: '马拉加', area: 'europe', location: [-4.42, 36.72],
        title: '马拉加在围困后投降', detail: '格拉纳达失去重要港口，大批守城居民沦为奴隶，海上贸易也随之改组。',
        source: '安达卢西亚政府 · 马拉加易手档案', sourceUrl: 'https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5',
      },
      {
        id: 'granada-war-baza', year: 1489, phase: '东线', place: '巴萨', area: 'europe', location: [-2.77, 37.49],
        title: '巴萨在漫长围城后交接', detail: '王室一派与卡斯蒂利亚谈判，阿尔梅里亚、瓜迪斯等城相继易主，纳斯里王朝仅余首都周边地区。',
        source: '安达卢西亚政府 · 马拉加易手档案', sourceUrl: 'https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5',
      },
      {
        id: 'granada-war-santafe', year: 1491, phase: '谈判', place: '圣菲', area: 'europe', location: [-3.72, 37.19],
        title: '双方议定交城条款', detail: '十一月，天主教双王与末代君主博阿卜迪勒一方达成协议，约定城中居民的财产和宗教权利。',
        source: '西班牙国家档案网 · 格拉纳达战争', sourceUrl: 'https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/101403',
      },
      {ref: 'isabella-granada'},
    ],
  },
  {
    id: 'english-civil-wars', name: '英格兰内战与三国战争', scope: 'world', nodes: [
      {
        id: 'english-civil-wars-standard', year: 1642, phase: '公开决裂', place: '诺丁汉', area: 'europe', location: [-1.15, 52.95],
        title: '查理一世在诺丁汉举旗', detail: '国王与议会长久以来围绕征税、宗教和统治权的争端，转为公开战争。',
        source: '英国国家陆军博物馆 · 英伦三国内战', sourceUrl: 'https://www.nam.ac.uk/explore/british-civil-wars',
      },
      {
        id: 'english-civil-wars-edgehill', year: 1642, phase: '会战', place: '埃奇山', area: 'europe', location: [-1.48, 52.14],
        title: '国王军与议会军在埃奇山交战', detail: '首次大规模会战没有决出胜负，国王随后以牛津为主要驻地，议会则控制伦敦。',
        source: '英国国家陆军博物馆 · 英伦三国内战', sourceUrl: 'https://www.nam.ac.uk/explore/british-civil-wars',
      },
      {
        id: 'english-civil-wars-marston', year: 1644, phase: '北方战局', place: '马斯顿荒原', area: 'europe', location: [-1.3, 53.96],
        title: '苏格兰与议会联军在马斯顿获胜', detail: '国王一方失去约克及北部大片地区，苏格兰与英格兰议会的联盟改变了战局。',
        source: '英格兰历史遗产保护局 · 马斯顿荒原战场', sourceUrl: 'https://historicengland.org.uk/content/docs/listing/battlefields/marston-moor/#page=1',
      },
      {
        id: 'english-civil-wars-naseby', year: 1645, phase: '转折', place: '内斯比', area: 'europe', location: [-0.99, 52.42],
        title: '议会军在内斯比获胜', detail: '国王的主力在北安普敦郡遭受重创。议会此后取得越来越多的王党据点。',
        source: '英国国家陆军博物馆 · 英伦三国内战', sourceUrl: 'https://www.nam.ac.uk/explore/british-civil-wars',
      },
      {
        id: 'english-civil-wars-trial', year: 1649, phase: '王权中断', place: '伦敦·白厅', area: 'europe', location: [-0.126, 51.5],
        title: '查理一世被处决', detail: '第二轮内战后，查理一世在伦敦受审并被处死，英格兰随后宣告成立共和国。',
        source: '英国国家陆军博物馆 · 英伦三国内战', sourceUrl: 'https://www.nam.ac.uk/explore/british-civil-wars',
      },
      {
        id: 'english-civil-wars-worcester', year: 1651, phase: '终局', place: '伍斯特', area: 'europe', location: [-2.22, 52.19],
        title: '查理二世在伍斯特失败', detail: '苏格兰支持的查理二世进入英格兰后败给克伦威尔，辗转逃往欧洲大陆。',
        source: '英国国家陆军博物馆 · 英伦三国内战', sourceUrl: 'https://www.nam.ac.uk/explore/british-civil-wars',
      },
    ],
  },
  {
    id: 'great-northern-war', name: '大北方战争', scope: 'world', nodes: [
      {
        id: 'great-northern-war-narva', year: 1700, phase: '波罗的海', place: '纳尔瓦', area: 'europe', location: [28.2, 59.38],
        title: '瑞典在纳尔瓦击败俄军', detail: '丹麦、萨克森与俄国先后对瑞典开战。丹麦暂时退出后，查理十二世转赴波罗的海东岸。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
      {
        id: 'great-northern-war-petersburg', year: 1703, phase: '建城', place: '涅瓦河口', area: 'europe', location: [30.32, 59.95],
        title: '彼得一世创建圣彼得堡', detail: '瑞典国王在波兰一带作战期间，俄国取得涅瓦河入海口，在这里兴建日后成为首都的城市。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
      {
        id: 'great-northern-war-poltava', year: 1709, phase: '转折', place: '波尔塔瓦', area: 'europe', location: [34.55, 49.59],
        title: '瑞典主力在波尔塔瓦失利', detail: '俄军在乌克兰取得决定性胜利，查理十二世逃入奥斯曼境内，原先退出战争的国家重新参战。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
      {
        id: 'great-northern-war-riga', year: 1710, phase: '港口易手', place: '里加', area: 'europe', location: [24.11, 56.95],
        title: '里加向俄军投降', detail: '俄国相继取得里加和雷瓦尔等港口，瑞典在波罗的海东岸的统治开始瓦解。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
      {
        id: 'great-northern-war-fredrik', year: 1718, phase: '国王去世', place: '腓特烈斯滕', area: 'europe', location: [11.4, 59.12],
        title: '查理十二世在挪威战死', detail: '瑞典国王在围攻腓特烈斯滕期间身亡。瑞典国内随之出现限制君主权力的政治变化。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
      {
        id: 'great-northern-war-nystad', year: 1721, phase: '和约', place: '尼斯塔德（今新考蓬基）', area: 'europe', location: [21.41, 60.8],
        title: '瑞典与俄国订立尼斯塔德和约', detail: '俄国保有爱沙尼亚、利沃尼亚和英格里亚等地，把占领的芬兰大部归还瑞典。',
        source: 'Encyclopedia.com · 大北方战争', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war',
      },
    ],
  },
  {
    id: 'haitian-revolution', name: '海地革命与独立战争', scope: 'world', nodes: [
      {
        id: 'haitian-revolution-north', year: 1791, phase: '起义', place: '北部平原·今海地角附近', area: 'northamerica', location: [-72.25, 19.72],
        title: '圣多明各北部的被奴役者起义', detail: '八月，甘蔗种植区的反抗迅速扩大。奴隶制与殖民地各群体的权利成为争论中心。',
        source: '杜克大学 · 海地革命与独立宣言', sourceUrl: 'https://sites.duke.edu/blackintranslation/the-haitian-revolution-and-its-declaration/',
      },
      {
        id: 'haitian-revolution-abolition', year: 1793, phase: '废奴', place: '法兰西角', area: 'northamerica', location: [-72.2, 19.76],
        title: '桑托纳克斯在北部宣布废奴', detail: '殖民地内战与欧洲列强的干预交织，法国派驻的特派员宣布北部被奴役者获得自由。',
        source: '卢维杜尔史料计划 · 海地革命年表', sourceUrl: 'https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History',
      },
      {
        id: 'haitian-revolution-paris', year: 1794, phase: '法令', place: '巴黎', area: 'europe', location: [2.35, 48.86],
        title: '法国国民公会通过废奴令', detail: '圣多明各代表参加巴黎会议，公会宣布在法国殖民地废除奴隶制。卢维杜尔随后加入法国一方。',
        source: '卢维杜尔史料计划 · 海地革命年表', sourceUrl: 'https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History',
      },
      {
        id: 'haitian-revolution-constitution', year: 1801, phase: '自治', place: '法兰西角', area: 'northamerica', location: [-72.2, 19.76],
        title: '圣多明各公布新宪法', detail: '宪法确认废奴并赋予卢维杜尔终身总督地位，仍承认与法国的联系，实际自治程度大为提高。',
        source: '卢维杜尔史料计划 · 海地革命年表', sourceUrl: 'https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History',
      },
      {
        id: 'haitian-revolution-expedition', year: 1802, phase: '远征', place: '法兰西角', area: 'northamerica', location: [-72.2, 19.76],
        title: '法国派勒克莱尔率远征军抵达', detail: '拿破仑政府试图恢复对殖民地的直接控制。卢维杜尔后来遭拘押，被送往法国。',
        source: '卢维杜尔史料计划 · 海地革命年表', sourceUrl: 'https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History',
      },
      {
        id: 'haitian-revolution-vertieres', year: 1803, phase: '转折', place: '韦尔蒂耶尔', area: 'northamerica', location: [-72.22, 19.73],
        title: '德萨林领导的军队在韦尔蒂耶尔获胜', detail: '法国远征军已遭受战事和疫病双重损失。十一月会战后，法军同意撤离北部港口。',
        source: '卢维杜尔史料计划 · 海地革命年表', sourceUrl: 'https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History',
      },
      {id: 'event-海地宣布独立', phase: '独立', place: '戈纳伊夫', chronicleTitle: '海地宣布独立'},
    ],
  },
  {
    id: 'war-of-1812', name: '英美1812年战争', scope: 'world', nodes: [
      {
        id: 'war-of-1812-detroit', year: 1812, phase: '西北', place: '底特律', area: 'northamerica', location: [-83.05, 42.33],
        title: '美军在底特律投降', detail: '美国对英宣战后试图进入加拿大。英军与原住民盟友在底特律取得胜利，美方一度失去密歇根地区的控制权。',
        source: '美国国会图书馆 · 詹姆斯·麦迪逊年表', sourceUrl: 'https://www.loc.gov/collections/james-madison-papers/articles-and-essays/james-madison-timeline-1751-to-1836/?dates=1800-1899',
      },
      {
        id: 'war-of-1812-york', year: 1813, phase: '上加拿大', place: '约克（今多伦多）', area: 'northamerica', location: [-79.39, 43.65],
        title: '美军短暂占领约克', detail: '上加拿大的行政中心失守，议会等公共建筑遭焚毁。美军随后撤出，战事继续沿五大湖展开。',
        source: '美国国会图书馆 · 詹姆斯·麦迪逊年表', sourceUrl: 'https://www.loc.gov/collections/james-madison-papers/articles-and-essays/james-madison-timeline-1751-to-1836/?dates=1800-1899',
      },
      {
        id: 'war-of-1812-capital', year: 1814, phase: '首都', place: '华盛顿', area: 'northamerica', location: [-77.04, 38.9],
        title: '英军进入华盛顿', detail: '总统麦迪逊离城，国会大厦、总统府等建筑被焚。英军不久撤离首都。',
        source: '美国国会图书馆 · 詹姆斯·麦迪逊年表', sourceUrl: 'https://www.loc.gov/collections/james-madison-papers/articles-and-essays/james-madison-timeline-1751-to-1836/?dates=1800-1899',
      },
      {
        id: 'war-of-1812-baltimore', year: 1814, phase: '港口', place: '巴尔的摩', area: 'northamerica', location: [-76.58, 39.26],
        title: '英军未能占领巴尔的摩', detail: '港口上空的美国国旗触发弗朗西斯·斯科特·基的诗作，后来成为美国国歌歌词。',
        source: '美国国会图书馆 · 美国国歌的诞生', sourceUrl: 'https://www.loc.gov/exhibits/creating-the-united-states/bill-of-rights-legacy.html',
      },
      {
        id: 'war-of-1812-ghent', year: 1814, phase: '议和', place: '根特', area: 'europe', location: [3.72, 51.05],
        title: '英美在根特签署条约', detail: '十二月二十四日双方议定结束战争，原则上恢复战前边界。大西洋两岸尚须分别批准条约。',
        source: '美国国家公园管理局 · 1812年战争的结束', sourceUrl: 'https://www.nps.gov/stsp/learn/historyculture/war-s-end.htm',
      },
      {
        id: 'war-of-1812-orleans', year: 1815, phase: '消息迟到', place: '新奥尔良', area: 'northamerica', location: [-89.99, 29.94],
        title: '和约签署后，新奥尔良仍在交战', detail: '一月八日，美军在城外取胜。直到二月双方交换批准书，战争才正式结束。',
        source: '美国国家公园管理局 · 1812年战争的结束', sourceUrl: 'https://www.nps.gov/stsp/learn/historyculture/war-s-end.htm',
      },
    ],
  },
  {
    id: 'us-mexican-war', name: '美墨战争', scope: 'world', nodes: [
      {
        id: 'us-mexican-war-palo', year: 1846, phase: '边界冲突', place: '帕洛阿尔托', area: 'northamerica', location: [-97.48, 26.02],
        title: '美墨两军在帕洛阿尔托交战', detail: '得克萨斯并入美国后，双方对南部边界的划分各执一词。格兰德河附近的冲突迅速升级。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
      {
        id: 'us-mexican-war-monterrey', year: 1846, phase: '北部', place: '蒙特雷', area: 'northamerica', location: [-100.32, 25.68],
        title: '蒙特雷在数日交战后投降', detail: '美墨双方在城中议定停战条件。美国政府随后要求缩短休战期限。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
      {
        id: 'us-mexican-war-buena', year: 1847, phase: '北部', place: '布埃纳维斯塔', area: 'northamerica', location: [-101, 25.34],
        title: '圣安纳未能夺回北部主动权', detail: '墨西哥与美国军队在萨尔蒂约以南激战两日，圣安纳随后撤离。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
      {
        id: 'us-mexican-war-vera', year: 1847, phase: '海港', place: '韦拉克鲁斯', area: 'northamerica', location: [-96.14, 19.2],
        title: '美军占领韦拉克鲁斯', detail: '墨西哥湾沿岸的主要港口失守，战事深入墨西哥中部，平民也在围城期间蒙受损失。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
      {
        id: 'us-mexican-war-capital', year: 1847, phase: '首都', place: '墨西哥城', area: 'northamerica', location: [-99.13, 19.43],
        title: '美军占领墨西哥城', detail: '九月十四日，美军进入首都。墨西哥政府转往克雷塔罗，双方继续就和平条件展开交涉。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
      {
        id: 'us-mexican-war-treaty', year: 1848, phase: '议和', place: '瓜达卢佩·伊达尔戈', area: 'northamerica', location: [-99.12, 19.48],
        title: '两国签订瓜达卢佩·伊达尔戈条约', detail: '墨西哥向美国割让北部大片土地，条约也涉及割让地区居民的国籍与财产权。',
        source: '美国国家公园管理局 · 美墨战争年表', sourceUrl: 'https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1',
      },
    ],
  },
  {
    id: 'crimean-war', name: '克里米亚战争', scope: 'world', nodes: [
      {
        id: 'crimean-war-sinop', year: 1853, phase: '黑海', place: '锡诺普', area: 'europe', location: [35.15, 42.02],
        title: '俄军在锡诺普海战中获胜', detail: '俄国与奥斯曼帝国因近东问题开战后，黑海南岸的战事促使英法进一步介入。',
        source: '英国国家陆军博物馆 · 锡诺普', sourceUrl: 'https://collection.nam.ac.uk/detail.php?acc=1969-07-27-23',
      },
      {
        id: 'crimean-war-alma', year: 1854, phase: '克里米亚', place: '阿尔马河', area: 'europe', location: [33.67, 44.84],
        title: '英法等国联军在阿尔马河获胜', detail: '联军在克里米亚半岛登陆后与俄军会战，随后向塞瓦斯托波尔附近转移。',
        source: '英国国家陆军博物馆 · 克里米亚战争', sourceUrl: 'https://www.nam.ac.uk/explore/crimean-war',
      },
      {
        id: 'crimean-war-balaklava', year: 1854, phase: '港口', place: '巴拉克拉瓦', area: 'europe', location: [33.6, 44.51],
        title: '巴拉克拉瓦爆发会战', detail: '俄军与联军在英国使用的港口附近交战。双方均未取得足以结束围城的胜利。',
        source: '英国国家陆军博物馆 · 克里米亚战争', sourceUrl: 'https://www.nam.ac.uk/explore/crimean-war',
      },
      {
        id: 'crimean-war-inkerman', year: 1854, phase: '相持', place: '因克尔曼', area: 'europe', location: [33.61, 44.61],
        title: '俄军未能解除塞瓦斯托波尔之围', detail: '十一月的会战造成重大伤亡。随后的严冬、疫病与医疗条件成为各国舆论关注的焦点。',
        source: '英国国家陆军博物馆 · 克里米亚战争', sourceUrl: 'https://www.nam.ac.uk/explore/crimean-war',
      },
      {
        id: 'crimean-war-sevastopol', year: 1855, phase: '城区易手', place: '塞瓦斯托波尔', area: 'europe', location: [33.52, 44.6],
        title: '俄军撤离塞瓦斯托波尔南部', detail: '长达近一年的围困告一段落。俄国虽仍控制北岸，继续战争所承受的压力已明显增加。',
        source: '英国国家陆军博物馆 · 克里米亚战争', sourceUrl: 'https://www.nam.ac.uk/explore/crimean-war',
      },
      {
        id: 'crimean-war-paris', year: 1856, phase: '和约', place: '巴黎', area: 'europe', location: [2.35, 48.86],
        title: '巴黎和约结束战争', detail: '各方确认奥斯曼帝国的领土完整，对黑海地位和多瑙河航行等问题作出安排。',
        source: '英国国家陆军博物馆 · 克里米亚战争', sourceUrl: 'https://www.nam.ac.uk/explore/crimean-war',
      },
    ],
  },
  {
    id: 'san-martin-andes', name: '圣马丁与智利、秘鲁独立战争', scope: 'world', nodes: [
      {
        id: 'san-martin-andes-mendoza', year: 1817, phase: '越过安第斯', place: '门多萨', area: 'southamerica', location: [-68.84, -32.89],
        title: '安第斯军从门多萨出发', detail: '圣马丁在库约与流亡的智利独立派共同组织远征，队伍在南半球盛夏越过安第斯山脉。',
        source: '阿根廷圣马丁国家研究所 · 圣马丁年谱', sourceUrl: 'https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/',
      },
      {
        id: 'san-martin-andes-chacabuco', year: 1817, phase: '智利', place: '查卡布科', area: 'southamerica', location: [-70.69, -32.98],
        title: '独立派在查卡布科获胜', detail: '西班牙王党军失利，圣马丁和奥希金斯等人进入圣地亚哥。智利重建独立派政府。',
        source: '阿根廷圣马丁国家研究所 · 圣马丁年谱', sourceUrl: 'https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/',
      },
      {
        id: 'san-martin-andes-maipu', year: 1818, phase: '智利', place: '迈普', area: 'southamerica', location: [-70.76, -33.51],
        title: '迈普之战巩固智利独立', detail: '智利宣布独立后不久，王党军一度取胜。四月圣马丁在圣地亚哥西南扭转局势。',
        source: '阿根廷圣马丁国家研究所 · 圣马丁年谱', sourceUrl: 'https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/',
      },
      {
        id: 'san-martin-andes-port', year: 1820, phase: '远征秘鲁', place: '瓦尔帕莱索', area: 'southamerica', location: [-71.62, -33.04],
        title: '秘鲁解放远征队离开智利', detail: '八月，来自拉普拉塔和智利的远征部队从瓦尔帕莱索出航，向尚由西班牙控制的秘鲁进发。',
        source: '阿根廷政府 · 圣马丁与独立战争', sourceUrl: 'https://www.argentina.gob.ar/noticias/17-de-agosto-paso-la-inmortalidad-del-general-jose-de-san-martin-2',
      },
      {
        id: 'san-martin-andes-lima', year: 1821, phase: '宣告独立', place: '利马', area: 'southamerica', location: [-77.03, -12.05],
        title: '圣马丁在利马宣布秘鲁独立', detail: '王党政府离开首都后，七月二十八日举行独立宣告仪式。内陆高原的战斗仍在延续。',
        source: '阿根廷政府 · 圣马丁诞辰纪念传记', sourceUrl: 'https://www.argentina.gob.ar/node/358831',
      },
      {
        id: 'san-martin-andes-guayaquil', year: 1822, phase: '会谈', place: '瓜亚基尔', area: 'southamerica', location: [-79.89, -2.19],
        title: '圣马丁与玻利瓦尔会晤', detail: '两人在瓜亚基尔讨论南美解放事业。圣马丁随后辞去秘鲁护国公职务，由其他独立派领袖继续战争。',
        source: '阿根廷政府 · 圣马丁诞辰纪念传记', sourceUrl: 'https://www.argentina.gob.ar/node/358831',
      },
    ],
  },
  {
    id: 'waikato-war', name: '新西兰怀卡托战争', scope: 'world', nodes: [
      {
        id: 'waikato-war-crossing', year: 1863, phase: '入侵', place: '芒阿塔菲里溪', area: 'oceania', location: [175.06, -37.24],
        title: '英军越过芒阿塔菲里溪', detail: '七月十二日，英军越过毛利王运动划定的界线。北岛怀卡托地区的村庄与耕地卷入战事。',
        source: '新西兰历史网 · 怀卡托战争', sourceUrl: 'https://nzhistory.govt.nz/war/war-in-waikato',
      },
      {
        id: 'waikato-war-rangiriri', year: 1863, phase: '河畔', place: '朗吉里里', area: 'oceania', location: [175.13, -37.43],
        title: '朗吉里里之战后大批毛利人被俘', detail: '十一月的交战延续至翌日。双方对当时如何达成停战与投降留下不同叙述。',
        source: '新西兰历史网 · 怀卡托战争', sourceUrl: 'https://nzhistory.govt.nz/war/war-in-waikato',
      },
      {
        id: 'waikato-war-ngaruawahia', year: 1863, phase: '王都', place: '恩加鲁阿瓦希亚', area: 'oceania', location: [175.15, -37.67],
        title: '英军进入毛利王运动的中心', detail: '十二月，位于怀卡托河与怀帕河交汇处的王都易手，毛利王塔菲奥向南撤离。',
        source: '新西兰历史网 · 恩加鲁阿瓦希亚战争纪念地', sourceUrl: 'https://nzhistory.govt.nz/memorial/ngaruawahia-nz-wars-memorial',
      },
      {
        id: 'waikato-war-rangiaowhia', year: 1864, phase: '村庄', place: '朗吉奥希亚', area: 'oceania', location: [175.38, -38.02],
        title: '农业村落朗吉奥希亚遭袭', detail: '这里原是为各地毛利人供应粮食的聚落。二月的袭击造成居民死亡、民宅被焚。',
        source: '新西兰历史网 · 怀卡托战争', sourceUrl: 'https://nzhistory.govt.nz/war/war-in-waikato',
      },
      {
        id: 'waikato-war-orakau', year: 1864, phase: '抵抗结束', place: '奥拉考', area: 'oceania', location: [175.43, -38.06],
        title: '奥拉考之战结束怀卡托主要战事', detail: '四月，毛利抵抗者在围困中撤离。许多幸存者越过新的界线，迁往后来被称为王国之地的地区。',
        source: '新西兰历史网 · 怀卡托战争', sourceUrl: 'https://nzhistory.govt.nz/war/war-in-waikato',
      },
    ],
  },
  {
    id: 'franco-prussian-war', name: '普法战争', scope: 'world', nodes: [
      {
        id: 'franco-prussian-war-ems', year: 1870, phase: '危机', place: '巴特埃姆斯', area: 'europe', location: [7.71, 50.34],
        title: '埃姆斯电报激化法普争端', detail: '西班牙王位继承引发外交危机。俾斯麦公布经删改的电报后，法国向普鲁士宣战。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
      {
        id: 'franco-prussian-war-sedan', year: 1870, phase: '会战', place: '色当', area: 'europe', location: [4.94, 49.7],
        title: '拿破仑三世在色当被俘', detail: '九月初，法军一支主力向普鲁士及其德意志盟军投降。皇帝成为俘虏的消息传回巴黎。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
      {
        id: 'franco-prussian-war-republic', year: 1870, phase: '政权更替', place: '巴黎', area: 'europe', location: [2.35, 48.86],
        title: '法国第二帝国垮台', detail: '九月四日，巴黎宣布共和，国防政府成立。帝国的终结没有立即带来停战。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
      {
        id: 'franco-prussian-war-metz', year: 1870, phase: '围城', place: '梅斯', area: 'europe', location: [6.18, 49.12],
        title: '巴赞在梅斯投降', detail: '十月底，被围困的莱茵军团向德军投降。法国临时政府继续从各地组织新的军队。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
      {
        id: 'franco-prussian-war-versailles', year: 1871, phase: '德意志统一', place: '凡尔赛', area: 'europe', location: [2.12, 48.81],
        title: '德意志帝国在凡尔赛宫宣告成立', detail: '巴黎仍在围困中，德意志诸邦代表在镜厅拥戴普鲁士国王威廉一世为德意志皇帝。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
      {
        id: 'franco-prussian-war-frankfurt', year: 1871, phase: '和约', place: '法兰克福', area: 'europe', location: [8.68, 50.11],
        title: '法德签订法兰克福和约', detail: '法国承担赔款，将阿尔萨斯大部和洛林部分地区割让德国。边界变化深刻影响两国关系。',
        source: '法国国防部历史资料库 · 普法战争年表', sourceUrl: 'https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8',
      },
    ],
  },
  {
    id: 'first-italo-ethiopian-war', name: '第一次意埃战争（阿杜瓦战局）', scope: 'world', nodes: [
      {
        id: 'first-italo-ethiopian-war-mobilisation', year: 1895, phase: '动员', place: '亚的斯亚贝巴', area: 'africa', location: [38.75, 9.03],
        title: '孟尼利克二世号召各地共同抵御意大利', detail: '意大利与埃塞俄比亚对两国条约的解释存在分歧，北部领土争夺逐渐演变为全国性动员。',
        source: '南非历史在线 · 阿杜瓦战役', sourceUrl: 'https://www.sahistory.org.za/file/432984/download?token=oF9ariKn#page=4',
      },
      {
        id: 'first-italo-ethiopian-war-alage', year: 1895, phase: '高原交战', place: '安巴阿拉吉', area: 'africa', location: [39.51, 12.95],
        title: '意大利军队在安巴阿拉吉失利', detail: '十二月七日，埃塞俄比亚各地军队在北部高原获得胜利，意方退向默克莱。',
        source: '南非历史在线 · 阿杜瓦战役', sourceUrl: 'https://www.sahistory.org.za/file/432984/download?token=oF9ariKn#page=4',
      },
      {
        id: 'first-italo-ethiopian-war-mekelle', year: 1896, phase: '围城', place: '默克莱', area: 'africa', location: [39.48, 13.5],
        title: '意大利守军撤出默克莱', detail: '经过围困和谈判，孟尼利克二世允许被围部队离城。双方仍未能解决主权争端。',
        source: '南非历史在线 · 阿杜瓦战役', sourceUrl: 'https://www.sahistory.org.za/file/432984/download?token=oF9ariKn#page=4',
      },
      {id: 'event-埃塞俄比亚在阿杜瓦击败意大利军队', phase: '决战', place: '阿杜瓦', chronicleTitle: '埃塞俄比亚在阿杜瓦击败意大利军队'},
      {
        id: 'first-italo-ethiopian-war-addis', year: 1896, phase: '和约', place: '亚的斯亚贝巴', area: 'africa', location: [38.75, 9.03],
        title: '意大利承认埃塞俄比亚独立', detail: '十月二十六日，双方在亚的斯亚贝巴签约，废除存在解释争议的乌恰利条约。',
        source: 'Encyclopedia.com · 亚的斯亚贝巴条约', sourceUrl: 'https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/addis-ababa-treaty',
      },
    ],
  },
  {
    id: 'south-african-war', name: '南非战争（第二次布尔战争）', scope: 'world', nodes: [
      {
        id: 'south-african-war-ladysmith', year: 1899, phase: '围城', place: '莱迪史密斯', area: 'africa', location: [29.78, -28.56],
        title: '布尔联军围困莱迪史密斯', detail: '德兰士瓦与奥兰治自由邦同英国开战。纳塔尔的莱迪史密斯和开普殖民地多座城市陷入围困。',
        source: '英国国家陆军博物馆 · 南非战争', sourceUrl: 'https://www.nam.ac.uk/explore/boer-war',
      },
      {
        id: 'south-african-war-paardeberg', year: 1900, phase: '转折', place: '帕尔德贝赫', area: 'africa', location: [25.08, -28.99],
        title: '克龙耶率部投降', detail: '二月下旬，布尔军一支主力在莫德河畔放下抵抗。英军随后占领奥兰治自由邦首府。',
        source: '英国国家陆军博物馆 · 南非战争', sourceUrl: 'https://www.nam.ac.uk/explore/boer-war',
      },
      {
        id: 'south-african-war-mafeking', year: 1900, phase: '解围', place: '马弗京', area: 'africa', location: [25.64, -25.86],
        title: '马弗京的长期围困结束', detail: '五月十七日，英军抵达马弗京。解围消息在英国引发庆祝，城中不同族群却曾承受极不均等的粮食配给。',
        source: '南非历史在线 · 马弗京解围', sourceUrl: 'https://sahistory.org.za/dated-event/south-african-war-lifting-siege-mafeking',
      },
      {
        id: 'south-african-war-pretoria', year: 1900, phase: '首都易手', place: '比勒陀利亚', area: 'africa', location: [28.19, -25.75],
        title: '英军进入比勒陀利亚', detail: '六月，德兰士瓦首府失守。布尔领导人继续在各地组织抵抗，英国宣布吞并两共和国并未结束战争。',
        source: '南非历史在线 · 德拉雷生平与战争年表', sourceUrl: 'https://sahistory.org.za/people/jacobus-herculaas-de-la-rey',
      },
      {
        id: 'south-african-war-negotiations', year: 1902, phase: '议和', place: '弗里尼欣', area: 'africa', location: [27.93, -26.67],
        title: '两共和国的代表在弗里尼欣集会', detail: '五月，代表们讨论是否接受英方条件。战争对农场和被拘平民造成的灾难影响了最终表决。',
        source: '南非历史在线 · 弗里尼欣和约', sourceUrl: 'https://sahistory.org.za/dated-event/vereeniging-peace-conference-begins',
      },
      {
        id: 'south-african-war-peace', year: 1902, phase: '签约', place: '比勒陀利亚', area: 'africa', location: [28.19, -25.75],
        title: '弗里尼欣和约在比勒陀利亚签署', detail: '五月三十一日，布尔两共和国接受英国主权。非洲黑人居民没有平等参与决定战后安排。',
        source: '南非历史在线 · 弗里尼欣和约', sourceUrl: 'https://sahistory.org.za/dated-event/vereeniging-peace-conference-begins',
      },
    ],
  },
  {
    id: 'russo-japanese-war', name: '日俄战争', scope: 'world', nodes: [
      {
        id: 'russo-japanese-war-lvs', year: 1904, phase: '爆发', place: '旅顺口', area: 'eastasia', location: [121.25, 38.8],
        title: '日俄战争在旅顺口爆发', detail: '两国围绕朝鲜与中国东北争夺权益。二月八日夜，日方对俄国租借地旅顺发动袭击，正式宣战在后。',
        source: '美国国会图书馆 · 报刊中的日俄战争', sourceUrl: 'https://guides.loc.gov/chronicling-america-russo-japanese-war/introduction',
      },
      {
        id: 'russo-japanese-war-liaoyang', year: 1904, phase: '辽东', place: '辽阳', area: 'eastasia', location: [123.17, 41.27],
        title: '俄军在辽阳会战后北撤', detail: '八月底至九月初，战事波及辽阳城郊。俄军退向奉天，中国东北大量民众被迫离乡。',
        source: '美国海军战争学院 · 日俄战争史', sourceUrl: 'https://usnwc.edu/_images/portals/0/NWCDepartments/Strategy-and-Policy-Department/ILC-SW-Fall-2024-Syllabus----Finalb19e.pdf#page=44',
      },
      {
        id: 'russo-japanese-war-port', year: 1905, phase: '港口易手', place: '旅顺口', area: 'eastasia', location: [121.25, 38.8],
        title: '旅顺守军向日军投降', detail: '经过数月围困，俄方在一月初交出旅顺。辽东半岛南端的港口控制权转入日本手中。',
        source: '美国国会图书馆 · 报刊中的日俄战争', sourceUrl: 'https://guides.loc.gov/chronicling-america-russo-japanese-war/introduction',
      },
      {
        id: 'russo-japanese-war-mukden', year: 1905, phase: '奉天会战', place: '奉天（今沈阳）', area: 'eastasia', location: [123.43, 41.8],
        title: '俄军撤出奉天', detail: '二月至三月，双方在奉天周边展开大规模会战。俄军向北退却，战事给当地村镇造成沉重损失。',
        source: '美国国务院史学家办公室 · 朴次茅斯条约', sourceUrl: 'https://history.state.gov/milestones/1899-1913/portsmouth-treaty',
      },
      {
        id: 'russo-japanese-war-tsushima', year: 1905, phase: '海战', place: '对马海峡', area: 'eastasia', location: [129.5, 34.45],
        title: '日本舰队在对马海峡取得胜利', detail: '从欧洲远航而来的俄国舰队遭到重创。两国随后在美国总统西奥多·罗斯福斡旋下展开和谈。',
        source: '美国国会图书馆 · 报刊中的日俄战争', sourceUrl: 'https://guides.loc.gov/chronicling-america-russo-japanese-war/introduction',
      },
      {
        id: 'russo-japanese-war-portsmouth', year: 1905, phase: '和谈', place: '朴次茅斯港（基特里）', area: 'northamerica', location: [-70.73, 43.08],
        title: '日俄签署朴次茅斯条约', detail: '日本取得俄国在辽东的租借权益及库页岛南部。中国没有作为缔约方参与这场涉及本国权益的谈判。',
        source: '美国国务院史学家办公室 · 朴次茅斯条约', sourceUrl: 'https://history.state.gov/milestones/1899-1913/portsmouth-treaty',
      },
    ],
  },
  {
    id: 'bangladesh-liberation', name: '孟加拉国独立战争', scope: 'world', nodes: [
      {
        id: 'bangladesh-liberation-dhaka', year: 1971, phase: '政治危机', place: '达卡·赛马场', area: 'southasia', location: [90.4, 23.73],
        title: '穆吉布·拉赫曼在达卡发表三月七日演说', detail: '巴基斯坦全国选举后，取得多数席位的人民联盟未能接掌政权。东巴基斯坦出现不合作运动。',
        source: '《孟加拉国百科全书》· 解放战争', sourceUrl: 'https://en.banglapedia.org/index.php?title=War_of_Liberation%2C_The',
      },
      {
        id: 'bangladesh-liberation-march', year: 1971, phase: '战争爆发', place: '达卡', area: 'southasia', location: [90.41, 23.73],
        title: '巴基斯坦军方在达卡展开镇压', detail: '三月二十五日夜起，大学、居民区等地出现大批伤亡，穆吉布被捕。此后数百万人逃往印度。',
        source: '《孟加拉国百科全书》· 解放战争', sourceUrl: 'https://en.banglapedia.org/index.php?title=War_of_Liberation%2C_The',
      },
      {
        id: 'bangladesh-liberation-mujib', year: 1971, phase: '临时政府', place: '穆吉布纳加尔', area: 'southasia', location: [88.6, 23.66],
        title: '孟加拉国临时政府宣誓就职', detail: '四月十七日，临时政府在梅赫尔布尔地区举行仪式，被囚的穆吉布被推举为总统。',
        source: '《孟加拉国百科全书》· 穆吉布纳加尔政府', sourceUrl: 'https://en.banglapedia.org/index.php?lang=en&title=Mujibnagar_Government',
      },
      {
        id: 'bangladesh-liberation-calcutta', year: 1971, phase: '流亡政府', place: '加尔各答', area: 'southasia', location: [88.36, 22.55],
        title: '临时政府在加尔各答开展工作', detail: '政府机构在印度境内办公，协调各地抵抗力量，并向外国政府争取支持。',
        source: '《孟加拉国百科全书》· 穆吉布纳加尔政府', sourceUrl: 'https://en.banglapedia.org/index.php?lang=en&title=Mujibnagar_Government',
      },
      {
        id: 'bangladesh-liberation-surrender', year: 1971, phase: '终局', place: '达卡·赛马场', area: 'southasia', location: [90.4, 23.73],
        title: '巴基斯坦东部驻军在达卡投降', detail: '十二月印度直接参战。十六日，巴方代表向印度与孟加拉国联合部队签署投降文书。',
        source: '《孟加拉国百科全书》· 解放战争', sourceUrl: 'https://en.banglapedia.org/index.php?title=War_of_Liberation%2C_The',
      },
    ],
  },
  {
    id: 'south-atlantic-1982', name: '马尔维纳斯群岛战争（福克兰战争）', scope: 'world', nodes: [
      {
        id: 'south-atlantic-1982-stanley', year: 1982, phase: '登陆', place: '斯坦利港', area: 'southamerica', location: [-57.85, -51.7],
        title: '阿根廷军队占领斯坦利港', detail: '四月二日，阿根廷军队登岛，英方驻守人员投降。群岛长期存在的主权争议转为战争。',
        source: '英国国家陆军博物馆 · 福克兰群岛战争', sourceUrl: 'https://www.nam.ac.uk/explore/british-army-and-falklands-war',
      },
      {
        id: 'south-atlantic-1982-georgia', year: 1982, phase: '南乔治亚', place: '格里特维肯', area: 'southamerica', location: [-36.51, -54.28],
        title: '英国重新控制南乔治亚岛', detail: '四月下旬，英方在南乔治亚岛接受阿根廷驻军投降，南大西洋的外交斡旋仍在继续。',
        source: '英国国家陆军博物馆 · 福克兰群岛战争', sourceUrl: 'https://www.nam.ac.uk/explore/british-army-and-falklands-war',
      },
      {
        id: 'south-atlantic-1982-san-carlos', year: 1982, phase: '登陆', place: '圣卡洛斯湾', area: 'southamerica', location: [-59.05, -51.5],
        title: '英军在东岛西岸登陆', detail: '五月二十一日，英国远征部队进入圣卡洛斯湾。交战重心逐渐由海上转向岛内。',
        source: '英国国家陆军博物馆 · 福克兰群岛战争', sourceUrl: 'https://www.nam.ac.uk/explore/british-army-and-falklands-war',
      },
      {
        id: 'south-atlantic-1982-goose', year: 1982, phase: '陆上战事', place: '古斯格林', area: 'southamerica', location: [-58.97, -51.82],
        title: '古斯格林驻军投降', detail: '五月底，达尔文和古斯格林一带发生激战。被集中安置在村内的平民随后获释。',
        source: '英国国家陆军博物馆 · 福克兰群岛战争', sourceUrl: 'https://www.nam.ac.uk/explore/british-army-and-falklands-war',
      },
      {
        id: 'south-atlantic-1982-end', year: 1982, phase: '停战', place: '斯坦利港', area: 'southamerica', location: [-57.85, -51.7],
        title: '阿根廷驻岛部队在斯坦利港投降', detail: '六月十四日，群岛主要战事结束，英国恢复管治。英阿双方对群岛主权的争议并未解决。',
        source: '英国国家陆军博物馆 · 福克兰群岛战争', sourceUrl: 'https://www.nam.ac.uk/explore/british-army-and-falklands-war',
      },
    ],
  },
];
