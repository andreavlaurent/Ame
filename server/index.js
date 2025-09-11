import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createStore } from './db.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Data store (SQL on Vercel Postgres when POSTGRES_URL is set, otherwise in-memory)
const store = createStore();

// Helpers
function parseFilter(filter) {
  if (!filter) return undefined;
  try { return typeof filter === 'string' ? JSON.parse(filter) : filter; } catch { return undefined; }
}

// Auth-like endpoints
app.get('/api/users/me', async (req, res) => {
  const me = await store.getCurrentUser();
  res.json(me);
});

// Users
app.get('/api/users', async (req, res) => {
  const { filter } = req.query;
  const items = await store.listUsers(parseFilter(filter));
  res.json(items);
});

// Categories
app.get('/api/categories', async (req, res) => {
  const items = await store.listCategories();
  res.json(items);
});

app.post('/api/categories', async (req, res) => {
  const { name, value } = req.body || {};
  if (!name && !value) return res.status(400).json({ error: 'name or value required' });
  const computedValue = (value || String(name || '')).trim().toLowerCase().replace(/\s+/g, '_');
  const existing = await store.listCategories();
  if (existing.some((c) => c.value === computedValue)) {
    return res.status(409).json({ error: 'Category value already exists' });
  }
  const category = await store.createCategory({ name: name || computedValue, value: computedValue });
  res.status(201).json(category);
});

app.patch('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };
  if (updates.value) {
    const normalized = String(updates.value).trim().toLowerCase().replace(/\s+/g, '_');
    const existing = await store.listCategories();
    if (existing.some((c) => c.value === normalized && c.id !== id)) {
      return res.status(409).json({ error: 'Category value already exists' });
    }
    updates.value = normalized;
  }
  const updated = await store.updateCategory(id, updates);
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

app.delete('/api/categories/:id', async (req, res) => {
  const { id } = req.params;
  const removed = await store.deleteCategory(id);
  if (!removed) return res.status(404).json({ error: 'Category not found' });
  res.json(removed);
});

// Tasks
app.get('/api/tasks', async (req, res) => {
  const { sort, filter } = req.query;
  const items = await store.listTasks({ sort, filter: parseFilter(filter) });
  res.json(items);
});

app.post('/api/tasks', async (req, res) => {
  const body = req.body || {};
  if (!body.title) return res.status(400).json({ error: 'title is required' });
  if (!body.created_by) return res.status(400).json({ error: 'created_by is required' });
  const task = await store.createTask(body);
  res.status(201).json(task);
});

app.patch('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const updated = await store.updateTask(id, req.body || {});
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
});

app.delete('/api/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const removed = await store.deleteTask(id);
  if (!removed) return res.status(404).json({ error: 'Task not found' });
  res.json(removed);
});

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
});

