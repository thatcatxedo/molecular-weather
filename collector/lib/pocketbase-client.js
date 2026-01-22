export class PocketBaseClient {
  constructor(pb) {
    this.pb = pb;
  }

  async authenticate(email, password, isAdmin = false) {
    if (isAdmin) {
      // Admin authentication
      await this.pb.admins.authWithPassword(email, password);
      console.log('  → Authenticated as admin');
    } else {
      // Regular user authentication
      await this.pb.collection('users').authWithPassword(email, password);
      console.log('  → Authenticated as regular user');
    }
  }

  async getActiveLocations() {
    const records = await this.pb.collection('locations').getFullList({
      filter: 'active = true',
      sort: 'name'
    });
    return records;
  }

  async createLocation(data) {
    return await this.pb.collection('locations').create(data);
  }

  async saveWeatherData(data) {
    return await this.pb.collection('weather_data').create(data);
  }

  async logApiCall(data) {
    try {
      return await this.pb.collection('api_logs').create(data);
    } catch (error) {
      // Silently fail if api_logs collection doesn't exist
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async locationExists(name) {
    try {
      const records = await this.pb.collection('locations').getFullList({
        filter: `name = "${name}"`
      });
      return records.length > 0;
    } catch (error) {
      return false;
    }
  }
}
