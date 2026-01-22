# Adding Locations Manually

Since the service user doesn't have permission to create locations, you need to add them via the admin panel.

## Quick Add via Admin Panel

1. Go to: https://molecular-weather.pockethost.io/_/
2. Navigate to **Collections** → **locations**
3. Click **"New record"** for each location below

### Default Locations to Add:

#### Location 1: New York
- **name**: `New York`
- **latitude**: `40.7128`
- **longitude**: `-74.0060`
- **country**: `USA` (optional)
- **timezone**: `America/New_York` (optional)
- **active**: `true`
- **collection_interval**: `3600`

#### Location 2: London
- **name**: `London`
- **latitude**: `51.5074`
- **longitude**: `-0.1278`
- **country**: `UK` (optional)
- **timezone**: `Europe/London` (optional)
- **active**: `true`
- **collection_interval**: `3600`

#### Location 3: Tokyo
- **name**: `Tokyo`
- **latitude**: `35.6762`
- **longitude**: `139.6503`
- **country**: `Japan` (optional)
- **timezone**: `Asia/Tokyo` (optional)
- **active**: `true`
- **collection_interval**: `3600`

## After Adding Locations

Once you've added at least one location, run the collector:

```bash
cd collector
npm start
```

The collector will:
1. Authenticate with PocketBase ✓
2. Find your locations ✓
3. Fetch weather data for each location ✓
4. Store it in the `weather_data` collection ✓

## Adding More Locations Later

You can add any location you want! Just find the coordinates and add a new record in the `locations` collection.

**Finding Coordinates:**
- Use https://www.latlong.net/
- Or Google Maps (right-click → "What's here?")
