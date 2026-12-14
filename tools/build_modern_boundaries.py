"""Generate the separate 1645–2000 world layer. Python 3, Shapely 2.

python tools/build_modern_boundaries.py [--archive cliopatria.zip] [--cache directory]
Dates select the annual December frame. Polity records retain their source date
ranges except for the dated historical corrections below. Parenthesised empire
totals would repeat their individual dependencies, so they are excluded.
"""
import argparse
from collections import defaultdict
from dataclasses import dataclass, replace
from functools import lru_cache
import io
import json
from pathlib import Path
import tempfile
from zipfile import ZipFile

import shapely
from shapely.geometry import Point, box, shape

from build_world_boundaries import CLIO, ROOT, SHA256, URL, draw_shape, emit_layer, js, polygons, ring_key, verified
from modern_china_regions import china_republic_regions
from modern_microstates import microstate_regions
from modern_occupation import OCCUPATION_NOTE, OCCUPATION_URL, occupation_1937, occupation_1938
from modern_qing_regions import early_qing_regions

FIRST, LAST = 1645, 2000
PRC, ROC = "People's Republic of China", "Republic of China"
UN = "https://digitallibrary.un.org/record/1492182/files/A_AC.109_1999_20-EN.pdf"
AFRICA = "https://www.ascleiden.nl/news/infosheets-17-african-countries-gained-independence-1960"
GERMANY = "https://history.state.gov/departmenthistory/short-history/berlinwall"
JAPAN = "https://history.state.gov/milestones/1945-1952/japan-reconstruction"
CHINA = "https://history.state.gov/milestones/1945-1952/chinese-rev"
UNION = "https://researchbriefings.files.parliament.uk/documents/CBP-9384/CBP-9384.pdf"
MACAO = "https://treaties.un.org/doc/publication/UNTS/Volume%202086/v2086.pdf"
HONGKONG = "https://www.basiclaw.gov.hk/en/basiclaw/preamble.html"
VIETNAM = "https://history.state.gov/countries/vietnam/summary"
AFRICAN_DATES = {
    "Guinea":1958, "Ghana":1957, "Burkina Faso":1960, "Central African Republic":1960,
    "Federal Republic of Nigeria":1960, "Gabon":1960, "Mauritania":1960, "Republic of Benin":1960,
    "Republic of Chad":1960, "Republic of Côte d'Ivoire":1960, "Republic of Mali":1960,
    "Republic of Senegal":1960, "Republic of the Congo":1960, "Republic of the Niger":1960,
    "People's Democratic Republic of Algeria":1962, "Republic of Uganda":1962, "Republic of Rwanda":1962,
    "Republic of Burundi":1962, "Malawi":1964, "Zambia":1964, "Republic of The Gambia":1965,
    "Republic of Botswana":1966, "Lesotho":1966, "Mauritius":1968, "Equatorial Guinea":1968,
    "Mozambique":1975, "People's Republic of Angola":1975, "Republic of Cabo Verde":1975,
    "Republic of Djibouti":1977, "Republic of Zimbabwe":1980
}
SOVIET_SUCCESSORS = [
    "Russian Federation", "Ukraine", "Republic of Belarus", "Republic of Moldova",
    "Republic of Lithuania", "Republic of Latvia", "Republic of Estonia",
    "Georgia", "Republic of Armenia", "Republic of Azerbaijan", "Kazakhstan", "Kyrgyzstan",
    "Republic of Tajikistan", "Turkmenistan", "Republic of Uzbekistan"
]


@dataclass(eq=False, frozen=True)
class Outline:
    geometry: object
    area: float
    qid: str


@lru_cache(None)
def clean(row):
    return shapely.make_valid(row.geometry) if not row.geometry.is_valid else row.geometry


@lru_cache(None)
def cut(row, mask):
    source, cutter = clean(row), clean(mask)
    if not source.intersects(cutter):
        return row
    remainder = source.difference(cutter)
    if remainder.area >= source.area - 1e-8:
        return row
    if not source.area or remainder.area/source.area < 0.0005:
        return None
    return replace(row, geometry=remainder, area=row.area*remainder.area/source.area)


