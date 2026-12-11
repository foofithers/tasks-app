// REST API задач. Каждый пользователь видит и меняет только свои задачи.
// Упрощённая авторизация (по заданию, без JWT): имя пользователя передаётся
// в URL — параметр ?user=имя, клиент хранит его в localStorage.
const express = require('express');
const { db, toTask } = require('../db');

const router = express.Router();

// Проверяем, что пользователь указан и существует
router.use((req, res, next) => {
  const username = (req.query.user || req.body?.user || '').toString().trim();
  if (!username) return res.status(401).json({ error: 'Не указан пользователь (параметр ?user=)' });
  const user = db.prepare('SELECT id, username FROM users WHERE username = ?').get(username);
  if (!user) return res.status(401).json({ error: 'Пользователь не найден, войдите заново' });
  req.userId = Number(user.id);
  next();
});

const findOwn = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?');

// GET /api/tasks?user=имя — задачи текущего пользователя
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY id').all(req.userId);
  res.json(rows.map(toTask));
});

// POST /api/tasks?user=имя — создать задачу
router.post('/', (req, res) => {
  const { title } = req.body || {};
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Поле title обязательно и должно быть непустой строкой' });
  }
  const info = db.prepare('INSERT INTO tasks (user_id, title) VALUES (?, ?)').run(req.userId, title.trim());
  res.status(201).json(toTask(findOwn.get(info.lastInsertRowid, req.userId)));
});

// PUT /api/tasks/:id?user=имя — обновить статус (и при желании название)
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = findOwn.get(id, req.userId);
  if (!task) return res.status(404).json({ error: 'Задача не найдена' });

  const { completed, title } = req.body || {};
  if (completed === undefined && title === undefined) {
    return res.status(400).json({ error: 'Передайте completed (true/false) или title' });
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'Поле completed должно быть true или false' });
  }
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ error: 'Поле title должно быть непустой строкой' });
  }
  db.prepare('UPDATE tasks SET completed = ?, title = ? WHERE id = ? AND user_id = ?').run(
    completed === undefined ? task.completed : Number(completed),
    title === undefined ? task.title : title.trim(),
    id,
    req.userId,
  );
  res.json(toTask(findOwn.get(id, req.userId)));
});

// DELETE /api/tasks/:id?user=имя — удалить задачу
router.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.userId);
  if (info.changes === 0) return res.status(404).json({ error: 'Задача не найдена' });
  res.status(204).end();
});

module.exports = router;
