# 🌦️ Meteora — Plataforma de Inteligência Climática

> Plataforma full-stack de clima: previsão, radar, marés, furacões, qualidade do ar e índice UV — com cache em **Redis** e histórico em série temporal no **TimescaleDB**. Dados da **Open-Meteo** (gratuita, sem chave).

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.12-009688?logo=fastapi&logoColor=white)
![TimescaleDB](https://img.shields.io/badge/TimescaleDB-PostgreSQL_16-FDB515?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![uv](https://img.shields.io/badge/uv-package_manager-DE5FE9?logo=astral&logoColor=white)

---

## 📋 Sobre o projeto

O **Meteora** é uma plataforma full-stack de dados climáticos. O usuário busca uma cidade e vê **previsão de 16 dias**, condições atuais, **radar**, **tábua de marés** (locais costeiros), **qualidade do ar**, **índice UV**, alertas e informações sobre **furacões**.

O diferencial técnico está no backend: cada consulta ao clima é **cacheada no Redis** (~10 min, já que o tempo muda devagar) e também **gravada em uma hypertable do TimescaleDB**, montando um histórico em **série temporal** a cada leitura. A fonte de dados é a **Open-Meteo**, uma API gratuita e **sem chave de acesso** — portanto não há segredos de terceiros para vazar.

Projeto desenvolvido para fins de estudo e portfólio.

---

## ✨ Funcionalidades

- 🌡️ **Previsão** — condições atuais + 16 dias (temperatura, sensação, umidade, vento, probabilidade de chuva)
- 📊 **Histórico em série temporal** — cada leitura é gravada em uma hypertable do TimescaleDB
- 🌊 **Marés** — tábua de marés via Open-Meteo Marine (vazia quando o local não é costeiro)
- 🌀 **Furacões** e **alertas** climáticos
- 😷 **Qualidade do ar** e ☀️ **índice UV**
- 🗺️ **Radar** e busca de cidades (geocoding)
- 🌗 **Tema claro/escuro** no frontend
- ⚡ **Cache inteligente** no Redis (resposta instantânea para locais já consultados)

---

## 🛠️ Stack

| Camada | Tecnologias |
|---|---|
| **Frontend** | Angular 21 · TypeScript · Tailwind CSS v4 · Signals · standalone components |
| **Backend** | Python 3.12 · FastAPI · SQLAlchemy 2.0 (async) · asyncpg · httpx · Uvicorn |
| **Banco** | PostgreSQL 16 + **TimescaleDB** (hypertables / séries temporais) |
| **Cache** | Redis 7 |
| **Dados** | **Open-Meteo** — forecast · geocoding · marine (gratuita, sem chave) |
| **Build/Deploy** | **uv** (deps Python) · Docker · Docker Compose · NGINX (produção) |
| **Ferramentas** | Adminer · pgAdmin (profile `tools`) |
| **Testes** | pytest |

---

## 🏗️ Arquitetura

```
                        ┌──────────────────────────────┐
   Navegador  ───────▶  │   Angular 21 + Tailwind v4    │
                        │   (dev: ng serve :4200         │
                        │    prod: NGINX :80 + proxy)    │
                        └───────────────┬────────────────┘
                                        │ /api
                        ┌───────────────▼────────────────┐
                        │        FastAPI  (/api)          │
                        │  /health · /weather · /geocode  │
                        │           · /tides              │
                        └───────┬──────────────┬──────────┘
                      cache     │              │   histórico
                 ┌──────────────▼──┐   ┌───────▼──────────┐
                 │    Redis 7      │   │   TimescaleDB     │
                 │  (clima ~10min) │   │  hypertable       │
                 └─────────────────┘   │ weather_samples   │
                                       └───────────────────┘
                                        ▲
                                        │ fonte de dados
                                 ┌──────┴───────┐
                                 │  Open-Meteo   │
                                 │ (sem chave)   │
                                 └───────────────┘
```

---

## 🔌 API (prefixo `/api`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Liveness — a API está no ar? |
| `GET` | `/api/health` | Health-check (verifica banco + Redis) |
| `GET` | `/api/weather?lat&lon&city` | Clima atual + previsão (cache no Redis, grava no TimescaleDB) |
| `GET` | `/api/geocode?q` | Busca de cidades → `{name, lat, lon}` |
| `GET` | `/api/tides?lat&lon` | Tábua de marés (lista vazia = local não costeiro) |

---

## 🚀 Como rodar

Pré-requisitos: **Docker** + **Docker Compose** (e **Node.js 20+** para o frontend em modo dev).

### 1. Variáveis de ambiente
```bash
cp .env.example .env
```

### 2. Backend + banco + cache (Docker)
```bash
docker compose up --build        # sobe db (Timescale) + redis + backend
```

- API: http://localhost:8000
- Docs (Swagger): http://localhost:8000/docs
- Health: http://localhost:8000/api/health

O `/api/health` confirma que a API, o banco e o Redis estão de pé:
```json
{ "status": "ok", "checks": { "database": "ok", "redis": "ok" } }
```

### 3. Frontend (modo dev — hot reload)
Em outra aba do terminal:
```bash
cd frontend
npm install
npm start                        # ng serve → http://localhost:4200
```

### 4. Produção local (NGINX, tudo numa URL só)
Build otimizado do Angular servido pelo NGINX, que também faz *reverse proxy* do `/api` para o backend:
```bash
docker compose --profile prod up --build
```
- App: http://localhost (porta 80)
- API via proxy: http://localhost/api/health

### 5. Ferramentas de banco (opcional)
```bash
docker compose --profile tools up adminer pgadmin
```
- Adminer: http://localhost:8080
- pgAdmin: http://localhost:8081

### 🧪 Testes do backend
```bash
cd backend
uv sync
uv run pytest
```

---

## 📁 Estrutura

```
meteora/
├── backend/                 # API FastAPI (managed com uv)
│   ├── app/
│   │   ├── main.py          # app + CORS + lifespan (prepara banco ao subir)
│   │   ├── api.py           # rotas sob /api (health, weather, geocode, tides)
│   │   ├── config.py        # configuração via variáveis de ambiente
│   │   ├── db.py            # engine/sessão SQLAlchemy async + init do schema
│   │   ├── redis_client.py  # cliente Redis (cache)
│   │   └── openmeteo.py     # cliente Open-Meteo + transformação p/ o frontend
│   ├── tests/               # pytest (health-check)
│   ├── pyproject.toml       # dependências (uv)
│   ├── uv.lock
│   └── Dockerfile
├── frontend/                # Angular 21 + Tailwind v4
│   ├── src/app/
│   │   ├── weather/         # previsão, cidades, radar, marés, gráfico de temp.
│   │   ├── sections/        # furacões, marés, qualidade do ar, UV, alertas…
│   │   ├── core/            # theme.service (claro/escuro)
│   │   └── shared/          # ícones de clima
│   ├── nginx.conf           # config de produção (serve estático + proxy /api)
│   └── Dockerfile           # multi-stage: build Angular → NGINX
├── docker-compose.yml       # db + redis + backend (+ web/prod, adminer/pgadmin/tools)
├── .env.example
└── .gitignore
```

---

## 🧠 Destaques técnicos

- **Série temporal de verdade (TimescaleDB):** cada consulta grava uma amostra em uma *hypertable*, construindo histórico climático otimizado para consultas por tempo.
- **Cache antes de I/O externo:** o Redis guarda a resposta por ~10 min — locais já consultados respondem na hora e poupam chamadas à Open-Meteo.
- **Tolerância a falhas:** banco e cache são *best-effort* — se o Redis ou o Timescale oscilarem, a API continua respondendo com os dados da Open-Meteo em vez de derrubar a requisição.
- **Backend 100% assíncrono:** FastAPI + SQLAlchemy async (asyncpg) + httpx, do endpoint ao banco.
- **Sem chaves de terceiros:** a Open-Meteo é gratuita e sem autenticação — nada de segredos de API para gerenciar ou vazar.
- **Dois perfis no Compose:** desenvolvimento (db + redis + backend) e produção (NGINX servindo o Angular e fazendo proxy do `/api`), além de um perfil `tools` com Adminer e pgAdmin.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE) para mais detalhes.

Dados climáticos fornecidos pela [Open-Meteo](https://open-meteo.com/) sob licença CC BY 4.0.

## 👤 Autor

**Santhiago** · [GitHub](https://github.com/santhiago3434)