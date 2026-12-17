<p align="center">
  <img src="web/public/logo.svg" width="72" alt="NextBreath logo" />
</p>

<h1 align="center">NextBreath</h1>
<p align="center"><b>Know your air before you breathe it.</b><br/>
Live 72-hour PM2.5 smog forecasts and health advice for Pakistan, comparing a basic RNN and an LSTM trained from scratch.</p>

<p align="center">
  <a href="https://nextbreath.vercel.app"><b>Live demo</b></a> ·
  <a href="#reproduce-the-results">Reproduce</a> ·
  <a href="#results">Results</a> ·
  <a href="https://nextbreath.vercel.app/docs/report.pdf">Report</a> ·
  <a href="https://nextbreath.vercel.app/docs/presentation.pdf">Slides</a> ·
  <a href="https://youtu.be/ytF4Mcq1vuw">Video</a>
</p>

---

## Overview

Every winter, smog in Pakistan's cities reaches levels many times above the WHO guideline. NextBreath turns air-quality data into a **72-hour forecast** and **plain-language health advice**: when to wear a mask, when to keep windows closed, and the safest times to go outside.

The project is a **sequence forecasting** task: given the last 7 days of air-quality and weather readings, predict PM2.5 for the next 72 hours (every 3 hours). Two recurrent models are trained **from scratch** on the same data and compared fairly:

- **Basic RNN**: 2 layers, 64 units (17.7k parameters)
- **LSTM**: 2 layers, 64 units (66.1k parameters)

## Features

- **Live forecasts:** fresh CAMS air-quality and weather data is pulled every 30 minutes and both models run on it.
- **Interactive Pakistan map:** hover any city to see its AQI, health advice and the next 72 hours.
- **Health guidance:** advice for everyone, children, older adults, pregnant women, asthma/COPD and heart patients.
- **Safe-hours planner and "Plan my day":** the cleanest time slots for walks, sports, school runs and more.
- **Compare two cities** side by side.
- **Model arena:** test scores, error by forecast hour, city-by-city winners and an interactive test-set explorer.
- **Cigarette meter:** a day of air expressed as cigarettes (Berkeley Earth estimate: 22 µg/m³ PM2.5 ≈ 1 cigarette).

## Dataset

The dataset was **collected for this project** with a custom Python collector (`notebooks/01_data_collection.ipynb`).

