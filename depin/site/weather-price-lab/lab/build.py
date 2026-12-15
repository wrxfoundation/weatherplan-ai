"""원자료(.cache/) → 가공 CSV(data/processed/). 다시 돌려도 같은 결과.
   python3 lab/build.py
만드는 것
  prices.csv   날짜 · 헨리허브 현물 · 근월물 선물 수익률(만기 갈아타는 날은 차월물 기준) · 난방유 · 프로판
  obs.csv      날짜 × 지점 하루 평균(최고+최저)/2 °F · 평년(1991~2020 같은 날 ±15일) · 도일
  gfs.csv      대상일 × 지점 × 리드(1~7일 전에 낸 예보) 하루 평균 °F
  cpc.csv      발표일 × 전망(6~10 · 8~14일) × 지점 — 위 · 아래 범주 확률(%)"""
import os, sys, io, json, glob, zipfile, datetime as dt
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import *

os.makedirs(PROCESSED, exist_ok=True)

# ── 가격 ──
def xls_series(path, name):
    import xlrd
    b = xlrd.open_workbook(path); s = b.sheet_by_index(1); out = []
    for i in range(3, s.nrows):
        v = s.row_values(i)
        if isinstance(v[0], float) and v[1] != "":
            out.append((xlrd.xldate_as_datetime(v[0], b.datemode).date(), float(v[1])))
    return pd.Series(dict(out), name=name)

def fred(path, name):
    d = pd.read_csv(path)
    d.columns = ["date", name]
    d[name] = pd.to_numeric(d[name], errors="coerce")
    return d.dropna().assign(date=lambda x: pd.to_datetime(x["date"]).dt.date).set_index("date")[name]

def build_prices():
    P = os.path.join(CACHE, "prices")
    c1, c2 = xls_series(f"{P}/ng_c1.xls", "c1"), xls_series(f"{P}/ng_c2.xls", "c2")
    df = pd.concat([c1, c2], axis=1).sort_index()
    df.index = pd.to_datetime(df.index)
    # 근월물 만기: 인도월 첫날 전 3번째 영업일(= 그 달 거래일 중 끝에서 세 번째). 만기 다음 거래일은 「어제 차월물 → 오늘 근월물」로 잰다
    days = df.index
    expiry = set()
    for (y, m), g in pd.Series(days, index=days).groupby([days.year, days.month]):
        if len(g) >= 3: expiry.add(g.iloc[-3])
    roll = pd.Series(False, index=days)
    for e in expiry:
        nxt = days[days > e]
        if len(nxt): roll[nxt[0]] = True
    r = np.log(df["c1"] / df["c1"].shift(1))
    r_roll = np.log(df["c1"] / df["c2"].shift(1))
    df["fut_ret"] = np.where(roll, r_roll, r)
    df["fut_roll"] = roll
    spot = fred(f"{P}/hh_spot.csv", "spot"); spot.index = pd.to_datetime(spot.index)
    ho = fred(f"{P}/DHOILNYH.csv", "heating_oil"); ho.index = pd.to_datetime(ho.index)
    pr = fred(f"{P}/DPROPANEMBTX.csv", "propane"); pr.index = pd.to_datetime(pr.index)
    out = pd.concat([spot, df[["c1", "c2", "fut_ret", "fut_roll"]], ho, pr], axis=1).sort_index()
    out = out[(out.index >= pd.Timestamp(START) - pd.Timedelta(days=10)) & (out.index <= pd.Timestamp(END))]
    for k in ("spot", "heating_oil", "propane"):
        s = out[k].dropna(); out[k + "_ret"] = np.log(s / s.shift(1)).reindex(out.index)
    out.index.name = "date"
    out.to_csv(f"{PROCESSED}/prices.csv", float_format="%.6g")
    print("prices", len(out), out.index.min().date(), out.index.max().date())

