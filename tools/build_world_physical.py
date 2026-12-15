"""Generate the global physical layer. Requires Python 3, shapely>=2 and zhconv==1.4.3.

Run python tools/build_world_physical.py [--cache DIRECTORY] to download missing
Natural Earth sources and reproduce world-physical.js in dist/globe.
"""
import argparse
import gzip
import hashlib
import json
import re
import tempfile
import urllib.request
from collections import defaultdict
from pathlib import Path

from shapely.geometry import mapping, shape
from zhconv import convert

ROOT = Path(__file__).resolve().parents[1]
NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/"
SOURCES = {
    "ne_10m_rivers_lake_centerlines.geojson": "bb854a900ecbd3b408df46d5e16e3e0f974ba55993f9d8b5c26e855273c0905a",
    "ne_10m_lakes.geojson": "2d036f53dedec578001c5c30c2959ee7d4eebc1306900fa4367c49929ec8f2d9",
    "ne_10m_geography_regions_polys.geojson": "b7b26e50ea917d3696aec87f932def2bf5f890f5770e441d59c162c6f4c92a77",
}

# IDs already mapped in dist/assets/geo/globe/hydro.js.
EAST_ASIA_RIVERS = {
    1,11,13,15,18,31,35,40,42,66,72,93,95,96,128,134,146,147,148,149,
    242,246,247,270,278,309,349,360,366,367,385,419,421,422,456,457,
    458,473,538,539,540,548,552,599,609,623,631,680,781,823,873,882,885,
    886,893,908,932,940,945,947,999,1070,1143,
}
EAST_ASIA_LAKES = set("洞庭湖 鄱阳湖 青海湖 太湖 洪泽湖 巢湖 洪湖 纳木错 色林错 玛旁雍错 扎陵湖 鄂陵湖 博斯腾湖 呼伦湖 兴凯湖 梁子湖 高邮湖 微山湖".split())
EAST_ASIA_TERRAIN = set("""PLATEAU OF TIBET|HIMALAYAS|NORTH CHINA PLAIN|LOESS PLATEAU|SICHUAN BASIN|
QINLING MOUNTAINS|TAIHANG MTS.|QUILIAN MOUNTAINS|YUNGUI PLATEAU|TARIM BASIN|TIAN SHAN|
KUNLUN MOUNTAINS|MANCHURIAN PLAIN|GREATER KHINGAN RANGE|NAN LING MTS.|DABIE MTS.|
WUYI MTS.|LÜLIANG MTS.""".replace("\n", "").split("|"))