def part(row, geom):
    return replace(row, geometry=geom, area=row.area*geom.area/clean(row).area)


def build(archive, cache):
    cache.mkdir(parents=True, exist_ok=True)
    labels = {}
    for fname in ["world-polity-names.tsv", "modern-polity-names.tsv"]:
        for line in (ROOT/"tools"/fname).read_text(encoding="utf8").splitlines():
            if line and not line.startswith("#"):
                key, label = line.split("\t")
                labels[key] = label
    raw = {year:{} for year in range(FIRST,LAST+1)}
    with ZipFile(io.BytesIO(archive)).open("cliopatria.geojson") as file:
        for line in file:
            if not line.startswith(b'{ "type": "Feature",'):
                continue
            p = json.loads(line.split(b'"properties": ',1)[1].split(b', "geometry"',1)[0])
            a,b,n = max(FIRST,p["FromYear"]), min(LAST,p["ToYear"]), p["Name"]
            if a>b or p["Type"]!="POLITY" or n.startswith("(") or n=="Jesuit Reducciones":
                continue
            row = Outline(shape(json.loads(line.strip().rstrip(b","))["geometry"]),p["Area"],p["Wikidata"])
            for year in range(a,b+1):
                if n in raw[year]:
                    raise ValueError(f"Overlapping intervals for {n!r}, {year}")
                raw[year][n] = row
    frames = {year:dict(frame) for year,frame in raw.items()}
    citations = defaultdict(dict)
    extras = {}
    local_data=json.loads((ROOT/"tools/modern-local-outlines.json").read_text(encoding="utf8"))
    local_shapes={key:Outline(shape(geom),0,"") for key,geom in local_data["byIso"].items()}

    def plant(year, name, row, citation, previous, note=None):
        frame = frames[year]
        for other in previous:
            if other!=name and other in frame:
                remainder = cut(frame[other],row)
                if remainder:
                    frame[other]=remainder
                else:
                    del frame[other]
        frame[name]=row
        citations[year][name]=(citation,note)

    def early(name, first, sample, citation, previous, note=None):
        for y in range(first,sample):
            plant(y,name,raw[sample][name],citation,previous,note)

    # New African states are assigned at independence. Many first mapped
    # outlines in the compilation follow one atlas edition later. Clip them
    # out of the colonial parent to avoid two selectable territories.
    colonizers = ["British Africa","British Colonial Empire","British Empire","British Gold Coast",
        "East Africa Protectorate","French Africa","French Fourth Republic","French Fifth Republic",
        "Belgian Congo","Kingdom of Belgium","Portugal","Estado Novo","Francoist Spain",
        "Kingdom of Spain","Kingdom of the Netherlands","Mali Federation","South Africa",
        "Rhodesia","Zimbabwe Rhodesia","Ethiopia"]
    for name, year in AFRICAN_DATES.items():
        sample=next(y for y in range(year,LAST+1) if name in raw[y])
        early(name,year,sample,AFRICA if year==1960 else UN,colonizers,
            f"按{year}年独立归属；外缘参考{sample}年图源。")
    # The entire Malian federation had dissolved by December 1960.
    frames[1960].pop("Mali Federation",None)
    early("Empire of Haiti",1804,1805,"https://history.state.gov/milestones/1784-1800/haitian-rev",
          ["French Louisiana","French Consulate","First French Empire"])
    early("People's Republic of Bangladesh",1971,1973,"https://history.state.gov/countries/bangladesh",
          ["Islamic Republic of Pakistan"])
    early("Republic of Singapore",1965,1967,"https://history.state.gov/countries/singapore",["Malaysia"])
    # Ras al-Khaimah joined the six founding emirates only in February 1972.
    early("United Arab Emirates",1972,1973,"https://history.state.gov/countries/united-arab-emirates",
          ["Trucial States","United Kingdom"])
    frames[1972].pop("Trucial States",None)
    early("British Raj",1858,1859,"https://www.parliament.uk/about/living-heritage/transformingsociety/tradeindustry/tradingwiththeeast/overview/indiaact/",
          ["British East India Company","Mughal Empire"])
    frames[1858].pop("British East India Company",None)
    frames[1858].pop("Mughal Empire",None)
    usa="United States of America"
    confederacy=frames[1865].pop("Confederate States of America")
    united=frames[1865][usa]
    frames[1865][usa]=part(united,shapely.union_all([clean(united),clean(confederacy)]))
    citations[1865][usa]=("https://www.nps.gov/apco/learn/historyculture/surrender-events-after-appomattox.htm",
                         "1865年主要南军相继投降，南部重新归入联邦。")
    italy=frames[1870]["Kingdom of Italy"]
    rome=frames[1870].pop("Papal States")
    frames[1870]["Kingdom of Italy"]=part(italy,shapely.union_all([clean(italy),clean(rome)]))
    citations[1870]["Kingdom of Italy"]=("https://history.state.gov/countries/papal-states","1870年罗马并入意大利王国。")

    # Union of the kingdoms; the source puts both parliamentary unions late.
    early("Kingdom of Great Britain",1707,1709,UNION,["Kingdom of England"])
    early("United Kingdom",1801,1803,UNION,["Kingdom of Great Britain"])
    for y in [1707,1708]: frames[y].pop("Kingdom of England",None)
    for y in [1801,1802]: frames[y].pop("Kingdom of Great Britain",None)
    for y in [1660,1661]:
        frames[y]["Kingdom of England"]=frames[y].pop("Commonwealth of England")
        citations[y]["Kingdom of England"]=(UNION,"1660年恢复君主制。")
    # Civilian sovereignty in Paris survives the change of regime even
    # when the world source renders the movements of occupying armies.
    early("Bourbon Kingdom of France",1814,1815,"https://www.britannica.com/event/Bourbon-Restoration",
          ["First French Empire","Grand Duchy of Berg"],"1814年波旁王室首次复辟，图示当期概略疆域。")
    frames[1814].pop("First French Empire",None)
    fr="French Third Republic"
    frames[1870][fr]=replace(frames[1870].pop("Second French Empire"),qid=raw[1871][fr].qid)
    citations[1870][fr]=("https://www.assemblee-nationale.fr/dyn/histoire-et-patrimoine/troisieme-republique","1870年9月巴黎宣布成立共和国。")
    france_after_war=raw[1873][fr]
    for y in (1871,1872):
        plant(y,fr,france_after_war,"https://www.britannica.com/event/Treaty-of-Frankfurt",["German Empire"],
              "按1871年法兰克福条约分界；部分法国领土仍有德军驻扎。")
    for y in range(1964,1973):
        for island in ("People's Republic of Zanzibar","East Africa Protectorate"):
            if island not in frames[y]:continue
            row=frames[y][island]
            # Remove Zanzibar and Pemba alone, retaining unrelated colonies.
            area=box(39.0,-6.55,40.1,-4.75)
            islands=[p for p in polygons(clean(row)) if area.covers(p.representative_point())]
            if not islands:continue
            zanzibar=part(row,shapely.union_all(islands))
            remainder=cut(row,zanzibar)
            if remainder:frames[y][island]=remainder
            else:del frames[y][island]
            current=frames[y]["Tanzania"]
            frames[y]["Tanzania"]=part(current,shapely.union_all([clean(current),clean(zanzibar)]))
            citations[y]["Tanzania"]=("https://history.state.gov/countries/tanzania","坦噶尼喀与桑给巴尔于1964年组成联合共和国。")
    timor_src=raw[1974]["Estado Novo"]
    timor_box=box(124.0,-9.65,127.5,-8.05)
    timor=part(timor_src,shapely.union_all([p for p in polygons(clean(timor_src)) if timor_box.covers(p.representative_point())]))
    timor=replace(timor,qid="")
    labels["United Nations Transitional Administration in East Timor"]="东帝汶（联合国过渡管理）"
    for y in (1999,2000):
        plant(y,"United Nations Transitional Administration in East Timor",timor,
              "https://digitallibrary.un.org/record/291410",["Republic of Indonesia"])
    early("Kosovo",1999,2000,"https://unmik.unmissions.org/en/united-nations-resolution-1244",
          ["Serbia-Montenegro"],"根据联合国安理会第1244号决议设立临时行政当局。")
    citations[2000]["Chechen Republic"]=("https://www.hrw.org/reports/pdfs/r/russia/chech0202.pdf",
        "俄军夺取格罗兹尼，俄方于6月任命卡德罗夫主持车臣行政当局，山区战斗持续。")

    # Select adjacent year-end atlas shapes only at documented transfers.
    germany="Federated Republic of Germany"
    for y in (1918,1919):
        frames[y]["Weimar Republic"]=replace(frames[y].pop("German Empire"),qid=raw[1920]["Weimar Republic"].qid)
        citations[y]["Weimar Republic"]=("https://encyclopedia.ushmm.org/content/en/article/the-weimar-republic","1918年11月德国宣布建立共和国。")
    for y in (1933,1934,1935):
        frames[y]["Nazi Germany"]=replace(frames[y].pop("Weimar Republic"),qid=raw[1936]["Nazi Germany"].qid)
        citations[y]["Nazi Germany"]=("https://encyclopedia.ushmm.org/content/en/article/hitler-comes-to-power","希特勒于1933年出任总理，纳粹政权建立。")
    poland=frames[1939].pop("Second Polish Republic")
    occupation="https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939"
    for name in ["Nazi Germany","Union of Soviet Socialist Republics"]:
        territory=clean(raw[1940][name]).intersection(clean(poland))
        if name=="Union of Soviet Socialist Republics":
            # Vilnius was transferred from Soviet occupation to Lithuania in
            # October 1939, before the 1940 annexation of the Baltic states.
            lithuania=raw[1992]["Republic of Lithuania"]
            transfer=territory.intersection(clean(lithuania))
            local=frames[1939]["Republic of Lithuania"]
            frames[1939]["Republic of Lithuania"]=part(local,shapely.union_all([clean(local),transfer]))
            territory=territory.difference(transfer)
        current=frames[1939][name]
        frames[1939][name]=part(current,shapely.union_all([clean(current),territory]))
        citations[1939][name]=(occupation,"图中分区按1939年秋德苏入侵后实际控制重建。")
    # A national-scale overview for the liberation of mainland France. The
    # regions still fought over are described on the entry, not projected as
    # a precise military front. Do not bring in later overseas French claims.
    historic_fr=raw[1938]["French Third Republic"]
    metropole=[p for p in polygons(clean(historic_fr)) if p.covers(Point(2.35,48.86)) or p.covers(Point(9.15,42.20))]
    france44=frames[1944].pop("Free French")
    liberated=part(france44,shapely.union_all([clean(france44),*metropole]))
    liberated=replace(liberated,qid="")
    plant(1944,"French Fourth Republic",liberated,"https://www.cheminsdememoire.gouv.fr/fr/revue/le-retour-la-republique",
          ["Nazi Germany","United States of America","United Kingdom","Kingdom of Italy"],
          "巴黎于8月解放。图示临时政府治理的本土概况，阿尔萨斯及大西洋沿岸仍有德军据点。")
    for old in ["German Democratic Republic","Federal Republic of Germany"]:
        frames[1990].pop(old,None)
    plant(1990,germany,raw[1991][germany],GERMANY,["French Fifth Republic","United Kingdom","United States of America","Union of Soviet Socialist Republics"])
    early("Federal Republic of Germany",1949,1950,"https://history.state.gov/countries/germany",
          ["French Fourth Republic","United Kingdom","United States of America"])
    frames[1991].pop("Union of Soviet Socialist Republics")
    for name in SOVIET_SUCCESSORS:
        plant(1991,name,raw[1992][name],GERMANY,[])
    # The German state never ceded Berlin to the Allied powers. The four
    # occupying sectors had a special status even after the two states formed.
    berlin_mask=local_shapes["DE-BE"]
    berlin=replace(berlin_mask,area=892)
    for y in range(1945,1990):
        name="Occupied Berlin"
        labels[name]="柏林（分区占领）"
        plant(y,name,berlin,GERMANY,["United States of America","United Kingdom","French Fourth Republic",
              "French Fifth Republic","Union of Soviet Socialist Republics","German Democratic Republic"],
              "柏林适用四国地位，东西两部分别管理；图示柏林全市。")
        extras[(y,name)]=(labels[name],{"source":"Natural Earth · 柏林市界","sourceUrl":local_data["url"],
                              "license":"公有领域","licenseUrl":"https://www.naturalearthdata.com/about/terms-of-use/"})
    mask=cut(raw[1991][germany],berlin)
    # Label occupation as occupation, keeping the four zones in a single
    # year-end outline; Saar was constitutionally separate from late 1947.
    occupied="Allied-occupied Germany"
    labels[occupied]="德国（盟军分区占领）"
    for y in range(1945,1949):
        territory=cut(mask,local_shapes["DE-SL"]) if y>=1947 else mask
        plant(y,occupied,replace(territory,qid=""),"https://history.state.gov/countries/germany/1000",
              ["Union of Soviet Socialist Republics","United States of America","United Kingdom","French Fourth Republic"])
    saar=replace(local_shapes["DE-SL"],area=2569)
    for y in range(1947,1958):
        if y==1957:
            name="Federal Republic of Germany"
            current=frames[y][name]
            row=part(current,shapely.union_all([clean(current),clean(saar)]))
        else:
            name="Saar Protectorate"
            labels[name]="萨尔保护领"
            row=saar
            extras[(y,name)]=(labels[name],{"source":"Natural Earth · 萨尔州界","sourceUrl":local_data["url"],
                                  "license":"公有领域","licenseUrl":"https://www.naturalearthdata.com/about/terms-of-use/"})
        plant(y,name,row,"https://www.nato.int/en/news-and-events/events/transcripts/2005/04/01/germanys-accession-to-nato-50-years-on",["French Fourth Republic"])
    # The changing Cold War military deployments in Cliopatria are not
    # annexations of Poland, Czechoslovakia, Austria, Hungary or Romania.
    poland_url="https://encyclopedia.ushmm.org/content/en/article/poland-in-1945"
    early("Republic of Poland",1945,1953,poland_url,["Union of Soviet Socialist Republics"])
    for y in (1945,1946):
        for name,source in [("Czechoslovakia","czechoslovakia"),("Second Republic of Austria","austria"),
                            ("Hungary","hungary"),("Kingdom of Romania","romania")]:
            plant(y,name,raw[1947][name],"https://history.state.gov/countries/"+source,
                  ["Union of Soviet Socialist Republics","United States of America","United Kingdom","French Fourth Republic"])
    for y in range(1969,1993):
        if y==1992:
            frames[y].pop("Czech Republic",None)
            frames[y].pop("Slovakia",None)
        plant(y,"Czechoslovakia",raw[1968]["Czechoslovakia"],"https://history.state.gov/countries/czechoslovakia",
              ["Union of Soviet Socialist Republics"])
    for y in (1956,1957):
        frames[y].pop("Hungarian Nationalists",None)
        plant(y,"Hungarian People's Republic",raw[1958]["Hungarian People's Republic"],
              "https://history.state.gov/milestones/1953-1960/hungarian-revolt",["Union of Soviet Socialist Republics"])
    for name in ["Republic of Croatia","Republic of Slovenia"]:
        early(name,1991,1992,"https://history.state.gov/milestones/1989-1992/breakup-yugoslavia",
              ["Socialist Federal Republic of Yugoslavia"])
    # The historical atlas smooths the Lake Geneva boundary past the city.
    # The canton acquired this contiguous extent under the 1815/1816 treaties.
    geneva=local_shapes["CH-GE"]
    for y in range(1816,LAST+1):
        sw=frames[y].get("Swiss Confederation")
        if sw is None:continue
        for n in ["Kingdom of Sardinia","Kingdom of Italy","First French Empire","Bourbon Kingdom of France",
                  "French Second Republic","Second French Empire","French Third Republic","Vichy France","Nazi Germany",
                  "French Fourth Republic","French Fifth Republic"]:
            if n in frames[y]:
                remainder=cut(frames[y][n],geneva)
                if remainder:frames[y][n]=remainder
        frames[y]["Swiss Confederation"]=part(sw,shapely.union_all([clean(sw),clean(geneva)]))
        citations[y]["Swiss Confederation"]=("https://www.ge.ch/dossier/politique-exterieure-du-canton/geneve-sa-region-transfrontaliere/geneve-son-assise-transfrontaliere",
            "日内瓦州界据1815、1816年条约归属及 Natural Earth 陆地政区校正。")

    # The former German lease at Jiaozhou Bay was taken in 1914, restored
    # to China in December 1922 and occupied again in January 1938.
    japan_key = "Empire of Japan"
    jiaozhou_box = box(119.7,35.7,121.0,36.6)
    old_lease = raw[1937][japan_key]
    lease = part(old_lease, shapely.union_all([p for p in polygons(clean(old_lease))
                  if jiaozhou_box.covers(p.representative_point())]))
    jiaozhou_treaty = "https://history.state.gov/historicaldocuments/frus1922v01/d792"
    imperial_japan = frames[1914][japan_key]
    plant(1914, japan_key, part(imperial_japan, shapely.union_all([clean(imperial_japan),clean(lease)])),
          "https://history.state.gov/historicaldocuments/frus1922v01/d88", ["German Empire"])
    for y in range(1922,1938):
        frames[y][japan_key] = cut(frames[y][japan_key], lease)
        if y >= 1930:
            home = frames[y][ROC]
            frames[y][ROC] = part(home, shapely.union_all([clean(home),clean(lease)]))
            citations[y][ROC] = (jiaozhou_treaty, None)

    key = "Japanese occupation zone in China"
    labels[key] = "日军占领区"
    roc_1937 = frames[1937][ROC]
    occupied_land = occupation_1937(clean(roc_1937), clean(raw[1938][japan_key]))
    plant(1937, key, replace(part(roc_1937, occupied_land), qid=""),
          OCCUPATION_URL, [ROC], OCCUPATION_NOTE)
    local_1938, source_1938 = occupation_1938(cache)
    for y in range(1938,1945):
        imperial_japan = frames[y][japan_key]
        territory = clean(roc_1937).intersection(clean(imperial_japan))
        if y == 1938:
            territory = shapely.union_all([territory, local_1938.intersection(clean(roc_1937))])
            extras[(y,key)] = (labels[key],source_1938)
        row = replace(part(roc_1937, territory), qid="")
        plant(y,key,row,source_1938["sourceUrl"] if y==1938 else CLIO,[ROC,japan_key])

    # 1945 surrender and 1952 restoration of Japanese sovereignty. American
    # administration is shown as occupation, not domestic American territory.
    for y in range(1945,1953):
        plant(y,"Japan",raw[1953]["Japan"],JAPAN,["Empire of Japan","United States of America"])
    frames[1945].pop("Empire of Japan",None)
    korea_url="https://history.state.gov/historicaldocuments/frus1948v06/d776"
    for y in (1945,1946,1947):
        for successor,key,label,occupier in [
                ("Republic of Korea","US military government in Korea","朝鲜半岛南部美军政厅",usa),
                ("Democratic People's Republic of Korea","Soviet administration in northern Korea","朝鲜半岛北部苏军管区","Union of Soviet Socialist Republics")]:
            labels[key]=label
            plant(y,key,replace(raw[1948][successor],qid=""),korea_url,[occupier],
                  "1945年日本投降后，朝鲜半岛以北纬38度线为界分区受降与管理。")
    early("Republic of the Philippines",1946,1947,"https://history.state.gov/countries/philippines",[usa])
    for name in [ROC,"Communist Party of China"]:
        plant(1945,name,raw[1946][name],CHINA,[])
    # The source dates its nationwide PRC polygon to 1950. Keep Hainan on
    # the Nationalist side in December 1949; it changed hands in spring 1950.
    mainland=raw[1950][PRC]
    island_row=raw[1950][ROC]
    hainan=next(p for p in polygons(clean(island_row)) if p.covers(Point(109.8,19.1)))
    frames[1949].pop("Communist Party of China",None)
    frames[1949].pop("East Turkestan Republic",None)
    frames[1949][ROC]=island_row
    plant(1949,PRC,mainland,CHINA,[])
    citations[1949][ROC]=(CHINA,"1949年底政府迁台，海南岛仍由国民政府控制。")
    for y in range(1950,1953):
        current=frames[y][PRC]
        plant(y,PRC,part(current,shapely.union_all([clean(current),hainan])),
              "https://www.nids.mod.go.jp/publication/chinareport/pdf/china_report_EN_web_2017_A01.pdf",[ROC])
    for y in (1951,1952):
        tibet=frames[y].pop("Tibet")
        current=frames[y][PRC]
        frames[y][PRC]=part(current,shapely.union_all([clean(current),clean(tibet)]))
        citations[y][PRC]=("https://www.britannica.com/place/Tibet/Tibet-since-1900","1951年人民解放军进驻拉萨。")
    for y in range(1997,2000):
        for owner,extent,from_year,url in [("British Colonial Empire",box(113.7,22.1,114.49,22.6),1997,HONGKONG),
                                          ("Portugal",box(113.48,22.03,113.61,22.24),1999,MACAO)]:
            if y<from_year or owner not in frames[y]:continue
            old=frames[y][owner]
            # Transfer the source's actual polygon fragments, never the box.
            pieces=[p for p in polygons(clean(old)) if extent.contains(p.representative_point())]
            if not pieces: raise ValueError(f"Missing {owner} handover geometry")
            transfer=shapely.union_all(pieces)
            current=frames[y][PRC]
            plant(y,PRC,part(current,shapely.union_all([clean(current),transfer])),url,[owner])
    # The republics occupied opposite sides of the 17th parallel after 1954;
    # the southern government fell in 1975, before formal unification in 1976.
    early("Democratic Republic of Vietnam",1954,1956,VIETNAM,["French Indochina"])
    early("Republic of Vietnam",1954,1956,VIETNAM,["French Indochina"])

    for y in range(1645,1653):
        qing = frames[y]["Qing Dynasty"]
        ming = frames[y]["Southern Ming"]
        for key, label, geometry, source in early_qing_regions(y, cache, clean(qing), clean(ming)):
            frames[y][key] = part(frames[y][key], geometry)
            extras[(y,key)] = (label,source)

    # Regional warlord control in China is supplied by the dated local atlas.
    # This import is deliberately separate from the ancient regional chronology.
    for y in range(1916,1930):
        local=china_republic_regions(y,cache)
        if not local: raise ValueError(f"Missing regional frame: {y}")
        for key in [ROC,"Kuomintang","Empire of China","Chinese Communists","Communist Party of China","Tibet"]:
            frames[y].pop(key,None)
        for key,label,g,extra in local:
            extras[(y,key)]=(label,extra)
            row=Outline(g,g.area*10000,"")
            for owner in ["British Colonial Empire","Portuguese Republic","Estado Novo","Empire of Japan","Mongolian People's Republic"]:
                if row and owner in frames[y]:row=cut(row,frames[y][owner])
            if row:frames[y][key]=row
    for y in frames:
        for key,label,g,extra in microstate_regions(y,cache):
            if key in frames[y]:continue
            extra=dict(extra)
            parents=extra.pop("removeFrom")
            extras[(y,key)]=(label,extra)
            plant(y,key,Outline(g,g.area*11900,""),extra["chronologySourceUrl"],parents)

    def title(n,y):
        if n=="Commonwealth of England" and y<1649: return "英格兰议会派辖区"
        if n=="French Fourth Republic" and y<1946: return "法兰西共和国临时政府"
        if n=="Chechen Republic" and y==2000: return "车臣（临时行政区与交战区）"
        if n=="Afghanistan" and y>=1997: return "阿富汗北方联盟辖区"
        if n=="Hungary" and y==1945: return "匈牙利临时政府"
        if n=="Republic of Poland" and 1952<=y<1990: return "波兰人民共和国"
        if n=="Kingdom of Bahrain":return "巴林国"
        if n=="Trucial States" and y==1971: return "阿联酋与哈伊马角（合绘）"
        if n=="Southern Ming" and y>=1662: return "明郑"
        if n=="British Gold Coast" and y>=1958: return "英属西非领地"
        if n=="Swiss Confederation": return "瑞士联邦" if y>=1848 else "瑞士邦联"
        if n=="Republic of India" and y<1950: return "印度自治领"
        if n=="Burkina Faso" and y<1984: return "上沃尔特"
        if n=="Republic of Benin" and y<1975: return "达荷美共和国"
        if n=="Tanzania" and y<1964: return "坦噶尼喀"
        if n=="Republic of the Congo": return "刚果共和国（布）"
        if n=="Democratic Republic of the Congo": return "刚果共和国（利）" if y<1964 else "刚果民主共和国"
        if n=="South Africa" and y<1961: return "南非联邦"
        if n=="Japan" and y<1952: return "日本（盟军占领时期）"
        if n=="Republic of Vietnam": return "越南国" if y<1955 else "越南南方共和国" if y==1975 else labels[n]
        if n=="Sri Lanka" and y<1972: return "锡兰"
        if n=="Sultanate of Brunei": return "文莱苏丹国"
        if n=="Khalkha Mongols": return "喀尔喀蒙古诸部"
        if n=="Cambodia": return "柬埔寨王国"
        if n=="Sultanate of Muscat and Oman": return "马斯喀特和阿曼苏丹国"
        return labels[n]

    rings,shapes,entities,intervals={},{},{},[]
    @lru_cache(None)
    def encode(row, tolerance):
        result=draw_shape(row.geometry,tolerance)
        if not result: return None
        polys,anchor=result
        refs=tuple(tuple(rings.setdefault(key,len(rings)) for key in
            (ring_key(r) for r in (p.exterior,*p.interiors))) for p in polys)
        return [shapes.setdefault(refs,len(shapes)),*anchor,round(row.area)]

    # Merge equal adjacent records after applying dated corrections.
    last={}
    for y,frame in frames.items():
        for name,row in frame.items():
            # The two capitals across the Congo River are about 4 km apart.
            tolerance=.009 if name in {"Republic of the Congo","Democratic Republic of the Congo","Zaire","Belgian Congo"} else .085
            geom=encode(row,tolerance)
            if geom is None: continue
            # A large overseas component can pull the label and camera away
            # from the named jurisdiction. Keep the actual polygons untouched.
            anchor = None
            if name=="Denmark" and (1814<=y<=1917 or 1946<=y<=2000):
                anchor = (9.395,56.285)
            elif name=="Kingdom of Portugal" and 1885<=y<=1910:
                anchor = (-8.285,39.58)
            elif name=="New Netherland" and 1645<=y<=1647:
                anchor = (-74.02,40.71)
            if anchor and row.geometry.covers(Point(*anchor)):
                geom = [geom[0],*anchor,geom[-1]]
            if (y,name) in extras:
                label,detail=extras[y,name]
                info=dict(detail)
            else:
                label=title(name,y)
                info={}
            if name in citations[y]:
                url,note=citations[y][name]
                info["chronologySourceUrl"]=url
                if note:info["scopeNote"]=note
            entity=js([name,label,row.qid,info] if info else [name,label,row.qid])
            idx=entities.setdefault(entity,len(entities))
            old=last.get(name)
            if old and old[1]+1==y and old[2:]==[idx,*geom]: old[1]=y
            else:
                last[name]=[y,y,idx,*geom]
                intervals.append(last[name])
    intro=("// Generated by tools/build_modern_boundaries.py. Cliopatria v0.2.2 (CC BY 4.0).\n"
           "// See each regional record for its source and licence.\n(() => {\n  'use strict';\n"
           f"  const sourceUrl = {js(CLIO)};\n")
    emit_layer(intro,[json.loads(e) for e in entities],rings,shapes,sorted(intervals),
               "modernRegionsAt",FIRST,LAST,ROOT/"dist/globe/modern-boundaries.js")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive",type=Path)
    parser.add_argument("--cache",type=Path,default=Path(tempfile.gettempdir())/"yushi-modern-regional")
    args=parser.parse_args()
    build(verified(args.archive,URL,SHA256),args.cache)
