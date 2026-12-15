"""GEFS 앙상블 평균(NOAA 공개 · AWS noaa-gefs-pds) — 실행별(00z · 12z) 2m 기온을 지점 10곳만 뽑아 둔다.
두 검토의 「시장은 앙상블 15일 가스 가중 도일의 실행별 변화로 거래한다 · 공개 시각이 아니라 실행 시각으로 맞춰야 한다」에 답하려고(12/15).
   python3 lab/gefs.py [시작일 끝일]     → .cache/gefs_runs/YYYYMMDDHH.json (지점 × 유효 시각 °F), 이미 있는 실행은 건너뜀
한 실행 = 리드 6~360시간(6시간 간격) 60장 × 0.5° 격자 한 장 약 220KB 를 바이트 범위로 받아 지점 값만 남긴다(격자는 버린다).
실행이 다 올라오는 시각(대략): 00z → 미 동부 01~02시, 12z → 13~14시(정산 14:30 전후) — 분석에서 「정산 전에 공개됐나」를 이 시각으로 가린다."""
import os, sys, json, time, datetime as dt, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *
import eccodes

B = "https://noaa-gefs-pds.s3.amazonaws.com"
OUT = os.path.join(CACHE, "gefs_runs")
LEADS = list(range(6, 361, 6))

def get(url, rng=None, tries=5):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"Range": f"bytes={rng[0]}-{rng[1]}"} if rng else {})
            return urllib.request.urlopen(req, timeout=90).read()
        except Exception:
            time.sleep(2 * (k + 1))
    return None

def one(run, lead):
    ymd, hh = run.strftime("%Y%m%d"), run.strftime("%H")
    path = f"gefs.{ymd}/{hh}/atmos/pgrb2ap5/geavg.t{hh}z.pgrb2a.0p50.f{lead:03d}"
    ix = get(f"{B}/{path}.idx")
    if not ix: return None
    rows = [l.split(":") for l in ix.decode().strip().split("\n")]
    for i, r in enumerate(rows):
        if len(r) > 4 and r[3] == "TMP" and r[4] == "2 m above ground":
            end = int(rows[i + 1][1]) - 1 if i + 1 < len(rows) else int(r[1]) + 400000
            data = get(f"{B}/{path}", (int(r[1]), end))
            if not data: return None
            g = eccodes.codes_new_from_message(data)
            vals = eccodes.codes_get_values(g); nx, ny = eccodes.codes_get(g, "Ni"), eccodes.codes_get(g, "Nj")
            lat0, lon0 = eccodes.codes_get(g, "latitudeOfFirstGridPointInDegrees"), eccodes.codes_get(g, "longitudeOfFirstGridPointInDegrees")
            dx, dy = eccodes.codes_get(g, "iDirectionIncrementInDegrees"), eccodes.codes_get(g, "jDirectionIncrementInDegrees")
            eccodes.codes_release(g)
            a = vals.reshape(ny, nx); out = {}
            for c, v in CITIES.items():      # 가까운 네 칸의 거리 가중 평균
                y, x = (lat0 - v["lat"]) / dy, ((v["lon"] % 360) - lon0) / dx
                j0, i0 = int(y), int(x); fy, fx = y - j0, x - i0
                k = (1 - fy) * (1 - fx) * a[j0, i0] + (1 - fy) * fx * a[j0, (i0 + 1) % nx] + fy * (1 - fx) * a[j0 + 1, i0] + fy * fx * a[j0 + 1, (i0 + 1) % nx]
                out[c] = round((float(k) - 273.15) * 1.8 + 32, 2)
            return out
    return None

def run_one(run):
    path = os.path.join(OUT, run.strftime("%Y%m%d%H") + ".json")
    if os.path.exists(path): return "skip"
    res = {}
    with ThreadPoolExecutor(6) as ex:
        for lead, v in zip(LEADS, ex.map(lambda L: one(run, L), LEADS)):
            if v: res[str(lead)] = v
    if len(res) < len(LEADS) * 0.9: return f"partial {len(res)}"
    os.makedirs(OUT, exist_ok=True); json.dump({"run": run.isoformat(), "leads": res}, open(path + ".part", "w")); os.replace(path + ".part", path)
    return "ok"

def runs(a, b):
    d = dt.datetime.fromisoformat(a)
    while d <= dt.datetime.fromisoformat(b):
        if d.month in WINTER_MONTHS:
            for h in (0, 12): yield d.replace(hour=h)
        d += dt.timedelta(days=1)

if __name__ == "__main__":
    a, b = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("2021-11-01", "2024-03-31")
    rl = list(runs(a, b)); n = {}
    with ThreadPoolExecutor(3) as ex:      # 실행 3개 × 리드 6개 = 동시 18 요청
        for i, (r, s) in enumerate(zip(rl, ex.map(run_one, rl))):
            n[s.split()[0]] = n.get(s.split()[0], 0) + 1
            if i % 20 == 0: print(r, s, n, flush=True)
    print("gefs", n)
