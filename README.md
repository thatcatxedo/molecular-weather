# Molecular Weather

Weather data collection and visualization using PocketBase backend hosted on PocketHost.

## Architecture

- **Backend**: PocketBase hosted on PocketHost.io
- **Database URL**: https://molecular-weather.pockethost.io/
- **Data Collection**: Automated weather API polling
- **Visualization**: Beautiful charts and dashboards

## Project Structure

```
molecular-weather/
├── collector/          # Weather data collection scripts
├── dashboard/          # Visualization dashboard
├── docs/              # Documentation
└── schemas/           # PocketBase collection schemas
```

## PocketBase Collections

See `POCKETBASE_COLLECTIONS.md` for detailed collection schemas.

### Collections to Create:
1. **weather_data** - Stores weather readings
2. **locations** - Tracked locations for monitoring
3. **api_logs** - API call tracking and error logging

## Quick Start with Docker 🐳

```bash
# Build and start both services
docker compose up -d

# View logs
docker compose logs -f

# Access dashboard at http://localhost:3000
```

That's it! The collector will start gathering weather data, and the dashboard will display it with beautiful charts.

## Manual Setup

### 1. PocketBase Collections Setup

1. Navigate to https://molecular-weather.pockethost.io/_/
2. Create the collections as specified in `docs/POCKETBASE_SETUP.md`
3. Set up API rules for authentication (see `docs/AUTH_SETUP.md`)
4. Create a service user for the collector

### 2. Get Weather API Key

- Sign up at https://openweathermap.org/api (free tier available)
- Copy your API key

### 3. Configure Environment

```bash
# Copy and edit .env file
cp .env.example .env
# Add your credentials
```

### 4. Collector Setup

```bash
cd collector
npm install
npm start
```

### 5. Dashboard Setup

```bash
cd dashboard
npm install
npm run dev
```

## Environment Variables

```env
POCKETBASE_URL=https://molecular-weather.pockethost.io/
POCKETBASE_API_KEY=your-api-key
WEATHER_API_KEY=your-weather-api-key
WEATHER_API_PROVIDER=openweathermap
```

## Features (Planned)

- [ ] Automated weather data collection
- [ ] Multiple location tracking
- [ ] Historical data storage
- [ ] Real-time dashboard
- [ ] Temperature trends visualization
- [ ] Precipitation tracking
- [ ] Wind and humidity charts
- [ ] Alerts and notifications
- [ ] Data export capabilities

## License

MIT
