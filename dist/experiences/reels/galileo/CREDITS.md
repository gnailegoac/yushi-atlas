# 伽利略天体镜头素材

## 月球

[NASA Scientific Visualization Studio, CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/)，Ernie Wright，NASA Goddard Space Flight Center，Lunar Reconnaissance Orbiter。

* `lroc.webp` 取自 [LROC WAC 月表色彩拼图](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_poles_8k.tif)，NASA / GSFC / Arizona State University。使用 2019 版 8K 图的局部裁切。
* `lola.webp` 取自 [LOLA 高程栅格](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_64_uint.tif)，NASA / GSFC / MIT。将每度 64 个采样点的数据裁切至西经 42° 到东经 22°、南纬 61° 到北纬 3°，重采样为 2304 × 2304 像素，以灰度值 128 对应平均半径 1737.4 公里，每级 48 米。此版本仅用于视觉表现。
* `tycho.webp` 使用 [NASA LRO / LOLA 与 JAXA Kaguya / TC 联合高程模型 SLDEM2015](https://pgda.gsfc.nasa.gov/products/54)，Barker 等人。选取 [NASA PDS 原始分区](https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/sldem2015/tiles/float_img/sldem2015_512_60s_30s_315_360_float.lbl) 中西经 15° 到西经 7°、南纬 47° 到南纬 39° 的每度 512 个采样点数据，计算按纬度校正的东西和南北坡度，将两种坡度与高度分别编码到 RGB 通道，重采样为 2304 × 2304 像素。

## 木星、金星与星野

[Solar System Scope / INOVE, Solar Textures](https://www.solarsystemscope.com/textures/) 依据 NASA 的测量和影像制作。使用 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) 授权。

* `jupiter.webp` 取自 [Jupiter](https://www.solarsystemscope.com/textures/download/8k_jupiter.jpg)。
* `venus.webp` 取自 [Venus Atmosphere](https://www.solarsystemscope.com/textures/download/4k_venus_atmosphere.jpg)。
* `stars.webp` 取自 [Stars + Milky Way](https://www.solarsystemscope.com/textures/download/8k_stars_milky_way.jpg)。

以上贴图经过 WebP 重编码。金星大气和星野图同时缩小了尺寸。着色器添加了云层扰动、光照和星点。

## 木星的四颗大卫星

素材来自 [NASA / JPL Solar System Simulator，Jupiter Texture Maps](https://maps.jpl.nasa.gov/tmaps/jupiter.html)。

* [木卫一 Io](https://maps.jpl.nasa.gov/tmaps/pix/jup1vss2.tif) 由 David Seal，JPL / Caltech 使用 Voyager 与 Galileo 资料制作。文件为 `io.webp`。
* [木卫二 Europa](https://maps.jpl.nasa.gov/tmaps/pix/jup2vss2.tif)、[木卫三 Ganymede](https://maps.jpl.nasa.gov/tmaps/pix/jup3vss2.tif)、[木卫四 Callisto](https://maps.jpl.nasa.gov/tmaps/pix/jup4vss2.tif) 来自 Caltech / JPL / USGS 制作的 Voyager 灰度拼图。文件为 `europa.webp`、`ganymede.webp`、`callisto.webp`。

卫星图均转为 WebP，后两张缩小到 1024 像素宽。镜头使用艺术化配色，压缩了轨道间距并放大了卫星。方位、日照和时间流速用于演示，不对应特定观测日期的星历。
