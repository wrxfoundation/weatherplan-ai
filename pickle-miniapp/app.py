"""어디맑음 — 피클 미니앱 백엔드 (비밀 키 없음).

피클 미니앱 화면은 자기 백엔드(api/...)만 부를 수 있어서, 이 파일이 공개 날씨 API를 대신 받아 온다.
인터넷이 막힌 환경에서는 화면이 앱 안에 담긴 예보와 월별 평년값으로 스스로 동작한다.

지키는 한도: 첫 화면 데이터 64KB, 응답 192KB, 요청당 10초.
"""
import json
import os
import re
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

from flask import Flask, Response, request

DIGEST_URL = os.environ.get("DIGEST_URL", "https://weatherplan-ai.vercel.app/api/travel-weather")
WWL = "https://worldweatherlive.io"
PARTS = 11                # 빌드 테스트가 src/digest.mjs의 PARTS와 같은지 확인한다
TIMEOUT = 8
FRESH = 30 * 60           # 원본 예보는 이보다 자주 바뀌지 않는다
KEEP = 24 * 3600          # 새로 못 받으면 이만큼까지는 지난 값을 쓴다
LOAD_LIMIT = 62 * 1024
MAX_READ = 512 * 1024
MAX_FILES = 300
DATA_DIR = os.path.join(os.environ.get("DATA_DIR") or os.path.dirname(os.path.abspath(__file__)), "eodi_cache")

app = Flask(__name__)
_lock = threading.Lock()


def reply(obj, status=200):
    body = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return Response(body, status=status, content_type="application/json; charset=utf-8")


def fetch_json(url):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "eodi-malgeum/1.0"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return json.loads(r.read(MAX_READ))


def read_cache(key, max_age):
    path = os.path.join(DATA_DIR, key + ".json")
    try:
        if time.time() - os.path.getmtime(path) > max_age:
            return None
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None


def write_cache(key, data):
    try:
        with _lock:
            os.makedirs(DATA_DIR, exist_ok=True)
            files = [os.path.join(DATA_DIR, n) for n in os.listdir(DATA_DIR) if n.startswith("place_")]
            if len(files) > MAX_FILES:
                for old in sorted(files, key=os.path.getmtime)[: len(files) // 2]:
                    os.remove(old)
            tmp = os.path.join(DATA_DIR, key + ".tmp")
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False)
            os.replace(tmp, os.path.join(DATA_DIR, key + ".json"))
    except OSError:
        pass  # 저장이 안 되는 환경이면 캐시 없이 동작


def cached(key, url, shape=lambda d: d):
    hit = read_cache(key, FRESH)
    if hit is not None:
        return hit
    try:
        data = shape(fetch_json(url))
    except (urllib.error.URLError, OSError, ValueError, KeyError, TypeError):
        return read_cache(key, KEEP)
    write_cache(key, data)
    return data


@app.get("/api/load")
def load():
    # 첫 화면은 기다리지 않는다. 전에 받아 둔 것만 담고, 새 예보는 화면이 api/digest로 이어 받는다.
    d = {}
    for part in range(PARTS):
        d.update((read_cache(f"part_{part}", KEEP) or {}).get("d", {}))
    out = {"backend": True, "d": d}
    if len(json.dumps(out, ensure_ascii=False).encode()) > LOAD_LIMIT:
        out["d"] = {}
    return reply(out)


@app.get("/api/digest")
def digest():
    part = request.args.get("part", "")
    if not re.fullmatch(r"\d|[1-9]\d", part) or int(part) >= PARTS:
        return reply({"error": "없는 묶음이에요."}, 400)
    data = cached(f"part_{part}", f"{DIGEST_URL}?part={part}")
    return reply(data) if data else reply({"error": "예보를 받지 못했어요."}, 502)


@app.get("/api/places")
def places():
    q = request.args.get("q", "").strip()[:60]
    if len(q) < 2:
        return reply({"places": []})
    try:
        points = fetch_json(f"{WWL}/api/places?" + urllib.parse.urlencode({"q": q}))["points"]
        out = [{"name": p.get("ko") or p["label"], "full": p["name"], "country": p.get("country") or "",
                "lat": p["lat"], "lon": p["lon"]} for p in points[:8]]
    except (urllib.error.URLError, OSError, ValueError, KeyError, TypeError):
        return reply({"error": "지금은 도시를 찾을 수 없어요."}, 502)
    return reply({"places": out})


NEEDED = ("columns", "hourly", "hourly_rain_votes", "quarter_hourly", "analysis_time")


@app.get("/api/place")
def place():
    try:
        lat, lon = round(float(request.args["lat"]), 2), round(float(request.args["lon"]), 2)
    except (KeyError, ValueError):
        return reply({"error": "좌표가 필요해요."}, 400)
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return reply({"error": "좌표가 잘못됐어요."}, 400)

    def shape(fc):
        out = {k: fc[k] for k in NEEDED}
        out["quarter_hourly"] = out["quarter_hourly"][:1]
        return out

    data = cached(f"place_{lat}_{lon}", f"{WWL}/api/forecast?lat={lat}&lon={lon}", shape)
    return reply(data) if data else reply({"error": "예보가 붐비고 있어요. 잠시 뒤에 다시 해 주세요."}, 502)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8081)
