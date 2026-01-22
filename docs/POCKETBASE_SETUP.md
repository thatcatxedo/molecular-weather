# PocketBase Collections Setup Guide

Follow these steps to create the necessary collections in your PocketHost instance.

## Access Your Admin Panel

Navigate to: https://molecular-weather.pockethost.io/_/

## Collection 1: weather_data

1. Click **"New collection"** (or the + button)
2. Set **Collection name**: `weather_data`
3. **Type**: Base collection
4. Click **"New field"** and add these fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| `location` | Text | ✓ | - |
| `latitude` | Number | ✓ | - |
| `longitude` | Number | ✓ | - |
| `temperature` | Number | ✓ | - |
| `temperature_unit` | Text | ✓ | Max length: 1 |
| `humidity` | Number | | - |
| `pressure` | Number | | - |
| `wind_speed` | Number | | - |
| `wind_direction` | Number | | - |
| `description` | Text | | - |
| `icon` | Text | | - |
| `timestamp` | Date | ✓ | - |
| `provider` | Text | ✓ | - |

5. **Indexes** (optional but recommended):
   - Add index on `location`
   - Add index on `timestamp`

6. **API Rules**:
   - List rule: `@request.auth.id != ""` (authenticated users can view)
   - View rule: `@request.auth.id != ""` (authenticated users can view)
   - Create rule: `@request.auth.id != ""` (authenticated users can create)
   - Update rule: `@request.auth.id = ""` (only admins - leave empty to deny)
   - Delete rule: `@request.auth.id = ""` (only admins - leave empty to deny)

7. Click **Save**

## Collection 2: locations

1. Click **"New collection"**
2. Set **Collection name**: `locations`
3. **Type**: Base collection
4. Add these fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| `name` | Text | ✓ | Unique |
| `latitude` | Number | ✓ | - |
| `longitude` | Number | ✓ | - |
| `country` | Text | | - |
| `timezone` | Text | | - |
| `active` | Bool | ✓ | Default: true |
| `collection_interval` | Number | | Default: 3600 |

5. **API Rules**:
   - List rule: `@request.auth.id != ""` (authenticated users)
   - View rule: `@request.auth.id != ""` (authenticated users)
   - Create/Update/Delete: Leave empty (admin only)

6. Click **Save**

## Collection 3: api_logs

1. Click **"New collection"**
2. Set **Collection name**: `api_logs`
3. **Type**: Base collection
4. Add these fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| `provider` | Text | ✓ | - |
| `endpoint` | Text | ✓ | - |
| `status_code` | Number | ✓ | - |
| `success` | Bool | ✓ | - |
| `error_message` | Text | | - |
| `response_time` | Number | | - |
| `location` | Text | | - |

5. **API Rules**:
   - List/View: Leave empty (admin only)
   - Create rule: `@request.auth.id != ""` (authenticated users can create logs)
   - Update/Delete: Leave empty (admin only)

6. Click **Save**

## Create Admin User (if not already done)

1. Go to **Settings** → **Admins**
2. Create an admin user with email/password
3. Save these credentials - you'll need them for the collector `.env` file

## Verify Setup

You should now have:
- ✓ 3 collections: `weather_data`, `locations`, `api_logs`
- ✓ Admin user created
- ✓ API rules configured

## Next Steps

1. Note your admin email and password
2. Update `collector/.env` with these credentials
3. Get an OpenWeatherMap API key at https://openweathermap.org/api
4. Run the collector!
