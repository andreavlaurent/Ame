import { sql as vercelSql } from '@vercel/postgres';

const USE_SQL = !!process.env.POSTGRES_URL;

function generateId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeSort(sort) {
  if (!sort) return { column: null, direction: 'ASC' };
  const direction = sort.startsWith('-') ? 'DESC' : 'ASC';
  const column = sort.startsWith('-') ? sort.slice(1) : sort;
  return { column, direction };
}

export function createStore() {
  if (USE_SQL) return createSqlStore();
  return createMemoryStore();
}

function createSqlStore() {
  const sql = vercelSql;

  return {
    kind: 'sql',

    async getCurrentUser() {
      const { rows } = await sql`SELECT * FROM users ORDER BY id LIMIT 1`;
      return rows[0] || null;
    },

    async listUsers(filter) {
      if (filter && Object.keys(filter).length > 0) {
        const keys = Object.keys(filter);
        const values = Object.values(filter);
        const where = keys.map((k, i) => `${k} = $${i + 1}`).join(' AND ');
        const { rows } = await sql({ text: `SELECT * FROM users WHERE ${where}`, values });
        return rows;
      }
      const { rows } = await sql`SELECT * FROM users`;
      return rows;
    },

    async listCategories() {
      const { rows } = await sql`SELECT * FROM categories ORDER BY name`;
      return rows;
    },

    async createCategory({ name, value }) {
      const id = generateId('c');
      const { rows } = await sql`
        INSERT INTO categories (id, name, value)
        VALUES (${id}, ${name}, ${value})
        RETURNING *
      `;
      return rows[0];
    },

    async updateCategory(id, updates) {
      const sets = [];
      const values = [];
      let i = 1;
      for (const [k, v] of Object.entries(updates)) {
        sets.push(`${k} = $${i++}`);
        values.push(v);
      }
      values.push(id);
      const { rows } = await sql({ text: `UPDATE categories SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`, values });
      return rows[0] || null;
    },

    async deleteCategory(id) {
      const { rows } = await sql`DELETE FROM categories WHERE id = ${id} RETURNING *`;
      return rows[0] || null;
    },

    async listTasks({ sort, filter }) {
      const { column, direction } = normalizeSort(sort);
      const whereParts = [];
      const values = [];
      let i = 1;
      if (filter) {
        for (const [k, v] of Object.entries(filter)) {
          whereParts.push(`${k} = $${i++}`);
          values.push(v);
        }
      }
      const where = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
      const order = column ? `ORDER BY ${column} ${direction}` : '';
      const query = `SELECT * FROM tasks ${where} ${order}`;
      const { rows } = await sql({ text: query, values });
      return rows;
    },

    async createTask(payload) {
      const id = generateId('t');
      const created_date = new Date().toISOString();
      const {
        title,
        description = '',
        status = 'todo',
        category = null,
        created_by,
        assigned_to = created_by,
        url_link = '',
        due_date = null,
      } = payload;
      const { rows } = await sql`
        INSERT INTO tasks (id, title, description, status, category, created_by, assigned_to, url_link, created_date, due_date)
        VALUES (${id}, ${title}, ${description}, ${status}, ${category}, ${created_by}, ${assigned_to}, ${url_link}, ${created_date}, ${due_date})
        RETURNING *
      `;
      return rows[0];
    },

    async updateTask(id, updates) {
      const sets = [];
      const values = [];
      let i = 1;
      for (const [k, v] of Object.entries(updates)) {
        sets.push(`${k} = $${i++}`);
        values.push(v);
      }
      values.push(id);
      const { rows } = await sql({ text: `UPDATE tasks SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`, values });
      return rows[0] || null;
    },

    async deleteTask(id) {
      const { rows } = await sql`DELETE FROM tasks WHERE id = ${id} RETURNING *`;
      return rows[0] || null;
    },
  };
}

function createMemoryStore() {
  const db = {
    users: [],
    categories: [],
    tasks: [],
  };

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

  function filterBy(items, filter) {
    if (!filter) return items;
    const parsed = typeof filter === 'string' ? JSON.parse(filter) : filter;
    return items.filter((item) => {
      return Object.entries(parsed).every(([k, v]) => item[k] === v);
    });
  }

  return {
    kind: 'memory',

    async getCurrentUser() {
      return db.users[0] || null;
    },

    async listUsers(filter) {
      return filterBy(db.users, filter);
    },

    async listCategories() {
      return db.categories;
    },

    async createCategory({ name, value }) {
      const category = { id: generateId('c'), name, value };
      db.categories.push(category);
      return category;
    },

    async updateCategory(id, updates) {
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      db.categories[idx] = { ...db.categories[idx], ...updates };
      return db.categories[idx];
    },

    async deleteCategory(id) {
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const [removed] = db.categories.splice(idx, 1);
      return removed;
    },

    async listTasks({ sort, filter }) {
      let items = filterBy(db.tasks, filter);
      items = sortBy(items, sort);
      return items;
    },

    async createTask(payload) {
      const task = {
        id: generateId('t'),
        title: payload.title,
        description: payload.description || '',
        status: payload.status || 'todo',
        category: payload.category || null,
        created_by: payload.created_by,
        assigned_to: payload.assigned_to || payload.created_by,
        url_link: payload.url_link || '',
        created_date: new Date().toISOString(),
        due_date: payload.due_date || null,
      };
      db.tasks.unshift(task);
      return task;
    },

    async updateTask(id, updates) {
      const idx = db.tasks.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      db.tasks[idx] = { ...db.tasks[idx], ...updates };
      return db.tasks[idx];
    },

    async deleteTask(id) {
      const idx = db.tasks.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      const [removed] = db.tasks.splice(idx, 1);
      return removed;
    },
  };
}

