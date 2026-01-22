# Docker Compose Setup

Run the entire Molecular Weather stack with Docker Compose.

## Quick Start

1. **Ensure `.env` is configured** (already done!)
   ```bash
   # Verify .env exists in project root
   cat .env
   ```

2. **Build and start services**:
   ```bash
   docker compose up -d
   ```

3. **View logs**:
   ```bash
   # All services
   docker compose logs -f

   # Specific service
   docker compose logs -f collector
   docker compose logs -f dashboard
   ```

4. **Access the dashboard**:
   Open http://localhost:3000 in your browser

## Services

### Collector
- **Container**: `molecular-weather-collector`
- **Function**: Collects weather data every 5 minutes
- **Restart policy**: `unless-stopped`

### Dashboard
- **Container**: `molecular-weather-dashboard`
- **Port**: `3000:80`
- **Function**: Visualizes weather data with beautiful charts
- **Technology**: React + Vite + Chart.js + Nginx

## Management Commands

### Start services
```bash
docker compose up -d
```

### Stop services
```bash
docker compose stop
```

### Restart services
```bash
docker compose restart
```

### View logs
```bash
docker compose logs -f
```

### Rebuild after code changes
```bash
docker compose build
docker compose up -d
```

### Remove everything
```bash
docker compose down
docker compose down -v  # Also remove volumes
```

## Environment Variables

All configuration is in `.env` at the project root:

- `POCKETBASE_URL` - Your PocketHost instance URL
- `POCKETBASE_EMAIL` - Service user email
- `POCKETBASE_PASSWORD` - Service user password
- `WEATHER_API_KEY` - OpenWeatherMap API key
- `COLLECTION_INTERVAL` - Collection frequency in milliseconds
- `DEFAULT_LOCATIONS` - Locations to track

## Production Considerations

1. **Port Mapping**: Change `3000:80` to your desired port
2. **Reverse Proxy**: Use nginx or Traefik for SSL/domain
3. **Monitoring**: Add health checks and monitoring
4. **Backups**: PocketHost handles database backups
5. **Scaling**: Run multiple collectors for redundancy

## Troubleshooting

### Collector not starting
```bash
docker compose logs collector
```
Check for authentication errors or API key issues.

### Dashboard not loading
```bash
docker compose logs dashboard
```
Verify the build completed successfully.

### Can't connect to PocketBase
Ensure PocketBase collections are created and API rules allow the service user.

### Port 3000 already in use
Change the port in `docker-compose.yml`:
```yaml
ports:
  - "8080:80"  # Use port 8080 instead
```

## Network

All services run on the `molecular-weather` bridge network, allowing inter-service communication.
