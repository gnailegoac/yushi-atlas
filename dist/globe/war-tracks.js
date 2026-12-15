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
        id: 'marathon', year: -490, phase: '会战', place: '马拉松平原', area: 'europe', location: [23.98, 38.12],
        title: '雅典与普拉提亚军队在马拉松获胜', detail: '在雅典东北的平原上，雅典人和普拉提亚盟军击败波斯远征军。大流士一世此次对雅典的远征告终。',
        source: '希腊文化部 · 马拉松胜利纪念碑', sourceUrl: 'https://2500years.culture.gov.gr/en/chapters/persiki-polemi/to-tropaio-ton-athinaion-ston-marathona',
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
        id: 'daliang-falls', year: -225, phase: '灭魏', place: '大梁', area: 'china', location: [114.35, 34.80],
        title: '大梁陷落，魏国灭亡', detail: '魏都大梁失守，魏王假降秦。秦取得魏地，战国时期以大梁为中心的魏国政权终结。',
        source: '陕西地方志 · 秦王政二十二年大事记', sourceUrl: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsz/szdylpdf/201404/P020240923616206405975.pdf#page=50',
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
      {
        id: 'cannae', year: -216, phase: '会战', place: '坎尼', area: 'europe', location: [16.15, 41.30],
        title: '汉尼拔在坎尼击败罗马军队', detail: '罗马在意大利南部蒙受重创。汉尼拔赢得了这场会战，罗马仍继续作战，战争又延续了十多年。',
        source: '意大利文化部 · 坎尼考古公园', sourceUrl: 'https://cultura.gov.it/luogo/parco-archeologico-di-canne-della-battaglia-e-antiquarium',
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
        id: 'tang-recovers-changan', year: 757, phase: '转折', place: '长安', area: 'china', location: [108.94, 34.25],
        title: '唐军收复长安', detail: '唐军与回纥援军收复长安，随后收复洛阳。朝廷得以返回都城，河北等地的战事仍在继续。',
        source: '陕西地方志 · 《武功县志》', sourceUrl: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923609703350740.pdf#page=47',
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
      {ref: 'wen-tianxiang-ganzhou'},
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
        id: 'alexander-gaugamela', year: -331, phase: '转折', place: '高加米拉一带', area: 'westasia', location: [43.49, 36.58],
        title: '亚历山大在高加米拉击败大流士三世',
        detail: '马其顿军在阿尔贝拉附近获胜，大流士三世逃离。巴比伦随即向亚历山大投降，波斯帝国的主要王都陆续易手。',
        source: '《遥感》· 高加米拉战场地点考证', sourceUrl: 'https://www.mdpi.com/2072-4292/13/5/904',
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
        id: 'nicaea-surrender', year: 1097, phase: '易手', place: '尼西亚', area: 'westasia', location: [29.72, 40.43],
        title: '尼西亚向拜占庭方面投降',
        detail: '六月，鲁姆苏丹国原先的都城在十字军与拜占庭方面围攻后投降，由拜占庭接管。东征队伍继续向小亚细亚内陆前进。',
        source: '劳特利奇中世纪史料库 · 十字军东征年表', sourceUrl: 'https://routledgetextbooks.com/textbooks/medievalportal/9781405872935.php',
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
        id: 'acre-1191', year: 1191, phase: '转折', place: '阿卡', area: 'westasia', location: [35.069, 32.922],
        title: '阿卡守军向十字军投降',
        detail: '在长期围城后，阿卡守军向十字军投降。法王腓力二世和英王理查一世都曾参与围城，这座港口成为十字军控制海岸的重要据点。',
        source: '耶鲁大学出版社 · 阿卡之围', sourceUrl: 'https://yalebooks.yale.edu/2020/04/14/the-siege-of-acre/',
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
        id: 'athens-syracuse-defeat', year: -413, phase: '转折', place: '叙拉古一带', area: 'europe', location: [15.28, 37.04],
        title: '雅典的西西里远征失败',
        detail: '雅典围攻叙拉古的远征军溃败，大批人员被俘。雅典损失船只和人力，西西里的战事也改变了爱琴海两大同盟的实力对比。',
        source: '利维乌斯古代史资料库 · 西西里远征', sourceUrl: 'https://www.livius.org/articles/concept/peloponnesian-war/sicilian-expedition/',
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
];
