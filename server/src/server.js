// Точка входа: Express-сервер с авторизацией и REST API задач
const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());          // разрешаем запросы с фронтенда (Vercel/Netlify)
app.use(express.json());  // разбор JSON в теле запроса

app.use('/api', authRouter);        // /api/register, /api/login
app.use('/api/tasks', tasksRouter); // задачи текущего пользователя

app.get('/', (req, res) => res.json({ message: 'Tasks API работает' }));

app.use((req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
