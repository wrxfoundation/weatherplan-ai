"""폴리마켓 도시 기온 시장 — 공개 목록 · 시간별 가격만 읽는다(계정 · 주문 없음). 내부 연구 · 제품과 섞지 않음.
왜(12/16, 운영자 「한국 거주자 말고 다른 사람에게 서비스하면 되니까 재고려」): 칼시(미국 도시)에서는 시장이 우리보다 정확했다.
   미국 밖 도시는 미국 기상청 지점 예보 같은 강한 공개 예보가 없고 참여자도 적을 수 있다 — 거기서도 시장이 이기는지 잰다.
한국 도시(서울 · 인천 · 부산 등) 계약은 받지 않는다(날씨예측 에이전트 절대 규칙 6 — 어느 지역판에서도 한국 도시 계약 확률을 내지 않음).
   python3 lab/pmk_fetch.py events   → .cache/polymarket/events.jsonl(닫힌 「Highest/Lowest temperature in …」 묶음)"""
import os, sys, json, time, re, gzip, urllib.request, urllib.parse, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import CACHE

O = os.path.join(CACHE, "polymarket"); os.makedirs(O, exist_ok=True)
GAMMA = "https://gamma-api.polymarket.com"
KOREA = re.compile(r"Seoul|Incheon|Busan|Daegu|Gwangju|Daejeon|Jeju|Ulsan", re.I)
TITLE = re.compile(r"^(Highest|Lowest) temperature in (.+?) on ")

def get(url, tries=6):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"Accept-Encoding": "gzip", "User-Agent": "research-client"})
            with urllib.request.urlopen(req, timeout=90) as r:
                b = r.read()
                if r.headers.get("Content-Encoding") == "gzip": b = gzip.decompress(b)
                return json.loads(b)
        except Exception as e:
            time.sleep(min(60, 3 * 2 ** i))
    raise RuntimeError(url)

def events(stop="2025-01-01"):
    out = os.path.join(O, "events.jsonl"); seen = set(); n = kept = 0; cur = None
    with open(out, "w") as f:
        while True:
            q = {"limit": 100, "closed": "true", "tag_slug": "weather", "order": "endDate", "ascending": "false"}
            if cur: q["after_cursor"] = cur
            j = get(GAMMA + "/events/keyset?" + urllib.parse.urlencode(q))
            ev = j.get("events") or []
            for e in ev:
                n += 1
                m = TITLE.match(e.get("title", ""))
                if not m or KOREA.search(m.group(2)) or e["id"] in seen: continue
                seen.add(e["id"]); kept += 1
                f.write(json.dumps({k: e.get(k) for k in ("id", "slug", "title", "startDate", "endDate", "volume", "description", "markets")}) + "\n")
            last = min((e.get("endDate") or "9") for e in ev) if ev else ""
            print(n, kept, last, flush=True)
            cur = j.get("next_cursor")
            if not ev or not cur or last < stop: break
            time.sleep(0.5)
    print("EXIT", flush=True)

# ── 묶음 → 도시 · 공항 · 날짜 · 구간 ──
ICAO_RE = re.compile(r"\(([A-Z]{4})\)")
MONTHS = {m: i for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], 1)}

def bracket(label):
    """「4°C or below」 → (None, 4) · 「5°C」 → (5, 5) · 「14°C or higher」 → (14, None) — 섭씨 정수 구간만"""
    m = re.match(r"^(-?\d+)°C( or below| or higher)?$", (label or "").strip())
    if not m: return "bad"
    v = int(m.group(1)); return (None, v) if m.group(2) == " or below" else ((v, None) if m.group(2) == " or higher" else (v, v))

# 판정 공항 — 규칙 문구가 세 번 바뀌었다(~8/23 웨더언더그라운드 「… Station」 이름 · 8/24~10/22 NOAA 「site=xxxx」 · 10/23~ METAR 「(XXXX)」).
#   이름만 있는 옛 문구는 같은 도시의 새 문구 공항으로 잇되, 공항이 달랐던 둘은 따로(파리 샤를드골 · 카라치 마스루르 공군기지).
#   홍콩은 관측소(천문대) 기준이라 공항 관측과 다름 → 뺀다.
OLD_NAME = {"Charles de Gaulle": "LFPG", "Masroor": "OPMR"}
_CITY = {}
def station_of(city, desc):
    m = ICAO_RE.search(desc) or re.search(r"site=([a-zA-Z]{4})", desc)
    if m: return m.group(1).upper()
    if "Hong Kong Observatory" in desc: return None
    for k, v in OLD_NAME.items():
        if k in desc: return v
    if not _CITY:
        for ln in open(os.path.join(O, "events.jsonl")):
            e = json.loads(ln); t = TITLE.match(e.get("title", ""))
            d = e.get("description") or ""
            c = ICAO_RE.search(d) or re.search(r"site=([a-zA-Z]{4})", d)
            if t and c: _CITY.setdefault(t.group(2), c.group(1).upper())
    return _CITY.get(city) if "Station" in desc or "Airport" in desc else None

