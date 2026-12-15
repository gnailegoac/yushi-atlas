# 体素场景与地球轨迹

主页的频道目录和地球标记直接启动 `dist/globe/trip.js`。使用 `?journey=zhang-qian`、`?journey=chibi`、`?journey=galileo` 或普通项目的频道编号。带 `mode=tour` 时从第一站连续播放，带 `mode=choose` 时打开选幕菜单。`journeyNode`、`chapter`、从 1 起算的 `stop` 均可定位。旧的 `experiences/` 链接自动转到主页，原 `return` 只保留同源地图的相关参数。

地球只绘制一个随行标记。年份按真实地图数据逐年提交，拨盘和时间轴共用同一时钟。手动转动地球会暂停，手动拨年退出行程。点「播放场景」后才在主页内加载动画和当幕音轨，关闭后停留在原图。

- 地点和时间在 `voxel/routes.js` 中。站点可独立存在，或按章名连接 `stories.js` 的音轨和证据。地球渲染复用 `globe/globe.js`。
- 三个场景脚本返回以秒数为输入的动作与相机函数。只使用确定性状态，让暂停、重播和反向拖动保持一致。
- `node tools/scene-audio.cjs` 用 FFmpeg 把旁白、对白、配乐和音效混成每幕一条 MP3。FFmpeg 不在系统路径时可设置环境变量 `FFMPEG`。
- `python tools/build-italy-relief.py` 从高程数据生成意大利地形，加 `--chibi` 生成荆州地区。需安装 NumPy 和 Pillow。
- `npm run build` 生成带内容指纹的网页和 `_site/experiences/offline.html`。单文件包含三条路线、地图纹理、全部音轨和引擎。普通项目使用线上频道数据。
- `npm test` 验证分类、日期、旧链接、资产、轨迹与三维动作。安装 Playwright 后，用 `node tools/journey-smoke.cjs http://localhost:8776/ chrome` 在已启动的站点上检查完整交互流程。将末尾的 `chrome` 改成 `webkit` 可切换浏览器。可用 `ATLAS_SHOTS` 指定截图输出目录。

## 早期影片制作记录

以下内容记录原版配音、音乐、特效和存档素材的制作过程。旧页入口保存在 `tests/fixtures/` 中供回归测试使用。线上 `interactive.html` 将旧链接转到地球轨迹页。

## 影片与动作

| 片名 | 时长 | 制作与播放 | 适合检查的连续动作 |
| --- | --- | --- | --- |
| 张骞两使西域 | 3 分 18 秒 | `caravan.js` 实时二维动画 | 0–18 秒纵马回望。72–90 秒商人递蜀布。末章托人送图 |
| 赤壁之战 | 3 分 | `fleet.js` 逐帧渲染，浏览器播放 `river.mp4` | 0–18 秒两人划桨、舟行江上。90–108 秒火起，船队改变航向 |
| 伽利略的星空 | 3 分 36 秒 | `apprentice.js` 与 `galileo.js` 实时交替 | 0–18 秒拿起、比较、放下两球。54–72 秒登台举镜。126–138 秒记录观测。198–208 秒松开挡板 |

三部影片共有 33 章，每章 18 秒。程安和程平的西行图、姜伯和阿满归家的船、卢卡与马可称量的铁球分别串起三部片。出镜者和对白为虚构，旁白与章节史料交代真实人物和事件。天文篇的太空段、赤壁的远景及西域的物件特写保留画外对白。

`stories.js` 每章记录台词、角色和字幕时间。语音响度包络按每秒 24 个采样写入 mouth，ends 记录实际收声时间。speech.js 负责在各个镜头共用的音频时钟上插值。收声后字幕仍保留少许阅读时间。换台词后需要重新生成音轨、口型数据和对应的视频。

西域篇用 Canvas 2D 合成人物原画、群山和街市。drawn/mounts.js 按步态分别求解马和双峰驼的四肢。actors.js 以鞍座、手腕和口衔作为骑手、缰绳的连接点。silk.js 绘制起伏的绸带，scroll.js 控制递布、画图、展卷和赠图。画卷用于叙事，路线为示意。西域篇无需加载 Three.js。赤壁和天文篇用骨骼动画控制船桨、手势、望远镜与小球。

`stage.js` 按时间载入下一组场景。在实时播放跟不上声音时，渲染器降低分辨率及景深采样数。拖到暂停画面时恢复完整清晰度。封面使用第一章导出的静音短片。开启减少动态效果或节省流量时，只载入封面图。打开赤壁正片才请求带索引的 H.264 / AAC 文件，服务器应支持 HTTP Range。

## 录制对白

台本在 tools/reel-dialogue.txt。每句包括章内时间、角色和台词。竖线后的文字只用于校正合成发音。tools/render-dialogue.py 列出本地 Qwen3-TTS 模型文件与依赖。先按脚本头部示例在仓库外生成分句音频，逐句复听，再加 --mix 生成整片配音并写入字幕与口型数据。三部片共用同一个故事文件，混音写回时依次执行。使用 `python tools/render-dialogue.py chibi --verify` 校验成品音轨、台本和时间轴，另两部片的参数分别为 `zhang-qian` 和 `galileo`。

## 生成媒体文件

仓库已经包含用于部署的媒体。`npm run build` 不需要重新拍摄。修改角色、动作、服装或机位后，可在具备 Chrome、Playwright 和 FFmpeg 的环境重制。FFmpeg 应支持 libx264、AAC、libwebp 和 libmp3lame。可用 `FFMPEG` 环境变量指定可执行文件。

在仓库根目录以 HTTP 服务托管 `dist/`，以下示例使用 `http://127.0.0.1:8947/`。PowerShell 的临时目录可换为其他可写路径。

```powershell
$base = 'http://127.0.0.1:8947/'
$env:FOLEY_DIR = Join-Path $env:TEMP 'yushi-masters'
node tools/reels-foley.cjs
node tools/render-river.cjs $base "$env:FOLEY_DIR/zhang-qian.mp4" zhang-qian 0 18
node tools/render-river.cjs $base "$env:FOLEY_DIR/galileo.mp4" galileo 0 18
node tools/render-river.cjs $base "$env:FOLEY_DIR/chibi.mp4" chibi 0 180
node tools/master-reels.cjs $env:FOLEY_DIR
```

赤壁正片与天文篇的预览素材采用 960 × 540 抗锯齿渲染，用 Lanczos 放大到 1280 × 720。西域篇的预览素材直接按 1280 × 720 渲染。录制器以每秒 24 帧从网页的时间轴取样。即便渲染耗时较长也不跳帧。合成脚本将配乐、旁白与动作拟音混入赤壁正片，并从三段成片生成各自的封面与预览。西域和天文篇的三条音轨由 Web Audio 同步。单独重做一部时可以给拟音脚本及合成脚本追加影片 ID。

## 验证

`npm test` 检查四蹄运动、落脚、握桨、交接、抓球、镜筒与眼睛的相对位置、跳转、各章字幕和 MP4 索引。用 `npm run build` 打包后，用本地 HTTP 服务托管 `_site/`。运行 `node tools/reels-smoke.mjs http://127.0.0.1:8935/` 检查封面播放、节流、触摸、章节跳转、横竖屏和返回地图。更换服务器时把最后的 URL 改为含末尾斜杠的站点根地址。