RIVER_NAMES = {
    "Nile":"尼罗河","El Bahr el Abyad":"白尼罗河","El Bahr el Azraq":"青尼罗河","Abay":"青尼罗河",
    "Albert Nile":"艾伯特尼罗河","Victoria Nile":"维多利亚尼罗河","Bahr el Jebel":"白尼罗河上游",
    "Kagera":"卡盖拉河","Rosetta Branch":"尼罗河罗塞塔支流","Damietta Branch":"尼罗河达米埃塔支流",
    "Congo":"刚果河","Lualaba":"卢阿拉巴河","Ubangi":"乌班吉河","Kasai":"开赛河","Kibali":"基巴利河",
    "Niger":"尼日尔河","Benue":"贝努埃河","Bénoué":"贝努埃河","Orange":"奥兰治河","Vaal":"瓦尔河",
    "Sénégal":"塞内加尔河","Zambezi":"赞比西河","Shire":"希雷河","Uele":"韦莱河","Bafing":"巴芬河",
    "Amazonas":"亚马孙河","Ucayali":"乌卡亚利河","Marañón":"马拉尼翁河","Madeira":"马德拉河",
    "Negro":"内格罗河","Orinoco":"奥里诺科河","Paraná":"巴拉那河","Mamoré":"马莫雷河",
    "Tocantins":"托坎廷斯河","São Francisco":"圣弗朗西斯科河","Magdalena":"马格达莱纳河",
    "Guaporé":"瓜波雷河","Araguaia":"阿拉瓜亚河","Paraguay":"巴拉圭河","Uruguay":"乌拉圭河",
    "Mississippi":"密西西比河","Missouri":"密苏里河","Madison":"麦迪逊河","St. Lawrence":"圣劳伦斯河",
    "Mackenzie":"麦肯齐河","Yukon":"育空河","Columbia":"哥伦比亚河","Colorado":"科罗拉多河",
    "Peace":"皮斯河","Slave":"斯莱夫河","Ohio":"俄亥俄河","Arkansas":"阿肯色河","Tennessee":"田纳西河",
    "Rio Grande":"格兰德河","Snake":"斯内克河","Nelson":"纳尔逊河","Fraser":"弗雷泽河",
    "Niagara":"尼亚加拉河","Allegheny":"阿勒格尼河","Saskatchewan":"萨斯喀彻温河",
    "North Saskatchewan":"北萨斯喀彻温河","St. Clair":"圣克莱尔河","Athabasca":"阿萨巴斯卡河",
    "Danube":"多瑙河","Donau":"多瑙河","Volga":"伏尔加河","Rhine":"莱茵河","Rhein":"莱茵河","Rhin":"莱茵河",
    "Thames":"泰晤士河","Seine":"塞纳河","Loire":"卢瓦尔河","Elbe":"易北河","Oder":"奥得河",
    "Dnipro":"第聂伯河","Dnepre":"第聂伯河","Don":"顿河","Po":"波河","Vistula":"维斯瓦河",
    "Tajo":"塔霍河","Ebro":"埃布罗河","Rhone":"罗讷河","Rhône":"罗讷河","Neva":"涅瓦河","Ural":"乌拉尔河",
    "Severnaya Dvina":"北德维纳河","Sukhona":"苏霍纳河","Pechora":"伯朝拉河",
    "IJssel":"艾瑟尔河","Nederrijn":"下莱茵河","Lek":"莱克河","Waal":"瓦尔河",
    "Bratul Chillia":"基利亚汊河","Bratul Sulina":"苏利纳汊河","Bratul Sfintu Gheorghe":"圣格奥尔基汊河",
    "Borcea":"博尔恰汊河","Gharraf Canal":"加拉夫运河",
    "Lena":"勒拿河","Yenisey":"叶尼塞河","Ob":"鄂毕河","Irtysh":"额尔齐斯河","Ertis":"额尔齐斯河",
    "Ertix":"额尔齐斯河","Angara":"安加拉河","Selenga":"色楞格河","Aldan":"阿尔丹河","Kolyma":"科雷马河",
    "Euphrates":"幼发拉底河","Al Furat":"幼发拉底河","Firat":"幼发拉底河","Tigris":"底格里斯河",
    "Dicle":"底格里斯河","Shatt al Arab":"阿拉伯河","Amu Darya":"阿姆河","Syr Darya":"锡尔河",
    "Ganges":"恒河","Brahmaputra":"布拉马普特拉河","Dihang":"迪杭河","Indus":"印度河",
    "Shiquan":"狮泉河","Godävari":"戈达瓦里河","Krishna":"克里希纳河","Yamuna":"亚穆纳河",
    "Mekong":"湄公河","Ayeyarwady":"伊洛瓦底江","Irrawaddy Delta":"伊洛瓦底江三角洲水道",
    "Salween":"萨尔温江","Murray":"墨累河","Darling":"达令河","Barwon":"巴尔旺河","Tongariro":"汤加里罗河",
    "Fly":"弗莱河","Sepik":"塞皮克河","Waikato":"怀卡托河","Clutha":"克卢萨河","Burdekin":"伯德金河",
    "Shishhid Gol":"希什格德河","Nmai":"恩梅开江","Kyzyl-Khem":"克孜勒赫姆河","Malyy Yenisey":"小叶尼塞河",
    "Verkhniy Yenisey":"叶尼塞河上游","Bykovskaya Protoka":"贝科夫汊道","Olenekskaya Protoka":"奥列尼奥克汊道",
    "Ideriyn":"伊德尔河","Hailar":"海拉尔河","Argun’":"额尔古纳河","Dumaresq":"杜马雷斯克河",
    "Paranaíba":"巴拉那伊巴河","La Grande":"拉格朗德河","Indaiá":"因达亚河","Neuquén":"内乌肯河",
    "Braco Menor":"贾瓦埃斯河","Teslin":"特斯林河","Grande":"格兰德河",
}
# Include these smaller-scale Natural Earth rivers independently of the name table.
# In particular, Grande (77, Bolivia) and Grande (164, Brazil) have different ranks.
EXTRA_RIVER_IDS = {
    28,155,156,160,163,165,166,168,169,170,173,178,179,183,187,192,199,219,
    222,255,274,277,279,293,302,307,335,373,389,487,601,746,776,785,2006,178000,
}
MAJOR_RIVERS = set("尼罗河 刚果河 尼日尔河 赞比西河 亚马孙河 巴拉那河 密西西比河 密苏里河 麦肯齐河 多瑙河 莱茵河 伏尔加河 勒拿河 鄂毕河 叶尼塞河 幼发拉底河 底格里斯河 恒河 印度河 湄公河 墨累河".split())
TERRAIN_TYPES = {
    "Range/mtn":"山脉","Plateau":"高原","Plain":"平原","Desert":"沙漠","Basin":"盆地","Valley":"谷地",
    "Delta":"三角洲","Lowland":"低地","Wetlands":"湿地","Tundra":"苔原","Gorge":"峡谷","Depression":"洼地","Foothills":"山麓",
}
# The Xinjiang gazetteer identifies 婆罗科努山 at this location:
# https://meta.librarydata.cn/metainfo?metaID=320036020210000259
# Dome Argus and Dome Charlie are the full names in the Antarctic gazetteer:
# https://data.aad.gov.au/aadc/gaz/display_name.cfm?gaz_id=410
# https://data.aad.gov.au/aadc/gaz/display_name.cfm?gaz_id=123479
TERRAIN_NAMES = {"ANDES":"安第斯山脉","ROCKY MOUNTAINS":"落基山脉","AMAZON BASIN":"亚马孙盆地",
                 "ALPS":"阿尔卑斯山脉","GOBI DESERT":"戈壁沙漠","GREAT PLAINS":"北美大平原",
                 "BOROHORO MTS.":"婆罗科努山","DOME A (ARGUS)":"阿尔戈斯冰穹","DOME C (CHARLIE)":"查理冰穹"}


