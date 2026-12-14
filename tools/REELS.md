# 舆时影厅

线上地图的三个频道共用 `dist/experiences/index.html`。选片参数为 `event=zhang-qian`、`event=chibi` 或 `event=galileo`。指定 `node` 时，封面提供从该章开始的入口。`return` 只接受同源的地图首页。原三维互动程序归档在 `interactive.html`，原离线文件仍对应互动版。

- 张骞篇和伽利略篇由 `reels/stage.js` 调度。每个美术镜头都配有 192 × 108 字节的相对深度场，近处取值大。渲染器把纹理投影到空间网格上，并单独模拟风、织物、鸟群、驼队或天体。地形及行星素材见 [署名与许可](../dist/experiences/reels/galileo/CREDITS.md)。
- 赤壁篇的 `river.mp4` 包含 H.264 画面和混合好的 AAC 音轨。影片从播放时开始加载，网页字幕与章节点按视频时钟同步。全片 4,320 帧，首部含索引，部署服务器应支持 HTTP Range。
- 三片共用 `stories.js` 的 33 章解说时间表。美术场景为艺术重建，动画中的行星大小、轨道与时间不是特定日期的星历。人物与建筑没有考古复原精度。

## 验证

`npm test` 验证镜头数据、视频索引和章节时间。`npm run build` 从已制作好的素材打包，不调用外部绘图或推理服务。将 `_site` 通过本地 HTTP 服务打开后，可用安装了 Playwright 和 Chrome 的 Node 环境运行 `node tools/reels-smoke.mjs http://127.0.0.1:8935/`，检查三部影片的章节跳转、切镜、旋转和返回地图路径。

## 重制视频

下列步骤只在修改原画、深度或特效时需要。原画在独立的制作素材目录保存。Windows 制作工作目录为 `$env:TEMP/yushi-frames`。生成的站点不包含制作阶段的大幅原画、模型权重或编译工具。

1. 在工作目录放入 4 幅赤壁四宫格原画 `C1.png` 至 `C4.png` 和独立的 `chibi.png`。为动画重新采样时使用 `S1.png` 至 `S3.png`、`G1.png` 至 `G2.png` 与独立的两幅封面原画。
2. 在工作目录安装 `sharp` 和 `onnxruntime-node`，将 [Depth Anything V2 Small 的 ONNX 量化模型](https://huggingface.co/onnx-community/depth-anything-v2-small) 存为 `depth.onnx`。在仓库根目录运行 `node tools/reel-depth.cjs chibi C1 C2 C3 C4`。
3. 使用 PowerShell 在仓库根目录运行下列命令。FFmpeg 需要支持 libx264 和 AAC。可用环境变量 `FFMPEG` 指定可执行文件。

```powershell
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /optimize+ /platform:x64 "/out:$env:TEMP/yushi-frames/track.exe" "$pwd\tools\ReelCamera.cs"
& ./tools/chibi-fx/build.ps1
node tools/chibi-fx/verify.cjs
node tools/render-river.cjs
```

`ReelCamera.cs` 输出相机视野中的三角网格，`chibi-fx` 按绝对时间叠加水面光照、焰光、烟和天气。两步之间使用 RGB24 管道，避免将全片未压缩的帧写入磁盘。
