export class OpenWeatherMapProvider {
  constructor(apiKey) {
    this.name = 'openweathermap';
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5/weather';
  }

  getEndpoint(lat, lon) {
    return `${this.baseUrl}?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`;
  }

  async fetchWeather(latitude, longitude) {
    const url = this.getEndpoint(latitude, longitude);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      temperature: data.main.temp,
      temperatureUnit: 'C',
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      description: data.weather[0].description,
      icon: data.weather[0].icon
    };
  }
}
