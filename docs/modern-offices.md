# 近现代任职资料

这次扩充覆盖 1645 至 2000 年的年末地图。点选政权后可以查看元首、政府首脑和其他有记载的掌权者。资料卡的「资料依据」可打开对应机构的名录或维基数据的固定版次。

## 收录变化

同一年内，一个可点选的政权或辖区计一次。下表统计至少能查到一名元首、统治者、政府首脑、行政负责人或其他具名掌权者的辖区。政权和属地均计入，兼任多个职位的人只对该辖区的覆盖贡献一次。

| 时段 | 基准版 00b72b3 | 本次更新 | 全部辖区记录 |
| --- | ---: | ---: | ---: |
| 1949 年末 | 26 | 65 | 106 |
| 1991 年末 | 70 | 175 | 190 |
| 2000 年末 | 93 | 188 | 200 |
| 1645 至 2000 年逐年合计 | 5,528 | 12,237 | 44,549 |

全时段覆盖从 12.4% 升至 27.5%。早期、属地和政权交接年份尤其缺少可核的记录。空白表示本项目尚无足够依据填写，不能据此判定职位空缺。覆盖率也不能衡量史实准确率。[逐项统计与抽样年份](modern-office-audit.json)

## 史料与取舍

本次增加 178 条依据机构资料编排的年末任职分段。每一条都在 [资料表](../dist/globe/modern-facts-data.js) 中带有来源键，对应网址列在 [来源目录](../dist/globe/modern-places.js)。例如，法国第五共和国成立于 1958 年，但当年末的总统仍是勒内·科蒂，1959 年才轮到戴高乐。[法国总统府年表](https://www.elysee.fr/en/french-presidency/the-presidents-of-the-republic)

年内换任多次时只取年末任职者。例如 1956 年 12 月 23 日上任的石桥湛山可在当年日本资料卡中看到，1957 年末则为岸信介。[日本首相官邸年表](https://japan.kantei.go.jp/past_cabinet/index.html)

总统与总理分列，保留各自的来源。例如德国联邦议院列出[历届联邦总统](https://www.bundestag.de/webarchiv/textarchiv/2010/30276542_kw25_bundesversammlung-202064)，联邦政府另列[历届总理](https://www.bundeskanzler.de/bk-en/federal-chancellery/federal-chancellors-since-1949)。东帝汶 1999 和 2000 年末列出[联合国过渡行政长官](https://peacekeeping.un.org/sites/default/files/past/etimor/UntaetF.htm)，职位名称按过渡管理时的设置填写。

另有 1,531 条年末分段来自 2026 年 12 月 14 日提取的 [Wikidata 结构化数据](https://www.wikidata.org/wiki/Wikidata:Licensing)，依 CC0 使用。个人任职声明便于追溯，但上游资料也可能有误。此次做了全表规则检查和部分版次的在线抽查，尚未逐条核对一手史料。

1. [政权与职位对应表](../tools/modern-office-scopes.tsv) 将政权原名、地图实体编号、职位编号及适用年份绑定。地图实体编号为空的条目以短横线标记，仍需政权名及有效期匹配。跳过合绘政权，保留地图中断。
2. [候选人及其版次](../tools/modern-office-claims.tsv) 记录了 1,932 条候选任期。先按职位检索人物的 P39 声明，取有明确起止年份的 P580、P582。卸任这一年年底已不在任。不会从缺失的离任日期外推。
3. 按同一版次的 P569、P570 检查生卒时间。年份缺失、精度不足或存在多个不同年份时使用短横线。两条声明与已知生卒冲突，予以拦截。例如[这条哥斯达黎加任职记录](https://www.wikidata.org/wiki/Special:PermanentLink/2501914152#P39)把 1900 年出生者的任期写到了 1840 年。地图未自行猜测修正后的年份。
4. 既有资料优先。没有中文译名、带争议限定词或存在多个候选人的年份不自动补全。冲突判断也保留未翻译的人名，避免只因其中一个候选人有中文名就认定其当选。译名使用简体显示，部分人名作了中文校订。

## 复核

原始表和离线地图使用同一份生成结果。在线地图将新增的维基数据任期与对应年份的疆域一起下发。修改对应表、候选人或已有任职资料后，可运行以下命令重新生成并检查。

    node tools/build-modern-offices.mjs
    node tools/build-modern-offices.mjs --check
    node --test tests/modern-offices.test.mjs tests/modern-polity-facts.test.cjs tests/boundary-buckets.test.mjs

以下命令对照版本库中的基准提交与当前工作区。没有基准提交时，省略提交编号即可统计当前版本。

    node tools/audit-modern-offices.mjs 00b72b3

按人物编号联网核对指定版次的任期和生卒字段时，可使用下列命令。普通构建及测试不访问外部服务。

    node tools/build-modern-offices.mjs --verify Q185107 Q886923 Q364994
