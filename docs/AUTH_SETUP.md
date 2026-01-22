# Authentication Setup Guide

## Recommended: Service User (Regular User)

### Step 1: Create a Service User

1. Go to your PocketBase admin panel: https://molecular-weather.pockethost.io/_/
2. Navigate to **Collections** → **users**
3. Click **"New record"**
4. Fill in:
   - **email**: `collector@molecular-weather.local` (or any email you prefer)
   - **password**: Create a strong password
   - **emailVisibility**: false (optional)
   - **verified**: true (important!)
5. Save the record
6. **Copy the user ID** - you'll need this for API rules

### Step 2: Update API Rules for Service User

Update your collection API rules to allow this specific user:

#### Collection: `weather_data`

**Create rule** (allow service user to insert data):
```
@request.auth.id = "USER_ID_HERE"
```
Replace `USER_ID_HERE` with your service user's ID.

**List/View rules** (allow authenticated users to read):
```
@request.auth.id != ""
```

**Update/Delete**: Leave empty (admin only)

#### Collection: `locations`

**List/View rules**:
```
@request.auth.id != ""
```

**Create/Update/Delete**: Leave empty (admin only - you'll manage these via admin panel)

#### Collection: `api_logs`

**Create rule** (allow service user to log):
```
@request.auth.id = "USER_ID_HERE"
```

**List/View/Update/Delete**: Leave empty (admin only)

### Step 3: Configure Collector

Create `collector/.env`:
```bash
cd collector
cp .env.example .env
```

Edit `.env`:
```env
POCKETBASE_URL=https://molecular-weather.pockethost.io/
POCKETBASE_EMAIL=collector@molecular-weather.local
POCKETBASE_PASSWORD=your-secure-password
# POCKETBASE_ADMIN=false  # This is the default

WEATHER_API_PROVIDER=openweathermap
WEATHER_API_KEY=your-openweathermap-api-key

COLLECTION_INTERVAL=300000

DEFAULT_LOCATIONS=New York:40.7128:-74.0060,London:51.5074:-0.1278
```

---

## Alternative: Admin Authentication (Quick Setup)

If you want to test quickly or don't want to manage API rules per user:

### Configure Collector

Edit `collector/.env`:
```env
POCKETBASE_URL=https://molecular-weather.pockethost.io/
POCKETBASE_EMAIL=your-admin-email@example.com
POCKETBASE_PASSWORD=your-admin-password
POCKETBASE_ADMIN=true

# ... rest of config
```

### API Rules (Simpler)

For all collections:
- **List/View**: `@request.auth.id != ""` (any authenticated user)
- **Create**: `@request.auth.id != ""` (any authenticated user)
- **Update/Delete**: Leave empty (admin only)

⚠️ **Security Note**: Admin credentials give full access to everything. Use service user for production!

---

## Alternative: API Rules Without User ID Hardcoding

If you don't want to hardcode user IDs, you can use a more flexible approach:

### Add a custom field to identify the service

1. Add a field to the `users` collection:
   - **Name**: `role`
   - **Type**: Text
   - Set your service user's role to: `collector`

2. Update API rules to check role:

**Create rule** for `weather_data` and `api_logs`:
```
@request.auth.role = "collector"
```

This way you can have multiple collector instances or rotate credentials without updating rules.

---

## Summary of Options

| Option | Security | Complexity | Best For |
|--------|----------|------------|----------|
| Service User + User ID rule | ⭐⭐⭐⭐⭐ | Medium | Production |
| Service User + Role field | ⭐⭐⭐⭐ | Low | Production (flexible) |
| Admin Auth | ⭐⭐ | Very Low | Testing/Development |

## Recommendation

**For your use case**: Start with **Service User + Role field** approach. It's secure, flexible, and not too complex.
