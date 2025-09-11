import 'dotenv/config';
import { sql } from '@vercel/postgres';

async function run() {
  console.log('Seeding database...');
  const u1 = { id: 'u1', email: 'alice@example.com', first_name: 'Alice', last_name: 'Anderson', full_name: 'Alice Anderson', leadership_level: 'manager' };
  const u2 = { id: 'u2', email: 'bob@example.com', first_name: 'Bob', last_name: 'Brown', full_name: 'Bob Brown', manager_id: 'u1' };
  const u3 = { id: 'u3', email: 'carol@example.com', first_name: 'Carol', last_name: 'Clark', full_name: 'Carol Clark', manager_id: 'u1' };

  await sql`INSERT INTO users (id, email, first_name, last_name, full_name, leadership_level, manager_id)
    VALUES (${u1.id}, ${u1.email}, ${u1.first_name}, ${u1.last_name}, ${u1.full_name}, ${u1.leadership_level}, ${u1.manager_id})
    ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO users (id, email, first_name, last_name, full_name, leadership_level, manager_id)
    VALUES (${u2.id}, ${u2.email}, ${u2.first_name}, ${u2.last_name}, ${u2.full_name}, ${u2.leadership_level}, ${u2.manager_id})
    ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO users (id, email, first_name, last_name, full_name, leadership_level, manager_id)
    VALUES (${u3.id}, ${u3.email}, ${u3.first_name}, ${u3.last_name}, ${u3.full_name}, ${u3.leadership_level}, ${u3.manager_id})
    ON CONFLICT (id) DO NOTHING`;

  const c1 = { id: 'c1', value: 'engineering', name: 'Engineering' };
  const c2 = { id: 'c2', value: 'design', name: 'Design' };
  const c3 = { id: 'c3', value: 'marketing', name: 'Marketing' };
  await sql`INSERT INTO categories (id, name, value) VALUES (${c1.id}, ${c1.name}, ${c1.value}) ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO categories (id, name, value) VALUES (${c2.id}, ${c2.name}, ${c2.value}) ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO categories (id, name, value) VALUES (${c3.id}, ${c3.name}, ${c3.value}) ON CONFLICT (id) DO NOTHING`;

  const now = new Date().toISOString();
  const t1 = { id: 't1', title: 'Set up CI', description: 'Add GitHub Actions workflow', status: 'todo', category: 'engineering', created_by: 'u1', assigned_to: 'u2', created_date: now };
  const t2 = { id: 't2', title: 'Landing page hero', description: 'Polish hero section', status: 'in_progress', category: 'design', created_by: 'u1', assigned_to: 'u3', created_date: now };
  const t3 = { id: 't3', title: 'Q3 campaign brief', description: 'Draft overview', status: 'review', category: 'marketing', created_by: 'u1', assigned_to: 'u3', created_date: now };
  await sql`INSERT INTO tasks (id, title, description, status, category, created_by, assigned_to, url_link, created_date, due_date)
    VALUES (${t1.id}, ${t1.title}, ${t1.description}, ${t1.status}, ${t1.category}, ${t1.created_by}, ${t1.assigned_to}, '', ${t1.created_date}, null)
    ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO tasks (id, title, description, status, category, created_by, assigned_to, url_link, created_date, due_date)
    VALUES (${t2.id}, ${t2.title}, ${t2.description}, ${t2.status}, ${t2.category}, ${t2.created_by}, ${t2.assigned_to}, '', ${t2.created_date}, null)
    ON CONFLICT (id) DO NOTHING`;
  await sql`INSERT INTO tasks (id, title, description, status, category, created_by, assigned_to, url_link, created_date, due_date)
    VALUES (${t3.id}, ${t3.title}, ${t3.description}, ${t3.status}, ${t3.category}, ${t3.created_by}, ${t3.assigned_to}, '', ${t3.created_date}, null)
    ON CONFLICT (id) DO NOTHING`;

  console.log('Seed complete');
}

run().then(() => process.exit(0)).catch((err) => { console.error(err); process.exit(1); });

