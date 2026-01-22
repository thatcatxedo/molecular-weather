# PocketBase Collections Schema

## Collection: weather_data

**Purpose**: Store weather readings from API provider

### Fields:
- `location` (Text, Required) - Location identifier (city name, coordinates, etc.)
- `latitude` (Number, Required) - Latitude coordinate
- `longitude` (Number, Required) - Longitude coordinate
- `temperature` (Number, Required) - Temperature in degrees
- `temperature_unit` (Text, Required) - Unit (C or F)
- `humidity` (Number) - Humidity percentage
- `pressure` (Number) - Atmospheric pressure
- `wind_speed` (Number) - Wind speed
- `wind_direction` (Number) - Wind direction in degrees
- `description` (Text) - Weather condition description
- `icon` (Text) - Weather icon identifier
- `timestamp` (DateTime, Required) - When the weather data was recorded
- `provider` (Text, Required) - API provider name (e.g., "openweathermap")

### Indexes:
- `location` - For querying by location
- `timestamp` - For time-series queries
- Create compound index on `location` + `timestamp` for efficient historical queries

### API Rules:
- List/View: Public read access (or authenticated if you prefer)
- Create: API key authentication
- Update: Admin only
- Delete: Admin only

---

## Collection: locations

**Purpose**: Track locations being monitored

### Fields:
- `name` (Text, Required, Unique) - Location name
- `latitude` (Number, Required) - Latitude coordinate
- `longitude` (Number, Required) - Longitude coordinate
- `country` (Text) - Country name
- `timezone` (Text) - Timezone identifier
- `active` (Bool, Required, Default: true) - Whether to collect data for this location
- `collection_interval` (Number, Default: 3600) - How often to collect data (seconds)

### API Rules:
- List/View: Public or authenticated
- Create/Update/Delete: Admin only

---

## Collection: api_logs

**Purpose**: Track API calls and errors for monitoring

### Fields:
- `provider` (Text, Required) - API provider name
- `endpoint` (Text, Required) - API endpoint called
- `status_code` (Number, Required) - HTTP status code
- `success` (Bool, Required) - Whether the call was successful
- `error_message` (Text) - Error message if failed
- `response_time` (Number) - Response time in milliseconds
- `location` (Text) - Location being queried

### API Rules:
- List/View: Admin only
- Create: API key authentication
- Update/Delete: Admin only
