import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ quiet: true });

async function ensureDatabase(url: string) {
  const dbName = decodeURIComponent(new URL(url).pathname.slice(1));
  const adminUrl = new URL(url);
  adminUrl.pathname = '/postgres';

  const client = new pg.Client({ connectionString: adminUrl.toString() });
  await client.connect();
  try {
    const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [dbName]);
    if (rowCount) {
      console.log(`database "${dbName}" already exists`);
    } else {
      await client.query(`create database "${dbName.replace(/"/g, '""')}"`);
      console.log(`created database "${dbName}"`);
    }
  } finally {
    await client.end();
  }
}

const urls = [process.env.DATABASE_URL, process.env.TEST_DATABASE_URL].filter(Boolean) as string[];
if (urls.length === 0) {
  console.error('DATABASE_URL is not set - copy .env.example to .env first');
  process.exit(1);
}

for (const url of urls) {
  await ensureDatabase(url);
}
