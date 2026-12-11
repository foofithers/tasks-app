import { useEffect, useState } from 'react';
import { api } from './api.js';
import AuthForm from './AuthForm.jsx';

const STORAGE_KEY = 'tasks-user';

export default function App() {
  // Имя вошедшего пользователя хранится в localStorage браузера
  const [user, setUser] = useState(() => localStorage.getItem(STORAGE_KEY));

  const handleLogin = (username) => {
    localStorage.setItem(STORAGE_KEY, username);
    setUser(username);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <div className="page">
      {user ? <TaskList user={user} onLogout={handleLogout} /> : <AuthForm onLogin={handleLogin} />}
    </div>
  );
}

function TaskList({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getTasks(user)
      .then(setTasks)
      .catch((e) => {
        setError(e.message);
        // Пользователь удалён на сервере (например, после перезапуска) — выходим
        if (e.message.includes('войдите заново')) onLogout();
      })
      .finally(() => setLoading(false));
  }, [user]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await api.addTask(user, title);
      setTasks((list) => [...list, task]);
      setTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTask = async (task) => {
    try {
      const updated = await api.toggleTask(user, task.id, !task.completed);
      setTasks((list) => list.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.deleteTask(user, id);
      setTasks((list) => list.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const done = tasks.filter((t) => t.completed).length;

  return (
    <div className="card">
      <header className="header">
        <div>
          <h1>Мои задачи</h1>
          <p className="muted">Вы вошли как <b>{user}</b></p>
        </div>
        <button className="btn btn-ghost" onClick={onLogout}>Выйти</button>
      </header>

      <form className="add-form" onSubmit={addTask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая задача…"
          maxLength={200}
        />
        <button className="btn" type="submit" disabled={!title.trim()}>Добавить</button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="muted center">Загрузка… (бесплатный сервер может просыпаться до минуты)</p>
      ) : tasks.length === 0 ? (
        <p className="muted center">Задач пока нет. Добавьте первую!</p>
      ) : (
        <>
          <ul className="list">
            {tasks.map((task) => (
              <li key={task.id} className={task.completed ? 'item done' : 'item'}>
                <label>
                  <input type="checkbox" checked={task.completed} onChange={() => toggleTask(task)} />
                  <span>{task.title}</span>
                </label>
                <button className="icon-btn" onClick={() => deleteTask(task.id)} title="Удалить">✕</button>
              </li>
            ))}
          </ul>
          <p className="muted small">Выполнено {done} из {tasks.length}</p>
        </>
      )}
    </div>
  );
}