def load_events(kind="H"):
    """닫힌 최고(또는 최저)기온 묶음 — 섭씨 1도 구간 · 우승 구간 하나 · 공항 부호가 있는 것만"""
    import datetime as dt
    out = []
    for ln in open(os.path.join(O, "events.jsonl")):
        e = json.loads(ln); m = TITLE.match(e["title"])
        if not m or m.group(1)[0] != kind: continue
        desc = e.get("description") or ((e["markets"][0].get("description") or "") if e.get("markets") else "")
        icao = station_of(m.group(2), desc)
        dm = re.search(r" on (\w+) (\d+)\??$", e["title"])
        if not icao or not dm or dm.group(1) not in MONTHS or not e.get("endDate"): continue
        end = dt.date.fromisoformat(e["endDate"][:10])
        D = dt.date(end.year, MONTHS[dm.group(1)], int(dm.group(2)))
        if D > end: D = dt.date(end.year - 1, D.month, D.day)
        mk = []
        for x in e.get("markets") or []:
            b = bracket(x.get("groupItemTitle"))
            try: pr = json.loads(x.get("outcomePrices") or "[]"); tok = json.loads(x.get("clobTokenIds") or "[]")
            except Exception: b = "bad"
            if b == "bad" or len(pr) != 2 or len(tok) != 2: mk = None; break
            mk.append(dict(lo=b[0], hi=b[1], yes=float(pr[0]), token=tok[0], label=x.get("groupItemTitle")))
        if not mk or sum(1 for x in mk if x["yes"] > 0.5) != 1: continue
        out.append(dict(id=e["id"], city=m.group(2), icao=icao, date=D, rule=("metar" if ICAO_RE.search(desc) else ("noaa" if "site=" in desc else "wu")), created=e.get("startDate"), volume=float(e.get("volume") or 0), markets=mk))
    return out

def airports():
    p = os.path.join(O, "airports.csv")
    if not os.path.exists(p): urllib.request.urlretrieve("https://davidmegginson.github.io/ourairports-data/airports.csv", p)
    import csv
    return {r["ident"]: (float(r["latitude_deg"]), float(r["longitude_deg"]), r["name"]) for r in csv.DictReader(open(p, encoding="utf-8"))}

US = set("KNYC KLGA KJFK KEWR KMDW KORD KMIA KAUS KDEN KLAX KPHL KATL KBOS KDFW KDAL KDCA KHOU KIAH KLAS KMSP KMSY KOKC KPHX KSEA KSFO KSAT".split())
def stations(kind="H", since="2026-01-15"):
    """미국 밖 · 한국 밖 도시의 공항 목록(그 기간에 묶음이 있는 곳)"""
    import collections
    ev = [e for e in load_events(kind) if str(e["date"]) >= since and not e["icao"].startswith("K") and e["icao"] not in US and not e["icao"].startswith("RK") and e["icao"] != "VHHH"]
    ap = airports(); c = collections.Counter((e["city"], e["icao"]) for e in ev)
    return {icao: dict(city=city, n=n, lat=ap[icao][0], lon=ap[icao][1], name=ap[icao][2]) for (city, icao), n in c.items() if icao in ap}

def prices(kind="H", since="2026-01-15"):
    """예(YES) 쪽 시간별 가격 — 구간마다 한 번. 이미 받은 것은 건너뜀"""
    from concurrent.futures import ThreadPoolExecutor
    st = stations(kind, since); ev = [e for e in load_events(kind) if str(e["date"]) >= since and e["icao"] in st]
    d = os.path.join(O, "prices"); os.makedirs(d, exist_ok=True)
    toks = [x["token"] for e in ev for x in e["markets"] if not os.path.exists(os.path.join(d, x["token"][-24:] + ".json"))]
    print("events", len(ev), "tokens to get", len(toks), flush=True)
    def one(t):
        j = get(f"https://data-api.polymarket.com/v2/prices-history?tokenId={t}&interval=max&bucketSeconds=3600")
        json.dump(j.get("data", []), open(os.path.join(d, t[-24:] + ".json"), "w")); return len(j.get("data", []))
    with ThreadPoolExecutor(4) as ex:
        for i, n in enumerate(ex.map(one, toks)):
            if i % 500 == 0: print(i, n, flush=True)
    print("EXIT", flush=True)

