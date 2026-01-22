import 'dotenv/config';
import PocketBase from 'pocketbase';
import { WeatherCollector } from './lib/weather-collector.js';
import { PocketBaseClient } from './lib/pocketbase-client.js';

const pb = new PocketBase(process.env.POCKETBASE_URL);
const pbClient = new PocketBaseClient(pb);
const collector = new WeatherCollector(pbClient);

async function main() {
  console.log('🌤️  Molecular Weather Collector Starting...');
  
  try {
    // Authenticate with PocketBase
    const isAdmin = process.env.POCKETBASE_ADMIN === 'true';
    await pbClient.authenticate(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD,
      isAdmin
    );
    console.log('✓ Authenticated with PocketBase');

    // Initialize locations if needed
    await collector.initializeLocations();
    console.log('✓ Locations initialized');

    // Start collection loop
    const interval = parseInt(process.env.COLLECTION_INTERVAL || '300000');
    console.log(`✓ Starting collection (interval: ${interval / 1000}s)`);
    
    await collector.collectAllLocations();
    
    setInterval(async () => {
      try {
        await collector.collectAllLocations();
      } catch (error) {
        console.error('Collection error:', error.message);
      }
    }, interval);

    console.log('✓ Collector running');
  } catch (error) {
    console.error('❌ Failed to start collector:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down collector...');
  process.exit(0);
});

main();
