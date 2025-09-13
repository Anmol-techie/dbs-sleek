# DBS Sleek Deployment Guide

## Quick Deployment with Docker

### Prerequisites
- Docker and Docker Compose installed on your server
- Git installed
- Ports 5177 and 3008 available

### Step 1: Clone the Repository
```bash
git clone <your-repo-url> dbs-sleek
cd dbs-sleek
```

### Step 2: Set Up Environment Variables
```bash
cp .env.production .env
nano .env  # Edit with your actual API keys and credentials
```

**Important variables to update:**
- `VITE_GOOGLE_MAPS_API_KEY` - Your Google Maps API key
- `DATABASE_URL` - Keep as is if using Docker Compose
- `JWT_SECRET` - Generate a strong random string
- `SESSION_SECRET` - Generate another strong random string

### Step 3: Build and Run with Docker Compose
```bash
# Build and start all services
docker-compose up -d --build

# Check if services are running
docker-compose ps

# View logs
docker-compose logs -f
```

### Step 4: Initialize Database
The database will be automatically initialized on first run. The docker-entrypoint.sh script handles:
- Database connection waiting
- Prisma schema push
- Migrations

### Step 5: Access the Application
- Frontend: http://your-server-ip:5177
- Backend API: http://your-server-ip:3008/api

## Port Configuration
- **5177** - Frontend (Vite React app)
- **3008** - Backend API (Express + Prisma)
- **5432** - PostgreSQL (internal, not exposed by default)

## Managing the Application

### View logs
```bash
docker-compose logs -f app
docker-compose logs -f postgres
```

### Restart services
```bash
docker-compose restart app
```

### Stop all services
```bash
docker-compose down
```

### Stop and remove all data (WARNING: Deletes database)
```bash
docker-compose down -v
```

### Update application
```bash
git pull
docker-compose down
docker-compose up -d --build
```

### Access PostgreSQL database
```bash
docker-compose exec postgres psql -U dbsuser -d dbsleek
```

### Run Prisma migrations manually
```bash
docker-compose exec app npx prisma migrate deploy
```

### Reset database (WARNING: Deletes all data)
```bash
docker-compose exec app npx prisma migrate reset
```

## Production Considerations

### 1. Security
- Change default database passwords in docker-compose.yml
- Use strong JWT and session secrets
- Set up firewall rules for ports 5177 and 3008
- Consider using HTTPS with a reverse proxy (nginx/traefik)

### 2. Backup
```bash
# Backup database
docker-compose exec postgres pg_dump -U dbsuser dbsleek > backup-$(date +%Y%m%d).sql

# Restore database
docker-compose exec -T postgres psql -U dbsuser dbsleek < backup-20240313.sql
```

### 3. Monitoring
- Set up health checks
- Monitor disk space for PostgreSQL data volume
- Set up log rotation

### 4. Performance
- The app uses PostgreSQL for data persistence
- Prisma ORM handles database connections efficiently
- Consider adding Redis for caching if needed

## Troubleshooting

### Database Connection Issues
```bash
# Check if postgres is healthy
docker-compose exec postgres pg_isready -U dbsuser

# Restart database
docker-compose restart postgres
```

### Application Not Starting
```bash
# Check logs
docker-compose logs app

# Rebuild from scratch
docker-compose down -v
docker-compose up -d --build
```

### Port Already in Use
```bash
# Find process using port
lsof -i :5177
lsof -i :3008

# Kill process or change ports in docker-compose.yml
```

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgresql://dbsuser:dbspassword@postgres:5432/dbsleek |
| PORT | Backend API port | 3008 |
| VITE_PORT | Frontend port | 5177 |
| NODE_ENV | Environment mode | production |
| VITE_GOOGLE_MAPS_API_KEY | Google Maps API key | Required |
| JWT_SECRET | JWT signing secret | Required |
| SESSION_SECRET | Session encryption secret | Required |

## Support
For issues or questions, please check the application logs first:
```bash
docker-compose logs -f --tail=100
```