def chinese_name(value, original):
    name = convert(value or "", "zh-cn").replace("-", "—")
    if not re.search(r"[\u3400-\u9fff]", name) or not re.fullmatch(r"[\u3400-\u9fff·（）— ]+", name):
        raise ValueError(f"Missing Chinese physical name for {original!r}: {name!r}")
    return name


def source(cache, name):
    path = cache / name
    if not path.exists():
        url = NE + name
        req = urllib.request.Request(url, headers={"User-Agent":"Yushi-Atlas/1.0", "Accept-Encoding":"gzip"})
        with urllib.request.urlopen(req, timeout=150) as response:
            data = response.read()
            if response.headers.get("Content-Encoding") == "gzip":
                data = gzip.decompress(data)
        path.write_bytes(data)
    if hashlib.sha256(path.read_bytes()).hexdigest() != SOURCES[name]:
        raise ValueError("Unexpected source checksum: " + name)
    return path


def rounded(coordinates):
    if isinstance(coordinates[0], (int, float)):
        return [round(value, 3) for value in coordinates]
    return [rounded(value) for value in coordinates]


def feature(geometry, **props):
    return {"type":"Feature", "properties":props, "geometry":{"type":geometry.geom_type, "coordinates":rounded(mapping(geometry)["coordinates"])}}


def label(name, point, kind, zoom, priority):
    return {"name":name, "lon":round(point.x, 3), "lat":round(point.y, 3),
            "kind":kind, "minZoom":zoom, "priority":priority}


