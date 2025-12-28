# Project Architecture

## Overview
This is a React + Vite application for reliability and maintenance analysis of space systems. The codebase has been refactored for better organization, maintainability, and scalability.

## Directory Structure

```
reliability-workbench/
├── src/
│   ├── components/           # React components
│   │   ├── worksheets/       # Analysis worksheet components
│   │   │   ├── MaintenanceWorksheet.jsx
│   │   │   ├── MarkovWorksheet.jsx
│   │   │   ├── FMEAWorksheet.jsx
│   │   │   ├── ETAWorksheet.jsx
│   │   │   ├── FTAWorksheet.jsx
│   │   │   ├── PartsCountWorksheet.jsx
│   │   │   ├── PartsStressWorksheet.jsx
│   │   │   └── ReliabilityWorksheet.jsx
│   │   ├── ui/               # Reusable UI components
│   │   │   └── ExportButtons.jsx
│   │   └── Header.jsx
│   ├── utils/                # Utility functions
│   │   ├── math.js           # Mathematical functions (gamma, factorial, binomial)
│   │   ├── formatters.js     # Formatting functions (currency, nines, downtime)
│   │   └── export.js         # Export functions (CSV, JSON)
│   ├── constants/            # Application constants
│   │   └── methods.js        # Method definitions and taxonomy
│   ├── App.jsx               # Main application component (reduced from 980 to ~105 lines)
│   ├── main.jsx              # Application entry point
│   └── index.css             # Global styles
├── public/                   # Static assets
├── Dockerfile                # Optimized multi-stage Docker build
├── docker-compose.yml        # Production Docker Compose config
├── docker-compose.dev.yml    # Development Docker Compose config
├── nginx.conf                # Nginx configuration for production
├── package.json              # Dependencies and scripts
├── vite.config.js            # Vite configuration
├── tailwind.config.js        # Tailwind CSS configuration
└── .env.example              # Environment variables example

```

## Key Improvements

### 1. Code Organization
- **Before**: Single 980-line App.jsx file with all components, utilities, and constants
- **After**: Modular structure with separated concerns:
  - 8 worksheet components in `components/worksheets/`
  - Utility functions in `utils/`
  - Constants in `constants/`
  - Reusable UI components in `components/ui/`

### 2. Docker Improvements
- **Multi-stage build** for smaller production images
- **Better layer caching** (package.json copied before source code)
- **Fixed healthcheck** using `wget` instead of `curl` (nginx:alpine compatible)
- **Added labels** for better container management
- **Healthcheck in Dockerfile** for built-in monitoring
- **Environment variable support** via build args

### 3. Component Structure
Each worksheet component is self-contained with:
- State management
- Calculations
- UI rendering
- Export functionality (via ExportButtons)

### 4. Utilities
- `math.js`: Reusable mathematical functions (gamma, factorial, binomial)
- `formatters.js`: Consistent formatting across components
- `export.js`: Centralized export logic for CSV and JSON

### 5. Constants
- `methods.js`: Single source of truth for method definitions and taxonomy
- Easy to extend with new analysis methods

## Development

### Local Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker Development
```bash
# Development with hot reload
docker-compose -f docker-compose.dev.yml up

# Production build and run
docker-compose up --build

# Stop containers
docker-compose down
```

## Production Deployment

### Docker
```bash
# Build image
docker build -t reliability-workbench:latest .

# Run container
docker run -d -p 8080:80 reliability-workbench:latest

# Or use docker-compose
docker-compose up -d
```

### Environment Variables
Copy `.env.example` to `.env` and configure as needed for your environment.

## Component Details

### Worksheets
Each worksheet implements a specific reliability analysis method:
- **MaintenanceWorksheet**: Equipment/software/lifecycle maintenance cost models
- **MarkovWorksheet**: Availability and Markov analysis for repairable systems
- **FMEAWorksheet**: Failure Mode and Effects Analysis (FMEA/FMECA)
- **ETAWorksheet**: Event Tree Analysis
- **FTAWorksheet**: Fault Tree Analysis
- **PartsCountWorksheet**: Parts count reliability prediction
- **PartsStressWorksheet**: Parts stress reliability prediction
- **ReliabilityWorksheet**: R(t) modeling with exponential/Weibull distributions

### Main App Component
The main `App.jsx` component:
- Manages worksheet selection state
- Renders method selection grid using TAXONOMY
- Displays selected worksheet component
- Shows method description
- Handles empty state

## Best Practices

### Adding New Worksheets
1. Create component in `src/components/worksheets/`
2. Add method definition to `src/constants/methods.js`
3. Import and add to switch statement in `App.jsx`
4. Follow existing component patterns for consistency

### Adding New Utilities
1. Add to appropriate file in `src/utils/`
2. Export function
3. Import where needed

### Styling
- Uses Tailwind CSS for utility-first styling
- Dark theme with slate color palette
- Consistent spacing and sizing
- Responsive grid layouts

## Testing Docker

To verify Docker setup works correctly:

```bash
# Test build
docker build -t reliability-workbench:test .

# Test run
docker run -d -p 3000:80 reliability-workbench:test

# Check healthcheck
docker ps
# Look for "healthy" status

# View logs
docker logs <container-id>

# Stop and remove
docker stop <container-id>
docker rm <container-id>
```

## Troubleshooting

### Docker Build Issues
- Ensure Docker daemon is running
- Check `.dockerignore` to ensure node_modules is excluded
- Clear build cache: `docker builder prune`

### Development Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`
- Check Node version: `node --version` (should be 18+)
