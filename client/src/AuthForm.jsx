import { useState } from 'react';
import { api } from './api.js';

// Форма входа и регистрации (переключается вкладками)
export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = mode === 'login'
        ? await api.login(username, password)
        : await api.register(username, password);
      onLogin(data.username);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Сервер недоступен. Проверьте, что он запущен.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card auth">
      <h1>Мои задачи</h1>
      <div className="tabs">
        <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => { setMode('login'); setError(''); }}>Вход</button>
        <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => { setMode('register'); setError(''); }}>Регистрация</button>
      </div>
      <form onSubmit={submit} className="auth-form">
        <label>
          Имя пользователя
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required minLength={3} maxLength={30} />
        </label>
        <label>
          Пароль
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={4} />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
}
