const { Client } = require('pg');

async function main() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres', // connect to default database to create new one
    password: '123456',
    port: 5432,
  });

  try {
    await client.connect();
    await client.query('CREATE DATABASE buildergenie;');
    console.log('Database "buildergenie" created successfully.');
  } catch (err) {
    if (err.code === '42P04') {
        console.log('Database already exists.');
    } else {
        console.error('Error creating database:', err);
    }
  } finally {
    await client.end();
  }
}

main();
