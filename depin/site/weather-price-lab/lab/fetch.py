"""원자료 내려받기 → .cache/ (저장소에 넣지 않는다). 이미 있는 파일은 건너뛴다.
   python3 lab/fetch.py prices | era5 | gfs | cpc | all
이용 조건: EIA · FRED · NOAA CPC = 미국 정부 공개 자료. Open-Meteo(ERA5 재분석 · GFS 지난 실행)는 무료 API 가 비상업용 —
내부 연구로만 쓰고, 상업적으로 계속 쓰려면 유료 계획이나 원천(Copernicus · NOAA)에서 직접 받는다."""
import os, sys, time, json, datetime as dt, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *

UA = {"User-Agent": "weather-price-lab/0.1 (research)"}

def get(url, path, tries=4, pause=1.0):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return "skip"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                data = r.read()
            tmp = path + ".part"
            open(tmp, "wb").write(data); os.replace(tmp, path)
            time.sleep(pause)
            return "ok"
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return "404"
            time.sleep(3 * (k + 1))
        except Exception:
            time.sleep(3 * (k + 1))
    return "fail"

def prices():
    for k, u in PRICE_URLS.items():
        ext = ".csv" if "fred" in u else ".xls"
        print(k, get(u, os.path.join(CACHE, "prices", k + ext)))

def era5():
    for c, v in CITIES.items():
        u = ("https://archive-api.open-meteo.com/v1/archive?latitude={lat}&longitude={lon}&start_date={a}&end_date={b}"
             "&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone={tz}").format(a=NORMAL_FROM, b=END, **v)
        print(c, get(u, os.path.join(CACHE, "era5", c + ".json"), pause=3))

def gfs():
    vars_ = ",".join(["temperature_2m"] + [f"temperature_2m_previous_day{k}" for k in range(1, PREV_DAYS + 1)])
    y0, y1 = int(START[:4]), int(END[:4])
    for c, v in CITIES.items():
        for y in range(y0, y1 + 1):
            a = max(START, f"{y}-01-01"); b = min(END, f"{y}-12-31")
            u = ("https://previous-runs-api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&start_date={a}&end_date={b}"
                 "&hourly={vars}&models={m}&temperature_unit=fahrenheit&timezone={tz}").format(a=a, b=b, vars=vars_, m=GFS_MODEL, **v)
            print(c, y, get(u, os.path.join(CACHE, "gfs", f"{c}_{y}.json"), pause=3))

def cpc(workers=6):
    from concurrent.futures import ThreadPoolExecutor
    d0 = dt.date.fromisoformat(START) - dt.timedelta(days=15); d1 = dt.date.fromisoformat(END)
    names = []
    d = d0
    while d <= d1:
        names += [f"{k}_{d:%Y%m%d}.zip" for k in ("610temp", "814temp")]
        d += dt.timedelta(days=1)
    n = {"ok": 0, "skip": 0, "404": 0, "fail": 0}
    with ThreadPoolExecutor(workers) as ex:      # 동시 6개 — 공공 서버에 무리 주지 않는 선
        for i, r in enumerate(ex.map(lambda nm: get(f"{CPC_BASE}/{nm}", os.path.join(CACHE, "cpc", nm), pause=0.1), names)):
            n[r] += 1
            if i % 400 == 0: print(i, len(names), n, flush=True)
    print("cpc", n)

def models():
    # 비교 모델들의 지난 실행(GFS 는 gfs() 가 받은 것을 그대로 쓴다). 서버가 끊기면 다시 돌리면 이어 받는다
    vars_ = ",".join(["temperature_2m"] + [f"temperature_2m_previous_day{k}" for k in range(1, PREV_DAYS + 1)])
    for m, a0 in MODELS_COMPARE.items():
        if m == GFS_MODEL: continue
        for c, v in CITIES.items():
            for y in range(int(a0[:4]), int(END[:4]) + 1):
                a = max(a0, START, f"{y}-01-01"); b = min(END, f"{y}-12-31")
                u = ("https://previous-runs-api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&start_date={a}&end_date={b}"
                     "&hourly={vars}&models={m}&temperature_unit=fahrenheit&timezone={tz}").format(a=a, b=b, vars=vars_, m=m, **v)
                print(m, c, y, get(u, os.path.join(CACHE, "models", m, f"{c}_{y}.json"), tries=6, pause=4), flush=True)

def models_winter(workers=2):
    """비교 모델은 겨울(11~3월)만 · 겨울 가중치가 있는 지점만 · 리드 1~7 만 받는다 — 무료 API 가 요청 크기만큼 호출을 무겁게 세서(12/15)"""
    from concurrent.futures import ThreadPoolExecutor
    vars_ = ",".join(f"temperature_2m_previous_day{k}" for k in range(1, PREV_DAYS + 1))
    jobs = []
    for m, a0 in MODELS_COMPARE.items():
        if m == GFS_MODEL: continue
        for c, v in CITIES.items():
            if not v["w_winter"]: continue
            for y in range(int(START[:4]), int(END[:4]) + 1):
                a, b = max(a0, START, f"{y}-11-01"), min(END, f"{y + 1}-03-31")
                if a > b: continue
                done = all(os.path.exists(os.path.join(CACHE, "models", m, f"{c}_{yy}.json")) for yy in {a[:4], b[:4]})
                if done: continue      # 앞서 받은 해 단위 파일로 이미 덮임
                u = ("https://previous-runs-api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&start_date={a}&end_date={b}"
                     "&hourly={vars}&models={m}&temperature_unit=fahrenheit&timezone={tz}").format(a=a, b=b, vars=vars_, m=m, **v)
                jobs.append((m, c, y, u, os.path.join(CACHE, "models_w", m, f"{c}_{y}w.json")))
    print("jobs", len(jobs), flush=True)
    def run(j):
        m, c, y, u, path = j; r = get(u, path, tries=6, pause=3); print(m, c, y, r, flush=True); return r
    with ThreadPoolExecutor(workers) as ex: list(ex.map(run, jobs))

def ghcn():
    # NOAA NCEI 공개 API(열쇠 없음) — 하루 최고 · 최저(°F 정수, 기후보고와 같은 값). 평년용 1991~ 부터
    for c, st in GHCN.items():
        u = ("https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations={st}"
             "&startDate={a}&endDate={b}&dataTypes=TMAX,TMIN&format=csv&units=standard").format(st=st, a=NORMAL_FROM, b=END)
        print(c, get(u, os.path.join(CACHE, "ghcn", c + ".csv"), pause=2))

if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    for f in ([prices, era5, gfs, cpc, ghcn] if what == "all" else [globals()[what]]):
        f()
