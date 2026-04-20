const { Client } = require('pg');

async function testConnection(password) {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'buildergenie',
    password: password,
    port: 5432,
  });
  try {
    await client.connect();
    console.log(`Success with password: "${password}"`);
    await client.end();
    return true;
  } catch (err) {
    if (err.code === '3D000') {
        console.log(`Success with password: "${password}" but database "buildergenie" does not exist.`);
        return true;
    }
    return false;
  }
}

async function main() {
  const passwords = ['password', 'postgres', 'admin', 'root', '1234', '123456', '', '12345'];
  for (const p of passwords) {
    const success = await testConnection(p);
    if (success) {
      process.exit(0);
    }
  }
  console.log('None of the passwords worked.');
}

main();
