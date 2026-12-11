// Подключение к SQLite (встроенный модуль node:sqlite) и схема таблиц.
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'tasks.db');
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON');

// Пользователи: имя уникально, пароль хранится только в виде хеша
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT    NOT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// Задачи: каждая принадлежит одному пользователю
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    completed  INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

const toTask = (row) => row && {
  id: Number(row.id),
  title: row.title,
  completed: Number(row.completed) === 1,
  createdAt: row.created_at,
};

module.exports = { db, toTask };
