// 补充战事之间的局势，两个年份端点都包含在内。坐标只标出本阶段的
// 代表地点，不表示各年都有战事，也不把单次事件的坐标逐年平移。
// 同一年若有 war-tracks 的具体节点，优先展示节点。
(() => {
  'use strict';
  const source = {
    hanoi: ['美国对外关系文件集 · 1968 年 5 月越南会谈的往来文书', 'https://history.state.gov/historicaldocuments/frus1964-68v06/d221'],
    envoys: ['韩国民族文化大百科全书 · 高丽使臣与江东六州交涉', 'https://encykorea.aks.ac.kr/Article/E0049247'],
    jintian: ['《求是》· 太平天国失败的原因及其历史教训', 'https://www.sxfj.gov.cn/jing_cai_zhuan_ti/267e63/10907260.shtml'],
    larousse: ['《拉鲁斯百科全书》· 百年战争', 'https://www.larousse.fr/encyclopedie/divers/guerre_de_Cent_Ans/112327'],
    hundred: ['英国皇家军械博物馆 · 百年战争年表', 'https://royalarmouries.org/objects-and-stories/stories/the-hundred-years-war-1337-1453'],
    leulinghem: ['利物浦大学学术库 · 百年战争前期的和约与休战', 'https://livrepository.liverpool.ac.uk/3173890/1/692831.pdf#page=21'],
    paris: ['《中世纪史杂志》· 1396 至 1415 年巴黎休战协定的命运', 'https://www.sciencedirect.com/science/article/pii/S0304418197000183'],
    central: ['乌得勒支大学学术库 · 近代早期的和平与冲突', 'https://research-portal.uu.nl/ws/files/239375806/obp.0323.34.pdf#page=9'],
    peace: ['明斯特市 · 威斯特伐利亚和约', 'https://www.muenster.de/stadt/pdf/welcome_to_ms_2013.pdf#page=6'],
    napStart: ['英国皇家收藏信托 · 拿破仑战争（1803—1815）', 'https://militarymaps.rct.uk/napoleonic-wars-1803-15'],
    nap: ['麦吉尔大学 · 拿破仑年表', 'https://digital.library.mcgill.ca/napoleon/english/timeline.htm'],
    first: ['美国国家第一次世界大战博物馆与纪念馆 · 大事年表', 'https://www.theworldwar.org/learn/about-wwi/key-dates'],
    second: ['美国大屠杀纪念馆 · 第二次世界大战年表', 'https://encyclopedia.ushmm.org/content/en/article/world-war-ii-key-dates'],
    resistance: ['国家发展改革委 · 抗战精神', 'https://www.ndrc.gov.cn/fggz/fgjh/djzc/202104/t20210429_1278661_ext.html'],
    stages: ['国家市场监督管理总局转载 · 深入开展中国人民抗日战争研究必须坚持正确历史观', 'https://www.samr.gov.cn/zt/ndzt/2023n/ztjy/mtbd/art/2025/art_6bc936b2b4224215874bc60093025caf.html'],
    korea: ['英国国家陆军博物馆 · 朝鲜战争', 'https://www.nam.ac.uk/explore/korean-war'],
    vietnam: ['美国国务院史学家办公室 · 越南外交关系沿革', 'https://history.state.gov/countries/vietnam'],
    gulf: ['美国国务院史学家办公室 · 北部湾事件', 'https://history.state.gov/milestones/1961-1968/gulf-of-tonkin'],
    south: ['美国对外关系文件集 · 1965 年 9 月越南局势备忘录', 'https://history.state.gov/historicaldocuments/frus1964-68v03/d132'],
    talks: ['美国国务院史学家办公室 · 越战谈判与美国撤军', 'https://history.state.gov/milestones/1969-1976/ending-vietnam'],
    taiping: ['南京市地方志工作办公室 · “天浦省”往事', 'https://dfz.nanjing.gov.cn/gzdt/202501/t20250108_5050523.html'],
    hong: ['广州市越秀区 · 洪秀全生平', 'https://www.beijinglu.yuexiu.gov.cn/bjl/sj_bjl/lydl_bjl_sj/gfrw_bjl_sj/20181120/detail-210007.shtml'],
    imjin: ['《韩国研究评论》· 壬辰战争的两次入侵与休战', 'https://oak.go.kr/repository/journal/25055/rks_2020_23_01_211.pdf#page=2'],
    negotiation: ['东北亚历史财团 · 1594 年壬辰战争期间的往来文书', 'https://nahf.or.kr/web/portal/file/pdfView/nn/60765_202211091601049760#page=109'],
    viet: ['越南国家历史博物馆 · 白藤江之役 725 周年学术研讨会', 'https://vnmh.com.vn/vi/Articles/1508/51869/hoi-thao-khoa-hoc-725-nam-chien-thang-bach-djang.html'],
    tran: ['越南国家历史博物馆 · 陈朝第三次抗元', 'https://baotanglichsu.vn/vi/Articles/2001/66590/10-tran-thuy-chien-kinh-djien-trong-su-viet-2.html'],
    goryeo: ['韩国国史编纂委员会 · 高丽与宋、契丹的关系', 'https://contents.history.go.kr/mobile/ta/view.do?levelId=ta_h31_0050_0010_0030'],
    strait: ['美国国务院史学家办公室 · 1954 至 1955 年及 1958 年的台海危机', 'https://history.state.gov/milestones/1953-1960/taiwan-strait-crises'],
    kinmen: ['客家委员会 · 八二三事件及其后续', 'https://www.hakka.gov.tw/chhakka/app/data/view?id=308&module=fiveCommemoration&serno=5c4ce3f7-a4d6-45c6-bc37-fe8288f903ea']
  };
  window.ATLAS_CAMPAIGN_CONTEXT = {
    'hundred-years-war': [
      [1337,1345,'法国西南部 · 吉耶讷',-0.57,44.84,'europe','英格兰国王在法国西南部仍有领地。吉耶讷的归属与法国王位继承问题交织，英法之间的争执演变为战争。',...source.larousse],
      [1346,1347,'法国北部 · 加来',1.86,50.95,'europe','克雷西之役后，英格兰把注意力转向英吉利海峡南岸。加来在 1347 年转入英格兰控制。',...source.hundred],
      [1348,1354,'英吉利海峡 · 加来一带',1.86,50.95,'europe','黑死病席卷西欧。加来易手后，英法之间出现一段间歇，法国王位与领地之争仍未解决。',...source.hundred],
      [1355,1359,'法国西部 · 普瓦捷一带',0.34,46.58,'europe','英法重开战端。1356 年法国国王约翰二世在普瓦捷被俘，赎金和领地成为随后议和的关键。',...source.hundred],
      [1360,1368,'布勒蒂尼 · 沙特尔附近',1.49,48.4,'europe','和约期。1360 年英法议定布勒蒂尼和约，王室之间的大规模战争暂告一段落，和平维持至 1369 年再度开战。',...source.leulinghem],
      [1369,1388,'法国西南部 · 阿基坦',-0.57,44.84,'europe','加斯科涅领主向法国国王申诉后，查理五世于 1369 年恢复对英战争。法国逐渐收回此前让出的大片领土。',...source.larousse],
      [1389,1395,'勒兰冈 · 加来以南',1.74,50.91,'europe','休战期。英法在 1389 年达成勒兰冈休战协定，结束这一轮长期交战。两国的王位与领土争端仍然存在。',...source.leulinghem],
      [1396,1410,'巴黎',2.35,48.86,'europe','长期休战。理查二世与查理六世于 1396 年议定为期二十八年的休战。协定后来受到冲击，并未维持到原定期限。',...source.paris],
      [1411,1414,'法国北部 · 巴黎一带',2.35,48.86,'europe','休战逐渐松动。法国国内派系冲突加深，英格兰重新介入法国事务。亨利五世到 1415 年才公开恢复对法战争。',...source.paris],
      [1415,1419,'法国北部 · 诺曼底',1.09,49.44,'europe','亨利五世重启争夺法国王位的战争。阿金库尔之役后，诺曼底成为英法角逐的重心。',...source.larousse],
      [1420,1428,'特鲁瓦',4.07,48.3,'europe','特鲁瓦条约承认亨利五世的法国王位继承权，排除了法国王太子。继承争议并未就此平息。',...source.hundred],
      [1429,1434,'卢瓦尔河流域 · 奥尔良',1.91,47.9,'europe','奥尔良解围后，法国王太子在兰斯加冕为查理七世，法国王室逐渐扭转此前的不利局面。',...source.hundred],
      [1435,1443,'巴黎及法兰西岛',2.35,48.86,'europe','勃艮第公爵在 1435 年转向查理七世。次年英格兰失去巴黎，法国王室逐步恢复在北方的统治。',...source.hundred],
      [1444,1448,'图尔',0.69,47.39,'europe','图尔休战期。英法于 1444 年议定停战，两国间的大规模战事暂停，领土归属仍待解决。',...source.larousse],
      [1449,1450,'诺曼底 · 鲁昂',1.09,49.44,'europe','休战结束。自 1449 年起，查理七世重新控制诺曼底，英格兰在法国北部的据点大为减少。',...source.hundred],
      [1451,1453,'吉耶讷 · 波尔多',-0.57,44.84,'europe','英法最后一轮领土争夺转向西南部。波尔多在两国间数度易手，至 1453 年归入法国。',...source.larousse]
    ],
    'thirty-years-war': [
      [1618,1624,'波希米亚 · 布拉格',14.42,50.08,'europe','波希米亚阶段。布拉格的政治危机牵动神圣罗马帝国内部的宗教与权力之争，冲突继而波及其他德意志领地。',...source.central],
      [1625,1629,'德意志北部 · 下萨克森',9.74,52.37,'europe','丹麦介入阶段。丹麦国王加入争端，战争重心转向帝国北部。丹麦退出后，其他欧洲国家继续介入。',...source.central],
      [1630,1634,'德意志中部 · 萨克森',12.37,51.34,'europe','瑞典介入阶段。瑞典的加入打破此前的力量对比，帝国内各邦的选择也随之改变。',...source.central],
      [1635,1643,'德意志西部 · 莱茵河流域',8.27,50,'europe','法国直接介入，与瑞典共同抗衡哈布斯堡势力。欧洲王朝间的竞争和帝国内部争端进一步交织。',...source.central],
      [1644,1648,'威斯特伐利亚 · 明斯特和奥斯纳布吕克',7.87,52.12,'europe','议和与交战并行。各方代表分赴两座城市谈判，直至 1648 年签订威斯特伐利亚和约，三十年战争结束。',...source.peace]
    ],
    'napoleonic-wars': [
      [1803,1804,'英吉利海峡',0.8,50.5,'europe','亚眠和约带来的和平仅持续约一年，英法于 1803 年恢复战争。欧洲各国此后多次重组同盟。',...source.napStart],
      [1805,1807,'中欧 · 德意志诸邦',11.59,50.93,'europe','奥地利、普鲁士和俄国先后参与反法同盟。1805 至 1807 年，中欧的政治格局迅速改变。',...source.nap],
      [1808,1811,'伊比利亚半岛 · 马德里',-3.7,40.42,'europe','1808 年马德里发生起义。伊比利亚半岛的冲突延续，与中欧的战争同时牵动法国。',...source.nap],
      [1812,1812,'俄国 · 莫斯科',37.62,55.75,'europe','拿破仑对俄战争以法军大规模撤退告终，法国在欧洲的优势开始瓦解。',...source.nap],
      [1813,1813,'萨克森 · 莱比锡',12.37,51.34,'europe','法国相继失去在西班牙和德意志的主导地位，战争向法国本土逼近。',...source.nap],
      [1814,1814,'巴黎',2.35,48.86,'europe','短暂和平。拿破仑在 4 月退位并离开法国，5 月签订巴黎和约。次年他重返法国，战争再起。',...source.nap],
      [1815,1815,'布鲁塞尔南郊 · 滑铁卢',4.41,50.68,'europe','拿破仑从厄尔巴岛返回，开始百日统治。滑铁卢之败后，他再次退位。',...source.nap]
    ],

    'world-war-one': [
      [1914,1914,'萨拉热窝',18.41,43.86,'europe','萨拉热窝事件引发七月危机。欧洲主要国家陆续卷入，战争由巴尔干扩展到欧洲多地。',...source.first],
      [1915,1915,'意大利 · 罗马',12.5,41.9,'europe','意大利于 5 月向奥匈帝国宣战，加入协约国一方。阿尔卑斯山南缘也成为战争波及的地区。',...source.first],
      [1916,1916,'法国东北部 · 凡尔登',5.39,49.16,'europe','凡尔登与索姆河一带的长期消耗体现了欧洲西线的僵持。',...source.first],
      [1917,1917,'美国 · 华盛顿',-77.04,38.91,'northamerica','美国于 4 月对德宣战，加入战争。欧洲另一端，俄国在这一年发生革命。',...source.first],
      [1918,1918,'法国北部 · 贡比涅',2.83,49.42,'europe','德国于 11 月 11 日与协约国签订停战协定。正式的战后和约在次年订立。',...source.first]
    ],
    'second-world-war': [
      [1939,1939,'波兰 · 华沙',21.01,52.23,'europe','德国入侵波兰，英国与法国随后对德宣战，欧洲战争爆发。',...source.second],
      [1940,1940,'法国北部 · 巴黎',2.35,48.86,'europe','战争扩展到北欧和西欧。法国在 6 月与德国签订停战协定，北部和大西洋沿岸被德国占领。',...source.second],
      [1941,1941,'苏联西部 · 莫斯科',37.62,55.75,'europe','德国及其盟国于 6 月入侵苏联，欧洲东线战事扩大。同年 12 月，美国参战。',...source.second],
      [1942,1942,'埃及北部 · 阿拉曼',28.95,30.84,'africa','北非、苏联和太平洋的战事同时持续。秋季阿拉曼一带的局势发生转变，英美也进入法属北非。',...source.second],
      [1943,1943,'苏联 · 斯大林格勒',44.51,48.71,'europe','斯大林格勒的战事在年初结束。此后欧洲东线的局势日渐有利于苏联。',...source.second],
      [1944,1944,'法国 · 诺曼底',-0.88,49.36,'europe','盟军在西欧重返法国本土，纳粹德国对西欧的占领逐步瓦解。',...source.second],
      [1945,1945,'日本 · 东京湾',139.75,35.35,'eastasia','德国在欧洲投降后，亚太战事仍在持续。日本在 9 月正式签署投降书，第二次世界大战结束。',...source.second]
    ],
    'chinese-resistance': [
      [1931,1936,'中国东北 · 沈阳一带',123.43,41.8,'china','局部抗战时期。九一八事变后，中国东北、华北和上海等地相继发生抵抗，全国抗日救亡运动发展。',...source.resistance],
      [1937,1938,'华中 · 武汉',114.3,30.59,'china','七七事变后，全国抗战展开。到 1938 年 10 月广州、武汉相继失守，战争逐渐转入相持阶段。',...source.stages],
      [1939,1943,'华北 · 太行山一带',113.59,36.97,'china','抗战进入长期相持，正面战场与敌后战场并存。1943 年下半年起，一些敌后地区开始局部反攻。',...source.stages],
      [1944,1945,'中国中东部 · 长江中下游',116.2,30.3,'china','部分地区的局部反攻逐渐展开。到 1945 年，中国抗战进入全面反攻阶段，并以日本投降告终。',...source.stages]
    ],
    'korean-war': [
      [1950,1950,'朝鲜半岛中部 · 首尔一带',126.98,37.57,'eastasia','朝鲜战争爆发后，半岛南北的控制范围数度变化，首尔也几度易手。',...source.korea],
      [1951,1952,'开城及附近地区',126.55,37.97,'eastasia','停战谈判于 1951 年 7 月在开城开始。双方围绕战俘遣返等问题长期争执，谈判期间战事仍未停止。',...source.korea],
      [1953,1953,'板门店',126.68,37.96,'eastasia','双方于 7 月 27 日签署停战协定，半岛继续处于分治状态。',...source.korea]
    ],
    'vietnam-war': [
      [1955,1963,'越南南部 · 西贡',106.7,10.78,'eastasia','分治背景。1954 年日内瓦会议后，越南南北由不同政权管理。1955 年南方建立越南共和国，本段以这一政治变化为起点。',...source.vietnam],
      [1964,1964,'北部湾',107.9,19.6,'eastasia','北部湾事件发生后，美国国会通过相关决议，美国进一步扩大了对越南局势的干预。',...source.gulf],
      [1965,1967,'越南南部 · 西贡',106.7,10.78,'eastasia','美国自 1965 年起大幅扩大直接军事介入，南越局势与美国的政策选择愈发紧密相连。',...source.south],
      [1968,1968,'越南南部 · 西贡',106.7,10.78,'eastasia','战争与外交接触并行。1968 年春，河内与华盛顿就举行正式会谈交换意见，巴黎成为双方会谈地点。',...source.hanoi],
      [1969,1972,'巴黎',2.35,48.86,'europe','美国逐步撤军，同时与越南方面谈判。各方在撤军、停火和南越政治安排上仍有分歧。',...source.talks],
      [1973,1973,'巴黎',2.35,48.86,'europe','巴黎协定在 1 月签署，美国退出直接参战。越南南北之间的冲突并未因此结束。',...source.talks],
      [1974,1975,'越南南部 · 西贡',106.7,10.78,'eastasia','巴黎协定后越南仍处于分治状态。1975 年 4 月西贡政权瓦解，战争结束。',...source.vietnam]
    ],
    'taiping-rebellion': [
      [1851,1852,'广西 · 桂平金田',110.09,23.6,'china','太平天国从广西金田起义。1852 年，太平军离开广西进入湖南，战事逐渐波及长江流域。',...source.jintian],
      [1853,1855,'江宁 · 天京',118.79,32.05,'china','太平天国于 1853 年定都江宁，改称天京。长江下游成为其政权中心。',...source.taiping],
      [1856,1859,'天京及长江下游',118.79,32.05,'china','1856 年的天京事变使太平天国内部严重分裂。此后数年，天京仍是其政权中心。',...source.hong],
      [1860,1864,'天京及江南地区',118.79,32.05,'china','太平天国在江南一度设置新的省份。1864 年天京失守，定都于此的太平天国政权结束。',...source.taiping]
    ],
    'imjin-war': [
      [1592,1593,'朝鲜半岛 · 汉城一带',126.98,37.57,'eastasia','日本于 1592 年入侵朝鲜，明朝也卷入冲突。第一轮大规模战事后，局势转入相持。',...source.imjin],
      [1594,1595,'朝鲜半岛南部',128.5,35.51,'eastasia','议和与对峙并存。朝鲜和日本方面仍在接触，往来文书反映了各方试图通过谈判打破僵局。',...source.negotiation],
      [1596,1596,'朝鲜半岛南部',128.5,35.51,'eastasia','短暂休战。数年的交涉未能带来持久和平，日本于次年再次入侵。',...source.imjin],
      [1597,1598,'朝鲜半岛南岸',128.15,34.92,'eastasia','日本第二次入侵朝鲜，战事再起。至 1598 年日军撤出，壬辰战争结束。',...source.imjin]
    ],
    'dai-viet-mongol-wars': [
      [1258,1258,'大越 · 升龙',105.85,21.03,'eastasia','大越陈朝经历首次蒙古入侵。这是后来三次战争中的第一次。',...source.viet],
      [1259,1284,'大越 · 红河平原',105.85,21.03,'eastasia','两次入侵之间的间歇。1258 年的战争已经结束，下一次大规模入侵发生在 1285 年。',...source.viet],
      [1285,1285,'大越 · 红河下游',106.02,20.74,'eastasia','元朝再次入侵大越。陈朝在红河流域经历第二次抗蒙元战争。',...source.viet],
      [1286,1286,'大越 · 升龙',105.85,21.03,'eastasia','第二次与第三次入侵之间的间歇。上一轮战事已告一段落，下一次入侵始于 1287 年。',...source.tran],
      [1287,1288,'大越东北部 · 白藤江流域',106.77,20.95,'eastasia','第三次入侵始于 1287 年。次年元军撤出大越，白藤江之役发生在这一阶段。',...source.tran]
    ],
    'goryeo-khitan-wars': [
      [993,993,'高丽 · 安州',125.66,39.62,'eastasia','契丹首次入侵高丽。徐熙与契丹方面交涉后，双方建立正式外交关系。',...source.goryeo],
      [994,1009,'高丽西北部 · 鸭绿江下游',124.7,40.01,'eastasia','首次交涉后的间歇。高丽与辽已建立外交关系，双方仍对高丽同宋朝的往来各有考量。',...source.goryeo],
      [1010,1011,'高丽 · 开京',126.55,37.97,'eastasia','辽圣宗于 1010 年再度入侵，高丽都城开京一度失守。',...source.goryeo],
      [1012,1017,'高丽西北部',125.66,39.62,'eastasia','两次大规模入侵之间，辽与高丽继续就边界问题交涉。1012 年，高丽使臣曾就江东六州的归属向辽朝提出异议。',...source.envoys],
      [1018,1019,'高丽 · 龟州一带',125.24,39.97,'eastasia','契丹第三次大规模入侵始于 1018 年，次年在龟州受挫。',...source.goryeo]
    ],
    'taiwan-strait-crises': [
      [1954,1955,'台湾海峡 · 金门一带',118.32,24.44,'china','第一次台海危机。金门等沿海岛屿的紧张局势引起国际关注，危机于 1955 年缓和。',...source.strait],
      [1956,1957,'台湾海峡',119.35,24.46,'china','两次台海危机之间的间歇。第一次危机已经缓和，两岸的政治分歧仍未解决。',...source.strait],
      [1958,1958,'台湾海峡 · 金门',118.32,24.44,'china','第二次台海危机。金门局势在夏末急剧升级，此后逐渐缓和。',...source.strait],
      [1959,1978,'台湾海峡 · 金门一带',118.32,24.44,'china','危机后的长期对峙。1958 年危机高峰已过，金门一带仍有间歇性冲突，延续至 1979 年初。',...source.kinmen],
      [1979,1979,'台湾海峡 · 金门',118.32,24.44,'china','1979 年初，持续多年的金门炮击停止。两次台海危机及其后续对峙在此告一段落。',...source.kinmen]
    ],
    'seven-states': [
      [-154,-154,'睢阳',115.6,34.38,'china','吴楚等诸侯反对削藩，梁国承受了主要冲突。各地相继平定后，汉廷进一步限制诸侯王治国的权力。','《史记》卷一百六 · 吴王濞列传','https://zh.wikisource.org/zh-hans/史記三家註/卷106']
    ],
    'han-nanyue': [
      [-112,-112,'番禺',113.27,23.13,'china','南越宫廷围绕是否归汉发生决裂。吕嘉拥立新王后，汉廷与南越的交涉转为战争。','《史记》卷一百一十三 · 南越列传','https://zh.wikisource.org/zh-hans/史記三家註/卷113'],
      [-111,-111,'石门（今广州西北）',113.22,23.22,'china','汉军抵达珠江流域，南越王和丞相离开番禺。汉廷随后在岭南重划郡县。','《史记》卷一百一十三 · 南越列传','https://zh.wikisource.org/zh-hans/史記三家註/卷113']
    ],
    'yellow-turban-184': [
      [184,184,'广宗一带',115.14,37.13,'china','响应张角的起事遍及多郡，颍川、南阳和冀州各有首领。汉廷在地方上扩大募兵，州郡权力随之增长。','《后汉书》卷八 · 孝灵帝纪','https://zh.wikisource.org/zh-hans/後漢書_(維基文庫點校本)/卷8']
    ],
    'liu-bei-yizhou': [
      [211,212,'葭萌（今昭化）',105.71,32.32,'sichuan','最初的合作围绕汉中局势展开。刘备长期留在益州北部，与刘璋的互信逐渐消失。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32'],
      [213,214,'雒县（今广汉）',104.28,30.98,'sichuan','围绕雒城与成都的争夺延续一年多。诸葛亮等人从荆州入蜀会师，刘璋最终让出州治。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32']
    ],
    'hanzhong-219': [
      [215,217,'南郑',107.03,33.07,'china','张鲁归降后，曹操与刘备的势力隔着汉中和益州北部相接。双方的大规模争夺尚未展开。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32'],
      [218,219,'阳平关（今勉县西）',106.61,33.15,'china','争夺从武都和汉中西部延续到定军山一带。曹操离开后，汉中由刘备集团掌握。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32']
    ],
    'yiling-222': [
      [221,221,'秭归故城一带',110.69,31.02,'china','刘备沿长江东行，孙权委任陆逊主持荆州战事。双方争夺由三峡延伸到江汉平原西缘。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32'],
      [222,223,'白帝城',109.57,31.04,'china','刘备败退后驻永安，吴蜀重新交涉。次年刘备去世，诸葛亮等人接手蜀汉朝政。','《三国志》卷三十二 · 先主传','https://zh.wikisource.org/zh-hans/三國志/卷32']
    ],
    'wei-conquest-shu': [
      [263,263,'剑阁',105.57,32.21,'china','魏蜀在汉中和剑阁一带交战。成都投降的消息传至前线，姜维等奉刘禅之命向钟会交接。','《三国志》卷二十八 · 邓艾、钟会传','https://zh.wikisource.org/zh-hans/三國志/卷28']
    ],
    'early-tang-unification': [
      [617,618,'长安',108.95,34.26,'china','李渊先以拥立隋室名义入关，继而在长安建立唐朝。新政权起初仍面对关陇多方竞争。','《旧唐书》卷一 · 高祖本纪','https://zh.wikisource.org/zh-hans/舊唐書/卷1'],
      [619,620,'介休',111.92,37.03,'china','刘武周一度占据太原，唐军收复河东后，中原的王世充与窦建德成为主要对手。','《新唐书》卷一 · 高祖本纪','https://zh.wikisource.org/zh-hans/新唐書/卷001'],
      [621,624,'江陵',112.19,30.36,'china','洛阳和江陵先后归唐。河北的刘黑闼、江南的辅公祏相继起事，直至武德七年丹阳归唐。','《新唐书》卷一 · 高祖本纪','https://zh.wikisource.org/zh-hans/新唐書/卷001']
    ],
    'jin-conquest-liao': [
      [1114,1115,'黄龙府（今农安）',125.18,44.43,'china','女真各部起兵后在混同江流域扩张。阿骨打建金，辽朝试图挽回东北地区的控制。','《金史》卷二 · 太祖本纪','https://zh.wikisource.org/zh-hans/金史/卷2'],
      [1116,1119,'会宁府一带',126.97,45.48,'china','辽东京地区的变乱扩大了金的影响。辽金之间数次往来议和，双方对国号与礼仪未能达成一致。','《金史》卷二 · 太祖本纪','https://zh.wikisource.org/zh-hans/金史/卷2'],
      [1120,1122,'辽上京临潢府',119.38,43.98,'china','上京、中京先后易手。辽朝内部在皇位继承问题上发生分裂，天祚帝离开五京地区。','《金史》卷二 · 太祖本纪','https://zh.wikisource.org/zh-hans/金史/卷2'],
      [1123,1125,'应州附近（今山西北部一带）',113.19,39.56,'china','阿骨打去世，金太宗继位。辽天祚帝在阴山与山西北部之间辗转，最终被俘。','《金史》卷三 · 太宗本纪','https://zh.wikisource.org/zh-hans/金史/卷3']
    ],
    'mongol-jin-war': [
      [1211,1215,'金中都（今北京西南）',116.34,39.86,'china','蒙古军多次南下，金朝由中都迁往汴京。金廷南迁前后的两次中都之围改变了河北局势。','《元史》卷一 · 太祖本纪','https://zh.wikisource.org/zh-hans/元史/卷001'],
      [1216,1227,'华北·冀晋交界',114.3,38.1,'china','木华黎受命经略中原，河北、山西州县辗转易手。成吉思汗随后将注意力移向西域和西夏。','《元史》卷一 · 太祖本纪','https://zh.wikisource.org/zh-hans/元史/卷001'],
      [1228,1231,'汴京',114.35,34.8,'china','窝阔台继位后重新集中力量南下，金廷仍控制以汴京为中心的河南腹地。','《元史》卷二 · 太宗本纪','https://zh.wikisource.org/zh-hans/元史/卷002'],
      [1232,1234,'三峰山（今禹州一带）',113.45,34.17,'china','三峰山之败后，金廷先后失去汴京和归德，最后在宋、蒙合围的蔡州终结。','《元史》卷二 · 太宗本纪','https://zh.wikisource.org/zh-hans/元史/卷002']
    ],
    'albazin': [
      [1683,1685,'瑷珲旧城一带',127.51,50.03,'china','黑龙江将军设立后，清俄围绕上游雅克萨的归属多次交涉。首次围城未能结束争端。','吉林省地方志 · 1685年编年史','https://dfz.jl.gov.cn/zsjl/201712/t20171212_5216426.html'],
      [1686,1688,'雅克萨',124.07,53.39,'china','第二次围城期间，双方同意将边界问题交由使团商议。前线逐渐停战，会谈地点和时间仍待确定。','大兴安岭地区行政公署 · 呼玛博物馆与雅克萨之战','https://dxal.gov.cn/dxal/c100145/201904/c13_176.shtml'],
      [1689,1689,'尼布楚',116.61,51.93,'centralasia','双方使团在尼布楚会面，就东段边界及两国往来订立条约。','故宫博物院 · 中俄尼布楚条约','https://www.dpm.org.cn/lemmas/241561.html']
    ],
    'boxer-intervention': [
      [1900,1900,'天津',117.2,39.13,'china','从天津海口到北京，义和团、清军与外国军队相继卷入冲突。联军占领北京后，各国对华交涉转向议和条件。','外交部驻港公署 · 中国近代外交史','https://quiz.hk.ocmfa.gov.cn/chn/dyjjs/ckzl/jxdwj/200611/t20061117_7418813.htm'],
      [1901,1901,'北京',116.41,39.9,'china','清廷代表在北京同各国谈判，最终订立议定书，联军的占领与撤离也纳入交涉。','外交部驻港公署 · 辛丑条约','https://quiz.hk.ocmfa.gov.cn/dsjjs/ckzl/200902/t20090223_7418977.htm']
    ],
    'yuan-japan': [
      [1274,1274,'对马岛',129.28,34.29,'eastasia','元与高丽组成的远征军经对马、壹岐抵达九州，在博多湾沿岸发生冲突后撤回。','日本国立公文书馆 · 文永之役与弘安之役','https://www.archives.go.jp/about/activity/international/jp_mn50/ch01.html'],
      [1275,1280,'博多湾',130.35,33.61,'eastasia','第一次远征结束后，九州北部进入戒备时期。元日交涉仍未化解分歧，这几年没有连续的登陆战事。','福冈市文化财 · 历史年表','https://bunkazai.city.fukuoka.lg.jp/chronological_tables/'],
      [1281,1281,'鹰岛近海',129.76,33.42,'eastasia','第二次远征牵涉高丽和原南宋地区的军民。九州近海风暴造成大批船只损失，远征告终。','日本文化厅 · 鹰岛水下遗址','https://kunishitei.bunka.go.jp/bsys/maindetails/401/00003771']
    ],
    'boshin-war': [
      [1868,1868,'江户城',139.75,35.69,'eastasia','新政府接收江户之后，东北诸藩的态度各异。会津等地继续交战，战争中心由京都移往日本东北。','日本国立国会图书馆 · 会津战争与若松城','https://www.ndl.go.jp/landmarks/column/aizuwar'],
      [1869,1869,'箱馆·五棱郭',140.76,41.8,'eastasia','旧幕府支持者退到虾夷地，以箱馆为中心维持政权。新政府接收五棱郭后，战事结束。','日本国立公文书馆 · 戊辰战争','https://www.archives.go.jp/exhibition/digital/modean_state/contents/boshin-war/index.html']
    ],
    'first-punic-war': [
      [-264,-257,'墨萨纳（今墨西拿）',15.55,38.19,'europe','罗马应墨萨纳之请渡海，叙拉古转与罗马合作。双方争夺从西西里东部延伸到岛屿周围海域。','Livius 古代史资料库 · 第一次布匿战争','https://www.livius.org/articles/concept/first-punic-war'],
      [-256,-255,'突尼斯一带',10.18,36.8,'africa','罗马将战事带到北非，雷古鲁斯被俘后远征告一段落。迦太基得以保住本土。','Livius 古代史资料库 · 第一次布匿战争','https://www.livius.org/articles/concept/first-punic-war'],
      [-254,-251,'利利俾（今马尔萨拉）',12.44,37.8,'europe','罗马取得巴勒莫，迦太基仍握有西部数处港口。多次风暴和舰队损失拖慢了战争进程。','Livius 古代史资料库 · 第一次布匿战争','https://www.livius.org/articles/concept/first-punic-war'],
      [-250,-241,'埃加迪群岛',12.27,37.95,'europe','西西里西端的利利俾和德雷帕纳长期未能分出胜负。直到埃加迪群岛海战，和谈才取得突破。','Livius 古代史资料库 · 第一次布匿战争','https://www.livius.org/articles/concept/first-punic-war']
    ],
    'third-punic-war': [
      [-149,-148,'迦太基',10.32,36.85,'africa','迁城要求使谈判破裂，迦太基人决定留守家园。罗马围城一年多仍未能取胜。','《世界历史百科全书》· 第三次布匿战争','https://www.worldhistory.org/Third_Punic_War/'],
      [-147,-146,'迦太基·比尔萨山',10.32,36.85,'africa','罗马更换统帅，迦太基城外的抵抗相继瓦解。城市陷落后，当地居民遭到大规模奴役。','《世界历史百科全书》· 第三次布匿战争','https://www.worldhistory.org/Third_Punic_War/']
    ],
    'caesar-pompey-war': [
      [-49,-48,'卢比孔河一带',12.39,44.13,'europe','罗马内部的权力争端转为内战。恺撒、庞培先后离开意大利，在希腊北部决出胜负。','《世界历史百科全书》· 恺撒年表','https://www.worldhistory.org/timeline/Julius_Caesar/'],
      [-47,-45,'蒙达（今安达卢西亚，确址有争议）',-5.1,37.3,'europe','庞培本人死后，支持者仍在北非和伊比利亚半岛集结。恺撒先后在塔普苏斯和蒙达获胜。','迪金森学院古典文献库 · 《罗马史纲》蒙达之战','https://dcc.dickinson.edu/eutropius/6-24']
    ],
    'second-crusade': [
      [1144,1146,'埃德萨（今尚勒乌尔法）',38.79,37.16,'westasia','埃德萨陷落后，西欧教廷和修会为新的远征寻求支持。法国和德意志君主相继参与。','《世界历史百科全书》· 第二次十字军东征','https://www.worldhistory.org/Second_Crusade/'],
      [1147,1147,'多里莱翁一带',30.56,39.79,'westasia','远征者分别穿越拜占庭领土。小亚细亚途中发生冲突和严重减员，部分人员转由海路前往叙利亚。','《世界历史百科全书》· 第二次十字军东征','https://www.worldhistory.org/Second_Crusade/'],
      [1148,1148,'大马士革',36.29,33.51,'westasia','阿卡会商后，远征目标转向大马士革。围城很快失败，恢复埃德萨的初衷没有实现。','《世界历史百科全书》· 第二次十字军东征','https://www.worldhistory.org/Second_Crusade/']
    ],
    'fourth-crusade': [
      [1202,1202,'扎拉（今扎达尔）',15.23,44.12,'europe','船费欠款和威尼斯的利益改变远征行程。队伍在扎拉越冬，又卷入拜占庭皇位之争。','《世界历史百科全书》· 第四次十字军东征','https://www.worldhistory.org/Fourth_Crusade/'],
      [1203,1204,'君士坦丁堡',28.98,41.01,'europe','十字军帮助流亡皇子复位后，报酬、宗教和皇位纠纷相继激化。拜占庭首都最终成为远征者的目标。','《世界历史百科全书》· 第四次十字军东征','https://www.worldhistory.org/Fourth_Crusade/']
    ],
    'granada-war': [
      [1482,1484,'阿拉马',-3.99,37,'europe','战事最初围绕阿拉马反复，格拉纳达宫廷内部同时出现父子争位，政治分裂日益严重。','安达卢西亚政府 · 马拉加易手档案','https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5'],
      [1485,1487,'马拉加',-4.42,36.72,'europe','龙达等山城失守之后，战事延伸至地中海岸。马拉加陷落使纳斯里王朝失去重要海港。','安达卢西亚政府 · 马拉加易手档案','https://www.juntadeandalucia.es/sites/default/files/2024-11/2024_011_DocDestConquista%20Malaga_0.pdf#page=5'],
      [1488,1492,'圣菲',-3.72,37.19,'europe','王国东部各城相继归降，格拉纳达逐渐孤立。末代君主在1491 年签订协议，次年交出首都。','西班牙国家档案网 · 格拉纳达战争','https://pares.cultura.gob.es/ParesBusquedas20/catalogo/autoridad/101403']
    ],
    'english-civil-wars': [
      [1642,1643,'埃奇山',-1.48,52.14,'europe','国王以牛津为中心，议会在伦敦维持政府。英格兰各地的城镇和郡县分别支持不同阵营。','英国国家陆军博物馆 · 英伦三国内战','https://www.nam.ac.uk/explore/british-civil-wars'],
      [1644,1646,'内斯比',-0.99,52.42,'europe','苏格兰与议会结盟后，国王先失去北方，继而在内斯比受挫。1646 年，国王向苏格兰一方交出自己。','英国国家陆军博物馆 · 英伦三国内战','https://www.nam.ac.uk/explore/british-civil-wars'],
      [1647,1649,'伦敦·白厅',-0.126,51.5,'europe','各方围绕宗教制度和国王去留多次谈判，第二轮内战使分歧激化。议会内部随后发生清洗，国王被审判。','英国国家陆军博物馆 · 英伦三国内战','https://www.nam.ac.uk/explore/british-civil-wars'],
      [1650,1651,'伍斯特',-2.22,52.19,'europe','苏格兰拥立查理二世，英格兰共和国军进入苏格兰，双方最终在伍斯特决出胜负。','英国国家陆军博物馆 · 英伦三国内战','https://www.nam.ac.uk/explore/british-civil-wars']
    ],
    'great-northern-war': [
      [1700,1708,'纳尔瓦',28.2,59.38,'europe','瑞典初期在丹麦和纳尔瓦方向获胜。查理十二世投入波兰战场时，俄国在涅瓦河口取得立足点。','Encyclopedia.com · 大北方战争','https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war'],
      [1709,1713,'波尔塔瓦',34.55,49.59,'europe','波尔塔瓦一役逆转双方处境。俄国取得波罗的海东岸重镇，瑞典国王长期滞留奥斯曼境内。','Encyclopedia.com · 大北方战争','https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war'],
      [1714,1718,'腓特烈斯滕',11.4,59.12,'europe','战事扩展到芬兰、波罗的海沿岸和挪威。查理十二世回到北欧后转向挪威，未能恢复原有优势。','Encyclopedia.com · 大北方战争','https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war'],
      [1719,1721,'尼斯塔德（今新考蓬基）',21.41,60.8,'europe','瑞典与各国分别媾和，最后与俄国议定领土安排。波罗的海的政治格局随之改变。','Encyclopedia.com · 大北方战争','https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/great-northern-war']
    ],
    'haitian-revolution': [
      [1791,1793,'北部平原·今海地角附近',-72.25,19.72,'northamerica','种植园反抗扩散到殖民地北部，法国、西班牙和英国卷入。殖民当局开始分地区宣布解放被奴役者。','杜克大学 · 海地革命与独立宣言','https://sites.duke.edu/blackintranslation/the-haitian-revolution-and-its-declaration/'],
      [1794,1801,'法兰西角',-72.2,19.76,'northamerica','法国废奴后，卢维杜尔转向法国阵营，逐渐在圣多明各取得主导地位。围绕自治和劳动制度的冲突仍未停止。','卢维杜尔史料计划 · 海地革命年表','https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History'],
      [1802,1804,'韦尔蒂耶尔',-72.22,19.73,'northamerica','远征军抵达后，原先分属各方的将领逐渐联合。法军撤离，德萨林等人在戈纳伊夫宣布独立。','卢维杜尔史料计划 · 海地革命年表','https://thelouvertureproject.org/index.php?title=Timeline_of_Events_in_Haitian_Revolutionary_History']
    ],
    'war-of-1812': [
      [1812,1813,'底特律',-83.05,42.33,'northamerica','英美围绕五大湖与加拿大边界反复争夺。包括特库姆塞在内的原住民领袖也试图维护自身土地与政治利益。','美国国会图书馆 · 詹姆斯·麦迪逊年表','https://www.loc.gov/collections/james-madison-papers/articles-and-essays/james-madison-timeline-1751-to-1836/?dates=1800-1899'],
      [1814,1815,'华盛顿',-77.04,38.9,'northamerica','切萨皮克湾沿岸遭遇战火时，英美代表正在根特谈判。消息横渡大西洋需要时间，签约后仍有战事。','美国国会图书馆 · 詹姆斯·麦迪逊年表','https://www.loc.gov/collections/james-madison-papers/articles-and-essays/james-madison-timeline-1751-to-1836/?dates=1800-1899']
    ],
    'us-mexican-war': [
      [1846,1846,'蒙特雷',-100.32,25.68,'northamerica','争端源于得克萨斯归属与边界问题。战争由格兰德河地区扩展到墨西哥北部及太平洋沿岸。','美国国家公园管理局 · 美墨战争年表','https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1'],
      [1847,1848,'墨西哥城',-99.13,19.43,'northamerica','墨西哥湾港口和首都相继被占，和谈多次受阻。两国最终在首都北郊签署条约。','美国国家公园管理局 · 美墨战争年表','https://www.nps.gov/common/uploads/teachers/lessonplans/Mexican-War-timeline.pdf#page=1']
    ],
    'crimean-war': [
      [1853,1853,'锡诺普',35.15,42.02,'europe','俄国与奥斯曼帝国在多瑙河下游和黑海发生战争。锡诺普海战后，英法加快介入。','英国国家陆军博物馆 · 锡诺普','https://collection.nam.ac.uk/detail.php?acc=1969-07-27-23'],
      [1854,1855,'塞瓦斯托波尔',33.52,44.6,'europe','英法先后参战，撒丁王国次年加入。塞瓦斯托波尔的长期围困牵动战局，疫病夺去许多人的生命。','英国国家陆军博物馆 · 克里米亚战争','https://www.nam.ac.uk/explore/crimean-war'],
      [1856,1856,'巴黎',2.35,48.86,'europe','交战各方在巴黎开会，重新议定黑海和多瑙河下游秩序。三月签约后，联军陆续撤离。','英国国家陆军博物馆 · 克里米亚战争','https://www.nam.ac.uk/explore/crimean-war']
    ],
    'san-martin-andes': [
      [1817,1818,'查卡布科',-70.69,-32.98,'southamerica','圣马丁与智利独立派联合越过安第斯山，先在查卡布科获胜，又在迈普保住独立成果。','阿根廷圣马丁国家研究所 · 圣马丁年谱','https://sanmartiniano.cultura.gob.ar/noticia/cronologia-sanmartiniana/'],
      [1819,1820,'瓦尔帕莱索',-71.62,-33.04,'southamerica','独立派政府在智利筹集经费和船只，为跨海前往秘鲁作准备。远征队于1820 年离港。','阿根廷政府 · 圣马丁与独立战争','https://www.argentina.gob.ar/noticias/17-de-agosto-paso-la-inmortalidad-del-general-jose-de-san-martin-2'],
      [1821,1822,'利马',-77.03,-12.05,'southamerica','独立派进入利马，王党仍掌握高原腹地。圣马丁在瓜亚基尔会谈之后退出秘鲁的领导工作。','阿根廷政府 · 圣马丁诞辰纪念传记','https://www.argentina.gob.ar/node/358831']
    ],
    'waikato-war': [
      [1863,1863,'朗吉里里',175.13,-37.43,'oceania','英军越过毛利王运动的北界后向南推进。怀卡托河沿岸多处聚落易手，王都也被占领。','新西兰历史网 · 怀卡托战争','https://nzhistory.govt.nz/war/war-in-waikato'],
      [1864,1864,'奥拉考',175.43,-38.06,'oceania','战事转到南部农业区。奥拉考抵抗结束后，殖民政府在怀卡托大规模没收土地。','新西兰历史网 · 怀卡托战争','https://nzhistory.govt.nz/war/war-in-waikato']
    ],
    'franco-prussian-war': [
      [1870,1870,'色当',4.94,49.7,'europe','法国向普鲁士宣战后，德意志诸邦联合参战。色当之败引发法国政权更替，新成立的国防政府继续抵抗。','法国国防部历史资料库 · 普法战争年表','https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8'],
      [1871,1871,'凡尔赛',2.12,48.81,'europe','巴黎围城结束前后，德意志帝国成立。双方先签停战协定，最终在法兰克福确定边界与赔款。','法国国防部历史资料库 · 普法战争年表','https://www.cheminsdememoire.gouv.fr/sites/default/files/2020-07/DPMA_1870_DP_v16_web.pdf#page=8']
    ],
    'first-italo-ethiopian-war': [
      [1895,1895,'安巴阿拉吉',39.51,12.95,'africa','意大利从厄立特里亚向埃塞俄比亚北方扩张。孟尼利克二世号召各地抵抗，争夺集中在提格雷高原。','南非历史在线 · 阿杜瓦战役','https://www.sahistory.org.za/file/432984/download?token=oF9ariKn#page=4'],
      [1896,1896,'阿杜瓦',38.895,14.166,'africa','默克莱之围结束后，两军在阿杜瓦附近会战。意大利失利，同年十月与埃塞俄比亚签订和约。','南非历史在线 · 阿杜瓦战役','https://www.sahistory.org.za/file/432984/download?token=oF9ariKn#page=4']
    ],
    'south-african-war': [
      [1899,1899,'莱迪史密斯',29.78,-28.56,'africa','两个布尔共和国与英国开战。莱迪史密斯、金伯利和马弗京相继被围，英国向南非增派大量人员。','英国国家陆军博物馆 · 南非战争','https://www.nam.ac.uk/explore/boer-war'],
      [1900,1900,'比勒陀利亚',28.19,-25.75,'africa','英军解救被围各城，先后占领两共和国首府。布尔方面并未因首都易手停止抵抗。','南非历史在线 · 德拉雷生平与战争年表','https://sahistory.org.za/people/jacobus-herculaas-de-la-rey'],
      [1901,1902,'弗里尼欣',27.93,-26.67,'africa','战争分散到乡村，大批居民因农场破坏和拘禁流离失所。恶劣营地条件造成严重死亡，随后双方重启谈判。','英国国家陆军博物馆 · 南非战争','https://www.nam.ac.uk/explore/boer-war']
    ],
    'russo-japanese-war': [
      [1904,1904,'辽阳',123.17,41.27,'eastasia','日本与俄国围绕朝鲜和中国东北展开战争。旅顺港区被围，辽阳会战后俄军退向奉天。','美国海军战争学院 · 日俄战争史','https://usnwc.edu/_images/portals/0/NWCDepartments/Strategy-and-Policy-Department/ILC-SW-Fall-2024-Syllabus----Finalb19e.pdf#page=44'],
      [1905,1905,'对马海峡',129.5,34.45,'eastasia','旅顺失守后，双方又在奉天和对马海峡交战。美国出面斡旋，日俄代表在朴次茅斯议和。','美国国务院史学家办公室 · 朴次茅斯条约','https://history.state.gov/milestones/1899-1913/portsmouth-treaty']
    ],
    'bangladesh-liberation': [
      [1971,1971,'达卡·赛马场',90.4,23.73,'southasia','全国选举后权力交接失败，东巴基斯坦的政治抗议转为独立战争。临时政府成立，大批难民越境进入印度。','《孟加拉国百科全书》· 解放战争','https://en.banglapedia.org/index.php?title=War_of_Liberation%2C_The']
    ],
    'south-atlantic-1982': [
      [1982,1982,'斯坦利港',-57.85,-51.7,'southamerica','四月至六月，战事波及南大西洋多座岛屿及周边海域。阿根廷驻岛部队投降后，群岛的主权争议依旧。','英国国家陆军博物馆 · 福克兰群岛战争','https://www.nam.ac.uk/explore/british-army-and-falklands-war']
    ]
  };
})();
