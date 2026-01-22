import PocketBase from 'pocketbase';
import 'dotenv/config';

const pb = new PocketBase(process.env.POCKETBASE_URL);

async function addTrailLocation() {
  try {
    // Authenticate
    await pb.collection('users').authWithPassword(
      process.env.POCKETBASE_EMAIL,
      process.env.POCKETBASE_PASSWORD
    );
    console.log('✓ Authenticated with PocketBase');

    // Check if Galloping Goose Trail already exists
    const existing = await pb.collection('locations').getFullList({
      filter: 'name = "Galloping Goose Trail"'
    });

    if (existing.length > 0) {
      console.log('✓ Galloping Goose Trail already exists!');
      console.log('  Location:', existing[0]);
      return;
    }

    // Add Galloping Goose Trail with your exact coordinates
    const trail = await pb.collection('locations').create({
      name: 'Galloping Goose Trail',
      latitude: 37.8810,
      longitude: -107.9033,
      country: 'USA',
      timezone: 'America/Denver',
      active: true,
      collection_interval: 3600
    });

    console.log('✓ Added Galloping Goose Trail to locations!');
    console.log('  Name: Galloping Goose Trail (near Ames/Ophir)');
    console.log('  Coordinates: 37.8810, -107.9033');
    console.log('  Elevation: ~9,700+ feet');
    console.log('  Perfect for tracking snow conditions for your hike! ❄️🥾');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addTrailLocation();
