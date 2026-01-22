import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

async function manageOphirLocation() {
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated with PocketBase\n');

    // Find Ophir location
    const existing = await pb.collection('locations').getFullList({
      filter: 'name ~ "Ophir"'
    });

    if (existing.length === 0) {
      console.log('No Ophir location found.\n');
      console.log('Creating Galloping Goose Trail location...');
      
      const trail = await pb.collection('locations').create({
        name: 'Galloping Goose Trail',
        latitude: 37.8810,
        longitude: -107.9033,
        country: 'USA',
        timezone: 'America/Denver',
        active: true,
        collection_interval: 3600
      });
      
      console.log('✓ Created Galloping Goose Trail!');
      console.log('  Coordinates: 37.8810, -107.9033');
      console.log('  Perfect for tracking snow conditions! ❄️🥾');
    } else {
      console.log('Found existing location(s):');
      existing.forEach(loc => {
        console.log(`  - ${loc.name}: ${loc.latitude}, ${loc.longitude}`);
      });
      
      console.log('\nTo update via admin panel:');
      console.log('  1. Go to: https://molecular-weather.pockethost.io/_/');
      console.log('  2. Collections → locations');
      console.log('  3. Edit "Ophir CO"');
      console.log('  4. Update to:');
      console.log('     Name: Galloping Goose Trail');
      console.log('     Latitude: 37.8810');
      console.log('     Longitude: -107.9033');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

manageOphirLocation();
