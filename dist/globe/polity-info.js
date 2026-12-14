// Inclusive years use the atlas's end-of-year convention (no year zero).
(() => {
  'use strict';

  const refs = {
    qinHan: ['中国国家博物馆 · 秦汉时期', 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail4.html'],
    hanSystem: ['中国国家博物馆 · 秦汉文明', 'https://www.chnmuseum.cn/Portals/0/web/zt/20170916qhwm/pc/index.html'],
    qin: ['中国传媒大学 · 中国通史：秦汉', 'https://cuctongshi.cuc.edu.cn/2021/0331/c7329a179335/page.htm'],
    chronology: ['《中国历史年表》· 历代帝王表', 'https://ilib.byau.edu.cn/_upload/article/files/03/c9/e35e6c8d4bae928e933dafbde16c/a6a52d34-9185-429d-9921-e70d00e22cf7.pdf#page=8'],
    wu: ['南京市地方志 · 东吴两次迁都', 'https://dfz.nanjing.gov.cn/gzdt/202403/t20240315_4186987.html'],
    jin: ['中国国家博物馆 · 三国两晋南北朝时期', 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail5.html'],
    yin: ['联合国教科文组织 · 殷墟', 'https://whc.unesco.org/en/list/1114/'],
    gogy: ['联合国教科文组织 · 高句丽王城与王陵', 'https://whc.unesco.org/en/list/1135/'],
    liusong: ['山东省地方志 · 南北朝建置', 'https://shandong-chorography.org/database/a/section/3/article/15/'],
    eastern: ['南阳市 · 东汉末年的地方势力', 'https://m.nanyang.gov.cn/2020/12-24/296208.html'],
    steppe: ['内蒙古党史方志网 · 匈奴时期建置', 'https://nmgqq.com.cn/quqinggailan/jianzhiyange/neimengguzizhiqu/13617/13617.html'],
    nanyue: ['广州秦汉考古成果展 · 南越国', 'https://m.ccdi.gov.cn/content/ba/29/80927.html'],
    xiyu: ['中国人民大学清史研究所 · 西汉西域屯田', 'https://iqh.ruc.edu.cn/old/zglsdlyj/lsdl_lzjj/xqzmddlyj/70bc91480902495a885857439a880dd1.htm'],
    geography: ['《世界历史地图集》· 春秋战国', 'https://icc.swu.edu.cn/__local/D/A4/EA/A6EFF6C7DDF8165F65724232E1F_DC1B13A0_1D74646.pdf#page=20'],
    liang: ['国家人文历史 · 河西五凉', 'https://www.gjrwls.com/jinghua/20240930/1025464349717692416.html'],
    sixteen: ['钱穆《国史大纲》· 五胡十六国', 'https://www.zzrvtc.edu.cn/_upload/article/files/cd/bd/284ff6204f078234ff90cc3ddd25/9eb8ba2e-b4d4-46a1-9897-09fe0e533fb0.pdf#page=161'],
    warlords: ['《三国志》· 董卓、袁氏与刘表传', 'https://zh.wikisource.org/wiki/三國志/卷06'],
    governors: ['《三国志》· 公孙氏、陶谦与张鲁等传', 'https://zh.wikisource.org/wiki/三國志/卷08'],
    shi: ['《三国志》· 士燮传', 'https://zh.wikisource.org/wiki/三國志/卷49#士燮'],
    giaozhi: ['《后汉书》· 南蛮西南夷列传', 'https://zh.wikisource.org/wiki/後漢書/卷86'],
    court: ['《史记》卷一百一十 · 匈奴列传','https://zh.wikisource.org/wiki/史記/卷110'],
    jolbon: ['北京大学考古文博学院 · 高句丽王都考古','https://archaeology.pku.edu.cn/info/1031/41775.htm'],
    gogySeats: ['吉林大学东北民族研究中心 · 集安地区高句丽的城与都','https://dbmz.jlu.edu.cn/info/1051/1218.htm'],
    earlyShang: ['全国哲学社会科学工作办公室 · 中国古代都城的选址与布局','https://www.nopss.gov.cn/n1/2023/0809/c448861-40053347.html'],
    minyue: ['福州市历史文化名城管委会 · 闽越都城的考古调查','https://www.fuzhou.gov.cn/zgfzzt/lswhmcgwh/zwgk/ztzl/bhqy/202102/t20210224_4032032.htm'],
    jinCaptivity: ['洛阳市地方志 · 永嘉五年至六年','https://oss.ly.gov.cn/upload-file/files/20241218/4bf4f3e74241441c9b6f9dc5f46ace8f.pdf#page=90'],
  };

  // Entries describe the polity in the named interval, never a similarly named
  // later dynasty (e.g. Wei in the Warring States and the Cao-family Wei).
  const descriptions = {
    商: [[-1300,-1047,'王室在洹河两岸营建宫殿和宗庙，甲骨卜辞记下了祭祀、田猎等王室活动。','yin']],
    秦: [[-350,-222,'秦国以关中为中心，商鞅变法后以县制和军功爵制治理国土。','qin'],
         [-221,-208,'秦兼并六国后推行郡县制，统一文字、货币和度量衡。','qinHan']],
    齐: [[-750,-222,'齐国的腹地在今山东北部，临淄连接海岱地区与中原。','geography']],
    鲁: [[-750,-257,'鲁国以曲阜一带为中心，地处泰山以南。','geography']],
    晋: [[-750,-404,'晋国兴起于汾水流域，位居黄河以东。','geography']],
    宋: [[-750,-287,'宋国的政治中心在商丘一带，位于中原东部。','geography']],
    吴: [[-750,-474,'吴国的核心区域在长江下游、太湖周围。','geography']],
    越: [[-750,-404,'越国兴起于会稽一带，其地连接太湖平原和东南沿海。','geography']],
    陈: [[-750,-479,'陈国位于今河南东部，核心地区在宛丘一带。','geography']],
    西汉: [[-202,8,'刘邦建立汉朝。地方由朝廷直辖的郡与受封的诸侯王国共同组成。','hanSystem']],
    南越: [[-202,-112,'赵佗在岭南建立南越国，以番禺为都城。','nanyue']],
    匈奴: [[-209,47,'单于是最高首领，左右贤王分领东西两翼的游牧地区。','steppe']],
    西域都护府: [[-60,8,'西汉在西域设置的军政机构，首任都护为郑吉，职责包括监护诸国和统领屯田。','xiyu']],
    '交趾（二征起兵）': [[36,39,'史料将征侧、征贰起兵记在公元40年。底图的这段分期早于起兵。','giaozhi'],
                       [40,42,'征侧与征贰在交趾起兵，其势力延伸至岭南以南的多个郡。','giaozhi']],
    东汉: [[25,188,'刘秀重建汉朝，朝廷以洛阳盆地为政治中心。','qinHan']],
    刘表: [[191,207,'刘表以荆州为据地，其势力位于中原与长江中游之间。','eastern']],
    刘璋: [[195,213,'刘璋继父亲刘焉统领益州，以四川盆地为腹地。','eastern']],
    刘焉: [[189,193,'刘焉任益州牧，掌握了以四川盆地为中心的地方势力。','eastern']],
    孙策: [[196,199,'孙策以江东为根据地，孙氏的势力由此在长江下游立足。','eastern']],
    孙权: [[201,220,'孙权接掌兄长孙策在江东的军政势力。','wu']],
    袁绍: [[192,201,'袁绍以冀州为根基，是东汉末年河北的主要势力。','eastern']],
    袁术: [[194,198,'袁术把势力中心移至淮南，驻于寿春。','warlords']],
    袁尚: [[202,206,'袁绍之子袁尚继掌冀州，与兄长袁谭争夺河北的部众和地盘。','warlords']],
    袁谭: [[202,204,'袁谭是袁绍长子，以青州兵众与袁尚争夺河北。','warlords']],
    公孙瓒: [[191,198,'公孙瓒以幽州为根据地，长期与袁绍争夺河北。','governors']],
    辽东公孙氏: [[190,236,'公孙氏世代经营辽东，以襄平为统治中心。','governors']],
    '燕（公孙渊）': [[237,237,'公孙渊自立为燕王，国都在辽东襄平。','governors']],
    陶谦: [[190,193,'陶谦任徐州牧，以徐州兵众经营淮泗一带。','governors']],
    张鲁: [[192,214,'张鲁据汉中，以祭酒治理各地，掌握汉中通往关中的通道。','governors']],
    交州士氏: [[190,225,'士燮任交趾太守，与兄弟们分别据有交州数郡。','shi']],
    曹魏: [[220,265,'曹丕承接曹操的势力建立魏朝，以中原为统治中心。','chronology']],
    蜀汉: [[221,262,'刘备在成都称帝，沿用汉的国号。益州和汉中构成政权的核心。','chronology']],
    孙吴: [[222,228,'孙权称吴王，沿长江经营荆、扬两州，以武昌为政治中心。','wu'],
           [229,279,'孙氏政权经营长江中下游，水路连接建业与上游重镇武昌。','wu']],
    西晋: [[280,303,'晋朝在灭吴后统一了此前分属魏、蜀、吴的地区。','jin']],
    东晋: [[317,419,'晋室南渡后延续于江南，与北方诸政权并立。','jin']],
    刘宋: [[420,420,'刘裕建立宋朝，沿用建康为都，地方实行州、郡、县三级建制。','liusong']],
    高句丽: [[180,420,'国内城与丸都山城位于今吉林集安，保存了高句丽的王城与王陵遗存。','gogy']],
    前凉: [[317,375,'张氏世掌凉州，在河西走廊形成地方政权。','liang']],
    后凉: [[386,402,'吕光以河西为根据地，所建政权史称后凉。','liang']],
    南凉: [[397,413,'秃发氏以河湟地区为根据地，与河西诸政权并立。','liang']],
    北凉: [[397,420,'北凉兴起于河西走廊，张掖和姑臧先后成为政治中心。','liang']],
    西凉: [[400,419,'李氏政权兴起于敦煌，活动范围主要在河西走廊西部。','liang']],
    前燕: [[337,369,'慕容氏从辽西发展壮大，建立了史称前燕的政权。','sixteen']],
    后燕: [[384,406,'慕容垂重建燕政权，史称后燕，与拓跋氏争夺河北。','sixteen']],
    南燕: [[398,409,'慕容德建立南燕，其势力由黄河以南向山东发展。','sixteen']],
  };

  // A name must also match a dated *capital* entry in the current gazetteer.
  // In particular the Wu capital is uncertain across 266 and the Jin court
  // had no securely attested capital at the end of 311–312.
  const capitalNames = {
    商:['殷'], 秦:['雍','咸阳'], 赵:['邯郸'], 齐:['临淄'], 魏:['大梁'],
    燕:['蓟'], 韩:['郑'], 郑:['郑'], 楚:['郢（寿春）'], 周王畿:['成周','王城'], 周:['成周','王城'],
    西汉:['长安'], 新:['常安'], 更始:['长安'], 东汉:['雒阳'], 汉廷:['雒阳','长安','许'],
    曹魏:['洛阳'], 蜀汉:['成都'], 孙吴:['武昌','建业'],
    西晋:['洛阳','长安'], 东晋:['建康'], 刘宋:['建康'], 成汉:['成都'],
    前秦:['长安'], 北魏:['平城'], 北燕:['龙城'], 夏:['统万城'], 西秦:['枹罕'], 北凉:['姑臧'],
  };

  // A gazetteer entry can be the contemporary capital of a *different* state.
  // These windows distinguish the owners of reused sites and of homonymous polities.
  const capitalWindows = {
    韩:[-375,-231], 郑:[-769,-376], 燕:[-770,-222], 魏:[-403,-226],
    楚:[-241,-224], 成汉:[304,346], 西晋:[266,315], 前秦:[351,384],
    北魏:[398,420], 北燕:[409,420], 夏:[418,420], 西秦:[412,420], 北凉:[412,420],
  };

  const rulers = {
    曹魏:[[220,225,'曹丕'],[226,238,'曹叡'],[239,253,'曹芳'],[254,259,'曹髦'],[260,265,'曹奂']],
    蜀汉:[[221,222,'刘备'],[223,262,'刘禅']],
    孙吴:[[222,251,'孙权'],[252,257,'孙亮'],[258,263,'孙休'],[264,279,'孙皓']],
    西晋:[[266,289,'司马炎'],[290,306,'司马衷'],[307,312,'司马炽'],[313,315,'司马邺']],
    汉廷:[[189,219,'刘协']],
  };

  const capitalNotes = {
    商:[[-1600,-1301,'商代前期曾数次迁都。','earlyShang']],
    匈奴:[[-209,47,'单于庭随季节迁徙。','court']],
    闽越:[[-202,-111,'冶','minyue']],
    高句丽:[[-37,2,'卒本（今辽宁桓仁一带）','jolbon'],
      [3,420,'集安一带的丸都山城与平地都邑共同构成王都。','gogySeats']],
    西晋:[[311,312,'洛阳陷落，怀帝被俘；长安朝廷尚未正式重建。','jinCaptivity']],
    孙吴:[[266,266,'孙皓于农历十二月从武昌还都建业。','wu']],
  };

  function capitalAt(year, name, places) {
    const seat = places.find(p => !p.world && p.capitalOf === name);
    if (seat) return seat;
    const window = capitalWindows[name];
    if (window && (year < window[0] || year > window[1])) return;
    // The dated place records distinguish, for example, Han's move to Xu
    // from the same city's later use as an ordinary county of Wei.
    const names = capitalNames[name];
    if (!names) return;
    return places.find(place => !place.world && !place.capitalOf && place.kind === '都城' && Number.isInteger(place.from) && names.includes(place.name));
  }

  // World shapes are split at the date line during import.
  function insideRing(lon, lat, ring) {
    let inside = false;
    for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
      const [x0,y0] = ring[j], [x1,y1] = ring[i];
      if ((y0 > lat) !== (y1 > lat) && lon < (x1-x0)*(lat-y0)/(y1-y0)+x0) inside = !inside;
    }
    return inside;
  }

  function covers(geometry,lon,lat) {
    const parts = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    return parts.some(([edge,...holes]) => insideRing(lon,lat,edge) && !holes.some(hole => insideRing(lon,lat,hole)));
  }
  function mappedPlaces(frame, region, capital) {
    const geometry = region.geometry;
    if (!geometry) return [];
    const overrides = region.world ? [] : frame.regions.filter(r=>r.overlayLocal);
    const found = new Set();
    const seats = new Set(Array.isArray(capital) ? capital.map(p=>p.name) : [capital]);
    for (const place of frame.places) {
      // A polity card highlights key places. Minor settlements remain
      // available in the gazetteer and on the detailed map.
      if (place.rank > 2 && !place.major && !place.capitalOf) continue;
      const {name,lon,lat} = place;
      if (seats.has(name) || found.has(name)) continue;
      if (covers(geometry,lon,lat) && !overrides.some(r=>covers(r.geometry,lon,lat))) {
        found.add(name);
        if (found.size === 3) break;
      }
    }
    return [...found];
  }

  function polityProfile(frame, region) {
    if (!frame || !region || !frame.regions.includes(region)) return null;
    const {year,eraName,coverageLabel} = frame;
    const {name} = region;
    if (region.world) {
      const facts=window.worldPolityFactsAt?.(frame,region) || {};
      return {name,year,coverageLabel:'按图源分期重建',boundaryFrom:region.from,boundaryTo:region.to,
        boundarySource:region.source,boundarySourceUrl:region.sourceUrl,
        places:mappedPlaces(frame,region,facts.capitalPoints),...facts,...(year>=1645 ? window.modernOfficeFactsAt?.(region,year) : window.datedRulerFacts?.(region,year))};
    }
    const alternate = frame.additionalBoundarySources?.find(entry => entry.source.startsWith(name + ' · '));
    const boundary = alternate && year <= 420 ? window.periodAtlasAt(year) : frame;
    const info = {
      name, year, eraName, coverageLabel:boundary.coverageLabel || coverageLabel,
      boundaryFrom:region.from ?? boundary.from ?? boundary.boundaryFrom,
      boundaryTo:region.to ?? boundary.to ?? boundary.boundaryTo,
      boundarySource:alternate?.source || frame.boundarySource,
      boundarySourceUrl:alternate?.sourceUrl || frame.boundarySourceUrl,
    };
    if (year > 420) {
      Object.assign(info, window.laterPolityFactsAt(frame, name));
      if (!info.ruler) Object.assign(info,window.datedRulerFacts?.(region,year));
      info.places = mappedPlaces(frame, region, info.capital);
      return info;
    }
    const description = descriptions[name]?.find(([from,to]) => from <= year && year <= to);
    if (description) {
      info.summary = description[2];
      [info.factsSource, info.factsSourceUrl] = refs[description[3]];
    }
    const capital = capitalAt(year, name, frame.places);
    if (capital) {
      info.capital = capital.name;
      info.capitalPoints = [capital];
      info.capitalKind = capital.kind;
      info.capitalModern = capital.modern;
      info.capitalSource = capital.source;
      info.capitalSourceUrl = capital.sourceUrl;
    } else {
      const note = capitalNotes[name]?.find(([from,to]) => from <= year && year <= to);
      if (note) {
        info.capitalStatus = note[2];
        [info.capitalSource,info.capitalSourceUrl] = refs[note[3]];
      }
    }
    const ruler = rulers[name]?.find(([from,to]) => from <= year && year <= to);
    if (ruler) {
      info.ruler = ruler[2];
      [info.rulerSource, info.rulerSourceUrl] = refs.chronology;
    } else Object.assign(info,window.datedRulerFacts?.(region,year));
    info.places = mappedPlaces(frame, region, info.capital);
    return info;
  }
  window.atlasSeatAt=(frame,region)=>{
    if(region.world)return window.worldPolityFactsAt?.(frame,region)?.capital;
    if(frame.year>420)return window.laterPolityFactsAt(frame,region.name)?.capital;
    return capitalAt(frame.year,region.name,frame.places)?.name;
  };
  window.polityInfoAt = (frame, region) => {
    const info=polityProfile(frame,region);
    if (info && frame.year<=1644) window.addGoverningAuthorities?.(info,region);
    return info;
  };
})();
