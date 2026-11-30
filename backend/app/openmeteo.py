"""Cliente da Open-Meteo (gratuita, sem chave) + transformação para o formato do frontend."""
from datetime import datetime
 
import httpx
 
OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
 
# Dias da semana (segunda = 0), como o frontend espera.
_DOWS = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"]
 
 
def classify(code: int) -> tuple[str, str]:
    """Converte o código WMO da Open-Meteo em (kind, descrição) do Meteora."""
    if code == 0:
        return ("sol", "Céu limpo")
    if code in (1, 2):
        return ("solnuvem", "Sol entre nuvens")
    if code == 3:
        return ("nuvem", "Nublado")
    if code in (45, 48):
        return ("nuvem", "Névoa")
    if code in (51, 53, 55, 56, 57):
        return ("chuva", "Garoa")
    if code in (61, 63, 65, 66, 67, 80, 81, 82):
        return ("chuva", "Chuva")
    if code in (71, 73, 75, 77, 85, 86):
        return ("nuvem", "Neve")
    if code in (95, 96, 99):
        return ("raio", "Trovoadas")
    return ("nuvem", "Instável")
 
 
async def fetch(lat: float, lon: float) -> dict:
    params = {
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day",
        "hourly": "temperature_2m,precipitation_probability,weather_code,is_day",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,wind_gusts_10m_max",
        "timezone": "auto",
        "forecast_days": 16,
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(OPEN_METEO_URL, params=params)
        resp.raise_for_status()
        return resp.json()
 
 
def _hourly(data: dict) -> list[dict]:
    """6 pontos, de 3 em 3 horas, a partir da hora atual."""
    times = data.get("hourly", {}).get("time", [])
    temps = data.get("hourly", {}).get("temperature_2m", [])
    cur_time = data.get("current", {}).get("time", "")
    try:
        start = times.index(cur_time[:13] + ":00")
    except (ValueError, TypeError):
        start = 0
    out = []
    for i in range(start, min(start + 16, len(times)), 3):
        out.append({"hour": f"{times[i][11:13]}h", "temp": round(temps[i])})
        if len(out) == 6:
            break
    return out
 
 
def _hourly_all(data: dict) -> list[dict]:
    """Todas as horas da previsão (usado pelo modal de detalhe do dia)."""
    h = data.get("hourly", {})
    times = h.get("time", [])
    temps = h.get("temperature_2m", [])
    pops = h.get("precipitation_probability", [])
    codes = h.get("weather_code", [])
    days = h.get("is_day", [])  # 1 = dia, 0 = noite (por hora)
    out = []
    for i, t in enumerate(times):
        temp = temps[i] if i < len(temps) else None
        # Hora sem temperatura real (borda da janela de 16 dias na Open-Meteo):
        # pula em vez de mostrar "0°".
        if temp is None:
            continue
        code = codes[i] if i < len(codes) and codes[i] is not None else 3
        kind, _ = classify(int(code))
        # noite quando a API diz is_day == 0 (o front troca sol->lua)
        night = i < len(days) and days[i] is not None and int(days[i]) == 0
        out.append({
            "t": t,  # ISO "YYYY-MM-DDTHH:MM" — o front filtra por dia
            "temp": round(temp),
            "pop": int(pops[i]) if i < len(pops) and pops[i] is not None else 0,
            "kind": kind,
            "night": night,
        })
    return out
 
 
def _daily(data: dict) -> list[dict]:
    d = data.get("daily", {})
    times = d.get("time", [])
    codes = d.get("weather_code", [])
    hi = d.get("temperature_2m_max", [])
    lo = d.get("temperature_2m_min", [])
    pop = d.get("precipitation_probability_max", [])
    out = []
    for i, ds in enumerate(times):
        hi_i = hi[i] if i < len(hi) else None
        lo_i = lo[i] if i < len(lo) else None
        # Dia sem temperatura (últimos dias da janela de 16 dias vêm null da
        # Open-Meteo): pula em vez de mostrar um card "0° / 0°".
        if hi_i is None or lo_i is None:
            continue
        day = datetime.fromisoformat(ds)
        code = codes[i] if i < len(codes) and codes[i] is not None else 3
        kind, _ = classify(int(code))
        out.append({
            "dow": _DOWS[day.weekday()],
            "date": day.strftime("%d/%m"),
            "iso": ds,  # "YYYY-MM-DD" — chave pra casar com as horas do dia
            "kind": kind,
            "hi": round(hi_i),
            "lo": round(lo_i),
            "pop": int(pop[i]) if i < len(pop) and pop[i] is not None else 0,
            "today": i == 0,
        })
    return out
 
 
def _alerts(data: dict) -> list[dict]:
    """Gera alertas a partir da previsão real de HOJE (índice 0 do daily)."""
    d = data.get("daily", {})
 
    def g(key: str, default=None):
        arr = d.get(key) or []
        return arr[0] if arr and arr[0] is not None else default
 
    code = int(g("weather_code", 0))
    pop = int(g("precipitation_probability_max", 0))
    hi = g("temperature_2m_max")
    lo = g("temperature_2m_min")
    gust = g("wind_gusts_10m_max")
 
    out = []
    if code in (95, 96, 99):
        out.append({
            "severity": "crit" if code in (96, 99) else "warn",
            "kicker": "Tempestade severa",
            "title": "Trovoadas previstas",
            "text": f"Condições de trovoada hoje, com {pop}% de chance de chuva. Evite áreas abertas e o mar.",
            "when": "Hoje",
        })
    elif pop >= 80 and code in (51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82):
        out.append({
            "severity": "warn",
            "kicker": "Chuva forte",
            "title": "Risco de acumulado e alagamento",
            "text": f"Alta probabilidade de chuva ({pop}%) hoje. Atenção a pontos de alagamento.",
            "when": "Hoje",
        })
    if gust is not None and gust >= 60:
        out.append({
            "severity": "crit" if gust >= 90 else "warn",
            "kicker": "Ventania",
            "title": "Rajadas de vento fortes",
            "text": f"Rajadas de até {round(gust)} km/h previstas. Cuidado com objetos soltos e galhos.",
            "when": "Hoje",
        })
    if hi is not None and hi >= 35:
        out.append({
            "severity": "crit" if hi >= 40 else "warn",
            "kicker": "Calor extremo",
            "title": "Temperaturas muito altas",
            "text": f"Máxima de {round(hi)}° hoje. Hidrate-se e evite o sol entre 10h e 16h.",
            "when": "Hoje",
        })
    if lo is not None and lo <= 5:
        out.append({
            "severity": "warn",
            "kicker": "Frio intenso",
            "title": "Temperaturas muito baixas",
            "text": f"Mínima de {round(lo)}° hoje. Agasalhe-se; atenção a idosos e crianças.",
            "when": "Hoje",
        })
    return out
 
 
def to_bundle(data: dict, city: str) -> dict:
    cur = data.get("current", {})
    daily = data.get("daily", {})
    pop0 = (daily.get("precipitation_probability_max") or [None])[0]
    uv0 = (daily.get("uv_index_max") or [None])[0]
    cur_code = cur.get("weather_code")
    kind, cond = classify(int(cur_code) if cur_code is not None else 3)
    cur_is_day = cur.get("is_day")
    cur_night = cur_is_day is not None and int(cur_is_day) == 0
    return {
        "location": city,
        "current": {
            "temp": round(cur.get("temperature_2m", 0)),
            "feels": round(cur.get("apparent_temperature", 0)),
            "cond": cond,
            "kind": kind,
            "night": cur_night,
            "wind": f'{round(cur.get("wind_speed_10m", 0))} km/h',
            "humidity": f'{round(cur.get("relative_humidity_2m", 0))}%',
            "pop": f'{int(pop0) if pop0 is not None else 0}%',
            "uv": str(round(uv0)) if uv0 is not None else "—",
        },
        "hourly": _hourly(data),
        "hourlyAll": _hourly_all(data),
        "daily": _daily(data),
        "alerts": _alerts(data),
    }
 
 
# ----------------------------------------------------------------------------
# Busca de cidade (geocoding) — usado pela barra de busca do frontend.
# ----------------------------------------------------------------------------
GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
 
 
def _geocode_results(data: dict) -> list[dict]:
    """Transforma a resposta da Open-Meteo Geocoding numa lista enxuta."""
    out = []
    for r in data.get("results", []) or []:
        name = r.get("name", "")
        admin1 = r.get("admin1")
        # Rótulo amigável: "Cidade, Estado" (ou "Cidade, País" se faltar o estado).
        if admin1:
            label = f"{name}, {admin1}"
        elif r.get("country"):
            label = f"{name}, {r['country']}"
        else:
            label = name
        out.append({
            "name": label,
            "lat": r.get("latitude"),
            "lon": r.get("longitude"),
            "country": r.get("country_code", ""),
        })
    return out
 
 
async def geocode(q: str) -> list[dict]:
    """Busca cidades pelo nome (retorna até 6 resultados)."""
    params = {"name": q, "count": 6, "language": "pt", "format": "json"}
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(GEOCODE_URL, params=params)
        resp.raise_for_status()
        return _geocode_results(resp.json())
 
 
# ----------------------------------------------------------------------------
# Marés (Open-Meteo Marine) — só há dado no litoral; interior volta vazio.
# ----------------------------------------------------------------------------
MARINE_URL = "https://marine-api.open-meteo.com/v1/marine"
 
 
def _tide_table(data: dict) -> list[dict]:
    """Extrai preia-mares/baixa-mares como máximos/mínimos locais do nível do mar."""
    h = data.get("hourly", {})
    times = h.get("time", [])
    levels = h.get("sea_level_height_msl", [])
    pts = [
        (times[i], levels[i])
        for i in range(min(len(times), len(levels)))
        if levels[i] is not None
    ]
    out = []
    for i in range(1, len(pts) - 1):
        t, lv = pts[i]
        prev, nxt = pts[i - 1][1], pts[i + 1][1]
        if lv > prev and lv >= nxt:
            tipo = "alta"
        elif lv < prev and lv <= nxt:
            tipo = "baixa"
        else:
            continue
        out.append({"hora": t[11:16], "tipo": tipo, "altura": f"{lv:.1f} m".replace(".", ",")})
    return out
 
 
async def tides(lat: float, lon: float) -> list[dict]:
    """Tábua de marés do dia. Retorna [] se a localização não for costeira."""
    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "sea_level_height_msl",
        "timezone": "auto",
        "forecast_days": 1,
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(MARINE_URL, params=params)
        resp.raise_for_status()
        return _tide_table(resp.json())
 