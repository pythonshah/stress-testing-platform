# Financial Stress Testing Platform

A real-time financial stress testing tool with interactive dashboard.

## Live Demo
- **Dashboard:** https://r975ym.csb.app
- **API Docs:** https://9364bb3e-37ff-488e-92e2-9920173de3f5-00-7nt8cti2ylyy.worf.replit.dev/docs

## Features
- Scenario builder with configurable shocks (Equity, FX, Interest Rate, Credit Spread, Property)
- Risk-On / Risk-Off simulations on the fly
- Segmentation by risk domain (Market Risk, Credit Risk, Treasury, Sustainability, Capital Planning)
- Legal entity filtering (LE-A, LE-B, LE-C)
- Historical presets: 2008 GFC, Covid-19, Rate Hike +300bp, Risk-Off
- Interactive charts with live updates
- Full REST API with auto-generated documentation

## Tech Stack
- **Backend:** Python, FastAPI, Pandas, NumPy
- **Frontend:** React, TypeScript, Plotly.js
- **Hosting:** Replit (API) + CodeSandbox (Dashboard)

## API Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /portfolio | Get all positions |
| GET | /presets | List all presets |
| POST | /run-stress | Run custom stress scenario |
| POST | /run-stress/{name} | Run preset scenario |
| GET | /compare | Compare all presets |

## Architecture
- Modular design — MongoDB migration ready (Phase 2)
- Cloud deployment ready — AWS/Azure/GCP compatible
- CSV data ingestion (Phase 1) → MongoDB (Phase 2)
