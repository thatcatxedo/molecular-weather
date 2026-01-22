# Weather Data Collector

Automated weather data collection service for Molecular Weather.

## Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` and add your credentials:
   - PocketBase admin email and password
   - Weather API key (e.g., from OpenWeatherMap)

3. Install dependencies:
```bash
npm install
```

4. Run the collector:
```bash
npm start
```

## Configuration

### Weather API Providers

Currently supported:
- **OpenWeatherMap** (default) - Get a free API key at https://openweathermap.org/api

### Adding Locations

You can add locations in two ways:

1. **Environment Variable** (for initial setup):
   Edit `.env` and set `DEFAULT_LOCATIONS`:
   ```env
   DEFAULT_LOCATIONS=New York:40.7128:-74.0060,London:51.5074:-0.1278
   ```

2. **PocketBase Admin UI**:
   - Navigate to your PocketBase admin panel
   - Go to the `locations` collection
   - Add new records manually

### Collection Interval

Set `COLLECTION_INTERVAL` in `.env` (in milliseconds):
```env
COLLECTION_INTERVAL=300000  # 5 minutes
```

## Architecture

- `index.js` - Main entry point
- `lib/pocketbase-client.js` - PocketBase API wrapper
- `lib/weather-collector.js` - Main collection logic
- `lib/providers/` - Weather API provider implementations

## Development

Run with auto-reload on file changes:
```bash
npm run dev
```

## Logging

The collector logs:
- Successful collections with current weather
- API errors and failures
- All API calls to the `api_logs` collection
