import PocketBase from 'pocketbase';

const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'https://molecular-weather.pockethost.io/');

export default pb;

// Auth functions
export async function login(email, password) {
  return await pb.collection('users').authWithPassword(email, password);
}

export function logout() {
  pb.authStore.clear();
}

export function isLoggedIn() {
  return pb.authStore.isValid;
}

export function getCurrentUser() {
  return pb.authStore.model;
}

// Helper functions for weather data
export async function getLocations() {
  return await pb.collection('locations').getFullList({
    sort: 'name',
    $autoCancel: false,
  });
}

export async function getLatestWeatherForLocation(locationName, limit = 1) {
  return await pb.collection('weather_data').getFullList({
    filter: `location = "${locationName}"`,
    sort: '-timestamp',
    limit: limit,
    $autoCancel: false,
  });
}

export async function getWeatherHistory(locationName, hours = 24) {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  return await pb.collection('weather_data').getFullList({
    filter: `location = "${locationName}" && timestamp >= "${since}"`,
    sort: '-timestamp',
    $autoCancel: false,
  });
}

export async function getAllLatestWeather() {
  const locations = await getLocations();
  const weatherPromises = locations.map(loc => 
    getLatestWeatherForLocation(loc.name, 1)
  );
  const weatherResults = await Promise.all(weatherPromises);
  
  return locations.map((loc, idx) => ({
    location: loc,
    weather: weatherResults[idx][0] || null,
  }));
}
