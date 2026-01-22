import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

async function debug() {
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated');

    // Fetch one record from Open-Meteo
    const lat = 37.8810;
    const lon = -107.9033;
    const endDate = new Date();
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 1);
    
    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];
    
    const url = `https://archive-api.open-meteo.com/v1/archive?` +
      `latitude=${lat}&longitude=${lon}` +
      `&start_date=${startStr}&end_date=${endStr}` +
      `&hourly=temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code` +
      `&temperature_unit=celsius&wind_speed_unit=ms`;
    
    console.log('Fetching from Open-Meteo...');
    const response = await fetch(url);
    const data = await response.json();
    
    console.log('Open-Meteo sample timestamp:', data.hourly.time[0]);
    console.log('Sample temp:', data.hourly.temperature_2m[0]);
    
    // Try to insert one record
    const timestamp = data.hourly.time[0];
    
    const record = {
      location: 'Galloping Goose Trail',
      latitude: lat,
      longitude: lon,
      temperature: data.hourly.temperature_2m[0],
      temperature_unit: 'C',
      humidity: data.hourly.relative_humidity_2m[0],
      pressure: data.hourly.pressure_msl[0],
      wind_speed: data.hourly.wind_speed_10m[0],
      wind_direction: data.hourly.wind_direction_10m[0],
      description: 'test historical',
      icon: '01d',
      timestamp: timestamp,
      provider: 'open-meteo'
    };
    
    console.log('\nAttempting to insert record:');
    console.log(JSON.stringify(record, null, 2));
    
    const result = await pb.collection('weather_data').create(record);
    console.log('\n✓ Success! Record ID:', result.id);
    
  } catch (error) {
    console.error('\n❌ Error details:');
    console.error('Message:', error.message);
    console.error('Status:', error.status);
    console.error('Response:', JSON.stringify(error.response, null, 2));
  }
}

debug();
