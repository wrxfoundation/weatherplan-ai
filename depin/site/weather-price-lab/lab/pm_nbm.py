"""NBM(미국 기상청 국가 혼합 예보) 지점 예보문(NBS)에서 칼시 판정 지점의 낮 최고기온을 뽑는다. 내부 연구.
왜: 무료 보관 예보(Open-Meteo 이전 실행)는 하루 단위로 이어 붙여 비교 시각보다 반나절~하루 묵는다.
    NBS 는 매시간 실행 · 지점(공항) 맞춤 예보문 그대로 공개 보관(noaa-nbm-grib2-pds) — 시장 참여자가 그 시각에 볼 수 있던 판.
쓰는 실행(12/16 미리 정함 — 공개 시각이 비교 시각보다 앞인 판만, 파일 Last-Modified 로 확인)
  A(전날 16:00 UTC) ← 전날 12z 실행(보통 13:20 공개)   B(당일 06:00 UTC) ← 당일 04z 실행(보통 04:45 공개)
뽑는 값: 대상일 D 의 낮 최고(TXN, D+1 00z 칸) · 그 표준편차(XND) — 지점마다 한 줄.
   python3 lab/pm_nbm.py [시작일 끝일]   → .cache/kalshi/nbm/{A,B}.csv"""
import os, sys, csv, datetime as dt, urllib.request, email.utils, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import CACHE
from pm_fetch import STATIONS

O = os.path.join(CACHE, "kalshi", "nbm"); os.makedirs(O, exist_ok=True)
ICAO = {"KXHIGHNY": "KNYC", "KXHIGHCHI": "KMDW", "KXHIGHMIA": "KMIA", "KXHIGHAUS": "KAUS", "KXHIGHDEN": "KDEN", "KXHIGHLAX": "KLAX",
        "KXHIGHPHIL": "KPHL", "KXHIGHTATL": "KATL", "KXHIGHTBOS": "KBOS", "KXHIGHTDAL": "KDFW", "KXHIGHTDC": "KDCA", "KXHIGHTHOU": "KHOU",
        "KXHIGHTLV": "KLAS", "KXHIGHTMIN": "KMSP", "KXHIGHTNOLA": "KMSY", "KXHIGHTOKC": "KOKC", "KXHIGHTPHX": "KPHX", "KXHIGHTSEA": "KSEA",
        "KXHIGHTSFO": "KSFO", "KXHIGHTSATX": "KSAT"}
assert set(ICAO) == set(STATIONS)
WANT = {v: k for k, v in ICAO.items()}
URL = "https://noaa-nbm-grib2-pds.s3.amazonaws.com/blend.{d:%Y%m%d}/{h:02d}/text/blend_nbstx.t{h:02d}z"
MON = {m: i for i, m in enumerate(["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], 1)}

def parse_block(lines, run):
    """한 지점 묶음 → {대상일: (최고, 표준편차)} — 최고는 다음 날 00z 칸에 찍힌다"""
    dtl, utc = lines[1], lines[2]
    ends = [i + 2 for i in range(len(utc) - 1) if utc[i:i + 2].strip().isdigit() and len(utc[i:i + 2].strip()) == 2 and (i == 0 or utc[i - 1] == " ")]
    hours = [int(utc[e - 2:e]) for e in ends]
    # 칸마다 날짜 — 실행 시각에서 출발해 00시를 지날 때마다 하루 더함
    days, d, prev = [], run.date(), None
    for h in hours:
        if prev is not None and h < prev: d += dt.timedelta(days=1)
        if prev is None and h < run.hour: d += dt.timedelta(days=1)
        days.append(d); prev = h
    rows = {ln[1:4]: ln for ln in lines[3:8]}
    txn, xnd = rows.get("TXN"), rows.get("XND")
    if not txn: return {}
    out = {}
    for e, h, dd in zip(ends, hours, days):
        if h != 0: continue
        v = txn[e - 3:e].strip() if len(txn) >= e else ""
        s = xnd[e - 3:e].strip() if xnd and len(xnd) >= e else ""
        if v.lstrip("-").isdigit(): out[dd - dt.timedelta(days=1)] = (int(v), int(s) if s.isdigit() else None)
    return out

def one(day, hour, tag):
    run = dt.datetime.combine(day, dt.time(hour))
    for i in range(5):
        try:
            with urllib.request.urlopen(URL.format(d=day, h=hour), timeout=120) as r:
                lm = email.utils.parsedate_to_datetime(r.headers["Last-Modified"]).replace(tzinfo=None)
                body = r.read().decode("latin-1")
            break
        except urllib.error.HTTPError as e:
            if e.code == 404: return []
            time.sleep(3 * (i + 1))
        except Exception:
            time.sleep(3 * (i + 1))
    else:
        return []
    out, lines = [], body.split("\n")
    for i, ln in enumerate(lines):
        st = ln[1:5]
        if st in WANT and "NBS GUIDANCE" in ln:
            for D, (tx, sd) in parse_block(lines[i:i + 8], run).items():
                if (tag == "A" and D == day + dt.timedelta(days=1)) or (tag == "B" and D == day):
                    out.append([WANT[st], str(D), tag, run.isoformat(), lm.isoformat(), tx, "" if sd is None else sd])
    return out

def main(a="2026-02-14", b="2026-12-15"):
    a, b = dt.date.fromisoformat(a), dt.date.fromisoformat(b)
    jobs = []
    for i in range((b - a).days + 1):
        d = a + dt.timedelta(days=i)
        jobs += [(d, 12, "A"), (d, 4, "B")]
    have = set()
    for tag in "AB":
        p = os.path.join(O, tag + ".csv")
        if os.path.exists(p):
            for r in csv.reader(open(p)): have.add((r[2], r[3]))
    jobs = [j for j in jobs if (j[2], dt.datetime.combine(j[0], dt.time(j[1])).isoformat()) not in have]
    print("jobs", len(jobs), flush=True)
    with ThreadPoolExecutor(4) as ex:
        for n, rows in enumerate(ex.map(lambda j: one(*j), jobs)):
            for r in rows:
                with open(os.path.join(O, r[2] + ".csv"), "a", newline="") as f: csv.writer(f).writerow(r)
            if n % 50 == 0: print(n, jobs[n], len(rows), flush=True)
    print("EXIT", flush=True)

if __name__ == "__main__":
    main(*sys.argv[1:3])
