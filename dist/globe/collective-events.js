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
