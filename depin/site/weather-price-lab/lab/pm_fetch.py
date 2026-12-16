"""예측시장(칼시) 도시 하루 최고기온 계약의 공개 시세 → .cache/kalshi/ (저장소에 넣지 않는다). 운영자 12/16 「시장 가격 수집해 봐(2번)」.
날씨예측 에이전트(제품)의 「시장 가격을 수집하지 않는다」 규칙은 제품 규칙이다 — 이 자료는 내부 연구에만 쓰고 제품 · 화면 · API 로 넘기지 않는다.
공개 API(인증 없음)만 쓰고, 요청 사이를 띄워 서버에 무리를 주지 않는다(429 면 기다렸다 다시).
   python3 lab/pm_fetch.py markets          # 정산된 계약 목록(구간 · 결과 · 판정 값)
   python3 lab/pm_fetch.py candles          # 이벤트(도시 · 날)마다 시간별 매수 · 매도 호가
한국 도시 계약(서울)은 받지 않는다(제품 규칙과 같게)."""
import os, sys, json, time, urllib.request, urllib.error, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import CACHE

B = "https://api.elections.kalshi.com/trade-api/v2"
OUT = os.path.join(CACHE, "kalshi")
# 미국 도시 하루 최고기온(°F) 시리즈와 판정 공항(가정 — 정산값과 관측소 기록이 맞는지 analyze 단계에서 확인한다)
STATIONS = {
    "KXHIGHNY": ("New York", "USW00094728", 40.779, -73.969, "America/New_York"), "KXHIGHCHI": ("Chicago", "USW00014819", 41.786, -87.752, "America/Chicago"),
    "KXHIGHMIA": ("Miami", "USW00012839", 25.788, -80.317, "America/New_York"), "KXHIGHAUS": ("Austin", "USW00013904", 30.183, -97.680, "America/Chicago"),
    "KXHIGHDEN": ("Denver", "USW00003017", 39.847, -104.656, "America/Denver"), "KXHIGHLAX": ("Los Angeles", "USW00023174", 33.938, -118.389, "America/Los_Angeles"),
    "KXHIGHPHIL": ("Philadelphia", "USW00013739", 39.873, -75.227, "America/New_York"), "KXHIGHTATL": ("Atlanta", "USW00013874", 33.640, -84.427, "America/New_York"),
    "KXHIGHTBOS": ("Boston", "USW00014739", 42.361, -71.010, "America/New_York"), "KXHIGHTDAL": ("Dallas", "USW00003927", 32.898, -97.019, "America/Chicago"),
    "KXHIGHTDC": ("Washington DC", "USW00013743", 38.848, -77.034, "America/New_York"), "KXHIGHTHOU": ("Houston", "USW00012918", 29.638, -95.282, "America/Chicago"),
    "KXHIGHTLV": ("Las Vegas", "USW00023169", 36.072, -115.163, "America/Los_Angeles"), "KXHIGHTMIN": ("Minneapolis", "USW00014922", 44.883, -93.229, "America/Chicago"),
    "KXHIGHTNOLA": ("New Orleans", "USW00012916", 29.993, -90.251, "America/Chicago"), "KXHIGHTOKC": ("Oklahoma City", "USW00013967", 35.389, -97.600, "America/Chicago"),
    "KXHIGHTPHX": ("Phoenix", "USW00023183", 33.428, -112.004, "America/Phoenix"), "KXHIGHTSEA": ("Seattle", "USW00024233", 47.444, -122.314, "America/Los_Angeles"),
    "KXHIGHTSFO": ("San Francisco", "USW00023234", 37.620, -122.365, "America/Los_Angeles"), "KXHIGHTSATX": ("San Antonio", "USW00012921", 29.544, -98.484, "America/Chicago"),
}
SERIES = list(STATIONS)
HIST_SERIES = ["KXHIGHNY", "KXHIGHCHI"]      # 과거 자료(2026-10-16 이전)는 호출이 무거워 두 도시만
UA = {"User-Agent": "weather-price-lab/0.1 (research)", "Accept": "application/json"}

def get(url, tries=12):
    """서버가 알려 주는 남은 몫 · 다시 채워지는 시각(x-ratelimit-*)만큼만 기다린다 — 막혀도 대기를 늘리지 않는다"""
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                rem, cost, reset = (float(r.headers.get(h) or d) for h, d in (("x-ratelimit-remaining", 600), ("x-ratelimit-cost", 10), ("x-ratelimit-reset", 1)))
                data = json.loads(r.read())
                if rem < 2 * cost: time.sleep(reset + 0.3)
                return data
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(float(e.headers.get("x-ratelimit-reset") or 3) + 0.5); continue
            if e.code == 404: return None
            time.sleep(3 * (k + 1))
        except Exception:
            time.sleep(3 * (k + 1))
    return None

def markets():
    os.makedirs(OUT, exist_ok=True)
    for s in SERIES:
        path = os.path.join(OUT, f"markets_{s}.json")
        if os.path.exists(path): print(s, "skip"); continue
        rows, cur = [], ""
        while True:
            j = get(f"{B}/markets?series_ticker={s}&status=settled&limit=1000" + (f"&cursor={cur}" if cur else ""))
            if not j: break
            rows += j.get("markets", []); cur = j.get("cursor") or ""
            if not cur: break
        json.dump(rows, open(path, "w"))
        ev = sorted({m["event_ticker"] for m in rows})
        print(s, len(rows), "markets", len(ev), "events", ev[:1], ev[-1:], flush=True)

