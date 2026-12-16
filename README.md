# 舆时 · 世界历史地球仪

[打开世界历史地球仪](https://gnailegoac.github.io/yushi-atlas/)

在全屏地球上逐年查看历史疆域、都城、聚落与遗址。拖动旋转，双指或滚轮缩放，最高可放大到 60 倍。点击标记或有记录的区域查看历史，点空白处可收起选择。

## 在地球上看历史轨迹

在右上角「设置」中开启战争、人物或事件。左栏按频道列出当年的项目，窄屏点「本年项目」展开。同一项目在一年内有多个节点时，清单只列一次。点项目或地图标记后，可以查看各站或播放完整轨迹。年代、疆域、地名与纪事随播放同步更新。

搜索栏左边会显示已开启的频道。点频道名可浏览各年代的全部项目，切换「华夏」或「世界」分区。目录搜索框支持跨频道搜索，用空格组合名称、地点或年份，例如输入「二战 中途岛」可直接查看该站，再从这里继续播放。

- [1605 年的伽利略](https://gnailegoac.github.io/yushi-atlas/?journey=galileo&year=1605) · [张骞的行程](https://gnailegoac.github.io/yushi-atlas/?journey=zhang-qian&mode=tour)
- [赤壁之战与荆州争夺](https://gnailegoac.github.io/yushi-atlas/?journey=red-cliffs-campaign&mode=tour) · [百年战争](https://gnailegoac.github.io/yushi-atlas/?journey=hundred-years-war&mode=tour)
- [郑州黄河决口与堵口](https://gnailegoac.github.io/yushi-atlas/?journey=zhengzhou-yellow-river-breach&mode=tour)

点人物姓名可在「关键节点」和「逐年年表」之间切换。[曹操](https://gnailegoac.github.io/yushi-atlas/?journey=cao-cao&mode=tour)从谯县开始，196 年依次展示入洛、迁都和屯田。

人物轨迹在首末站之间逐年展开。同一年多个地点按次序播放。资料只支持一个连续时期时，年表标注所属阶段。缺乏独立地点记录时沿用上一个位置。单条记录保留在人物频道。战争与事件按历史节点推进。

横屏可在侧栏点选人物年份。窄屏点轨迹名称打开完整年表。拖动地图会暂停播放，手动调整年份可在人物轨迹中跳转，超出其收录范围会回到普通地图。

## 地图与时间

- 在年份拨盘上快滑或慢拨，或选择年份直接输入 `前260`。底部时间轴支持拖动，左右方向键每次移动一年，公元前 1 年与公元 1 年直接相接。
- 按「/」查找地点、政权与事件。点击地图上的政权可查看单项资料。在「设置」中可以切换地区和调整地球图层。
- 首页先加载基础地形和所选年份，随后加载水系与地貌。视角放大后按需请求地形分块，移动或切换年份时优先处理当前画面。

全球疆域图层最早追溯至约公元前 3400 年，更早的日期可查看有年代依据的考古遗址。同一政权的相邻年份可以共用一幅分期图。城内归属有记载、城外战线难以重建时，保留地点并将存在争议的区域留白。地形、河道与湖岸采用现代自然地理资料，黄河下游等河段的历史位置与图中所示可能不同。

中华分图从公元前 1600 年至公元 1644 年共有 3244 个可选年份，其中 3178 年至少有一处政权疆域可画。其中公元 421 至 1644 年连续覆盖 1224 年，疆域采用 148 个有起止年份的分期，拨盘下方标出所用区间。可以对照 1126 与 1127 年的宋金形势、1420 与 1421 年的明朝都城，也可点选 1644 年的北京、南京、长安府（今西安）和西京（今成都），查看四个政权各自的都城。

1645 至 2000 年的 356 个年末均可查看全球政权与辖区。可以逐年对照 1949 年的中国、1990 年的德国统一和 1991 年苏联解体前后。跨年保持当前视角。都城、政府驻地和统治者按各条记录的有效年份显示。

## 本地预览

安装 Node.js 后，在仓库目录运行 `npm start`，打开终端显示的本地地址（默认 `http://127.0.0.1:8776`）。

`npm run build` 在 `_site` 生成可直接发布的静态网站，含在线首页、按年代分组的疆域和完整离线版。修改 `tools/biographies/` 或 `tools/lifetimes/` 后运行 `node tools/build-annual-people.mjs` 更新年表，核查用链接保存在源文件中。单独构建离线文件可运行 `node tools/build-offline.mjs atlas.html`。

## 复核数据与性能

- [1645 至 2000 年任职资料的来源、覆盖与空白](docs/modern-offices.md) · [覆盖统计](docs/modern-office-audit.json)
- [启动体积、响应时间与浏览器测试](docs/atlas-validation.md)

运行 `npm test` 可检查历年地图、人物任期、加载调度、时间轴与渲染。运行 `node tools/measure-payload.mjs` 可重新测量指定年份启动时下载的 HTML 和脚本。

## 资料与授权

- 政权资料按年末列出在位君主。遇到君位空缺、摄政或军政分掌，会另列有史料可考的实际掌权者、身份与掌权范围。罗马共和国的执政官按任职年度列名，补任者标明职务。点开「资料依据」可查各条记录的出处。个人任职数据引用固定版本的 Wikidata 声明，手工校核的王表优先。[统治者与掌权者覆盖统计](docs/ruler-coverage-audit.json) · [核查脚本](tools/audit-rulers.cjs) · [Wikidata 数据许可](https://www.wikidata.org/wiki/Wikidata:Licensing)
- 罗马共和国官员的年度名单据 C. S. Mackay 等人的年表校核。部分中文译名改编自中文维基百科编者的《罗马共和国执政官列表》，译名数据沿用 CC BY-SA 4.0 许可。[执政官年表](https://sites.ualberta.ca/~csmackay/Consuls.List.html) · [中文译名固定版本](https://zh.wikipedia.org/w/index.php?title=罗马共和国执政官列表&oldid=94393956) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

- 全球政权分期使用 Seshat 的 Cliopatria，并对接中华专题图。世界各地的可考年份与制图精度不同。早期时段及部分美洲、非洲和大洋洲地区以遗址、聚落或政权核心为主；岛屿上的王廷不能确定其跨海影响力的边界。图源和适用年段保留在数据文件中。[Cliopatria 数据与授权](https://github.com/Seshat-Global-History-Databank/cliopatria) · [数据论文](https://doi.org/10.1038/s41597-025-04516-9)
- 近现代国界沿用 Cliopatria 分期，并按交接日期校正部分独立、统一与解体年份。小国和部分交接地区的轮廓另据 Natural Earth 及 geoBoundaries，适用年份和出处保存在数据文件中。[Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) · [geoBoundaries](https://www.geoboundaries.org/)
- 古典世界部分地名来自 Pleiades，按名称记载的日期筛选。地图显示各时期名称的中文译名，也可用原文拼写搜索。点选城址可查看今址。其他地区依据考古资料、遗产档案与地区史料补录，遗址使用现代考古名称并标明类型。[Pleiades](https://pleiades.stoa.org/) · [署名与修改说明](dist/assets/licenses/Pleiades-attribution.txt) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

- 历代都城、行在和地名分别按有据可查的年份收录。明代府城另据《明史·地理志》核对，地图以城址标注府名，点开可查看今址。例如今宁波在 1381 年由明州府改名宁波府。[《明史》卷四十四](https://www.hanyuguoxue.com/book/mingshi/44)
- 中华分图的部分疆域取自 Seshat Global History Databank 的 Cliopatria 数据集，经过筛选、边界简化与名称汉化，使用 CC BY 4.0 许可。[Cliopatria 数据集](https://github.com/Seshat-Global-History-Databank/cliopatria) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- 战国、秦汉、两晋、南北朝至明末、清初和民国的部分分期疆域使用 DeanChensj《江山时序》的政权几何。上游基于 aourednik/historical-basemaps 并参考历史文献重绘，本项目提取政权层，按年份和政权名校核，派生数据沿用 GPL-3.0。[江山时序及各图层许可](https://github.com/DeanChensj/jiangshan-map) · [historical-basemaps](https://github.com/aourednik/historical-basemaps) · [随附许可全文](dist/assets/licenses/Jiangshan-GPL-3.0.txt)
- 汉末及三国交替的局部控制区据 MC Production《兵国志》整理，涉及分区合并、海岸裁切及年末归属校核，派生数据使用 CC BY-SA 4.0。图中仅覆盖有依据的分区。原书及维基文库转录出处见上游开放资料。[专题地图](https://swordandstate.com/zh-hans/three-kingdoms/history-atlas/) · [原始数据与出处](https://swordandstate.com/history-open/atlas.json) · [授权说明](https://swordandstate.com/history-open/LICENSE.txt)
- 公元前 260 年的七国疆域据 Philg88 的战国形势图配准、矢量化与简化，改编图层沿用 CC BY-SA 3.0 许可。[Philg88 原图](https://commons.wikimedia.org/wiki/File:EN-WarringStatesAll260BCE.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- 地形底图采用 NOAA NCEI 的 ETOPO 2022 数据制作分层设色和坡向阴影。[ETOPO 2022 全球地形模型](https://doi.org/10.25921/fd45-gt74)
- 地形设色、阴影、河流与湖岸采用 Natural Earth 的公有领域数据。[分层设色与阴影](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-cross-blend-hypso/) · [河流](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/) · [使用条款](https://www.naturalearthdata.com/about/terms-of-use/)
