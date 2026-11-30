"""Testes básicos da API (não dependem de banco/Redis nem de rede)."""
from fastapi.testclient import TestClient
 
from app.main import app
from app.openmeteo import _alerts, _daily, _geocode_results, _tide_table, classify, to_bundle
 
client = TestClient(app)
 
 
def test_root_online():
    resp = client.get("/")
    assert resp.status_code == 200
    body = resp.json()
    assert body["service"] == "Meteora API"
    assert body["status"] == "online"
 
 
def test_rotas_registradas():
    paths = client.get("/openapi.json").json()["paths"]
    assert "/api/health" in paths
    assert "/api/weather" in paths
    assert "/api/geocode" in paths
    assert "/api/tides" in paths
 
 
def test_classify_codigos_wmo():
    assert classify(0) == ("sol", "Céu limpo")
    assert classify(2)[0] == "solnuvem"
    assert classify(3)[0] == "nuvem"
    assert classify(63)[0] == "chuva"
    assert classify(95)[0] == "raio"
 
 
def test_to_bundle_formato():
    # Amostra mínima no formato da Open-Meteo -> deve virar o "bundle" do frontend.
    data = {
        "current": {
            "time": "2026-09-09T15:00",
            "temperature_2m": 27.3,
            "apparent_temperature": 29.1,
            "relative_humidity_2m": 68,
            "wind_speed_10m": 12.4,
            "weather_code": 2,
        },
        "hourly": {
            "time": ["2026-09-09T15:00", "2026-09-09T16:00", "2026-09-09T17:00", "2026-09-09T18:00"],
            "temperature_2m": [27, 26, 25, 24],
            "precipitation_probability": [30, 40, 50, 60],
            "weather_code": [2, 3, 61, 61],
        },
        "daily": {
            "time": ["2026-09-09", "2026-09-10"],
            "weather_code": [2, 61],
            "temperature_2m_max": [27, 24],
            "temperature_2m_min": [18, 17],
            "precipitation_probability_max": [30, 80],
            "uv_index_max": [5.2, 4.0],
        },
    }
    bundle = to_bundle(data, "São Paulo, SP")
    assert bundle["location"] == "São Paulo, SP"
    assert bundle["current"]["temp"] == 27
    assert bundle["current"]["kind"] == "solnuvem"
    assert bundle["current"]["uv"] == "5"
    assert bundle["daily"][0]["today"] is True
    assert bundle["daily"][1]["kind"] == "chuva"
    assert len(bundle["hourly"]) >= 1
    assert bundle["daily"][0]["iso"] == "2026-09-09"
    assert len(bundle["hourlyAll"]) == 4
    assert bundle["hourlyAll"][0]["kind"] == "solnuvem"
 
 
def test_geocode_transform():
    # Amostra no formato da Open-Meteo Geocoding -> lista enxuta pro frontend.
    data = {
        "results": [
            {"name": "São Paulo", "admin1": "São Paulo", "country": "Brasil",
             "country_code": "BR", "latitude": -23.55, "longitude": -46.63},
            {"name": "Lisboa", "country": "Portugal",
             "country_code": "PT", "latitude": 38.72, "longitude": -9.13},
        ]
    }
    out = _geocode_results(data)
    assert out[0]["name"] == "São Paulo, São Paulo"
    assert out[0]["lat"] == -23.55
    assert out[1]["name"] == "Lisboa, Portugal"  # sem admin1 -> usa o país
    assert len(out) == 2
 
 
def test_alerts_derivados():
    # Tempestade (código 95) + rajada forte -> deve gerar alertas reais.
    data = {"daily": {
        "weather_code": [95],
        "precipitation_probability_max": [90],
        "temperature_2m_max": [30],
        "temperature_2m_min": [20],
        "wind_gusts_10m_max": [95],
    }}
    alerts = _alerts(data)
    kickers = [a["kicker"] for a in alerts]
    assert "Tempestade severa" in kickers
    assert "Ventania" in kickers
    vent = next(a for a in alerts if a["kicker"] == "Ventania")
    assert vent["severity"] == "crit"  # rajada >= 90 km/h
 
 
def test_tide_table():
    # Série sobe-desce-sobe -> pelo menos uma alta e uma baixa.
    data = {"hourly": {
        "time": ["2026-09-10T00:00", "2026-09-10T01:00", "2026-09-10T02:00",
                 "2026-09-10T03:00", "2026-09-10T04:00"],
        "sea_level_height_msl": [0.2, 1.3, 0.4, 0.9, 0.5],
    }}
    tb = _tide_table(data)
    tipos = [t["tipo"] for t in tb]
    assert "alta" in tipos and "baixa" in tipos
    assert tb[0]["hora"] == "01:00"
 
 
def test_daily_pula_dias_incompletos():
    # Os últimos dias da janela de 16 dias vêm sem temperatura (None) na Open-Meteo.
    # Esses dias devem ser PULADOS (não aparecer como card "0°"), sem quebrar.
    data = {"daily": {
        "time": ["2026-09-11", "2026-09-12"],
        "weather_code": [3, None],
        "temperature_2m_max": [25, None],
        "temperature_2m_min": [15, None],
        "precipitation_probability_max": [40, None],
    }}
    out = _daily(data)
    assert len(out) == 1              # o dia sem temperatura sai da lista
    assert out[0]["kind"] == "nuvem"
    assert out[0]["hi"] == 25
 