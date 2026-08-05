# Weather Explorer

A small full-stack app that fetches historical daily weather from
[Open-Meteo](https://open-meteo.com), archives the raw JSON to a cloud
bucket (GCS or S3), and gives you a dashboard to trigger fetches, browse
the archive, and chart/table the results.

**Live demo:** `https://your-frontend.vercel.app` — *last verified live: <date>. See [docs/CLOUD_SETUP.md](docs/CLOUD_SETUP.md) to redeploy on demand.*
**API:** `https://your-backend.run.app`

## Stack

| Layer | Tech |
|---|---|
| Backend | FastAPI, httpx, Pydantic v2 |
| Storage | Google Cloud Storage or AWS S3 (switchable via env var) |
| Backend hosting | Google Cloud Run (or AWS App Runner/Lambda) |
| Frontend | React + TypeScript + Vite |
| Styling | Tailwind CSS + hand-written shadcn/ui-style components |
| Charts | Recharts |
| Frontend hosting | Vercel |

## Project layout

```
backend/
  app/
    main.py              # FastAPI app, CORS, uniform error envelope
    config.py             # env-driven settings (Pydantic Settings)
    routers/weather.py    # the 3 required endpoints
    services/weather_service.py   # Open-Meteo client + filename builder
    storage/               # StorageClient interface + GCS/S3 implementations
    schemas/weather.py     # request/response models & validation
  tests/                   # pytest unit tests
  Dockerfile
frontend/
  src/
    components/            # InputPanel, FileList, WeatherChart, WeatherTable, ThermalRibbon
    components/ui/         # Button, Card, Input, Table, Badge, Label (shadcn-style)
    lib/api.ts              # typed fetch client for the backend
    App.tsx
docs/
  CLOUD_SETUP.md           # step-by-step GCS/Cloud Run + S3/App Runner + Vercel guide
  DESIGN.md                # why things are built the way they are
```

## Local setup

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# edit .env: set STORAGE_PROVIDER, bucket name, and credentials
# (see docs/CLOUD_SETUP.md if you haven't created a bucket yet)
uvicorn app.main:app --reload --port 8000
```
Runs at `http://localhost:8000`. Interactive docs at `/docs`.

Run tests:
```bash
pytest
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# edit .env: VITE_API_BASE_URL=http://localhost:8000
npm run dev
```
Runs at `http://localhost:5173`.

## Deploying

Full walkthrough (bucket creation, IAM, Cloud Run/App Runner, Vercel) is in
[docs/CLOUD_SETUP.md](docs/CLOUD_SETUP.md). Everything fits in each
provider's free tier.

## API summary

| Endpoint | Method | Purpose |
|---|---|---|
| `/store-weather-data` | POST | Fetch Open-Meteo history for a lat/lon + date range, store raw JSON |
| `/list-weather-files` | GET | List archived files with size/created_at |
| `/weather-file-content/{file}` | GET | Return the stored JSON for one file (404 if missing) |

Validation: latitude ∈ [-90, 90], longitude ∈ [-180, 180], `start_date` ≤
`end_date`, range ≤ 31 days. Violations return `400` with
`{"status": "error", "message": "..."}`.

## Design approach

See [docs/DESIGN.md](docs/DESIGN.md) for the reasoning behind the storage
abstraction, error-handling shape, filename scheme, and frontend component
boundaries.
