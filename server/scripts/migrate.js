import 'dotenv/config';
import { sql } from '@vercel/postgres';

async function run() {
  console.log('Running migrations...');
  await sql`CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    email text,
    first_name text,
    last_name text,
    full_name text,
    leadership_level text,
    manager_id text
  )`;

  await sql`CREATE TABLE IF NOT EXISTS categories (
    id text PRIMARY KEY,
    name text NOT NULL,
    value text UNIQUE NOT NULL
  )`;

  await sql`CREATE TABLE IF NOT EXISTS tasks (
    id text PRIMARY KEY,
    title text NOT NULL,
    description text,
    status text,
    category text,
    created_by text,
    assigned_to text,
    url_link text,
    created_date timestamptz,
    due_date date
  )`;

  console.log('Migrations complete');
}

run().then(() => process.exit(0)).catch((err) => { console.error(err); process.exit(1); });

