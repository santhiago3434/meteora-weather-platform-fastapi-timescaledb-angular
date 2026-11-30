# Meteora — Roteiro de Exercícios (pra você construir 🚀)

A ideia é botar a mão na massa. Cada exercício tem: **objetivo**, **onde mexer**,
**as pistas** (APIs e pontos de ligação) e **como testar**. Não tem código pronto de
propósito — quando empacar ou terminar, me manda que eu reviso e aponto melhorias.

**Mapa mental do projeto:**
- A casca (topo + menu + lateral) fica em `src/app/shell/shell.ts`.
- Cada item do menu carrega um componente de `src/app/sections/`, ligado em `src/app/app.routes.ts`.
- Todo dado do clima passa por **um único lugar**: `src/app/weather/weather.service.ts`.
  Ele expõe *signals* (`current`, `forecast`, `hours`). Quando um signal muda, a tela
  reage sozinha — **guarda esse conceito, é a chave dos três exercícios.**

---

## 🌧️ Exercício A — Radar interativo de verdade (o mapa)

**Objetivo:** trocar o radar ilustrativo (as bolhas no SVG do Brasil) por um mapa real,
com zoom e arrastar, e uma camada de chuva ao vivo por cima — tipo Climatempo.

**Onde mexer:** `src/app/sections/radar-map.ts` (reescrever) + `src/index.html` (carregar a lib).

**Ferramentas (as duas são grátis e sem chave):**
- **Leaflet** — biblioteca de mapa, leve e clássica. O jeito mais simples de começar (sem
  mexer no `package.json`) é carregar por CDN no `<head>` do `index.html`:
  ```html
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  ```
  No topo do componente, declara o global: `declare const L: any;`
  (Quando quiser a versão "profissional", troca por `npm i leaflet @types/leaflet` e ganha tipagem.)
- **RainViewer** — os tiles de chuva.

**Passo a passo (vai por etapas e testa cada uma):**

1. **Só o mapa aparecer.** No template, um `<div #mapEl style="height:460px;border-radius:16px"></div>`.
   No componente, pega a referência (`viewChild`) e, **depois** que a view renderiza
   (`afterNextRender` ou `ngAfterViewInit`), cria:
   ```
   const map = L.map(el).setView([-23.55, -46.63], 6);
   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
               { attribution: '© OpenStreetMap' }).addTo(map);
   ```
   Testa: já dá pra arrastar o Brasil. 🎉 (E põe `map.remove()` no `ngOnDestroy`.)

2. **A camada de chuva.** Busca a lista de quadros do radar:
   ```
   GET https://api.rainviewer.com/public/weather-maps.json
   ```
   Vem `{ host, radar: { past: [{time, path}], nowcast: [...] } }`. Para cada quadro, o tile é:
   ```
   `${host}${path}/256/{z}/{x}/{y}/2/1_1.png`
   ```
   (`2` = paleta de cores, `1_1` = suavizado + neve). Adiciona como um `L.tileLayer(...)`
   com `{ opacity: 0.6 }` por cima do mapa.

3. **Animar no tempo.** Você **já tem** o slider e o botão play prontos nesse arquivo! Só
   reaproveita: em vez de `data.steps`, usa a lista de quadros do RainViewer. Ao mudar o
   passo, remove a camada antiga (`map.removeLayer(...)`) e adiciona a do novo quadro.

4. **Centralizar na cidade** (liga com o Exercício B). Quando o local mudar, `map.setView([lat, lon])`.

**Como testar:** abre `/radar` — tem que aparecer o mapa real de SP com manchas de chuva
por cima, e o slider animando a última ~1h30 de radar.

**Pista de ouro:** o Leaflet mexe no DOM por conta própria, então ele não briga com o
`OnPush` do Angular — só lembre de criar **depois** da view pronta e destruir no fim.

---

## 🔎 Exercício B — Busca de cidade ("a troca dos dias")

**Objetivo:** digitar uma cidade na barra de busca e ver **todos os dias trocarem** para o
clima de lá. (Hoje o local é fixo em São Paulo.)

**Backend** (no seu `backend/`):
1. Cria `GET /api/geocode?q=<cidade>` em `app/api.py`, chamando a Open-Meteo Geocoding:
   ```
   https://geocoding-api.open-meteo.com/v1/search?name=<q>&count=5&language=pt&format=json
   ```
   Reaproveita o padrão do `httpx.AsyncClient` que já está no `openmeteo.py`.
2. Devolve uma lista enxuta: `[{ "name": "São Paulo", "lat": -23.55, "lon": -46.63 }, ...]`.
3. Testa no `http://localhost:8000/docs`.

**Frontend:**
1. No `shell.ts`, transforma a `.searchbar` num `<input>` de verdade.
2. No `WeatherService`, cria um método `search(q)` que chama `/api/geocode`.
3. Mostra os resultados num dropdown. Ao clicar num, chama o `load(lat, lon, nome)` **que já existe**.

**A mágica:** não precisa mexer em mais nada. Como `current`, `forecast` e `hours` são
signals, no instante que o `load()` traz o novo clima, o card "Agora", os 15 dias e o
gráfico **trocam sozinhos**. Essa é a "troca dos dias". ✨

**Como testar:** busca "Rio de Janeiro" → os 15 dias viram os do Rio.

---

## 🌊 Exercício C — Seções Marés e Índice UV

**Objetivo:** preencher as seções que estão com o placeholder "🚧".

**Onde mexer:** `src/app/sections/mares.ts` e `src/app/sections/uv.ts`.
Modelo pronto ao lado: `src/app/sections/qualidade-ar.ts` (copia a estrutura dele).

**Dado real (opcional, pra turbinar):** a Open-Meteo tem uma API marinha:
```
https://marine-api.open-meteo.com/v1/marine?latitude=..&longitude=..&hourly=wave_height,sea_level_height_msl
```
Dá pra criar um `/api/tides` no mesmo esquema do `/api/weather`. Mas pra começar, pode ser
estático — o foco é montar a seção e ligar na rota.

**Como testar:** clica em "Marés" e "Índice UV" no menu — as seções abrem com conteúdo de
verdade, sem o 🚧.

---

## Ordem que eu sugiro

Começa pelo **B (busca de cidade)** — é o que dá mais "uau" com menos código, e você pratica
backend + signals. Depois o **A (mapa)**, que é o mais divertido e visual. Fecha com o
**C (marés/UV)**, que é o mais tranquilo.

Qualquer um que fizer, cola aqui que eu reviso. Bom código! 🚀
