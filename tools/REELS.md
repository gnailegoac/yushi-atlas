# 舆时影厅

线上地图的三个入口共用 `dist/experiences/index.html`。选片参数为 `event=zhang-qian`、`event=chibi` 或 `event=galileo`。指定地图的 `node` 时，封面提供从对应章节开始的入口。`return` 只接受同源地图首页。旧三维互动版归档在 `interactive.html`，原离线文件仍对应互动版。

## 影片与动作

| 片名 | 时长 | 制作与播放 | 适合检查的连续动作 |
| --- | --- | --- | --- |
| 张骞两使西域 | 3 分 18 秒 | `caravan.js` 实时动画 | 0–18 秒队伍疾驰、勒停、回望。72–90 秒商人把蜀布交给随员 |
| 赤壁之战 | 3 分 | `fleet.js` 逐帧渲染，浏览器播放 `river.mp4` | 0–18 秒两人划桨、舟行江上。90–108 秒火起，船队改变航向 |
| 伽利略的星空 | 3 分 36 秒 | `apprentice.js` 与 `galileo.js` 实时交替 | 0–18 秒拿起、比较、放下两球。54–72 秒登台举镜。126–138 秒记录观测。198–208 秒松开挡板 |

`stories.js` 负责三片共 33 章的解说、字幕和地图出处。人物均为虚构见证者，包括使团随员、船工、行旅与学徒。台词讲述历史人物和事件。建筑、服饰、场面规模和行程距离是艺术演绎。天体大小、轨道和时间经调整。场景素材见[天体与地形](../dist/experiences/reels/galileo/CREDITS.md)和[建筑与器物](../dist/experiences/reels/apprentice/CREDITS.md)。西域和赤壁使用 AI 生成的远山与天空贴图。

`cast.js` 按目标握点或落脚点解算手臂和腿。马的骨骼和蒙皮在 `caravan/stallion.js`，骑手、马鞍、缰绳、旗帜与披风由 `caravan/company.js` 协调。船工按同一桨轴上的两个点握桨。每个机位从当前解说时间求解，快进时无需重放前面各帧。

`stage.js` 按时间载入下一组场景。在实时播放跟不上声音时，渲染器降低分辨率及景深采样数。拖到暂停画面时恢复完整清晰度。封面使用第一章导出的静音短片。开启减少动态效果或节省流量时，只载入封面图。打开赤壁正片才请求带索引的 H.264 / AAC 文件，服务器应支持 HTTP Range。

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

录制器逐帧调用与网页相同的场景模块，将 1280 × 720 的画面按每秒 24 帧送入编码器。即便渲染耗时较长也不跳帧。合成脚本将配乐、旁白与动作拟音混入赤壁正片，并从三段成片生成各自的封面与预览。西域和天文篇的三条音轨由 Web Audio 同步。单独重做一部时可以给拟音脚本及合成脚本追加影片 ID。

## 验证

`npm test` 检查四蹄运动、落脚、握桨、交接、抓球、镜筒与眼睛的相对位置、跳转、各章字幕和 MP4 索引。用 `npm run build` 打包后，用本地 HTTP 服务托管 `_site/`。运行 `node tools/reels-smoke.mjs http://127.0.0.1:8935/` 检查封面播放、节流、触摸、章节跳转、横竖屏和返回地图。更换服务器时把最后的 URL 改为含末尾斜杠的站点根地址。
