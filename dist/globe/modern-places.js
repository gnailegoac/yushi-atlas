// Gazetteer and government profiles for 1645–2000. These modules are loaded
// together on a modern year or an explicit cross-period place search.
(() => {
  'use strict';
  const sources = {
    deHeads:['德国联邦议院 · 历任联邦总统','https://www.bundestag.de/webarchiv/textarchiv/2010/30276542_kw25_bundesversammlung-202064'],
    deGov:['德国联邦政府 · 1949 年以来的联邦总理','https://www.bundeskanzler.de/bk-en/federal-chancellery/federal-chancellors-since-1949'],
    frHeads:['法国总统府 · 历任共和国总统','https://www.elysee.fr/en/french-presidency/the-presidents-of-the-republic'],
    showa:['日本宫内厅 · 昭和天皇','https://www.kunaicho.go.jp/en/learn/about/history/history11.html'],
    sgHeads:['新加坡总统府 · 历任总统','https://www.istana.gov.sg/the-president/former-presidents/'],
    sgGov:['新加坡总理公署 · 历任总理','https://www.pmo.gov.sg/about-us/past-prime-ministers/'],
    seKing:['瑞典王室 · 卡尔十六世·古斯塔夫','https://www.kungahuset.se/english/royal-house/hm-the-king'],
    popes:['圣座 · 历任教宗','https://www.vatican.va/content/vatican/en/holy-father.html'],
    cyHeads:['塞浦路斯总统府 · 历任总统','https://www.gov.cy/presidency/en/about/past-presidents/'],
    mvHeads:['马尔代夫总统府 · 历任总统','https://presidency.gov.mv/PO/FormerPresidents/7'],
    uganda:['乌干达总统府 · 穆塞韦尼履历','https://statehouse.go.ug/the-state-house/president/'],
    brunei:['外交部 · 文莱国家概况','https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/yz_676205/1206_677004/1206x0_677006/'],
    cameroon:['外交部 · 喀麦隆国家概况','https://www.mfa.gov.cn/gjhdq_676201/gj_676203/fz_677316/1206_677848/1206x0_677850/'],
    eritrea:['外交部 · 厄立特里亚国家概况','https://www.mfa.gov.cn/gjhdq_676201/gj_676203/fz_677316/1206_677558/1206x0_677560/'],
    congo:['外交部 · 刚果（布）国家概况','https://www.mfa.gov.cn/gjhdq_676201/gj_676203/fz_677316/1206_677656/1206x0_677658/'],
    jordan:['外交部 · 约旦国家概况','https://www.mfa.gov.cn/gjhdq_676201/gj_676203/yz_676205/1206_677268/1206x0_677270/'],
    morocco:['外交部 · 摩洛哥国家概况','https://www.mfa.gov.cn/gjhdq_676201/gj_676203/fz_677316/1206_678212/1206x0_678214/'],
    belarus:['外交部 · 白俄罗斯国家概况','https://www.mfa.gov.cn/web/gjhdq_676201/gj_676203/oz_678770/1206_678892/'],
    timorAdmin:['联合国 · 东帝汶过渡行政当局负责人','https://peacekeeping.un.org/sites/default/files/past/etimor/UntaetF.htm'],
    ukpmall:['英国政府 · 历任首相','https://www.gov.uk/government/history/past-prime-ministers'],
    frSecond:['法国总统府 · 路易·拿破仑·波拿巴','https://www.elysee.fr/louis-napoleon-bonaparte'],
    southafrica:['南非总统府 · 历届政府与国家元首','https://thepresidency.gov.za/history'],
    untaet:['联合国 · 东帝汶过渡行政当局','https://peacekeeping.un.org/mission/past/etimor/etimor.htm'],
    allied:['美国国务院史学办公室 · 德国分区占领','https://history.state.gov/milestones/1945-1952/germany'],
    maozedong:['《大英百科全书》· 毛泽东','https://www.britannica.com/biography/Mao-Zedong'],
    huaguofeng:['《大英百科全书》· 华国锋','https://www.britannica.com/biography/Hua-Guofeng'],
    deng:['《大英百科全书》· 邓小平','https://www.britannica.com/biography/Deng-Xiaoping'],
    congress:['美国国会研究处 · 历次国会会址','https://www.congress.gov/crs-product/IF12533'],
    southernming:['《欧洲汉学学会学刊》· 南明朝廷迁徙','https://journals.univie.ac.at/index.php/jeacs/article/view/8623'],
    iran:['《伊朗百科全书》· 萨法维王朝','https://www.iranicaonline.org/articles/iran-ii2-islamic-period-page-4/'],
    ottoman:['剑桥大学出版社 · 奥斯曼帝国年代和苏丹年表','https://assets.cambridge.org/97805215/47826/frontmatter/9780521547826_frontmatter.pdf#page=16'],
    deccan:['大都会艺术博物馆 · 德干诸苏丹国与莫卧儿王朝','https://resources.metmuseum.org/resources/metpublications/pdf/Sultans_of_Deccan_India_1500_1700.pdf'],
    papal:['梵蒂冈城国 · 城国的历史','https://www.vaticanstate.va/en/state-and-government/general-informations/origins-and-nature.html'],
    kongo:['联合国教科文组织 · 姆班扎刚果','https://whc.unesco.org/en/list/1511/'],
    gondar:['联合国教科文组织 · 贡德尔皇城','https://whc.unesco.org/en/list/19/'],
    genoa:['热那亚总督宫 · 宫殿沿革','https://palazzoducale.genova.it/en/home/visit/history-of-the-castle/'],
    ragusa:['联合国教科文组织 · 杜布罗夫尼克旧城','https://whc.unesco.org/en/list/95/'],
    prague:['联合国教科文组织 · 布拉格历史中心','https://whc.unesco.org/en/list/616/'],
    vaduz:['《大英百科全书》· 瓦杜兹','https://www.britannica.com/place/Vaduz'],
    marino:['联合国教科文组织 · 圣马力诺历史中心','https://whc.unesco.org/en/list/1245/'],
    tuscany:['托斯卡纳大区 · 佛罗伦萨旧宫','https://www.visittuscany.com/en/attractions/palazzo-vecchio-in-florence/'],
    lisbon:['《大英百科全书》· 里斯本','https://www.britannica.com/place/Lisbon'],
    britishMonarchs:['英国王室 · 历代君主','https://www.royal.uk/kings-and-queens-1066'],
    cromwell:['英国议会 · 护国政体','https://www.parliament.uk/about/living-heritage/evolutionofparliament/parliamentaryauthority/civilwar/overview/protectorate/'],
    shoguns:['《大英百科全书》· 江户时代','https://www.britannica.com/event/Tokugawa-period'],
    joseonkings:['韩国国史编纂委员会 · 朝鲜王朝实录','https://sillok.history.go.kr/'],
    romanovs:['《大英百科全书》· 罗曼诺夫王朝','https://www.britannica.com/topic/Romanov-dynasty'],
    afghan:['联合国难民署档案 · 2000年阿富汗局势','https://www.refworld.org/reference/annualreport/usdos/2001/en/25964'],
    spain:['《大英百科全书》· 腓力四世','https://www.britannica.com/biography/Philip-IV-king-of-Spain-and-Portugal'],
    ataturk:['《大英百科全书》· 凯末尔','https://www.britannica.com/biography/Kemal-Ataturk'],
    indiaPM:['印度总理办公室 · 历任总理','https://www.pmindia.gov.in/en/former_prime_ministers/'],
    napoleon:['拿破仑基金会 · 拿破仑一世','https://www.napoleon.org/en/history-of-the-two-empires/biographies/napoleon-bonaparte/'],
    lenin:['《大英百科全书》· 列宁','https://www.britannica.com/biography/Vladimir-Lenin'],
    stalin:['《大英百科全书》· 斯大林','https://www.britannica.com/biography/Joseph-Stalin'],
    gorbachev:['诺贝尔奖 · 戈尔巴乔夫传记','https://www.nobelprize.org/prizes/peace/1990/gorbachev/biographical/'],
    factbook:['《世界概况》2000 年版 · 首都与政府驻地','https://edu.ametsoc.org/DS-Ocean/factbook-2000/fields/capital.html'],
    history:['历史首都年表 · Gleditsch–Ward 各国的迁都记录','https://svmiller.com/peacesciencer/reference/gw_capitals.html'],
    qing:['联合国教科文组织 · 北京和沈阳的明清皇宫','https://whc.unesco.org/en/list/439/'],
    taiping:['《大英百科全书》· 太平天国','https://www.britannica.com/event/Taiping-Rebellion'],
    edo:['东京观光财团 · 江户与东京','https://www.gotokyo.org/en/see-and-do/history/index.html'],
    joseon:['首尔市政府 · 城市沿革','https://english.seoul.go.kr/seoul-views/meaning-of-seoul/1-history/'],
    delhi:['德里旅游局 · 德里历代都城','https://delhitourism.gov.in/aboutus/history_of_delhi.html'],
    russia:['《大英百科全书》· 圣彼得堡城市史','https://www.britannica.com/place/St-Petersburg-Russia/History'],
    kremlin:['联合国教科文组织 · 莫斯科克里姆林宫和红场','https://whc.unesco.org/en/list/545/'],
    versailles:['凡尔赛宫 · 路易十四迁驻王廷','https://en.chateauversailles.fr/discover/history/key-dates/versailles-capital-kingdom-1682'],
    chongqing:['美国国务院历史档案 · 1937年中国政府迁驻重庆','https://history.state.gov/historicaldocuments/frus1937v03/d768'],
    beiyang:['河北省政协《文史精华》· 民国时期历任国家元首','https://www.hebzx.gov.cn/system/2024/06/23/030294474.shtml'],
    nationalist:['国史馆 · 国民政府档案','https://ahonline.drnh.gov.tw/'],
    qingrulers:['史密森尼国立亚洲艺术博物馆 · 清朝','https://asia-archive.si.edu/learn/for-educators/teaching-china-with-the-smithsonian/explore-by-dynasty/qing-dynasty/'],
    dorgon:['《大英百科全书》· 多尔衮','https://www.britannica.com/biography/Dorgon'],
    cixi:['《大英百科全书》· 慈禧','https://www.britannica.com/biography/Cixi'],
    roc:['历任领导人传记与任期','https://www.president.gov.tw/Page/81'],
    prc:['人民网 · 历届中华人民共和国主席、副主席','https://cpc.people.com.cn/daohang/n/2013/0307/c357001-20703935.html'],
    premiers:['中华人民共和国国务院总理任职年表','https://zh.wikipedia.org/wiki/中华人民共和国国务院总理'],
    us:['美国弗吉尼亚大学米勒中心 · 历任总统','https://millercenter.org/president'],
    russhead:['俄罗斯总统办公室 · 弗拉基米尔·普京履历','https://en.kremlin.ru/structure/president/presidents'],
    uk:['英国王室 · 伊丽莎白二世','https://www.royal.uk/queen-elizabeth-ii'],
    ukpm:['英国政府 · 历任首相托尼·布莱尔','https://www.gov.uk/government/history/past-prime-ministers/tony-blair'],
    fr:['法国总统府 · 雅克·希拉克','https://www.elysee.fr/jacques-chirac'],
    frpm:['法国政府 · 历届政府','https://www.info.gouv.fr/les-premiers-ministres-de-la-ve-republique'],
    jp:['日本宫内厅 · 上皇与上皇后','https://www.kunaicho.go.jp/en/learn/about/history/history02.html'],
    jppm:['日本首相官邸 · 历届内阁','https://japan.kantei.go.jp/past_cabinet/index.html'],
    usSeat:['美国参议院 · 从费城迁都华盛顿','https://www.senate.gov/about/historic-buildings-spaces/meeting-places/philadelphia.htm']
  };
  const {seats,offices,officeHistory} = window.MODERN_FACTS_DATA;
  function sourceFor(key, fallback) {
    return /^\d+#P(?:35|36|6)$/.test(key)
      ? ['维基数据 · 历史任期与政治中心','https://www.wikidata.org/wiki/Special:PermanentLink/'+key]
      : sources[key] || sources[fallback];
  }
  const seatPoints = seats.map(([polity,from,to,name,lon,lat,zone,spelling,kind,key]) => {
    const [source,sourceUrl] = sourceFor(key || (polity==='United States of America'?'usSeat':''),to===2000?'factbook':'history');
    return {polity,from,to,name,lon,lat,zone,kind,source,sourceUrl,world:true,rank:1,major:true,
      aliases:spelling.split('|'),nameBasis:'历史地名',capitalPolities:[polity]};
  });
  // A renamed city may remain on the map without being a political seat.
  const cityArticles={'Guangzhou':'Guangzhou','Shanghai':'Shanghai','Hong Kong':'Hong-Kong','Beiping':'Beijing','New Orleans':'New-Orleans','New York':'New-York-City','Sydney':'Sydney-New-South-Wales','Cape Town':'Cape-Town'};
  const cities = [
    [1645,2000,'苏州',120.62,31.30,'asia','Suzhou','814'],
    [1645,2000,'澳门',113.54,22.19,'asia','Macau|Macao','1110'],
    [1645,2000,'广州',113.26,23.13,'asia','Guangzhou|Canton',''],
    [1843,2000,'上海',121.49,31.24,'asia','Shanghai',''],
    [1841,2000,'香港',114.17,22.28,'asia','Hong Kong',''],
    [1928,1936,'北平',116.39,39.90,'asia','Beiping|Peiping|北京',''],
    [1945,1948,'北平',116.39,39.90,'asia','Beiping|Peiping|北京',''],
    [1645,2000,'长崎',129.88,32.75,'asia','Nagasaki','1495'],
    [1645,2000,'威尼斯',12.34,45.44,'europe','Venice|Venezia','394'],
    [1645,2000,'里昂',4.84,45.76,'europe','Lyon','872'],
    [1645,2000,'波托西',-65.75,-19.59,'south-america','Potosí','420'],
    [1645,2000,'库斯科',-71.98,-13.52,'south-america','Cusco|Cuzco','273'],
    [1718,2000,'新奥尔良',-90.07,29.95,'north-america','New Orleans|La Nouvelle-Orléans',''],
    [1664,1672,'纽约',-74.01,40.71,'north-america','New York',''],
    [1674,2000,'纽约',-74.01,40.71,'north-america','New York',''],
    [1800,2000,'悉尼',151.21,-33.86,'oceania','Sydney',''],
    [1652,2000,'开普敦',18.42,-33.93,'africa','Cape Town|Kaapstad',''],
    [1645,2000,'廷巴克图',-3.01,16.77,'africa','Timbuktu','119']
  ].map(([from,to,name,lon,lat,zone,spelling,unesco])=>({
    from,to,name,lon,lat,zone,world:true,rank:2,major:true,kind:'城市',aliases:spelling.split('|'),nameBasis:'历史地名',
    source:unesco?'联合国教科文组织 · 世界遗产档案':'《大英百科全书》· 城市史',
    sourceUrl:unesco?'https://whc.unesco.org/en/list/'+unesco+'/':'https://www.britannica.com/place/'+cityArticles[spelling.split('|')[0]]
  }));
  const byPolity = new Map();
  for(const [key,from,to,role,name,reference] of offices){
    if (!byPolity.has(key)) byPolity.set(key,[]);
    const [source,sourceUrl]=sourceFor(reference,'history');
    byPolity.get(key).push({from,to,role,name,source,sourceUrl});
  }
  const keyOf=region=>(region.originalName||'').replace(/^\((.*)\)$/,'$1');
  const active=(row,year)=>row.from<=year && row.to>=year;
  function modernPlacesAt(year,regions) {
    if(!Number.isInteger(year)||year<1645||year>2000)return [];
    // Searches across unloaded years can use the dated, translated place catalog
    // without causing hundreds of boundary requests. Actual frames supply their
    // polity list and only receive seats belonging to a polity drawn in that year.
    const owners=regions && new Map(regions.filter(r=>!r.groupedPolities).map(r=>[keyOf(r),r.name]));
    const points=[];
    for(const row of seatPoints){
      if(!active(row,year) || (owners && !owners.has(row.polity)))continue;
      const owner=owners?.get(row.polity)||window.modernRegionsAt?.labelFor?.(row.polity)||row.name;
      const point=points.find(p=>p.name===row.name && Math.abs(p.lon-row.lon)<.09 && Math.abs(p.lat-row.lat)<.09);
      if(point){
        if(!point.capitalPolities.includes(row.polity)){
          point.capitalPolities.push(row.polity);point.capitalOf+='／'+owner;
          point.seatRecords[row.polity]=row;
        }
      }else points.push({...row,capitalOf:owner,capitalPolities:[row.polity],seatRecords:{[row.polity]:row}});
    }
    for(const city of cities)if(active(city,year)&&!points.some(p=>p.name===city.name && Math.abs(p.lon-city.lon)<.12 && Math.abs(p.lat-city.lat)<.12))points.push(city);
    return points;
  }
  modernPlacesAt.all=[...seatPoints,...cities];
  modernPlacesAt.changeYears=[...new Set(modernPlacesAt.all.flatMap(p=>[p.from,p.to+1]))].filter(y=>y<=2000).sort((a,b)=>a-b);
  window.modernPlacesAt=modernPlacesAt;
  const government=new Set(['首相','总理','代总理','国务院总理','政务院总理','内阁总理大臣','政府首脑','人民委员会主席','苏共中央总书记','中共中央主席','中共中央军委主席','摄政王','训政皇太后','过渡行政长官']);
  window.modernOfficeFactsAt=(region,year)=>{
    const key=keyOf(region);
    const records=(byPolity.get(key)||[]).filter(p=>active(p,year));
    // Keep the archival extract compact. Create evidence links only for
    // the requested polity and year, including in the single-file edition.
    const history=window.BOUNDARY_BUCKETS?.officeHistoryAt?.(year)??officeHistory;
    for(const [role,terms] of history?.[key]||[]){
      const term=terms.find(([from,to])=>from<=year && year<=to);
      if(!term)continue;
      const [from,to,name,revision]=term;
      records.push({from,to,role,name,source:'维基数据 · '+name+'的任职记录',
        sourceUrl:'https://www.wikidata.org/wiki/Special:PermanentLink/'+revision+'#P39'});
    }
    const heads=records.filter(p=>!government.has(p.role));
    const headNames=new Set(heads.map(p=>p.name));
    const authorities=records.filter(p=>government.has(p.role)&&!headNames.has(p.name));
    const facts={};
    if(year===2000 && key==='Afghanistan')Object.assign(facts,{
      capitalKind:'政府驻地',capitalStatus:'拉巴尼政府活动于东北部，喀布尔由塔利班控制。',
      capitalSource:sources.afghan[0],capitalSourceUrl:sources.afghan[1]
    });
    if(key==='British Overseas Territories'||key==='Russian-occupied territories')Object.assign(facts,{
      capitalKind:'行政中心',capitalStatus:'各辖区分别设行政机构。'
    });
    if(heads.length){
      facts.rulerCoverage='named';
      facts.rulerRows=heads.map(p=>({...p,kind:p.role}));
      facts.ruler=heads.map(p=>p.name).join('、');
      facts.rulerSource=heads[0].source;facts.rulerSourceUrl=heads[0].sourceUrl;
    }
    if(authorities.length)facts.authorityRows=authorities.map(p=>({...p,office:true}));
    if(!heads.length&&!authorities.length)Object.assign(facts,{rulerCoverage:'unrecorded',rulerStatus:'本年统治者尚未收录'});
    return facts;
  };
})();
