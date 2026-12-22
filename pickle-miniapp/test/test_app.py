import importlib.util
import json
import os
import pathlib
import time
import urllib.error

import pytest

APP = pathlib.Path(__file__).parent.parent / "app.py"


@pytest.fixture
def mod(tmp_path, monkeypatch):
    monkeypatch.setenv("DATA_DIR", str(tmp_path))
    spec = importlib.util.spec_from_file_location("eodi", APP)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def down(url):
    raise urllib.error.URLError("no internet")


def age(m, key, sec):
    p = os.path.join(m.DATA_DIR, key + ".json")
    os.utime(p, (time.time() - sec,) * 2)


def test_digest_is_cached_and_survives_outage(mod, monkeypatch):
    calls = []
    monkeypatch.setattr(mod, "fetch_json", lambda u: calls.append(u) or {"d": {"DAD": {"t": 1, "x": []}}})
    c = mod.app.test_client()
    assert c.get("/api/digest?part=2").json["d"]["DAD"]
    c.get("/api/digest?part=2")
    assert len(calls) == 1 and calls[0].endswith("?part=2")
    age(mod, "part_2", 3600)
    monkeypatch.setattr(mod, "fetch_json", down)
    assert c.get("/api/digest?part=2").status_code == 200
    assert "DAD" in c.get("/api/load").json["d"]
    age(mod, "part_2", 90000)
    assert c.get("/api/digest?part=2").status_code == 502


@pytest.mark.parametrize("url", ["/api/digest", "/api/digest?part=11", "/api/digest?part=02", "/api/digest?part=../x", "/api/place?lat=a&lon=1",
                                 "/api/place?lat=91&lon=1", "/api/place?lat=nan&lon=1", "/api/place"])
def test_bad_input(mod, monkeypatch, url):
    monkeypatch.setattr(mod, "fetch_json", down)
    assert mod.app.test_client().get(url).status_code == 400


def test_load_never_waits_or_fails(mod, monkeypatch):
    monkeypatch.setattr(mod, "fetch_json", lambda u: pytest.fail("첫 화면이 네트워크를 기다림"))
    r = mod.app.test_client().get("/api/load")
    assert r.json == {"backend": True, "d": {}}


def test_load_stays_under_limit(mod):
    for i in range(mod.PARTS):
        mod.write_cache(f"part_{i}", {"d": {f"X{i}": "가" * 10000}})
    assert len(mod.app.test_client().get("/api/load").data) <= 64 * 1024


def test_places_and_place(mod, monkeypatch):
    c = mod.app.test_client()
    monkeypatch.setattr(mod, "fetch_json", lambda u: {"points": [{"name": "Hội An · VN", "label": "Hội An", "ko": "호이안", "country": "VN", "lat": 15.9, "lon": 108.3}] * 20})
    r = c.get("/api/places?q=호이안").json["places"]
    assert len(r) == 8 and r[0]["name"] == "호이안"
    fc = {k: [1, 2] for k in mod.NEEDED} | {"weights": {"big": 1}}
    monkeypatch.setattr(mod, "fetch_json", lambda u: json.loads(json.dumps(fc)))
    out = c.get("/api/place?lat=15.9&lon=108.3").json
    assert "weights" not in out and out["quarter_hourly"] == [1]
    monkeypatch.setattr(mod, "fetch_json", down)
    assert c.get("/api/places?q=다낭").status_code == 502