def rivers(features):
    out, labels, longest = [], {}, defaultdict(float)
    for f in features:
        p = f["properties"]
        raw = " ".join((p.get("name") or "").split())
        rank = p["scalerank"]
        if not raw or p["rivernum"] in EAST_ASIA_RIVERS or p["featurecla"] != "River":
            continue
        if rank > 4 and p["rivernum"] not in EXTRA_RIVER_IDS:
            continue
        # The upstream "Weir" line follows the NSW/Queensland border through Bonshaw.
        # https://www.dpi.nsw.gov.au/__data/assets/pdf_file/0004/835204/dumaresq-river-bonshaw-weir-closed-waters.pdf
        if p["rivernum"] == 76 and raw == "Weir":
            raw = "Dumaresq"
        name = chinese_name(RIVER_NAMES.get(raw) or p.get("name_zh"), raw)
        aliases = {"aliases":[raw]} if raw != name else {}
        main = name in MAJOR_RIVERS
        zoom = 0 if main else 1.65 if rank <= 3 else 2.8
        g = shape(f["geometry"]).simplify(.018)
        if g.is_empty or g.geom_type not in ("LineString", "MultiLineString"):
            continue
        out.append(feature(g, name=name, minZoom=zoom, hierarchy=1 if main else 2, rank=rank, **aliases))
        # Label the main segment once, at an actual point on its course.
        # Distinct rivers in different countries can share a Chinese name.
        label_key = raw if raw in ("Waal", "Vaal", "Rio Grande", "Grande") else name
        line = max(getattr(g, "geoms", [g]), key=lambda line:line.length)
        if line.length > longest[label_key]:
            labels[label_key] = label(name, line.interpolate(.5, normalized=True), "河流", max(1.45,zoom), 87 if main else 57)
            labels[label_key].update(aliases)
            longest[label_key] = line.length
    return out, list(labels.values())


def lakes(features):
    out, labels = [], []
    for f in features:
        p = f["properties"]
        if p["featurecla"] not in ("Lake", "Alkaline Lake") or p["scalerank"] > 4:
            continue
        if not any(p.get(key) for key in ("name_zh", "name_en", "name")):
            continue
        name = chinese_name(p.get("name_zh"), p.get("name_en") or p.get("name"))
        if name in EAST_ASIA_LAKES:
            continue
        g = shape(f["geometry"]).simplify(.025)
        if g.is_empty:
            continue
        zoom = 1.15 if p["scalerank"] <= 1 else 2.45
        out.append(feature(g, name=name, minZoom=zoom))
        part = max(getattr(g, "geoms", [g]), key=lambda poly:poly.area)
        labels.append(label(name, part.representative_point(), "湖泊", max(2.1,zoom), 60))
    return out, labels


def terrain(features):
    labels = {}
    for f in features:
        p = f["properties"]
        key, rank, kind = p["NAME"].upper(), p["SCALERANK"], p["FEATURECLA"]
        if key in EAST_ASIA_TERRAIN or kind not in TERRAIN_TYPES or rank > 4:
            continue
        name = chinese_name(TERRAIN_NAMES.get(key) or p.get("NAME_ZH"), key)
        g = shape(f["geometry"])
        part = max(getattr(g, "geoms", [g]), key=lambda poly:poly.area)
        if name not in labels or labels[name][0] < part.area:
            point = part.representative_point()
            zoom = 1.65 if rank <= 1 else 2.1 if rank == 2 else 3 if rank == 3 else 3.8
            labels[name] = (part.area, label(name, point, TERRAIN_TYPES[kind], zoom, 85-8*rank))
    return [entry[1] for entry in labels.values()]


def build(cache):
    cache.mkdir(parents=True, exist_ok=True)
    def read(layer):
        return json.loads(source(cache, "ne_10m_"+layer+".geojson").read_bytes())["features"]
    water, river_names = rivers(read("rivers_lake_centerlines"))
    basins, lake_names = lakes(read("lakes"))
    land_names = terrain(read("geography_regions_polys"))
    def compact(record):
        return json.dumps(record, ensure_ascii=False, separators=(",", ":"))
    vectors = """// Modern physical geography. Natural Earth public-domain vectors.
// Reproduce with tools/build_world_physical.py. Supplements the East Asia vectors in hydro.js.
(() => {
  'use strict';
  window.GLOBE_RIVERS.features.push(...@RIVERS@);
  window.GLOBE_LAKES.features.push(...@LAKES@);
  window.GLOBE_TERRAIN.push(...@LABELS@);
})();
"""
    vectors = vectors.replace("@RIVERS@",compact(water)).replace("@LAKES@",compact(basins))
    vectors = vectors.replace("@LABELS@",compact(river_names+lake_names+land_names))
    (ROOT/"dist/globe/world-physical.js").write_bytes(vectors.encode("utf-8"))
    print(len(water), "river features,", len(river_names), "river names,", len(basins), "lakes,", len(land_names), "landforms")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path)
    args = parser.parse_args()
    if args.cache:
        build(args.cache)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            build(Path(tmp))
