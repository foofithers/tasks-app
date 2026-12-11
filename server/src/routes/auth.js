// Регистрация и вход: POST /api/register, POST /api/login
const express = require('express');
const crypto = require('crypto');
const { db } = require('../db');

const router = express.Router();

// Хеширование пароля встроенным алгоритмом scrypt с солью
const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const checkPassword = (password, stored) => {
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
};

const validate = (body) => {
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (username.length < 3 || username.length > 30) return { error: 'Имя должно быть от 3 до 30 символов' };
  if (password.length < 4) return { error: 'Пароль должен быть не короче 4 символов' };
  return { username, password };
};

// POST /api/register — создать пользователя
router.post('/register', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json({ error: v.error });
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(v.username);
  if (exists) return res.status(409).json({ error: 'Пользователь с таким именем уже существует' });
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(v.username, hashPassword(v.password));
  res.status(201).json({ username: v.username });
});

// POST /api/login — проверить имя и пароль
router.post('/login', (req, res) => {
  const v = validate(req.body);
  if (v.error) return res.status(400).json({ error: v.error });
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(v.username);
  if (!user || !checkPassword(v.password, user.password_hash)) {
    return res.status(401).json({ error: 'Неверное имя пользователя или пароль' });
  }
  res.json({ username: user.username });
});

module.exports = router;
