// Resolve links saved by earlier editions to a single node on the main map.
(() => {
  'use strict';
  const alias={chibi:'red-cliffs-campaign','zhang-qian-mission':'zhang-qian'};
  // Older bookmarks name individual stops instead of numbering them.
  const legacyStops={
    'zhang-qian':{frontier:1,departure:2,steppe:4,dayuan:6,bactria:7,return:9,report:10,secondMission:11,wusun:12,reception:13,trade:14},
    'red-cliffs-campaign':{jingzhou:1,changban:2,flotilla:3,alliance:5,meeting:6,light:7,rain:8,siege:9,current:10,divide:11},
    galileo:{pisa:5,padua:6,venice:7,rooftop:8,moonlight:9,lights:10,satellites:11,messenger:12,venus:13,dialogue:15,trial:16,arcetri:17}
  };
  // Ordinals in previously shared URLs were assigned before the collection
  // grew. References are node IDs or the starting years of campaign phases.
  const previousStops={
    "greco-persian-wars":["ionian-revolt","marathon","salamis","plataea"],
    "qin-unification":["qin-annexes-han","handan-falls","daliang-falls","qin-unifies"],
    "second-punic-war":["saguntum-falls","rome-carthage-war","cannae","zama","carthage-peace"],
    "an-shi-rebellion":["fanyang-revolt","an-lushan-luoyang","tang-recovers-changan","shi-chaoyi-defeat"],
    "chu-han-contention":["hongmen-banquet","chu-han-pengcheng","chu-han-gaixia"],
    "jin-song-early-wars":["jingkang-kaifeng","yue-fei-yancheng","shaoxing-peace"],
    "genpei-war":["genpei-ichinotani","genpei-yashima","genpei-dannoura"],
    "mongol-song-war":["diaoyucheng-mongke","xiangyang-submission","wen-tianxiang-ganzhou","linan-submission","wen-tianxiang-wupoling","song-yamen"],
    "alexander-persian-campaign":["alexander-granicus","alexander-issus","alexander-gaugamela","alexander-persepolis"],
    "first-crusade":["urban-clermont","nicaea-surrender","antioch-1098","jerusalem-1099"],
    "third-crusade":["saladin-hattin","saladin-jerusalem","acre-1191","richard-ends-crusade"],
    "wars-of-the-roses":["first-st-albans","battle-bosworth","battle-stoke-field"],
    "peloponnesian-war":["plataea-war-begins","athens-syracuse-defeat","athens-surrenders-sparta"],
    "thirty-years-war":["prague-defenestration","white-mountain",1625,1630,"lutzen-king-dies",1635,"rocroi-french-victory","munster-french-envoys","westphalia"],
    "american-independence":["lexington","us-declaration","saratoga","yorktown","paris-1783"],
    "napoleonic-wars":[1803,"austerlitz",1808,"moscow-1812",1813,1814,"waterloo"],
    "first-opium-war":["humen-destruction","dinghai-1840","treaty-nanjing"],
    "us-civil-war":["fort-sumter","gettysburg","appomattox"],
    "sino-japanese-1894":["pungdo-1894","weihai-1895","shimonoseki"],
    "world-war-one":["sarajevo","marne-1914",1915,"verdun",1917,"western-front-armistice"],
    "chinese-resistance":["mukden-1931","lugou-1937","taierzhuang-1938",1939,1944,"china-surrender"],
    "second-world-war":["poland-1939",1940,1941,1942,"stalingrad","normandy-1944","hiroshima-bombing","tokyo-surrender"],
    "korean-war":["seoul-june-1950","inchon-1950","unsan-1950",1951,"panmunjom-1953"],
    "vietnam-war":[1955,1964,1965,"tet-1968",1969,"paris-1973",1974,"saigon-1975"],
    "gulf-war":["kuwait-invasion","kuwait-liberation"],
    "taiping-rebellion":["jintian-1851","tianjing-1853",1856,1860,"tianjing-1864"],
    "three-feudatories":["wu-sangui-kunming-1673","wu-sangui-hengzhou","qing-kunming-1681"],
    "second-opium-war":["arrow-war-canton-1856","tianjin-treaties-1858","dagu-1859","beijing-conventions-1860"],
    "xinhai-revolution":["guangzhou-uprising-1911","wuchang-1911","roc-inaugurated","qing-abdicates-1912"],
    "national-revolutionary-army-expedition":["guangzhou-northern-expedition","wuchang-northern-expedition","beijing-northern-expedition"],
    "chinese-civil-war-mainland":["xuanhuadian-1946","jinzhou-1948","chen-guanzhuang-1949","nanjing-crossing-1949","haikou-1950"],
    "du-fu":["li-bai-du-fu","du-fu-qinzhou","du-fu-chengdu","du-fu-arrive-kuizhou","du-fu-kuizhou"],
    "su-shi":["su-shi-mizhou","su-shi-xuzhou","su-shi-chibi","su-shi-hangzhou","su-shi-huizhou","su-shi-danzhou"],
    "confucius":["confucius-zou","confucius-zhongdu","confucius-qufu-return","confucius-death"],
    "li-bai":["li-bai-changan","li-bai-du-fu","li-bai-xunyang","li-bai-dangtu"],
    "bai-juyi":["bai-juyi-jiangzhou","bai-juyi-pipa","bai-juyi-hangzhou","bai-juyi-suzhou"],
    "li-qingzhao":["li-qingzhao-bianjing","li-qingzhao-qingzhou","li-qingzhao-jiankang","li-qingzhao-jinhua"],
    "wang-yangming":["wang-yangming-longchang","wang-yangming-luling","wang-yangming-nanchang","wang-yangming-tianquan"],
    "xu-xiake":["xu-xiake-ninghai","xu-xiake-huangshan","xu-xiake-huashan","xu-xiake-wutai","xu-xiake-jiangyin"],
    "leonardo-da-vinci":["leonardo-virgin-rocks","leonardo-last-supper","leonardo-mantua","leonardo-anghiari","leonardo-rome","leonardo-amboise"],
    "isaac-newton":["newton-lucasian","newton-principia","newton-mint"],
    "charles-darwin":["darwin-beagle","darwin-galapagos","darwin-origin"],
    "marie-curie":["curie-paris","curie-elements","curie-sorbonne"],
    "albert-einstein":["einstein-relativity","einstein-eth","einstein-gr"],
    "nelson-mandela":["mandela-trial","mandela-released","mandela-inauguration"],
    "lu-xun":["lu-xun-sendai","lu-xun-madman","lu-xun-left-league"]
  };

  function numberedStop(track,number,year) {
    const {id,nodes}=track;
    // The same ordinal can refer to two editions of a biography. The year
    // in a saved link disambiguates visits added before the life dates.
    const original=previousStops[id]?.[number-1];
    const prior=track.kind==='person'?nodes.filter(n=>!n.life)[number-1]?.id:null;
    for(const ref of [original,prior]){
      if(ref&&(!year||ref===year||nodes.some(n=>n.id===ref&&n.year===year)))return ref;
    }
    const entries=nodes.slice();
    for(const [year] of window.ATLAS_CAMPAIGN_CONTEXT?.[id]||[]){
      if(!entries.some(n=>n.year===year))entries.push({year});
    }
    const stop=entries.sort((a,b)=>a.year-b.year)[number-1];
    return stop?.id||stop?.year;
  }

  window.atlasLegacyNode=(params,catalog)=>{
    const key=params.get('journey')||(params.get('mode')==='tour'&&params.get('track'));
    const id=Object.hasOwn(alias,key)?alias[key]:key;
    const track=catalog?.trackById.get(id);
    if(!track)return null;
    const atYear=y=>track.nodes.find(n=>n.year===y)||catalog.positionsAt(y).find(n=>n.tracks.includes(track));
    const resolve=ref=>{
      if(typeof ref==='number')return atYear(ref);
      const direct=catalog.byId.get(ref);
      if(direct?.tracks.includes(track))return direct;
      for(const prefix of ['year-','position-'+id+'-']){
        if(ref?.startsWith(prefix))return atYear(Number(ref.slice(prefix.length)));
      }
    };
    const year=Number(params.get('year'));
    const names=legacyStops[id],chapter=params.get('chapter');
    const number=Number(params.get('stop'))||(names&&Object.hasOwn(names,chapter)?names[chapter]:0);
    let node=resolve(params.get('journeyNode'));
    if(!node&&Number.isInteger(number)&&number>0){
      const step=window.ATLAS_JOURNEYS[id]?.steps[number-1];
      node=step?catalog.calendarNode(track,step):resolve(numberedStop(track,number,year));
    }
    return {track,node:node||atYear(year)||track.nodes[0]};
  };
})();
