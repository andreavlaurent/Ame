import express from 'express';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// In-memory data store
const db = {
  users: [],
  categories: [],
  tasks: [],
};

// Seed data
function seed() {
  if (db.users.length > 0) return;
  const users = [
    { id: 'u1', email: 'alice@example.com', first_name: 'Alice', last_name: 'Anderson', full_name: 'Alice Anderson', leadership_level: 'manager' },
    { id: 'u2', email: 'bob@example.com', first_name: 'Bob', last_name: 'Brown', full_name: 'Bob Brown', manager_id: 'u1' },
    { id: 'u3', email: 'carol@example.com', first_name: 'Carol', last_name: 'Clark', full_name: 'Carol Clark', manager_id: 'u1' },
  ];
  const categories = [
    { id: 'c1', value: 'engineering', name: 'Engineering' },
    { id: 'c2', value: 'design', name: 'Design' },
    { id: 'c3', value: 'marketing', name: 'Marketing' },
  ];
  const now = new Date().toISOString();
  const tasks = [
    { id: 't1', title: 'Set up CI', description: 'Add GitHub Actions workflow', status: 'todo', category: 'engineering', created_by: 'u1', assigned_to: 'u2', created_date: now },
    { id: 't2', title: 'Landing page hero', description: 'Polish hero section', status: 'in_progress', category: 'design', created_by: 'u1', assigned_to: 'u3', created_date: now },
    { id: 't3', title: 'Q3 campaign brief', description: 'Draft overview', status: 'review', category: 'marketing', created_by: 'u1', assigned_to: 'u3', created_date: now },
  ];
  db.users.push(...users);
  db.categories.push(...categories);
  db.tasks.push(...tasks);
}

seed();

// Helpers
function sortBy(items, sort) {
  if (!sort) return items;
  const desc = sort.startsWith('-');
  const key = desc ? sort.slice(1) : sort;
  return [...items].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (av === bv) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function filterBy(items, query) {
  if (!query) return items;
  const parsed = typeof query === 'string' ? JSON.parse(query) : query;
  return items.filter((item) => {
    return Object.entries(parsed).every(([k, v]) => item[k] === v);
  });
}

function generateId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// Auth-like endpoints
app.get('/api/users/me', (req, res) => {
  // Return first user as current user for demo purposes
  res.json(db.users[0]);
});

// Users
app.get('/api/users', (req, res) => {
  const { filter } = req.query;
  const items = filterBy(db.users, filter);
  res.json(items);
});

// Categories
app.get('/api/categories', (req, res) => {
  res.json(db.categories);
});

app.post('/api/categories', (req, res) => {
  const { name, value } = req.body || {};
  if (!name && !value) return res.status(400).json({ error: 'name or value required' });
  const computedValue = (value || String(name || '')).trim().toLowerCase().replace(/\s+/g, '_');
  if (db.categories.some((c) => c.value === computedValue)) {
    return res.status(409).json({ error: 'Category value already exists' });
  }
  const category = { id: generateId('c'), name: name || computedValue, value: computedValue };
  db.categories.push(category);
  res.status(201).json(category);
});

app.patch('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found' });
  const updates = { ...req.body };
  if (updates.value) {
    const normalized = String(updates.value).trim().toLowerCase().replace(/\s+/g, '_');
    if (db.categories.some((c, i) => c.value === normalized && i !== idx)) {
      return res.status(409).json({ error: 'Category value already exists' });
    }
    updates.value = normalized;
  }
  db.categories[idx] = { ...db.categories[idx], ...updates };
  res.json(db.categories[idx]);
});

app.delete('/api/categories/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found' });
  const [removed] = db.categories.splice(idx, 1);
  res.json(removed);
});

// Tasks
app.get('/api/tasks', (req, res) => {
  const { sort, filter } = req.query;
  let items = db.tasks;
  items = filterBy(items, filter);
  items = sortBy(items, sort);
  res.json(items);
});

app.post('/api/tasks', (req, res) => {
  const body = req.body || {};
  const task = {
    id: generateId('t'),
    title: body.title,
    description: body.description || '',
    status: body.status || 'todo',
    category: body.category || null,
    created_by: body.created_by,
    assigned_to: body.assigned_to || body.created_by,
    url_link: body.url_link || '',
    created_date: new Date().toISOString(),
    due_date: body.due_date || null,
  };
  db.tasks.unshift(task);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body };
  res.json(db.tasks[idx]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  const [removed] = db.tasks.splice(idx, 1);
  res.json(removed);
});

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});

