import { OpenWeatherMapProvider } from './providers/openweathermap.js';

export class WeatherCollector {
  constructor(pbClient) {
    this.pbClient = pbClient;
    this.provider = this.createProvider();
  }

  createProvider() {
    const providerName = process.env.WEATHER_API_PROVIDER || 'openweathermap';
    
    switch (providerName.toLowerCase()) {
      case 'openweathermap':
        return new OpenWeatherMapProvider(process.env.WEATHER_API_KEY);
      default:
        throw new Error(`Unknown weather provider: ${providerName}`);
    }
  }

  async initializeLocations() {
    const defaultLocations = process.env.DEFAULT_LOCATIONS || '';
    if (!defaultLocations) return;

    const locations = defaultLocations.split(',').map(loc => {
      const [name, lat, lon] = loc.split(':');
      return { name: name.trim(), latitude: parseFloat(lat), longitude: parseFloat(lon) };
    });

    console.log('  Checking for default locations...');
    for (const location of locations) {
      try {
        const exists = await this.pbClient.locationExists(location.name);
        if (!exists) {
          await this.pbClient.createLocation({
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            active: true,
            collection_interval: 3600
          });
          console.log(`  ➕ Added location: ${location.name}`);
        }
      } catch (error) {
        if (error.status === 403) {
          console.log(`  ⚠️  Cannot auto-create locations (permission denied)`);
          console.log(`     Please add locations manually in PocketBase admin panel`);
          return; // Exit early, don't try other locations
        }
        throw error;
      }
    }
  }

  async collectAllLocations() {
    const locations = await this.pbClient.getActiveLocations();
    console.log(`\n📊 Collecting weather for ${locations.length} locations...`);

    for (const location of locations) {
      await this.collectForLocation(location);
    }
  }

  async collectForLocation(location) {
    const startTime = Date.now();
    
    try {
      const weatherData = await this.provider.fetchWeather(
        location.latitude,
        location.longitude
      );

      await this.pbClient.saveWeatherData({
        location: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        temperature: weatherData.temperature,
        temperature_unit: weatherData.temperatureUnit,
        humidity: weatherData.humidity,
        pressure: weatherData.pressure,
        wind_speed: weatherData.windSpeed,
        wind_direction: weatherData.windDirection,
        description: weatherData.description,
        icon: weatherData.icon,
        timestamp: new Date().toISOString(),
        provider: this.provider.name
      });

      const responseTime = Date.now() - startTime;
      
      await this.pbClient.logApiCall({
        provider: this.provider.name,
        endpoint: this.provider.getEndpoint(location.latitude, location.longitude),
        status_code: 200,
        success: true,
        response_time: responseTime,
        location: location.name
      });

      console.log(`  ✓ ${location.name}: ${weatherData.temperature}°${weatherData.temperatureUnit} - ${weatherData.description}`);
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      await this.pbClient.logApiCall({
        provider: this.provider.name,
        endpoint: this.provider.getEndpoint(location.latitude, location.longitude),
        status_code: error.statusCode || 500,
        success: false,
        error_message: error.message,
        response_time: responseTime,
        location: location.name
      });

      console.error(`  ✗ ${location.name}: ${error.message}`);
    }
  }
}
