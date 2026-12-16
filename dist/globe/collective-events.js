// Use Gregorian years for the map. The last month of Guangxu 14 extends
// into January 1889. The flood markers indicate the approximate location
// of the reach west of Shiqiao.
window.ATLAS_COLLECTIVE_EVENTS = [
  {
    id:'zhengzhou-yellow-river-breach', name:'郑州黄河决口与堵口', scope:'huaxia', nodes:[
      {
        id:'zhengzhou-breach-1887', year:1887, location:[113.77,34.90],
        place:'郑州下汛十堡', area:'china',
        title:'黄河在郑州下汛十堡决口',
        detail:'黄河在今郑州花园口镇石桥村西一带决口。洪水淹及中牟、开封、尉氏等十五个州县。清廷随后组织大规模堵口，史称“郑州大工”。',
        source:'中国水利报 · 砖石坝上的治河“密码”',
        sourceUrl:'https://www.chinawater.com.cn/wh/202410/t20241023_1057770.html'
      },
      {
        id:'zhengzhou-repairs-1888', year:1888, location:[113.77,34.90],
        place:'郑州下汛十堡', area:'china',
        title:'郑州堵口工程再遭冲刷',
        detail:'六月，河水冲坏了已经修成的部分工程。自上一年秋天延续至今的决口仍未堵住。',
        source:'深圳市盐田区档案与史志信息网 · 黄河决口',
        sourceUrl:'https://www.yantian.gov.cn/ytdayszxxw/lsjt/content/post_11735063.html'
      },
      {
        id:'zhengzhou-closure-1889', year:1889, location:[113.77,34.90],
        place:'郑州下汛十堡', area:'china',
        title:'郑州黄河决口合龙',
        detail:'一月，河工终于封住了黄河决口。从决堤到合龙，历时一年多。',
        source:'深圳市盐田区档案与史志信息网 · 黄河决口',
        sourceUrl:'https://www.yantian.gov.cn/ytdayszxxw/lsjt/content/post_11735063.html'
      }
    ]
  },
  {
    id:'tambora-eruption', name:'坦博拉火山喷发', scope:'world', nodes:[
      {
        id:'tambora-eruption-1815', year:1815, location:[118,-8.25],
        place:'松巴哇岛 · 坦博拉火山', area:'eastasia',
        title:'坦博拉火山大规模喷发',
        detail:'四月，今印度尼西亚松巴哇岛北部的坦博拉火山猛烈喷发。火山碎屑流直抵海岸，降灰摧毁农田，山顶留下宽约六公里的破火山口。',
        source:'史密森学会全球火山计划 · 坦博拉',
        sourceUrl:'https://volcano.si.edu/volcano.cfm?vn=264040'
      },
      {
        id:'tambora-geneva-1816',year:1816,location:[6.14,46.2],place:'日内瓦',area:'europe',
        title:'日内瓦记录下“无夏之年”',
        detail:'坦博拉喷发后，进入平流层的硫酸盐气溶胶削弱了抵达地面的阳光。次年夏天，中欧异常寒冷，瑞士的雨天格外多。日内瓦的观测记录留下了这段变化。喷发是影响当年气候的因素之一。',
        source:'伯尔尼大学 · 坦博拉与中欧的无夏之年',
        sourceUrl:'https://www.geography.unibe.ch/unibe/portal/fak_naturwis/e_geowiss/c_igeogr/content/e39624/e39625/e39626/e426207/e431531/tambora_e_webA4_eng.pdf#page=21'
      },
      {
        id:'tambora-albany-1816',year:1816,location:[-73.76,42.65],place:'纽约州 · 奥尔巴尼',area:'northamerica',
        title:'大西洋彼岸也出现六月飞雪',
        detail:'同一个夏天，奥尔巴尼在六月初飘下雪花。附近的新英格兰西部高地从六月到八月接连出现严重霜冻，农作物在本该生长的季节被冻死。',
        source:'美国国家气象局奥尔巴尼站 · 火山对全球气候的影响',
        sourceUrl:'https://www.weather.gov/media/aly/stormbuster/Winter1516SB.pdf'
      }
    ]
  },
  {
    id:'india-uprising', name:'1857 年印度起义', scope:'world', nodes:[
      {
        id:'meerut-uprising-1857', year:1857, location:[77.71,29.00],
        place:'密拉特', area:'southasia',
        title:'密拉特民众加入反抗英国统治的起义',
        detail:'五月十日，密拉特的印度士兵起事，当地居民也加入其中。起义随后扩展到印度北部和中部。各地有自己的带头人，彼此也有联系，现有史料难以证明起事前已有统一指挥各地的组织。',
        source:'英迪拉·甘地国立开放大学 · 《印度民族运动》第五单元',
        sourceUrl:'https://egyankosh.ac.in/bitstream/123456789/106100/1/Unit-5.pdf#page=7'
      },
      {
        id:'delhi-uprising-1857',year:1857,location:[77.23,28.66],place:'德里',area:'southasia',
        title:'起义扩展到德里',
        detail:'密拉特的起义者抵达德里，寻求莫卧儿皇帝巴哈杜尔·沙二世的支持。德里成为起义中心之一。九月，英军重新占领德里，其他地区的反抗仍在继续。',
        source:'英国国家陆军博物馆 · 印度起义各地的进程',
        sourceUrl:'https://www.nam.ac.uk/explore/decisive-events-indian-mutiny'
      },
      {
        id:'gwalior-uprising-1858',year:1858,location:[78.17,26.23],place:'瓜廖尔',area:'southasia',
        title:'起义者在瓜廖尔失利',
        detail:'六月，起义者短暂控制了瓜廖尔，随后被英军击败。大规模起义走向尾声，局部抵抗仍在延续。英国王室同年接管了东印度公司在印度的统治权。',
        source:'英国国家陆军博物馆 · 印度起义各地的进程',
        sourceUrl:'https://www.nam.ac.uk/explore/decisive-events-indian-mutiny'
      }
    ]
  }
];