# ── 관측(ERA5 재분석) · 평년 ──
def build_obs():
    rows = []
    for c in CITIES:
        j = json.load(open(os.path.join(CACHE, "era5", c + ".json")))
        d = pd.DataFrame(j["daily"]); d["city"] = c
        rows.append(d)
    df = pd.concat(rows)
    df["date"] = pd.to_datetime(df["time"])
    df["t"] = (df["temperature_2m_max"] + df["temperature_2m_min"]) / 2      # 기후보고식 하루 평균
    df["hdd"] = np.maximum(0, BASE_F - df["t"]); df["cdd"] = np.maximum(0, df["t"] - BASE_F)
    df["doy"] = df["date"].dt.dayofyear.clip(upper=365)
    base = df[(df["date"] >= NORMAL_FROM) & (df["date"] <= NORMAL_TO)]
    norm = {}
    for c, g in base.groupby("city"):
        m = g.groupby("doy")[["t", "hdd", "cdd"]].mean().reindex(range(1, 366)).interpolate()
        ext = pd.concat([m.iloc[-15:], m, m.iloc[:15]])      # 해를 넘는 ±15일 평균(둥근 평균)
        sm = ext.rolling(31, center=True).mean().iloc[15:-15]
        sm.index = range(1, 366); norm[c] = sm
    keep = df[df["date"] >= pd.Timestamp(START) - pd.Timedelta(days=40)].copy()
    for k in ("t", "hdd", "cdd"):
        keep[k + "_norm"] = [norm[c].loc[d, k] for c, d in zip(keep["city"], keep["doy"])]
    keep[["date", "city", "t", "hdd", "cdd", "t_norm", "hdd_norm", "cdd_norm"]].to_csv(f"{PROCESSED}/obs.csv", index=False, float_format="%.3f")
    # 기온 3분위 경계(평년 30년의 같은 창 평균) — CPC 범주 채점용. 창 길이 5일(6~10) · 7일(8~14)
    terc = []
    for c, g in base.groupby("city"):
        s = g.set_index("date")["t"]
        for L in (5, 7):
            w = s.rolling(L).mean().shift(-(L - 1))      # 그날부터 L일 평균
            dd = pd.DataFrame({"w": w, "doy": np.minimum(w.index.dayofyear, 365)}).dropna()
            for doy in range(1, 366):
                near = dd[(abs(dd["doy"] - doy) <= 7) | (abs(dd["doy"] - doy) >= 358)]["w"]
                terc.append((c, L, doy, near.quantile(1 / 3), near.quantile(2 / 3)))
    pd.DataFrame(terc, columns=["city", "len", "doy", "lo", "hi"]).to_csv(f"{PROCESSED}/terciles.csv", index=False, float_format="%.3f")
    print("obs", len(keep), "normals ok")

# ── GFS 지난 실행: 대상일의 하루 평균(시간별 최고·최저가 아니라 시간별 평균의 (최고+최저)/2) ──
def build_gfs():
    rows = []
    for f in sorted(glob.glob(os.path.join(CACHE, "gfs", "*.json"))):
        c = os.path.basename(f).rsplit("_", 1)[0]
        h = pd.DataFrame(json.load(open(f))["hourly"])
        h["date"] = pd.to_datetime(h["time"]).dt.normalize()
        for k in range(0, PREV_DAYS + 1):
            col = "temperature_2m" if k == 0 else f"temperature_2m_previous_day{k}"
            g = h.groupby("date")[col].agg(["max", "min", "count"])
            g = g[g["count"] >= 20]
            for d, r in g.iterrows():
                rows.append((d.date(), c, k, (r["max"] + r["min"]) / 2))
    df = pd.DataFrame(rows, columns=["date", "city", "lead", "t"]).drop_duplicates(["date", "city", "lead"])
    df.to_csv(f"{PROCESSED}/gfs.csv", index=False, float_format="%.2f")
    print("gfs", len(df), df["date"].min(), df["date"].max())

# ── CPC 전망: 지점이 든 다각형의 범주 · 확률(겹친 다각형은 가장 높은 확률). 어디에도 안 들면 「같은 확률」(33/33/33) ──
def inside(x, y, shape):
    pts, parts = shape.points, list(shape.parts) + [len(shape.points)]
    hit = False
    for a, b in zip(parts[:-1], parts[1:]):
        ring = pts[a:b]
        for i in range(len(ring) - 1):
            (x1, y1), (x2, y2) = ring[i], ring[i + 1]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                hit = not hit
    return hit

def build_cpc():
    import shapefile
    rows = []
    for f in sorted(glob.glob(os.path.join(CACHE, "cpc", "*.zip"))):
        name = os.path.basename(f)[:-4]; kind = name[:3]
        try:
            z = zipfile.ZipFile(f)
            r = shapefile.Reader(shp=io.BytesIO(z.read(name + ".shp")), dbf=io.BytesIO(z.read(name + ".dbf")), shx=io.BytesIO(z.read(name + ".shx")))
        except Exception as e:
            print("skip", name, e); continue
        recs = r.records(); shapes = r.shapes()
        if not recs: continue
        fd, sd, ed = recs[0]["Fcst_Date"], recs[0]["Start_Date"], recs[0]["End_Date"]
        for c, v in CITIES.items():
            best = {}
            for rec, shp in zip(recs, shapes):
                bx = shp.bbox
                if not (bx[0] <= v["lon"] <= bx[2] and bx[1] <= v["lat"] <= bx[3]): continue
                if inside(v["lon"], v["lat"], shp):
                    cat = rec["Cat"]; best[cat] = max(best.get(cat, 0), float(rec["Prob"]))
            pa = pb = 100 / 3
            if "Above" in best: pa = best["Above"]; pb = max(0.0, 100 - pa - 100 / 3)
            elif "Below" in best: pb = best["Below"]; pa = max(0.0, 100 - pb - 100 / 3)
            elif "Normal" in best: pa = pb = (100 - best["Normal"]) / 2
            rows.append((fd, kind, sd, ed, c, round(pa, 2), round(pb, 2)))
    df = pd.DataFrame(rows, columns=["issued", "kind", "start", "end", "city", "p_above", "p_below"])
    df.to_csv(f"{PROCESSED}/cpc.csv", index=False)
    print("cpc", len(df), df["issued"].min(), df["issued"].max())

if __name__ == "__main__":
    what = sys.argv[1:] or ["prices", "obs", "gfs", "cpc"]
    for w in what: globals()["build_" + w]()
