import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

async function addOphirLocation() {
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated with PocketBase');

    // Check if Ophir already exists
    const existing = await pb.collection('locations').getFullList({
      filter: 'name = "Ophir CO"'
    });

    if (existing.length > 0) {
      console.log('✓ Ophir CO already exists!');
      console.log('  Location:', existing[0]);
      return;
    }

    // Add Ophir location
    const ophir = await pb.collection('locations').create({
      name: 'Ophir CO',
      latitude: 37.8569,
      longitude: -107.8326,
      country: 'USA',
      timezone: 'America/Denver',
      active: true,
      collection_interval: 3600
    });

    console.log('✓ Added Ophir CO to locations!');
    console.log('  Coordinates: 37.8569, -107.8326');
    console.log('  Elevation: ~9,695 feet (near Galloping Goose Trail)');
    console.log('  Perfect for tracking snow conditions! ❄️');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addOphirLocation();