(() => {
  'use strict';
  // A two-column row points at an existing chronicle by title and supplies
  // its local place label. Preserve both its node ID and old directory URL.
  // Other rows give a stable key, year, place, longitude, latitude, map area,
  // heading, account, optional source index and optional approximate flag.
  function route(key, name, scope, citations, stops) {
    const reused = stops.find(row => row.length === 2);
    const id = reused ? 'event-' + reused[0] : key;
    const nodes = stops.map(row => {
      if (row.ref) return row; // Same occurrence as a stop in the biography channel.
      if (row.length === 2) {
        const [chronicleTitle, place] = row;
        return {id:'event-' + chronicleTitle, chronicleTitle, place};
      }
      const [stop, year, place, lon, lat, area, title, detail, citation = 0, approximate] = row;
      const [source, sourceUrl] = citations[citation];
      const node = {id:key + '-' + stop, year, location:[lon,lat], place, area, title, detail, source, sourceUrl};
      if (approximate) node.approximate = true;
      return node;
    });
    window.ATLAS_COLLECTIVE_EVENTS.push({id, name, scope, nodes});
  }

  route('via-appia', '阿庇亚大道通向亚得里亚海', 'world', [
    ['意大利文化部·阿庇亚大道','https://cultura.gov.it/appiaunesco']
  ], [
    ['罗马开始修建阿庇亚大道','罗马'],
    ['capua',-312,'卡普阿',14.25,41.08,'europe','首段大道以卡普阿为南端','道路取直，一路通向今天圣玛丽亚卡普阿韦泰雷一带。旅人由此转入意大利南部的道路网。'],
    ['benevento',-268,'贝内文托',14.78,41.13,'europe','道路越过坎帕尼亚平原','罗马在此建立殖民城后不久，大道延伸到城下。再往东，筑路者要穿越亚平宁山地。',0,true],
    ['brindisi',-240,'布林迪西',17.95,40.64,'europe','港口成为全线东端','大道经韦诺萨、塔兰托抵达亚得里亚海岸。来自罗马的旅客与货物可换船东行。',0,true]
  ]);

  route('sui-canal', '隋代大运河的开凿', 'huaxia', [
    ['江苏省广电局·大运河江苏段','https://jsgd.jiangsu.gov.cn/art/2026/7/13/art_91546_11803208.html'],
    ['中国全民阅读网·隋炀帝与大运河','https://www.nationalreading.gov.cn/tshzx/202405/t20240517_848523.html']
  ], [
    ['tongji',605,'洛阳',112.47,34.68,'china','通济渠连接洛水与黄河','工役从洛阳一带引谷水、洛水通黄河，另从黄河引水向东南接入淮河水系。',1],
    ['shanyang',605,'山阳',119.14,33.51,'china','山阳渎加宽加深','淮河南岸的旧河道得到疏浚，江淮间往来的船只可沿水道驶向江都。'],
    ['yongji',608,'涿郡蓟城',116.34,39.88,'china','永济渠向北通到涿郡','渠道利用沁水、淇水等河流，把黄河流域的船运接入海河水系。',1],
    ['jingkou',610,'京口',119.45,32.21,'china','长江南岸开修江南河','役夫从京口起疏浚江南水道，沿太湖东岸向南施工。',1],
    ['隋朝疏浚江南河至余杭','余杭']
  ]);

  route('quanzhou-port', '宋元泉州港的桥梁与航标', 'huaxia', [
    ['泉州市政府·洛阳桥','https://www.quanzhou.gov.cn/lyb/lswh/zdww/201609/t20160913_372301.htm'],
    ['泉州市政府·安平桥','https://www.quanzhou.gov.cn/zfb/xxgk/ztxxgk/ggwhty/whssml/202305/t20230516_2880599.htm'],
    ['泉州市政府·泉州湾航标六胜塔','https://www.quanzhou.gov.cn/gastronomy/ch/qzgk/syzc/202502/t20250211_3138502.htm']
  ], [
    ['luoyang',1053,'洛阳江口',118.68,24.96,'china','万安渡开建大石桥','这里原靠舟渡通行。工匠在潮水往复的江口架设石梁，让北来商旅能走陆路入城。'],
    ['北宋在泉州设市舶司','泉州城南'],
    ['anping',1152,'安海湾',118.44,24.7,'china','安平桥连接海湾两岸','商人、僧人和当地居民合力建成石桥，又把余款用于在桥头造塔，为安海港来船指路。',1],
    ['liusheng',1339,'石湖金钗山',118.69,24.81,'china','重修的六胜塔守望泉州湾','海商出资重建石塔。塔立在江海交汇处，和宝盖山上的万寿塔一起为进出港湾的船只导航。',2]
  ]);

  route('stockton-rail', '斯托克顿与达灵顿铁路的开通', 'world', [
    ['英格兰历史遗产委员会·斯托克顿与达灵顿铁路','https://historicengland.org.uk/whats-new/research/a-brief-overview-of-the-stockton-and-darlington-railway/']
  ], [
    ['act',1821,'伦敦',-0.125,51.5,'europe','议会通过铁路法案','矿区需要把煤送到蒂斯河。议会最初批准的方案打算沿轨道用马匹牵引货车。'],
    ['shildon',1825,'希尔登',-1.64,54.63,'europe','矿区坡道下接入平缓干线','货车沿坡道下到后来形成新希尔登镇的地方，从这里换由蒸汽机车牵引。'],
    ['斯托克顿与达灵顿铁路通车','达灵顿'],
    ['tees',1825,'斯托克顿',-1.31,54.56,'europe','铁路抵达蒂斯河码头','通车列车的终点在斯托克顿。煤车抵达河边后，货物可以转装到船上。']
  ]);

  route('influenza-1918', '1918年流感在美国的多地记录', 'world', [
    ['美国疾控中心·1918年流感时间表','https://archive.cdc.gov/www_cdc_gov/flu/pandemic-resources/1918-commemoration/pandemic-timeline-1918.htm']
  ], [
    ['美国堪萨斯军营记录到流感大流行早期疫情','堪萨斯州芬斯顿营'],
    ['devens',1918,'马萨诸塞州德文斯营',-71.61,42.54,'northamerica','九月波士顿周边疫情加剧','德文斯营和波士顿港区相继报告大批病例，秋季一波流感迅速影响美国东北部。'],
    ['philly',1918,'费城',-75.16,39.95,'northamerica','十月费城公共服务不堪重负','短时间内的死亡人数超过当地处理能力，许多家庭等了一周以上才能安葬亲人。'],
    ['sf',1918,'旧金山',-122.42,37.78,'northamerica','西海岸城市采取公共卫生措施','旧金山卫生部门要求面向公众服务的人员佩戴口罩。各地记录反映同一轮疫情，不能据此断定传染路径。']
  ]);

  route('ibrd', '布雷顿森林会议与世界银行开业', 'world', [
    ['世界银行档案·早期大事记','https://documents1.worldbank.org/curated/en/370191468914668853/pdf/International-Bank-notes.pdf#page=26'],
    ['世界银行档案·首笔贷款','https://www.worldbank.org/en/archive/history/exhibits/Digitized-Records-World-Bank-First-Loan']
  ], [
    ['布雷顿森林会议议定战后金融制度','布雷顿森林'],
    ['sign',1945,'华盛顿',-77.04,38.9,'northamerica','二十八国签署建行协定','十二月，二十八国政府代表在华盛顿签字，国际复兴开发银行有了正式的组织依据。'],
    ['board',1946,'萨凡纳',-81.09,32.08,'northamerica','首届理事会举行','三月，成员国代表在美国佐治亚州开会，选出首届执行董事会。'],
    ['open',1946,'华盛顿',-77.04,38.9,'northamerica','银行正式开业','执行董事五月在华盛顿举行首次会议。六月二十五日，银行开始营业。'],
    ['france',1947,'法国巴黎',2.35,48.86,'europe','首笔贷款用于法国重建','法国获得两亿五千万美元的重建贷款。地图标出借款方所在地，资金用于恢复工业和基础设施。',1]
  ]);

  route('un-charter', '联合国从筹备到签署宪章', 'world', [
    ['联合国·宪章筹备史','https://www.un.org/en/about-us/history-of-the-un/preparatory-years']
  ], [
    ['london',1941,'伦敦圣詹姆斯宫',-0.137,51.505,'europe','多国代表发表圣詹姆斯宫宣言','六月，与会代表提出共同努力，在战后建立持久和平。'],
    ['washington',1942,'华盛顿',-77.037,38.898,'northamerica','二十六国签署《联合国家宣言》','一月一日，签署国确认共同目标。“联合国家”这一称谓由此进入正式外交文件。'],
    ['oaks',1944,'敦巴顿橡树园',-77.063,38.913,'northamerica','会谈勾画国际组织架构','在华盛顿分阶段举行的会谈中，中、美、英、苏四国代表讨论新组织的宗旨与机构。'],
    ['《联合国宪章》在旧金山签署','旧金山']
  ]);

  route('web-early', '万维网从实验室走向公众', 'world', [
    ['欧洲核子研究中心·万维网简史','https://home.cern/science/computing/the-birth-of-the-web/short-history-web/'],
    ['万维网联盟·历届国际会议','https://www.w3.org/Conferences/WWW5/fich_html/overview.html']
  ], [
    ['slac',1991,'斯坦福直线加速器中心',-122.205,37.418,'northamerica','美国首台网站服务器上线','十二月，加州的粒子物理实验室开设网站，研究者可以从网上检索文献资料。'],
    ['mosaic',1993,'伊利诺伊大学厄巴纳校区',-88.225,40.11,'northamerica','图形浏览器让网页更易浏览','伊利诺伊大学的团队年初推出Mosaic浏览器早期版本，后来又支持多种桌面系统。'],
    ['欧洲核子研究中心开放万维网软件','欧洲核子研究中心'],
    ['conference',1994,'欧洲核子研究中心',6.055,46.233,'europe','首届万维网国际会议召开','来自各地的开发者在欧洲核子研究中心会面，讨论迅速扩大的万维网将如何发展。'],
    ['chicago',1994,'芝加哥',-87.63,41.88,'northamerica','第二届万维网会议移师北美','十月，第二届万维网国际会议在芝加哥举行。首届会议后不到半年，开发者和用户又在大西洋另一岸会合。',1]
  ]);

  route('siku', '《四库全书》的编纂与北四阁收藏', 'huaxia', [
    ['国务院新闻办·四库全书','https://english.scio.gov.cn/featured/chinakeywords/2024-08/30/content_117397333.htm'],
    ['甘肃省图书馆·四库全书缮写与收藏','https://www.gslib.com.cn/skjs/content_8699']
  ], [
    ['compile',1773,'北京',116.39,39.91,'china','朝廷组织编修《四库全书》','纂修人员从各地征集的书籍中校勘选录，抄写人员再分部缮写，整个工程前后持续十五年。'],
    ['首部《四库全书》缮成','北京文渊阁'],
    ['wensu',1782,'盛京文溯阁',123.455,41.796,'china','第二部全书缮成','这一年稍晚，第二部抄本完成。为它准备的藏书阁在今天沈阳故宫西侧。',1],
    ['wenyuan',1783,'圆明园文源阁',116.301,40.011,'china','第三部全书完成','这部书专供北京西北郊的圆明园收藏。园内文源阁与紫禁城内的文渊阁同音异字。',1],
    ['wenjin',1784,'热河文津阁',117.936,40.991,'china','第四部全书有了归宿','承德避暑山庄的文津阁收藏第四部抄本。紫禁城、盛京、圆明园和热河的藏书楼合称北四阁。',1]
  ]);

  route('may-fourth', '五四运动与拒签和约', 'huaxia', [
    ['共产党员网·五四运动的开端','https://www.12371.cn/2020/06/29/ARTI1593396212387282.shtml'],
    ['湖北省政府·党史百年天天读','https://jrb.hubei.gov.cn/bmdt/dsxxjy/sdttd/202105/t20210506_3518959.shtml']
  ], [
    ['paris',1919,'巴黎',2.35,48.86,'europe','巴黎和会引发山东权益争议','中国代表在和会上要求收回山东权益。和会决定将德国在山东的权益转交日本，消息传回国内。'],
    ['五四运动爆发','北京天安门'],
    ['shanghai',1919,'上海',121.48,31.24,'china','上海工人罢工声援学生','六月五日起，上海工人陆续停工，数日间参与者已达数万人，抗议从校园走向工厂。'],
    ['cabinet',1919,'北京',116.39,39.92,'china','北京政府免去相关官员职务','六月十日，面对各地持续抗议，北京政府免去曹汝霖、章宗祥、陆宗舆的职务。',1],
    ['treaty',1919,'凡尔赛宫',2.12,48.805,'europe','中国代表团没有出席签字仪式','六月二十八日，对德和约在凡尔赛宫签署。因山东问题未获解决，中国代表团拒绝签字。',1]
  ]);

  route('european-plague', '黑死病在欧洲港口的记录', 'world', [
    ['密歇根大学出版社·英格兰黑死病的年代记录','https://quod.lib.umich.edu/cgi/p/pod/dod-idx/black-death-bodies.pdf?c=frag%3Bidno%3D9772151.0006.001%3Bformat%3Dpdf#page=4'],
    ['卑尔根大学·卑尔根的历史','https://www.uib.no/en/rg/dice-lab/CDM/102316/useful-links']
  ], [
    ['黑死病传入西西里岛','西西里岛墨西拿'],
    ['dorset',1348,'英格兰南岸梅尔科姆一带',-2.45,50.61,'europe','英格兰南部港口出现疫情','夏天，南部港口陆续报告瘟疫。梅尔科姆、南安普敦和布里斯托尔都有早期记载，哪一处最早仍有争议。'],
    ['london',1348,'伦敦',-0.09,51.514,'europe','伦敦的编年史留下疫病记录','一位伦敦书记员把疫情到来的时间记在十一月初。次年春季是当地受影响最重的时期。'],
    ['bergen',1349,'卑尔根',5.32,60.39,'europe','挪威西海岸港口遭遇黑死病','卑尔根的记载把这次疫情与来自英格兰的商船联系起来。北海港口间繁忙的贸易成了风险来源之一。',1]
  ]);

  route('suez-works', '苏伊士运河贯通两海', 'world', [
    ['苏伊士运河管理局·开凿与通航','https://www.suezcanal.gov.eg/English/About/SuezCanal/Pages/CanalHistory.aspx']
  ], [
    ['start',1859,'塞得港',32.3,31.26,'africa','工程从地中海岸动工','四月二十五日，工人在今天塞得港一带破土。这里后来成为运河的北端港口。'],
    ['timsah',1862,'提姆萨湖',32.32,30.58,'africa','运河水进入沙丘间的洼地','十一月十八日，水流进入提姆萨湖盆。这里位于地中海与红海之间，后来成为运河中段的停泊地。'],
    ['join',1869,'苦湖一带',32.5,30.3,'africa','两海水系在运河中段相接','八月十八日，来自南北两端的水流终于相遇。跨越地峡的水路经过十年施工连成一线。'],
    ['苏伊士运河通航','塞得港']
  ]);

  route('smallpox-end', '全球消灭天花的最后阶段', 'world', [
    ['世界卫生组织东南亚馆藏·印度消灭天花年表','https://imsear.searo.who.int/server/api/core/bitstreams/bffcbe78-4610-45d2-8eda-a31335ea571d/content#page=9'],
    ['世界卫生组织·消灭天花四十周年','https://www.who.int/news-room/events/detail/2020/05/08/default-calendar/commemorating-the-40th-anniversary-of-smallpox-eradication'],
    ['世界卫生组织·天花问答','https://www.who.int/news-room/questions-and-answers/item/smallpox']
  ], [
    ['katihar',1975,'印度比哈尔邦卡蒂哈尔一带',87.57,25.54,'southasia','印度记录最后一例本土天花','五月十七日，比哈尔邦卡蒂哈尔县报告印度最后一例本地感染病例，此后仍有输入病例。'],
    ['merka',1977,'索马里梅尔卡',44.77,1.72,'africa','最后一例自然感染在索马里确诊','十月，梅尔卡记录到最后一例自然感染的天花。卫生人员此后继续在各地搜索病例。',1],
    ['birmingham',1978,'伯明翰',-1.93,52.45,'europe','英国出现实验室相关病例','伯明翰发生一起实验室事故相关感染。这起病例与前一年所说的最后一次自然传播分开记录。',2],
    ['世界卫生大会宣布全球消灭天花','日内瓦']
  ]);

  route('palace-south', '故宫文物南迁', 'huaxia', [
    ['故宫博物院·故宫文物南迁史料馆','https://www.dpm.org.cn/topic/move_south/index.html']
  ], [
    ['beiping',1933,'北平故宫',116.397,39.916,'china','首批文物装箱启运','二月初，工作人员连夜将装好的木箱送上火车。到五月，故宫先后运出一万三千余箱文物。'],
    ['zhengzhou',1933,'郑州车站',113.655,34.746,'china','运宝专列由南行改为东行','火车沿平汉铁路抵达郑州，换入陇海铁路。大批木箱随车向东穿过河南平原。'],
    ['xuzhou',1933,'徐州车站',117.204,34.268,'china','文物在徐州转入津浦线','铁路在这里再次交汇。护送人员随车折向南方，向长江北岸驶去。'],
    ['pukou',1933,'南京浦口码头',118.726,32.103,'china','木箱在长江边换船','抵达浦口后，工作人员逐箱卸车，把文物从码头运上轮船，水路接替了铁路。'],
    ['shanghai',1933,'上海',121.48,31.23,'china','五批文物转入上海库房','文物沿江运到上海。院方随后点查存沪文物，逐项登记并编印清册。'],
    ['nanjing',1936,'南京朝天宫',118.776,32.035,'china','新库房接收文物','八月，南京朝天宫的新库房落成。十二月，存沪文物再分五批乘专车运抵南京。']
  ]);

  route('university-trek', '西南联大师生徒步入滇', 'huaxia', [
    ['清华大学校史馆·长沙临大','https://xsg.tsinghua.edu.cn/info/1003/3700.htm'],
    ['湖南省文史研究馆·长沙临大','https://css.hunan.gov.cn/css/tslm/hxws/wssy/201404/wssw_5/201609/t20160905_3253308.html'],
    ['玉屏县政府·湘黔滇旅行团','https://www.yp.gov.cn/contents/2025/06/26/receive-7e0b2513-1158-49e3-8518-0e4a1421f0d5.html']
  ], [
    ['classes',1937,'长沙',112.99,28.2,'china','三校合组的临时大学开课','北大、清华和南开迁来的师生在长沙开始上课。这所临时大学后来成为西南联大。'],
    ['start',1938,'长沙韭菜园',112.99,28.195,'china','湘黔滇旅行团出发','师生分三路迁往昆明。其中两百余人组成旅行团，准备边走边进行社会调查。',1],
    ['changde',1938,'常德',111.69,29.03,'china','师生下船改走陆路','从长沙出发的队伍坐船抵达常德，此后主要靠双脚翻越湘西山地。',1],
    ['huayuan',1938,'花垣',109.48,28.58,'china','穿过湘西山区','队伍经古丈走到花垣，逐渐离开湖南。沿途村镇也是师生观察地方社会的课堂。',1],
    ['guiyang',1938,'贵阳',106.71,26.58,'china','旅行团参观当地学校和工厂','师生在贵阳参访文化机构，了解贵州的教育与工业，随后继续向西行进。',2],
    ['zhanyi',1938,'沾益',103.82,25.6,'china','队伍进入云南高原','经黄果树一带西行后，旅行团来到滇东的沾益，离终点昆明只剩最后一段路。',1],
    ['kunming',1938,'昆明',102.71,25.05,'china','旅行团交回点名册','四月二十八日，旅行团向校方交回点名册。长途行走结束，三校师生在昆明继续办学。',2]
  ]);

  route('jingzhang-rail', '京张铁路穿过关沟', 'huaxia', [
    ['北京市文物局·京张铁路的保护与利用','https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10820323/2020062317260597984.pdf#page=77']
  ], [
    {ref:'zhan-tianyou-railway'},
    ['nankou',1906,'南口',116.13,40.24,'china','平原段修到山脚','丰台至南口的第一段完工。再往前，修路工人要在狭窄的关沟里为铁路争取坡度。'],
    ['badaling',1908,'八达岭',116.01,40.36,'china','关沟山地段完工','第二段穿过山地。青龙桥附近的线路折成“人”字，列车换向后继续爬坡。'],
    {ref:'zhan-tianyou-zhangjiakou'}
  ]);

  route('sanxingdui-digs', '广汉三星堆遗址的发现与发掘', 'huaxia', [
    ['三门峡市纪委监委·三星堆的文化瑰宝','https://www.smxlz.gov.cn/sitesources/nysjwjw/page_pc/ywyl/articleb4f3b77ba00a4cc6bffe2cb326e07091.html'],
    ['中央纪委国家监委·三代考古人讲述三星堆','https://v.ccdi.gov.cn/2021/04/10/VIDEiM0cdTrVDoBdk9WgV5ut210410.shtml'],
    ['四川互联网联合辟谣平台·三星堆考古问答','https://jubao.xzdw.gov.cn/zxdt/202312/t20231225_429262.html']
  ], [
    ['jade',1929,'广汉燕家院子一带',104.214,31,'china','农家院落旁发现玉石器坑','一批圭、璋、璧、琮等器物从地下出土。成都平原上这处遗址逐渐引起学界注意。'],
    ['survey',1934,'广汉燕家院子一带',104.214,31,'china','博物馆组织首次科学发掘','华西协合大学古物博物馆的队伍来到当地，找到了此前出土玉器的原坑。',1],
    ['one',1986,'三星堆遗址',104.219,30.994,'china','一号坑出现金面罩与青铜人头像','七月到八月，考古队清理出四百多件遗物。青铜、黄金与玉器出现在同一处埋藏中。',2],
    ['two',1986,'三星堆遗址',104.219,30.994,'china','二号坑带来大型青铜器','八月十六日，考古人员又发现一座坑。此后出土的青铜大立人像与神树展示了古蜀铸造技艺。',2],
    ['museum',1997,'广汉三星堆博物馆',104.229,31.002,'china','遗址旁的博物馆开放','十月，三星堆博物馆开馆。经过清理、拼合和修复的器物开始集中向公众展示。',2]
  ]);

  route('lintong-excavations', '临潼秦陵考古与遗址开放', 'huaxia', [
    ['陕西省地方志办公室·陕西帝王陵墓志','https://dfz.shaanxi.gov.cn/zslm/fzzlk/dqcs/201803/P020250630548327427771.pdf#page=150'],
    ['深圳市盐田区档案与史志信息网·临潼考古发现','https://www.yantian.gov.cn/ytdayszxxw/lsjt/content/post_11737255.html'],
    ['湖南省应急管理厅·秦陵考古','https://yjt.hunan.gov.cn/yjt/tszt/fdbnl/202107/t20210715_19932184.html']
  ], [
    ['well',1974,'临潼西杨村',109.273,34.385,'china','村民打井发现陶俑残片','三月，村民在秦陵东侧打井时挖出陶俑残片。考古队随后进场勘探，逐步查明一号坑的范围。',1],
    ['pits',1976,'秦陵东侧俑坑',109.273,34.386,'china','又发现两座陪葬坑','五月至六月，考古人员在一号坑附近接连发现二号坑和三号坑，遗址范围随之扩大。',2],
    ['hall',1979,'秦陵一号坑',109.273,34.385,'china','遗址博物馆开馆','十月一日，建在遗址上的博物馆向公众开放，游客可以在馆内直接看到一号坑的发掘面。'],
    ['chariots',1980,'秦陵封土西侧',109.252,34.381,'china','两乘铜车马重见天日','年底，考古人员在秦陵西侧发掘出两乘铜车马，车盖、车厢和马匹都由精细的部件组成。',2],
    ['second',1994,'秦陵二号坑',109.273,34.386,'china','二号坑向公众开放','继一号坑和三号坑之后，二号坑与秦始皇陵陈列厅也开始接待参观者。']
  ]);

  route('shenzhen-zone', '深圳经济特区的早期建设', 'huaxia', [
    ['深圳市前海管理局·蛇口工业区','https://qh.sz.gov.cn/sygnan/qhzx/dtzx/content/post_10925683.html'],
    ['深圳市地名词典·南山','https://pnr.sz.gov.cn/attachment/1/1560/1560170/10537367.pdf#page=40'],
    ['深圳市地名志·国贸大厦','https://pnr.sz.gov.cn/attachment/1/1285/1285348/10537364.pdf#page=172'],
    ['深圳市政府·土地使用权首次公开拍卖','https://www.sz.gov.cn/szstory/202301/content/post_10371168.html']
  ], [
    ['shekou',1979,'蛇口',113.91,22.48,'china','蛇口工业区动工','七月八日，工业区基础工程开工。施工队在海边平整土地，建设供水、供电与交通设施。'],
    ['zone',1980,'深圳',114.1,22.54,'china','深圳经济特区设立','八月，深圳经济特区设立。蛇口、南头等地都在当时的特区范围内。',1],
    ['works',1981,'蛇口',113.91,22.48,'china','工业区基础设施初具规模','蛇口完成早期土地平整和水、电、车、船、电讯五项配套工程，企业有了设厂条件。'],
    ['tower',1984,'罗湖国贸大厦',114.119,22.539,'china','国贸大厦封顶','九月四日，大厦主体封顶。施工队一度用三天建成一层楼，工地进度成为当时城市建设的缩影。',2],
    ['land',1987,'深圳水库附近',114.15,22.57,'china','住宅用地使用权公开拍卖','十二月一日，四十多家企业报名竞拍。成交的是水库旁一幅住宅用地五十年的使用权。',3]
  ]);

  route('yuan-canal', '元代京杭运河改道直抵大都', 'huaxia', [
    ['北京市园林绿化局·大运河的故事','https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/201803/t20180322_108156.shtml'],
    ['济宁市城乡水务局·泗河与运河','https://jnsl.jining.gov.cn/art/2025/4/28/art_108618_2707922.html']
  ], [
    ['jizhou',1281,'济州',116.59,35.41,'china','山东段开挖济州河','老运河向西绕行中原。元代从今天的济宁一带向北修新水道，给江南漕船缩短行程。'],
    ['huitong',1289,'临清',115.72,36.85,'china','会通河把山东南北两段接起','河工在东平和临清之间开渠，漕船经临清进入通往北方的水路。',1],
    ['tongzhou',1292,'通州',116.66,39.91,'china','开挖通惠河','大都以东，通州的码头承担大批粮食转运。新河引入昌平等地的水源，经城内向东接白河。'],
    ['dadu',1293,'大都积水潭',116.37,39.94,'china','漕船可以驶入大都','通惠河竣工后，从杭州来的漕船可沿水路直抵都城。京杭之间的运河走向由此大体确定。']
  ]);

  route('anyang-excavations', '安阳殷墟的考古发现', 'huaxia', [
    ['中央纪委国家监委·殷墟考古','https://www.ccdi.gov.cn/yaowenn/202211/t20221113_230384_m.html'],
    ['河南省文旅资料·安阳殷墟发掘史','https://ytsc.rootinhenan.gov.cn/sitesources/ytsc/page_pc/hnly/xsgq/articlea75bcf027a674182ac7819b8dabbe9a0.html'],
    ['广州市纪委监委·甲骨文从这里走来','https://www.gzjjjc.gov.cn/ljgzw/ljjy/lswh/content/post_236609.html']
  ], [
    ['xiaotun',1928,'安阳小屯',114.318,36.122,'china','小屯开始科学发掘','考古队在洹河岸边展开有计划的田野发掘，甲骨出土的位置和地层成为研究晚商都城的线索。'],
    ['royal',1934,'侯家庄西北冈',114.315,36.139,'china','调查转向洹河北岸','十月，考古队在侯家庄西北冈等地发掘。北岸大型墓葬与南岸宫殿遗址逐渐连成一幅都城图景。',1],
    ['oracle',1936,'小屯东北地',114.322,36.127,'china','一个窖穴出土上万片甲骨','第十三次发掘中，考古队清理出编号为YH127的窖穴，所藏刻辞甲骨超过一万七千片。'],
    ['fuhao',1976,'殷墟宫殿宗庙区',114.318,36.124,'china','妇好墓在宫殿区内被发现','考古人员在宫殿宗庙区发现保存完整的墓葬，器物上的铭文为对读甲骨记录提供了新证据。',2]
  ]);

  route('tangshan-earthquake', '唐山大地震与异地救援', 'huaxia', [
    ['秦皇岛经开区应急管理局·破坏性地震目录','https://www.qetdz.gov.cn/PUBLIC/UploadsSubsite/628dc2d6a36f7.pdf#page=34'],
    ['吉林省地震局·列车医疗队员回忆救援','https://dzj.jl.gov.cn/ztzl/tsdzjnzt/jstsdzgs/201807/t20180713_7228822.html']
  ], [
    ['main',1976,'唐山丰南一带',118.2,39.6,'china','凌晨强震袭击唐山','七月二十八日凌晨三时四十二分，唐山、丰南一带发生强烈地震。城市房屋和公共设施大面积损毁。',1],
    ['luan',1976,'滦县',118.7,39.9,'china','滦县又发生强震','同一天，唐山东北方向的滦县出现强烈余震。地方地震目录将这次地震单独列为一次破坏性地震。'],
    ['medical',1976,'青岛',120.32,36.07,'china','青岛医护人员加入列车医疗队','当地另调八十一名医务人员组成三支列车医疗队。八月二日至十三日，他们承担了八趟专列的伤员护送任务。',1],
    ['ninghe',1976,'天津宁河以西',117.5,39.33,'china','宁河一带再受震动','十一月十五日，宁河以西发生强余震，震中位于七月主震的西南方。唐山周边的震情延续了数月。']
  ]);

  route('daqing-oil', '大庆油田的发现与建设', 'huaxia', [
    ['黑龙江省文旅厅·大庆早期油井遗址','https://wlt.hlj.gov.cn/wlt/c114169/202512/c00_31898029.shtml'],
    ['湖南省交通运输厅·石油工人的回忆','https://jtt.hunan.gov.cn/jtt/jjzdgz/xxds/dsgs/202104/t20210402_15609202.html'],
    ['河北省纪委监委·大庆油田建设','https://www.hebcdi.gov.cn/2021-05/20/content_8516666.htm'],
    ['中央纪委国家监委·大庆石油工业史','https://www.ccdi.gov.cn/yaowen/202108/t20210825_248859.html']
  ], [
    ['songji',1959,'高台子镇西南',124.84,45.87,'china','松基三井发现工业油流','九月，勘探队在松辽盆地北部发现具有开采价值的油流。井址在今天大庆市大同区境内。'],
    ['yumen',1960,'甘肃玉门老市区',97.57,39.82,'china','西北石油工人乘火车东行','三月十五日，玉门一支钻井队带着建设新油田的任务出发。跨越大半个中国的火车旅途持续了十天。',1],
    ['sa',1960,'大庆红岗区',124.89,46.4,'china','新到的钻井队完成第一口井','四月，工人在萨55井连续工作，五天多就钻到约一千二百米的设计深度。'],
    ['report',1963,'北京',116.39,39.9,'china','大庆的产量改变全国石油供应','十二月，全国人大会议上公布了供应变化。随着大庆油田建成，国内石油需求已能基本自给。',2],
    ['field',1976,'大庆油田',124.91,46.58,'china','油田年产原油达到五千万吨','油田从早期几口探井扩大到成片开采。此后多年，年产量一直保持在这一水平。',3]
  ]);

  route('pyramid-building', '尼罗河西岸的早期金字塔工程', 'world', [
    ['大都会艺术博物馆·埃及古王国时期','https://www.metmuseum.org/fr/essays/egypt-in-the-old-kingdom-ca-2649-2150-b-c'],
    ['埃及旅游与文物部·红色金字塔','https://egymonuments.gov.eg/en/monuments/the-red-pyramid/'],
    ['埃及旅游与文物部·古王国','https://egymonuments.gov.eg/en/historical-periods/old-kingdom']
  ], [
    ['step',-2640,'萨卡拉',31.217,29.871,'nile','阶梯形石塔出现在萨卡拉','第三王朝的工匠把层层收小的建筑叠在一起，在陵园中心造出阶梯形金字塔。年代按王朝年表约计。',0,true],
    ['bent',-2565,'代赫舒尔南部',31.209,29.791,'nile','金字塔外坡在中途变缓','第四王朝早期，工程向平整斜面的塔身过渡。曲折金字塔的上下两段至今保留着不同坡度。',2,true],
    ['red',-2555,'代赫舒尔北部',31.207,29.808,'nile','红色金字塔形成平直轮廓','在曲折金字塔以北，石工采用较缓而一致的坡度。外层石材脱落后，内部偏红的石灰岩显露出来。',1,true],
    ['giza',-2540,'吉萨高原',31.134,29.979,'nile','大型石造陵园移向吉萨','在吉萨，工匠把巨型金字塔与周围的神庙、道路和墓地结合起来。各处营建的具体起止年难以确定。',0,true]
  ]);

  route('shinkansen-west', '东海道与山阳新干线接通九州', 'world', [
    ['东日本铁道文化财团·新干线历年营业里程','https://www.ejrcf.or.jp/jrtr/jrtr03/pdf/f62_reference.pdf#page=1']
  ], [
    ['tokyo',1964,'东京站',139.767,35.681,'eastasia','东海道新干线从东京开出','十月，东京至新大阪的高速铁路投入运营。太平洋沿岸城市间的旅客有了新的出行选择。'],
    ['osaka',1964,'新大阪站',135.5,34.733,'eastasia','新大阪成为西端终点','新线把东京和大阪连接起来。从关东向西旅行，最初只能乘新干线到这里。'],
    ['okayama',1972,'冈山站',133.918,34.666,'eastasia','山阳新干线通到冈山','三月，新大阪至冈山段开通。高速铁路由关西继续向濑户内海沿岸延伸。'],
    ['hakata',1975,'博多站',130.421,33.59,'eastasia','九州接入高速客运网','三月，冈山至博多段开通。旅客现在可以沿相连的两条新干线从东京直达九州北部。']
  ]);

  route('transcontinental-rail', '美国第一条横贯大陆铁路接轨', 'world', [
    ['美国国家公园管理局·普罗蒙托里山口铁路大事记','https://irma.nps.gov/DataStore/FileSource/Get/2196908?filename=CulturalResourcesManagement_2005_PromontorySummitMay10%2C1869.pdf#page=9'],
    ['美国国家公园管理局·太平洋铁路年表','https://www.nps.gov/parkhistory/online_books/gosp1/promontory_summit.pdf#page=9']
  ], [
    ['sacramento',1863,'萨克拉门托',-121.504,38.584,'northamerica','太平洋沿岸一端破土','一月八日，中央太平洋铁路在加州举行开工仪式。建设者要从河谷向东越过内华达山脉。'],
    ['omaha',1863,'奥马哈',-95.934,41.259,'northamerica','密苏里河西岸开始建设','十二月二日，联合太平洋铁路在内布拉斯加开工。两家铁路公司从相距遥远的工地相向铺轨。'],
    ['laramie',1868,'拉勒米',-105.596,41.312,'northamerica','西进的铁轨越过高原','五月九日，联合太平洋铁路铺到怀俄明的拉勒米。沿铁路形成的新城开始承担运输服务。'],
    ['promontory',1869,'犹他普罗蒙托里山口',-112.55,41.618,'northamerica','两支筑路队在大盐湖北侧会合','五月十日，东西两段铁轨在这里接通。美国西部的长途陆路运输由此发生变化。',1]
  ]);

  route('pacific-tsunami-1960', '太平洋两岸的智利大海啸', 'world', [
    ['美国地质调查局·1960年太平洋海啸','https://www.usgs.gov/media/images/crescent-city-1960'],
    ['美国地质调查局·智利、夏威夷与日本的海啸记录','https://pubs.usgs.gov/circ/c1187/'],
    ['美国国家海洋和大气管理局·智利海啸传播史','https://sos.noaa.gov/catalog/datasets/tsunami-historical-series-chile-1960/']
  ], [
    ['chile',1960,'智利南部近海',-73.4,-38.2,'southamerica','大地震在智利沿岸引发海啸','五月二十二日，智利南部发生强震。海啸先冲击近岸，波浪也向整个太平洋扩散。',2],
    ['california',1960,'加州新月城',-124.19,41.75,'northamerica','加利福尼亚北岸观测到海啸','波浪远渡重洋抵达北美西岸。新月城港留下了同一场地震引起的海面变化记录。'],
    ['hilo',1960,'夏威夷希洛',-155.08,19.73,'oceania','希洛湾的后续波浪造成严重破坏','海啸经过近十五个小时抵达夏威夷。希洛湾多次受到冲击，当地有六十一人遇难。',1],
    ['onagawa',1960,'宫城县女川町',141.44,38.445,'eastasia','日本东北海岸出现异常涨落','日本时间二十四日，智利海啸抵达三陆海岸。女川町居民向高处转移，镇上没有人员遇难。',1]
  ]);

  route('first-fleet', '英国第一舰队与澳洲流放移民', 'world', [
    ['新南威尔士州立图书馆·第一舰队航程','https://www2.sl.nsw.gov.au/archive/discover_collections/history_nation/terra_australis/firstfleet.html']
  ], [
    ['portsmouth',1787,'朴次茅斯',-1.108,50.798,'europe','十一艘船驶离英国','五月十三日，载有大批流放犯、船员和其他移民的船队从英国南岸起航，目的地在澳大利亚东岸。'],
    ['tenerife',1787,'特内里费岛',-16.25,28.47,'africa','船队停靠加那利群岛','第一段航程把船队带到非洲西北外海。特内里费是横渡大西洋以前的停靠点。'],
    ['rio',1787,'里约热内卢',-43.17,-22.9,'southamerica','越过赤道抵达巴西','船队向西南横渡大西洋，在里约热内卢港停留。下一段航程需要重新穿过南大西洋。'],
    ['cape',1787,'好望角一带',18.42,-33.91,'africa','绕向印度洋','船只在非洲南端停靠后，驶向遥远的澳洲。接下来是航程中漫长的连续海上生活。'],
    ['botany',1788,'博塔尼湾',151.2,-33.99,'oceania','船队先头抵达澳大利亚','一月十八日，第一批船只进入博塔尼湾。船队随后另找落脚地，殖民定居改变了当地原住民的生活。']
  ]);

  route('london-fire', '伦敦大火的四天', 'world', [
    ['伦敦消防队·1666年大火','https://www.london-fire.gov.uk/museum/london-fire-brigade-history-and-stories/fires-and-incidents-that-changed-history/the-great-fire-of-london/'],
    ['伦敦博物馆·大火与城市图景','https://www.londonmuseum.org.uk/collections/v/object-102110/the-great-fire-of-london-1666/']
  ], [
    ['oven',1666,'布丁巷',-0.085,51.51,'europe','面包店起火','九月二日星期日清晨，布丁巷一家面包店起火。街巷狭窄，木屋彼此紧挨，火势很快扩大。'],
    ['river',1666,'泰晤士河北岸',-0.086,51.508,'europe','火势沿街道逼近河岸','火沿街巷向下蔓延。伦敦桥此前一场火灾留下的一段空隙，意外阻隔了大火向南岸延伸。'],
    ['newgate',1666,'纽盖特',-0.102,51.516,'europe','监狱里的囚犯被转移','星期二晚，火势已经逼近城西。纽盖特的囚犯被押往别处，城门一带的建筑相继被火吞没。',1],
    ['pauls',1666,'旧圣保罗大教堂',-0.098,51.514,'europe','大教堂和成片街区被毁','石造的旧圣保罗大教堂也没能幸免。到九月五日风势减弱，持续数日的大火才逐渐受到控制。']
  ]);

  route('pompeii-digs', '庞贝古城街区重现', 'world', [
    ['庞贝考古公园·古城发掘年表','https://pompeiisites.org/wp-content/uploads/ANTIQUARIUM_PRESS_kit_ENGLISH.pdf#page=15']
  ], [
    ['start',1748,'庞贝',14.486,40.751,'europe','庞贝正式开掘','赫库兰尼姆开始发掘十年后，那不勒斯王室又支持在庞贝开掘。被火山灰掩埋的古城逐渐显露。'],
    ['regions',1863,'庞贝古城',14.487,40.751,'europe','古城有了分区与门牌','发掘人员把城内划为若干区，再给街坊和出入口编号。公众开始购票参观遗址。'],
    ['street',1911,'丰裕街',14.491,40.751,'europe','沿主街展开系统清理','考古人员沿东西向的丰裕街逐段工作。此后十余年，他们还设法保留房屋上层，重现临街立面。'],
    ['villa',1930,'秘仪别墅',14.477,40.754,'europe','城外别墅完成全面发掘','经过两年清理，城西北的别墅显出完整格局。环绕房间的大片壁画保存了古罗马绘画的鲜活色彩。']
  ]);

  route('heritage-convention', '世界遗产名录的诞生', 'world', [
    ['联合国教科文组织·世界遗产简史','https://whc.unesco.org/documents/publi_infokit_en.pdf#page=8'],
    ['联合国教科文组织·世界遗产公约','https://www.unesco.org/en/legal-affairs/convention-concerning-protection-world-cultural-and-natural-heritage'],
    ['世界遗产委员会·第一届会议','https://whc.unesco.org/en/sessions/01COM/'],
    ['世界遗产委员会·第二届会议','https://whc.unesco.org/en/sessions/02COM']
  ], [
    ['stockholm',1972,'斯德哥尔摩',18.06,59.33,'europe','人类环境会议推动保护倡议','各国在斯德哥尔摩讨论人类环境。原本分别讨论的自然保护和文化遗产保护，逐步汇入同一份公约草案。'],
    ['paris',1972,'巴黎',2.306,48.85,'europe','大会通过世界遗产公约','十一月十六日，联合国教科文组织大会通过公约，确定各国共同保护重要文化和自然遗产的责任。',1],
    ['committee',1977,'巴黎',2.306,48.85,'europe','世界遗产委员会首次开会','公约生效后，委员会在巴黎举行第一届会议，着手安排遗产名录的建立和运作。',2],
    ['list',1978,'华盛顿',-77.04,38.9,'northamerica','首批十二处遗产入选','九月，委员会在华盛顿举行第二届会议。世界遗产名录由此有了第一批文化和自然遗产。',3]
  ]);

  route('nubia-rescue', '努比亚古迹的国际抢救工程', 'world', [
    ['联合国教科文组织·抢救努比亚古迹行动','https://whc.unesco.org/en/280/?id=172'],
    ['联合国教科文组织·努比亚保护工程年表','https://whc.unesco.org/document/6878#page=2']
  ], [
    ['appeal',1960,'巴黎',2.306,48.85,'europe','国际组织发出抢救呼吁','阿斯旺高坝蓄水将淹没一批沿河遗址。应埃及和苏丹请求，联合国教科文组织向各国发出呼吁。'],
    ['abu',1963,'阿布辛拜勒',31.625,22.337,'nile','岩窟神庙确定迁建方案','埃及决定将神庙分块切割后迁到高处。工程人员既要移动石块，也要保留原来的空间关系。',1],
    ['amada',1964,'阿马达',32.04,22.73,'nile','阿马达神庙开始迁移','工程队拆卸神庙前厅，带有浮雕的核心部分则尝试整体平移。这项工作持续到次年。',1],
    ['philae',1968,'菲莱岛',32.89,24.02,'nile','菲莱神庙群选定新址','埃及决定将菲莱岛上的古迹拆解，在附近另一座岛上重新建造。',1],
    ['island',1972,'阿吉勒基亚岛',32.885,24.026,'nile','新址开始整地','为容纳原岛的建筑，工人平整、扩展岛面，准备在新址恢复神庙间的相对位置。',1],
    ['restore',1977,'阿吉勒基亚岛',32.885,24.026,'nile','石构件开始在新岛复位','从菲莱岛运来的构件按记录重新组装，神庙群逐渐在水库中的新岛上恢复原貌。',1]
  ]);

  route('brasilia-capital', '巴西新都的建设与迁都', 'world', [
    ['巴西利亚联邦区政府·新都建设回顾','https://www.agenciabrasilia.df.gov.br/documents/d/codeplan/demografia_em_foco_7-evolucao_dos_movimentos_migratorios_para_o_distrito_federal-1959-2010#page=13'],
    ['巴西国家历史与艺术遗产研究所·巴西利亚建设年表','https://portal.iphan.gov.br/uploads/ckfinder/arquivos/Livro_GabrielEmBrasilia_aCidadeComAsas.pdf#page=115']
  ], [
    ['wood',1956,'卡特蒂尼奥',-47.986,-15.946,'southamerica','高原工地建起木制办公住所','建设者用木材赶建一座临时建筑，十一月对外启用。它见证了巴西从沿海向内陆迁都的开端。'],
    ['alvorada',1958,'黎明宫',-47.822,-15.792,'southamerica','新都的总统官邸启用','六月二十八日，黎明宫落成。正式迁都前，巴西利亚东部已出现一批永久建筑。',1],
    ['housing',1959,'南翼住宅区108街区',-47.898,-15.82,'southamerica','公寓楼开始交付','居民生活逐渐进入城市规划。从六月交付的首批公寓楼，可以看到大街区与集体住宅的布局。',1],
    ['plaza',1960,'三权广场',-47.861,-15.8,'southamerica','巴西正式迁都','四月二十一日，巴西利亚正式成为首都。行政、立法和司法机构在新都运作，里约热内卢交出首都职能。',1]
  ]);

  route('australian-gold', '澳大利亚东南部淘金潮', 'world', [
    ['澳大利亚国家博物馆·淘金潮的开端','https://digital-classroom.nma.gov.au/defining-moments/gold-rushes-begin'],
    ['澳大利亚国家博物馆·黄金的发现','https://digital-classroom.nma.gov.au/learning-modules/colonial-australia-defining-moments-1788-1900/15-discovery-gold-gold-fever'],
    ['澳大利亚国家博物馆·尤里卡围场','https://www.nma.gov.au/defining-moments/resources/eureka-stockade']
  ], [
    ['ophir',1851,'新南威尔士奥菲尔',149.24,-33.17,'oceania','探金者向巴瑟斯特附近聚集','金矿消息公开后，五月中旬已有约三百人来到奥菲尔。临时营地很快在溪谷形成。'],
    ['ballarat',1851,'维多利亚巴拉瑞特',143.87,-37.56,'oceania','淘金人转向维多利亚','巴拉瑞特传出发现黄金的消息，来自港口和乡镇的劳工涌入内陆河谷。',1],
    ['bendigo',1851,'本迪戈溪',144.28,-36.76,'oceania','更多金场相继出现','本迪戈溪及周边地区的发现，把淘金人群吸引到墨尔本以北。临时金场后来发展为城镇。',1],
    ['eureka',1854,'巴拉瑞特',143.88,-37.56,'oceania','矿工集会抗议采矿许可证制度','十一月底，矿工公开焚烧许可证，抗议征费和检查。许多人的诉求从矿场待遇扩大到政治代表权。',2]
  ]);

  route('freedom-rides', '美国南部自由乘车运动', 'world', [
    ['美国国家公园管理局·自由乘车运动问答','https://www.nps.gov/frri/faqs.htm'],
    ['美国国家公园管理局·自由乘车者纪念地','https://www.nps.gov/frri/learn/proclamation.htm'],
    ['美国国家公园管理局·蒙哥马利长途汽车站','https://npgallery.nps.gov/NRHP/GetAsset/NRHP/11000298_text#page=24']
  ], [
    ['dc',1961,'华盛顿',-77.02,38.9,'northamerica','不同肤色的乘客结伴出发','五月四日，志愿者从华盛顿搭乘长途客车南下，检验州际客运取消种族隔离的裁决是否落实。'],
    ['anniston',1961,'安尼斯顿',-85.83,33.66,'northamerica','一辆客车在阿拉巴马州遇袭','五月十四日，乘客在安尼斯顿受到暴力阻挠。原定前往新奥尔良的行程陷入危机。'],
    ['birmingham',1961,'伯明翰',-86.81,33.52,'northamerica','新志愿者赶来接续行程','另一辆车上的乘客也遭到袭击。学生志愿者来到伯明翰，决定把中断的乘车行动继续下去。',1],
    ['montgomery',1961,'蒙哥马利',-86.31,32.38,'northamerica','乘车者抵达州府','五月二十日，接力南下的乘车者抵达蒙哥马利。车站外发生的暴力事件引起全国关注。',1],
    ['jackson',1961,'杰克逊',-90.19,32.3,'northamerica','乘车者在密西西比州遭逮捕','五月二十四日，乘车者从蒙哥马利出发。抵达杰克逊后，他们试图使用按肤色分开的候车设施，遭到逮捕。',2]
  ]);

  route('early-olympics', '现代奥运会的最初四届', 'world', [
    ['奥运史数据库Olympedia·历届赛会','https://www.olympedia.org/editions'],
    ['奥运史数据库Olympedia·早期女运动员','https://www.olympedia.org/definitions/129'],
    ['奥运史数据库Olympedia·伦敦马拉松','https://www.olympedia.org/results/56369']
  ], [
    ['athens',1896,'雅典',23.74,37.969,'europe','首届现代奥运会开幕','四月，来自不同国家的运动员会聚雅典。现代奥运会由此开始定期在各地举办。'],
    ['paris',1900,'巴黎',2.35,48.86,'europe','女运动员首次正式参赛','巴黎的赛事同世界博览会交织在一起，赛程延续数月。网球、高尔夫球等项目中出现了女运动员。',1],
    ['stlouis',1904,'圣路易斯',-90.31,38.647,'northamerica','奥运会首次跨越大西洋','举办地首次移到北美。圣路易斯赛会还安排了女子射箭，女性参赛的项目仍很有限。',1],
    ['london',1908,'伦敦白城体育场',-0.226,51.514,'europe','一次马拉松留下经典赛程','伦敦奥运会的马拉松在白城体育场结束。全程四十二点一九五公里，后来成为马拉松的标准距离。',2]
  ]);

  route('panama-crossing', '巴拿马运河的开凿与通航', 'world', [
    ['巴拿马运河管理局·法国公司施工时期','https://pancanal.com/en/the-french-canal-construction/'],
    ['巴拿马运河管理局·船闸工程','https://pancanal.com/en/design-of-the-locks/'],
    ['巴拿马运河管理局·竣工与启用','https://pancanal.com/en/end-of-the-construction/']
  ], [
    ['city',1881,'巴拿马城',-79.535,8.956,'northamerica','法国公司在地峡组织施工','法国公司在巴拿马城设立工程总部。早期方案打算在两洋之间开一条与海面相平的水道。'],
    ['cut',1888,'库莱布拉山口',-79.654,9.048,'northamerica','工人在分水岭向下开挖','开凿山口是海平面方案的一大难题。施工记录显示，这一年开挖面下降了约六米。'],
    ['join',1913,'库莱布拉水道',-79.658,9.054,'northamerica','新方案下的挖掘工作面会合','工程改用船闸和人工湖连接两洋。五月二十日，从两头掘进的挖土机在水道底部会合。',1],
    ['gatun',1913,'加通船闸',-79.922,9.272,'northamerica','拖船首次通过加通船闸','九月二十六日，拖船“加通”号完成这座船闸的首次过闸试验，船只可以借水位升降越过地峡。',1],
    ['ancon',1914,'科隆港',-79.9,9.36,'northamerica','商船正式通过运河','八月十五日，“安孔”号从大西洋一侧启程，驶向太平洋。两洋之间的商船有了一条新航路。',2]
  ]);

  route('india-salt-protest', '印度食盐进军与反盐税运动', 'world', [
    ['甘地研究基金会·食盐进军路线图','https://www.mkgandhi.org/ebks/hindi/samrajya.pdf#page=32'],
    ['印度英迪拉·甘地国家艺术中心·一九三〇年大事记','https://ignca.gov.in/Asi_data/49036.pdf#page=346'],
    ['印度喀拉拉邦教育部门·反盐税运动','https://samagra.kite.kerala.gov.in/files/samagra-resource/uploads2/tbookscmq/eng/10/27/Social%20Science%20-%20Part-2_1760768692804_485187545.pdf#page=17']
  ], [
    {ref:'gandhi-ahmedabad'},
    ['anand',1930,'阿南德',72.93,22.56,'southasia','步行队伍穿过古吉拉特乡镇','三月，队伍经纳迪亚德走到阿南德。行程穿过一座座乡镇，把日常买盐要缴的税带进沿途的公共讨论。'],
    ['navsari',1930,'纳夫萨里',72.93,20.95,'southasia','临近海边举行公众集会','四月三日，行进队伍抵达纳夫萨里。当地居民在集会上听取了接下来向海岸行进的主张。',1],
    {ref:'salt-march'},
    ['dharasana',1930,'达拉萨纳一带',72.92,20.685,'southasia','反盐税运动延伸到盐场','五月二十一日，约两千名抗议者来到古吉拉特沿海的达拉萨纳盐场，继续以集体行动反对殖民政府的食盐管制。',2]
  ]);
})();
