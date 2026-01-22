import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

async function updateOphirLocation() {
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated with PocketBase');

    // Find Ophir location
    const existing = await pb.collection('locations').getFullList({
      filter: 'name = "Ophir CO"'
    });

    if (existing.length === 0) {
      console.log('❌ Ophir CO not found. Creating new location...');
      const ophir = await pb.collection('locations').create({
        name: 'Galloping Goose Trail',
        latitude: 37.8810,
        longitude: -107.9033,
        country: 'USA',
        timezone: 'America/Denver',
        active: true,
        collection_interval: 3600
      });
      console.log('✓ Created Galloping Goose Trail location!');
    } else {
      // Update existing location
      const updated = await pb.collection('locations').update(existing[0].id, {
        name: 'Galloping Goose Trail',
        latitude: 37.8810,
        longitude: -107.9033,
        country: 'USA',
        timezone: 'America/Denver',
        active: true
      });
      console.log('✓ Updated location with your exact coordinates!');
    }

    console.log('  Name: Galloping Goose Trail (near Ames/Ophir)');
    console.log('  Coordinates: 37.8810, -107.9033');
    console.log('  Elevation: ~9,700+ feet');
    console.log('  Purpose: Track snow conditions for hiking! ❄️🥾');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

updateOphirLocation();
