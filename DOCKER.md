# Docker Deployment Guide

This guide explains how to deploy the Kanban Board application using Docker.

## Prerequisites

- Docker installed on your system
- Docker Compose (optional, for simplified deployment)

## Quick Start with Docker Compose

The easiest way to run the application is using Docker Compose:

```bash
# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

The application will be available at `http://localhost:3000`

## Manual Docker Build

If you prefer to build and run manually:

```bash
# Build the Docker image
docker build -t kanban-board:latest .

# Run the container
docker run -d \
  --name kanban-board \
  -p 3000:80 \
  --restart unless-stopped \
  kanban-board:latest

# View logs
docker logs -f kanban-board

# Stop and remove the container
docker stop kanban-board
docker rm kanban-board
```

## Custom Port

To run on a different port, change the port mapping:

```bash
# Run on port 8080 instead
docker run -d -p 8080:80 --name kanban-board kanban-board:latest
```

Or update `docker-compose.yml`:

```yaml
ports:
  - "8080:80"
```

## Development Mode with Docker

For development with hot reload:

```bash
# Run with volume mounting
docker run -d \
  --name kanban-board-dev \
  -p 5173:5173 \
  -v $(pwd):/app \
  -v /app/node_modules \
  node:20-alpine \
  sh -c "cd /app && npm install && npm run dev -- --host"
```

## Health Check

The application includes a health check endpoint at `/health`:

```bash
curl http://localhost:3000/health
```

## Multi-Architecture Build

To build for multiple architectures (e.g., ARM and x86):

```bash
# Enable buildx
docker buildx create --use

# Build for multiple platforms
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t kanban-board:latest \
  --push .
```

## Environment Variables

The application doesn't require environment variables for basic operation, but you can customize the build:

```yaml
# In docker-compose.yml
environment:
  - NODE_ENV=production
```

## Troubleshooting

### Container won't start

```bash
# Check logs
docker logs kanban-board

# Inspect container
docker inspect kanban-board
```

### Port already in use

```bash
# Find what's using the port
# Windows:
netstat -ano | findstr :3000

# Change port in docker-compose.yml or docker run command
```

### Rebuild after code changes

```bash
# With docker-compose
docker-compose up -d --build

# Manual
docker build --no-cache -t kanban-board:latest .
docker stop kanban-board
docker rm kanban-board
docker run -d -p 3000:80 --name kanban-board kanban-board:latest
```

## Production Deployment

For production, consider:

1. **Use a reverse proxy** (Nginx, Traefik, etc.)
2. **Add SSL/TLS** certificates
3. **Set up monitoring** and logging
4. **Configure resource limits**:

```yaml
# In docker-compose.yml
services:
  kanban-board:
    # ... other config
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 512M
        reservations:
          cpus: "0.25"
          memory: 256M
```

## Cleanup

Remove all containers and images:

```bash
# Stop and remove container
docker-compose down

# Remove image
docker rmi kanban-board:latest

# Remove unused images and containers
docker system prune -a
```
