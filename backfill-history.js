import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

// Open-Meteo API (free, no API key needed!)
async function fetchHistoricalData(lat, lon, startDate, endDate) {
  const url = `https://archive-api.open-meteo.com/v1/archive?` +
    `latitude=${lat}&longitude=${lon}` +
    `&start_date=${startDate}&end_date=${endDate}` +
    `&hourly=temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code` +
    `&temperature_unit=celsius&wind_speed_unit=ms`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo API error: ${response.status}`);
  }
  return await response.json();
}

// Weather code to description mapping
function getWeatherDescription(code) {
  const codes = {
    0: 'clear sky',
    1: 'mainly clear', 2: 'partly cloudy', 3: 'overcast',
    45: 'fog', 48: 'depositing rime fog',
    51: 'light drizzle', 53: 'moderate drizzle', 55: 'dense drizzle',
    61: 'slight rain', 63: 'moderate rain', 65: 'heavy rain',
    71: 'slight snow', 73: 'moderate snow', 75: 'heavy snow',
    77: 'snow grains',
    80: 'slight rain showers', 81: 'moderate rain showers', 82: 'violent rain showers',
    85: 'slight snow showers', 86: 'heavy snow showers',
    95: 'thunderstorm', 96: 'thunderstorm with slight hail', 99: 'thunderstorm with heavy hail'
  };
  return codes[code] || 'unknown';
}

async function backfillLocation(location, days = 30) {
  console.log(`\n📊 Backfilling ${days} days for ${location.name}...`);
  
  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days);
  
  const startStr = startDate.toISOString().split('T')[0];
  const endStr = endDate.toISOString().split('T')[0];
  
  try {
    const data = await fetchHistoricalData(
      location.latitude,
      location.longitude,
      startStr,
      endStr
    );
    
    console.log(`  Fetched ${data.hourly.time.length} hourly records`);
    
    // Insert data in batches
    let inserted = 0;
    let skipped = 0;
    
    for (let i = 0; i < data.hourly.time.length; i++) {
      const timestamp = data.hourly.time[i];
      
      try {
        await pb.collection('weather_data').create({
          location: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
          temperature: data.hourly.temperature_2m[i],
          temperature_unit: 'C',
          humidity: data.hourly.relative_humidity_2m[i],
          pressure: data.hourly.pressure_msl[i],
          wind_speed: data.hourly.wind_speed_10m[i],
          wind_direction: data.hourly.wind_direction_10m[i],
          description: getWeatherDescription(data.hourly.weather_code[i]),
          icon: '01d',
          timestamp: timestamp,
          provider: 'open-meteo'
        });
        inserted++;
        
        // Progress indicator every 50 records
        if (inserted % 50 === 0) {
          process.stdout.write(`\r  Progress: ${inserted}/${data.hourly.time.length}`);
        }
      } catch (error) {
        // Skip duplicates or other errors
        skipped++;
      }
    }
    
    console.log(`\n  ✓ Complete! Inserted: ${inserted}, Skipped: ${skipped}`);
    
  } catch (error) {
    console.error(`  ✗ Failed: ${error.message}`);
  }
}

async function main() {
  const days = parseInt(process.argv[2] || '30');
  
  console.log('🌤️  Historical Data Backfill');
  console.log(`   Using Open-Meteo API (free, no key needed!)`);
  console.log(`   Backfilling ${days} days of hourly data\n`);
  
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated with PocketBase');
    
    // Get all active locations
    const locations = await pb.collection('locations').getFullList({
      filter: 'active = true',
      sort: 'name'
    });
    
    console.log(`✓ Found ${locations.length} active locations`);
    
    // Backfill each location
    for (const location of locations) {
      await backfillLocation(location, days);
      // Small delay to be nice to the API
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n🎉 Backfill complete!');
    console.log('   Your dashboard now has historical data for trend analysis.');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();
