"""날씨 → 가격 실험실 설정 — 한 곳. 숫자는 모두 가정이고 README 「가정」 절에 같은 값을 적는다."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.environ.get("LAB_CACHE", os.path.join(ROOT, ".cache"))      # 원자료(저장소에 넣지 않는다)
PROCESSED = os.path.join(ROOT, "data", "processed")                    # 가공 결과(작은 CSV — 저장소에 둔다)
REPORT = os.path.join(ROOT, "report")

START = "2021-11-01"      # 5년: 2021/22 ~ 2025/26 겨울 + 2026/27 겨울 앞부분
END = "2026-12-12"
NORMAL_FROM, NORMAL_TO = "1991-01-01", "2020-12-31"      # 평년(ERA5 재분석 기준 30년)

# 가스 소비가 큰 지역의 대표 지점(공항 좌표). 가중치는 주별 주거·상업용 가스 소비 비중을 흉내 낸 「가정」
CITIES = {
    "chicago":      dict(lat=41.98, lon=-87.90, tz="America/Chicago",     w_winter=0.18, w_summer=0.10),
    "new_york":     dict(lat=40.78, lon=-73.97, tz="America/New_York",    w_winter=0.17, w_summer=0.15),
    "detroit":      dict(lat=42.21, lon=-83.35, tz="America/Detroit",     w_winter=0.14, w_summer=0.00),
    "philadelphia": dict(lat=39.87, lon=-75.24, tz="America/New_York",    w_winter=0.10, w_summer=0.10),
    "columbus":     dict(lat=39.99, lon=-82.88, tz="America/New_York",    w_winter=0.10, w_summer=0.00),
    "boston":       dict(lat=42.36, lon=-71.01, tz="America/New_York",    w_winter=0.08, w_summer=0.00),
    "minneapolis":  dict(lat=44.88, lon=-93.22, tz="America/Chicago",     w_winter=0.08, w_summer=0.00),
    "atlanta":      dict(lat=33.64, lon=-84.43, tz="America/New_York",    w_winter=0.07, w_summer=0.15),
    "dallas":       dict(lat=32.90, lon=-97.04, tz="America/Chicago",     w_winter=0.08, w_summer=0.25),
    "houston":      dict(lat=29.98, lon=-95.34, tz="America/Chicago",     w_winter=0.00, w_summer=0.25),
}
# 공항 관측소(NOAA GHCN-Daily) — 기상 쪽 검증의 「정답」. ERA5 격자값은 하루 최고 · 최저를 무디게 잡는 버릇이 있어 함께 본다
GHCN = {"chicago": "USW00094846", "new_york": "USW00094728", "detroit": "USW00094847", "philadelphia": "USW00013739",
        "columbus": "USW00014821", "boston": "USW00014739", "minneapolis": "USW00014922", "atlanta": "USW00013874",
        "dallas": "USW00003927", "houston": "USW00012960"}
WINTER_MONTHS = (11, 12, 1, 2, 3)      # 난방철 — 천연가스 날씨 민감도가 가장 큰 때
SUMMER_MONTHS = (6, 7, 8)              # 냉방철 — 발전용 가스(냉방 전력)
BASE_F = 65.0                          # 도일 기준 65°F

# 가격(미국 정부 공개 자료). EIA = NYMEX 헨리허브 천연가스 선물 근월물 · 차월물 일 정산, FRED = 헨리허브 현물
PRICE_URLS = {
    "ng_c1": "https://www.eia.gov/dnav/ng/hist_xls/RNGC1d.xls",
    "ng_c2": "https://www.eia.gov/dnav/ng/hist_xls/RNGC2d.xls",
    "hh_spot": "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DHHNGSP",
}
CPC_BASE = "https://ftp.cpc.ncep.noaa.gov/GIS/us_tempprcpfcst"      # 미국 기후예측센터 6~10일 · 8~14일 기온 전망(공공 자료)
GFS_MODEL = "gfs_global"      # Open-Meteo 지난 실행(previous runs) — 1~7일 전에 낸 예보를 그대로 꺼낼 수 있다
PREV_DAYS = 7
# 모델 비교(12/15 운영자 「어떤 모델을 보면 롱/숏 적중이 오르나」) — Open-Meteo 지난 실행 보관본이 있는 모델과 시작일(12/15 확인)
MODELS_COMPARE = {"gfs_global": "2021-11-01", "jma_gsm": "2021-11-01", "ecmwf_ifs025": "2024-01-01", "icon_global": "2024-01-01",
                  "gem_global": "2024-01-01", "gfs_graphcast025": "2024-01-01"}