def candles():
    for s in SERIES:
        p = os.path.join(OUT, f"markets_{s}.json")
        if not os.path.exists(p): continue
        rows = json.load(open(p)); ev = {}
        for m in rows: ev.setdefault(m["event_ticker"], m["close_time"])
        d = os.path.join(OUT, "candles", s); os.makedirs(d, exist_ok=True)
        n = 0
        for e, close in sorted(ev.items()):
            f = os.path.join(d, e + ".json")
            if os.path.exists(f): continue
            end = int(dt.datetime.fromisoformat(close.replace("Z", "+00:00")).timestamp())
            j = get(f"{B}/series/{s}/events/{e}/candlesticks?start_ts={end - 3 * 86400}&end_ts={end}&period_interval=60")
            if j is not None: json.dump(j, open(f, "w")); n += 1
            if n % 100 == 0 and n: print(s, n, e, flush=True)
        print(s, "candles done", flush=True)

def hist(since="2026-04-01"):      # 호출 하나가 무거워(50/600) 뉴욕 · 시카고의 2026-04 이후만 — 봄 · 여름 · 가을을 더한다
    """과거 자료: 계약 목록(1000개씩) → 계약마다 시간별 호가. 호출 한 번이 무겁게 세져 6초 간격(몇 시간 걸린다, 이어 받기 됨)"""
    global get
    base_get = get
    def slow(url, tries=12): return base_get(url, tries)
    for s in HIST_SERIES:
        d = os.path.join(OUT, "hist", s); os.makedirs(d, exist_ok=True)
        lp = os.path.join(d, "_markets.json")
        if not os.path.exists(lp):
            rows, cur = [], ""
            while True:
                j = slow(f"{B}/historical/markets?series_ticker={s}&limit=1000" + (f"&cursor={cur}" if cur else ""))
                if not j: break
                rows += j.get("markets", []); cur = j.get("cursor") or ""
                if not cur or (rows and rows[-1]["close_time"][:10] < since): break
            json.dump(rows, open(lp, "w")); print(s, "hist markets", len(rows), flush=True)
        rows = [m for m in json.load(open(lp)) if m["close_time"][:10] >= since]
        n = 0
        for m in sorted(rows, key=lambda m: m["close_time"], reverse=True):
            f = os.path.join(d, m["ticker"] + ".json")
            if os.path.exists(f): continue
            end = int(dt.datetime.fromisoformat(m["close_time"].replace("Z", "+00:00")).timestamp())
            j = slow(f"{B}/historical/markets/{m['ticker']}/candlesticks?start_ts={end - 3 * 86400}&end_ts={end}&period_interval=60")
            if j is not None: json.dump(j, open(f, "w")); n += 1
            if n % 50 == 0 and n: print(s, n, m["ticker"], flush=True)
        print(s, "hist done", flush=True)

ALT_STATIONS = {"KXHIGHTDAL": "USW00013960", "KXHIGHTHOU": "USW00012960"}      # 댈러스 러브필드 · 휴스턴 IAH — 판정 지점 대조용
FC_MODELS = ["gfs_global", "ecmwf_ifs025", "icon_global", "gem_global", "jma_gsm", "ncep_nbm_conus", "ncep_hrrr_conus"]      # NBM = 미 기상청 보정 혼합(지점 맞춤) · HRRR = 3km 단기
STD_OFF = {"America/New_York": 5, "America/Chicago": 6, "America/Denver": 7, "America/Phoenix": 7, "America/Los_Angeles": 8}

def _get_raw(url, path, tries=6):
    if os.path.exists(path) and os.path.getsize(path) > 0: return "skip"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r: data = r.read()
            open(path + ".part", "wb").write(data); os.replace(path + ".part", path); time.sleep(2); return "ok"
        except Exception:
            time.sleep(5 * (k + 1))
    return "fail"

def ghcn(a="2025-06-01", b="2026-12-15"):
    ids = {s: v[1] for s, v in STATIONS.items()}; ids.update({s + "_alt": v for s, v in ALT_STATIONS.items()})
    for s, st in ids.items():
        u = f"https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations={st}&startDate={a}&endDate={b}&dataTypes=TMAX,TMIN&format=csv&units=standard"
        print(s, _get_raw(u, os.path.join(OUT, "ghcn", s + ".csv")), flush=True)

def fc():
    """모델별 하루 · 이틀 전 예보(시간별) — 지방 표준시 하루로 묶으려고 Etc/GMT+N 고정 시간대로 받는다"""
    vars_ = "temperature_2m_previous_day1,temperature_2m_previous_day2"
    for s, (city, st, lat, lon, tz) in STATIONS.items():
        a = "2025-08-01" if s in HIST_SERIES else "2026-08-01"
        for m in FC_MODELS:
            if m != "gfs_global" and a < "2024-02-01": continue
            u = (f"https://previous-runs-api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&start_date={a}&end_date=2026-12-15"
                 f"&hourly={vars_}&models={m}&temperature_unit=fahrenheit&timezone=Etc%2FGMT%2B{STD_OFF[tz]}")
            print(s, m, _get_raw(u, os.path.join(OUT, "fc", m, s + ".json")), flush=True)

if __name__ == "__main__":
    globals()[sys.argv[1] if len(sys.argv) > 1 else "markets"]()
