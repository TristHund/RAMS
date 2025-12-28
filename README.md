# 🛰️ Reliability & Maintenance Workbench

An interactive web-based tool for reliability analysis and maintenance cost modeling, designed for space systems and ground station infrastructure.

![Reliability Workbench](https://img.shields.io/badge/React-18.2-blue) ![Docker](https://img.shields.io/badge/Docker-Ready-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone or download this folder
cd reliability-workbench

# Build and run with Docker Compose
docker-compose up --build

# Open in browser
open http://localhost:8080
```

### Option 2: Docker with Development Hot Reload

```bash
# For development with live updates
docker-compose -f docker-compose.dev.yml up

# Open in browser
open http://localhost:3000
```

### Option 3: Run Locally (No Docker)

```bash
# Requires Node.js 18+
npm install
npm run dev

# Open in browser
open http://localhost:3000
```

## 📊 Features

### Failure Analysis
| Method | Description |
|--------|-------------|
| **FMEA** | Failure Mode and Effects Analysis |
| **FMECA** | FMEA + Criticality (RPN scoring) |
| **ETA** | Event Tree Analysis - forward accident sequences |
| **FTA** | Fault Tree Analysis - Boolean logic root cause |

### Failure Rate Prediction
| Method | Description |
|--------|-------------|
| **Parts Count** | λ = Σ(N × λb × πQ × πE) |
| **Parts Stress** | Temperature & voltage derating factors |

### System & Cost Analysis
| Method | Description |
|--------|-------------|
| **Availability** | Markov model: A = μ/(λ+μ), system topologies |
| **R(t) Modeling** | Exponential & Weibull reliability functions |
| **Maintenance** | PMC + CMC + SPIC cost models |

## 🔧 Maintenance Cost Formulas

### Equipment Maintenance Cost
```
MC = PMC + CMC + SPIC

PMC = (STpm + TTpm) × UH × R / SIpm    # Preventive
CMC = (SOH × LC × MTTR) / MTBF         # Corrective  
SPIC = Annual spare parts budget        # Inventory
```

### Software Maintenance Cost
```
C_SM = 3nC / α

n = Lines changed per month
C = Labor cost per man-month
α = 100 (hard), 250 (medium), 500 (easy)
```

### Mean System Downtime
```
M̄ = (m(td)×MTTR + (td/Tp)×MPMT) / (m(td) + td/Tp)

m(td) = Expected failures = td / MTBF
```

## 🐳 Docker Commands Reference

```bash
# Build image
docker build -t reliability-workbench .

# Run container
docker run -p 8080:80 reliability-workbench

# Stop container
docker-compose down

# Rebuild after changes
docker-compose up --build

# View logs
docker-compose logs -f

# Shell into container
docker exec -it reliability-workbench sh
```

## 📁 Project Structure

```
reliability-workbench/
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # React entry point
│   └── index.css        # Tailwind CSS styles
├── public/
│   └── favicon.svg      # App icon
├── Dockerfile           # Production build
├── docker-compose.yml   # Production deployment
├── docker-compose.dev.yml # Development with hot reload
├── nginx.conf           # Web server config
├── package.json         # Node dependencies
├── vite.config.js       # Vite bundler config
├── tailwind.config.js   # Tailwind CSS config
└── README.md            # This file
```

## 🎓 For Classmates

### Sharing Options

1. **Share the folder**: Zip this entire folder and share via email/drive
2. **GitHub**: Push to a repo and share the link
3. **Docker Hub**: 
   ```bash
   docker tag reliability-workbench yourusername/reliability-workbench
   docker push yourusername/reliability-workbench
   ```
   Then classmates can run:
   ```bash
   docker run -p 8080:80 yourusername/reliability-workbench
   ```

### System Requirements
- Docker Desktop (Mac/Windows) or Docker Engine (Linux)
- OR Node.js 18+ for local development
- ~200MB disk space for Docker image

## 📚 References

- MIL-HDBK-217F - Reliability Prediction of Electronic Equipment
- MIL-STD-1629A - FMECA Procedures
- IEC 61025 - Fault Tree Analysis
- IEC 61078 - Reliability Block Diagrams

## 📝 License

MIT License - Feel free to use, modify, and share!

---

Built for TU Berlin Space Systems Reliability Course 🚀