def prices3h(kind="H", since="2026-01-15", workers=4):
    """시간별 가격이 빈 구간(대략 한 달 넘은 시장 — 보관소가 시간 칸을 지움)을 3시간 칸으로 다시 받음.
    창 = 대상일 3일 전 00 UTC ~ 다음 날 00 UTC(15일 한도 안). 칸마다 resolution_seconds 가 같이 온다."""
    from concurrent.futures import ThreadPoolExecutor
    st = stations(kind, since); ev = [e for e in load_events(kind) if str(e["date"]) >= since and e["icao"] in st]
    d = os.path.join(O, "prices"); job = []
    for e in ev:
        a = int(dt.datetime.combine(e["date"] - dt.timedelta(days=3), dt.time(0), tzinfo=dt.timezone.utc).timestamp()); b = a + 4 * 86400
        for x in e["markets"]:
            p = os.path.join(d, x["token"][-24:] + ".json")
            if os.path.exists(p) and os.path.getsize(p) > 2: continue
            job.append((x["token"], a, b, p))
    print("events", len(ev), "tokens to refill", len(job), flush=True)
    def one(t):
        tok, a, b, p = t
        j = get(f"https://data-api.polymarket.com/v2/prices-history?tokenId={tok}&start={a}&end={b}&bucketSeconds=10800")
        json.dump(j.get("data", []), open(p, "w")); return len(j.get("data", []))
    with ThreadPoolExecutor(workers) as ex:
        for i, n in enumerate(ex.map(one, job)):
            if i % 1000 == 0: print(i, n, flush=True)
    print("EXIT", flush=True)

def obs(kind="H", since="2025-11-25"):
    """판정 공항의 정시 관측(METAR) — IEM 보관소, 공항마다 한 번 · 사이에 쉼"""
    d = os.path.join(O, "metar"); os.makedirs(d, exist_ok=True)
    for icao in stations(kind):
        p = os.path.join(d, icao + ".csv")
        if os.path.exists(p) and os.path.getsize(p) > 1000: continue
        u = ("https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=" + icao + "&data=metar&year1=" + since[:4] + "&month1=" + since[5:7] + "&day1=" + since[8:10] +
             "&year2=2026&month2=12&day2=16&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&trace=T&direct=no&report_type=3")
        for i in range(6):
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "research-client"}), timeout=180) as r: b = r.read()
                if b.startswith(b"station"): open(p, "wb").write(b); break
            except Exception: pass
            time.sleep(120 * (i + 1))                        # IEM 은 많이 받으면 429 — 길게 쉰다
        print(icao, os.path.getsize(p) if os.path.exists(p) else 0, flush=True); time.sleep(45)
    print("EXIT", flush=True)

FC_MODELS = ["gfs_global", "ecmwf_ifs025", "icon_global", "gem_global", "jma_gsm"]
def fc(kind="H", a="2025-11-25", b="2026-12-15"):
    """모델별 하루 · 이틀 전 예보(시간별 · 섭씨) — 공항의 현지 시각(서머타임 포함, 판정 규칙과 같게)"""
    for icao, s in stations(kind).items():
        for m in FC_MODELS:
            p = os.path.join(O, "fc", m, icao + ".json")
            if os.path.exists(p): continue
            os.makedirs(os.path.dirname(p), exist_ok=True)
            u = (f"https://previous-runs-api.open-meteo.com/v1/forecast?latitude={s['lat']}&longitude={s['lon']}&start_date={a}&end_date={b}"
                 f"&hourly=temperature_2m_previous_day1,temperature_2m_previous_day2&models={m}&timezone=auto")
            try:
                j = get(u); json.dump(j, open(p, "w")); print(icao, m, "ok", flush=True)
            except Exception as e:
                print(icao, m, "fail", e, flush=True)
            time.sleep(1.5)
    print("EXIT", flush=True)

if __name__ == "__main__":
    globals()[sys.argv[1] if len(sys.argv) > 1 else "events"]()
