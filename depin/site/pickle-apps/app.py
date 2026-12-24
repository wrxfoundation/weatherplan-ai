"""피클 미니앱의 날씨 조회 (wear, out, card, lunch, shop 이 같이 쓴다).
화면은 index.html 과 그 옆의 그림 · 소리 파일, 날씨는 api/weather?city=seoul 하나.
피클 안에 들어 있는 weather 명령을 부른다. 없거나 실패하면 {"ok": false} 를 돌려주고, 화면은 손으로 고르게 한다."""
import json
import os
import subprocess
import time

from flask import Flask, abort, jsonify, request, send_from_directory

HERE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__)

CITY = {
    "seoul": (37.567, 126.978), "incheon": (37.456, 126.705), "suwon": (37.263, 127.029),
    "chuncheon": (37.881, 127.730), "gangneung": (37.752, 128.876), "daejeon": (36.350, 127.385),
    "cheongju": (36.642, 127.489), "jeonju": (35.824, 127.148), "gwangju": (35.160, 126.853),
    "daegu": (35.871, 128.601), "ulsan": (35.539, 129.311), "busan": (35.180, 129.076),
    "changwon": (35.228, 128.681), "jeju": (33.500, 126.531),
}
KEEP = 600  # 초. 같은 도시는 10분 동안 다시 묻지 않는다
_seen = {}


def lookup(city):
    lat, lon = CITY[city]
    out = subprocess.run(["weather", f"{lat}, {lon}"], capture_output=True, text=True, timeout=4)
    d = json.loads(out.stdout)
    if not d.get("ok"):
        return None
    now, day = d["data"]["now"], (d["data"].get("days") or [{}])[0]
    return {"ok": True, "t": now["temperature_c"], "condition": now["condition"],
            "hi": day.get("high_c"), "lo": day.get("low_c")}


@app.get("/")
def home():
    return send_from_directory(HERE, "index.html")


@app.get("/<name>")
def asset(name):
    """index.html 옆의 그림과 소리만 내준다."""
    if not name.endswith((".webp", ".mp3")):
        abort(404)
    return send_from_directory(HERE, name)


@app.get("/api/weather")
def weather():
    city = request.args.get("city", "")
    if city not in CITY:
        return jsonify(ok=False), 400
    hit = _seen.get(city)
    if hit and time.time() - hit[0] < KEEP:
        return jsonify(hit[1])
    try:
        r = lookup(city)
    except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError, IndexError):
        r = None
    if not r:
        return jsonify(ok=False)
    _seen[city] = (time.time(), r)
    return jsonify(r)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")))