| | |
|---|---|
| Source | [Open-Meteo](https://open-meteo.com) APIs: CAMS global air quality + ERA5 weather reanalysis |
| Cities | 41 across all provinces and Gilgit-Baltistan (Islamabad and Rawalpindi share one CAMS grid cell and were merged) |
| Period | 1 Aug 2022 → 10 Dec 2026 (hourly) |
| Variables | PM2.5, PM10, CO, NO₂, temperature, humidity, dew point, wind speed and direction, precipitation, pressure |
| Data points | 521,520 three-hourly steps |

**How it was prepared** (`notebooks/02_preprocessing.ipynb`)
1. Filled gaps of up to 3 hours (only 0.2% was missing).
2. Kept CAMS's native **3-hour** time steps (detected automatically) instead of interpolated hourly values.
3. Built 56 features: log-scaled pollutants, wind as u/v vectors, 3-hour weather averages, time-of-day and season cycles, and city indicators.
4. **Chronological split** to avoid using future information:
   - Train: Aug 2022 → Jun 2025
   - Validation: Jul 2025 → Dec 2025
   - Test: Jan 2026 → Dec 2026
5. Standard scaling fitted on the **training set only**.

Each sample is **56 steps in (7 days) → 24 steps out (72 hours)**. Both models use exactly the same splits.

## Models

Both models share the same pipeline. Only the recurrent cell differs.

~~~
Input (56 × 56) → RNN or LSTM (2 × 64, dropout 0.3) → Linear (64 → 24) → + latest PM2.5 (residual) → 72-hour forecast
~~~

| Setting | Value |
|---|---|
| Loss | Smooth L1 on scaled log PM2.5 |
| Optimizer | AdamW, lr 5e-4, weight decay 1e-3 |
| Batch size | 256 |
| Regularisation | Dropout 0.3, gradient clipping 1.0, early stopping (patience 7) |
| Seed | 42 (same for both models) |

## Results

Held-out **test set (2026)**, 72-hour forecasts, all cities:

| Model | MAE (µg/m³) | RMSE | R² | AQI category accuracy |
|---|---|---|---|---|
| Baseline: no change | 20.24 | 33.77 | 0.30 | 53.2% |
| Baseline: repeat yesterday | 16.20 | 27.73 | 0.53 | 60.3% |
| RNN | 13.35 | 22.92 | 0.68 | 64.8% |
| **LSTM** | **13.19** | **22.58** | **0.69** | **65.1%** |

**Where each model did well or struggled**
- Both beat the best baseline: **LSTM 19% lower error, RNN 18% lower**.
- The **LSTM** is best overall and wins in **27 of 41 cities**.
- The **RNN** is more accurate for the **next 12 hours**; the **LSTM** wins from **15 to 72 hours**.
- The LSTM handles **long smog spells** (Sargodha, 12 Jan 2026: error 24 vs 67); the RNN reacts faster when air **clears suddenly** (15 Jan: 32 vs 68).
- Hardest city: **Panjgur** (desert dust). Easiest: **Chitral, Gilgit, Skardu**.
- The LSTM **overfits sooner** (best epoch 3 vs 7 for the RNN).

<p align="center"><img src="figures/error_by_horizon.png" width="85%" alt="Error by forecast hour" /></p>
<p align="center"><img src="figures/example_predictions.png" width="85%" alt="Example predictions" /></p>
<p align="center"><img src="figures/training_curves.png" width="85%" alt="Training curves" /></p>

## Reproduce the results

All training runs in **Google Colab** (free GPU).

1. Open the notebooks in order: `01_data_collection` → `02_preprocessing` → `03_training`.
2. Each notebook mounts Google Drive and saves its outputs to `MyDrive/nextbreath/`.
3. `03_training` trains both models, evaluates them on the test set, saves the weights to `models/` and exports web-ready files to `models/web/`.
4. Random seed 42 makes the runs repeatable.

**Run the website locally**

~~~bash
cd web
npm install
npm run dev      # open http://localhost:3000
~~~

The website runs the trained models **directly in TypeScript** (`web/src/lib/model.ts`), with no Python server. A parity test confirms it matches PyTorch:

~~~bash
cd web && npx tsx scripts/parity.ts   # RNN: PASS · LSTM: PASS
~~~

## Tech stack

| Part | Tools |
|---|---|
| Data & training | Python, pandas, PyTorch, Google Colab |
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Recharts, Framer Motion |
| Live data | Open-Meteo API (CAMS + weather forecast), cached for 30 minutes |
| Hosting | Vercel (auto-deploys on every push to `main`) |

## Repository structure

~~~
nextbreath/
├── notebooks/        01_data_collection · 02_preprocessing · 03_training
├── data/
│   ├── raw/          collected CSVs (gzip) + collection metadata
│   └── processed/    3-hourly feature table + config (features, scaler, splits)
├── models/           rnn.pt · lstm.pt · histories · test results
│   └── web/          JSON weights + metadata used by the website
├── figures/          charts used in the report and README
└── web/              Next.js website (live demo)
~~~

## Limitations

- CAMS data is a **model-based estimate** (satellite and model reanalysis), not ground-sensor measurements.
- Forecasts depend on recent data only. They don't know about sudden events like crop burning or festivals in advance.
- Extreme peaks are under-predicted.
- Health guidance is general and based on US EPA AQI levels. It is **not medical advice**.

## Credits

- Air quality: Copernicus Atmosphere Monitoring Service (CAMS) via Open-Meteo (CC BY 4.0)
- Weather: ERA5 reanalysis (ECMWF) and the Open-Meteo forecast API
- AQI breakpoints: US EPA (2024 update)
- Map boundaries: Natural Earth (de facto, for illustration)

---

<p align="center">© 2026 Talha Salman. All rights reserved.</p>
