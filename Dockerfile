# Build stage
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files first for better layer caching
# This allows Docker to cache npm install if package.json hasn't changed
COPY package.json package-lock.json* ./

# Install dependencies
# Use ci for faster, more reliable installs in production
RUN npm ci --only=production=false

# Copy source code
COPY . .

# Build the application
# Accept build arguments for environment-specific builds
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

RUN npm run build

# Production stage - serve with nginx
FROM nginx:alpine

# Install wget for healthcheck
RUN apk add --no-cache wget

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Add labels for better container management
LABEL maintainer="Reliability Workbench"
LABEL description="Reliability & Maintenance Analysis Workbench for Space Systems"
LABEL version="1.0.0"

# Create non-root user for better security (nginx already does this)
# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80 || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
