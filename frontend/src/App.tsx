import { FormEvent, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  login,
  Priority,
  register,
  suggestPriority,
  TaskItem,
  updateTask,
  UserProfile,
} from './api';

export function App() {
  const [token, setToken] = useState<string>(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState<UserProfile | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  });

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [aiReason, setAiReason] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [taskError, setTaskError] = useState('');

  useEffect(() => {
    if (!token) {
      setTasks([]);
      return;
    }

    fetchTasks(token)
      .then(setTasks)
      .catch((error: Error) => setTaskError(error.message));
  }, [token]);

  async function handleAuthSubmit(event: FormEvent) {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const result =
        authMode === 'login'
          ? await login(email, password)
          : await register(name, email, password);
      localStorage.setItem('token', result.access_token);
      localStorage.setItem('user', JSON.stringify(result.user));
      setToken(result.access_token);
      setUser(result.user);
    } catch (error) {
      setAuthError((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setAiReason('');
  }

  async function handleSuggestPriority() {
    if (!token) return;
    setTaskError('');
    setAiLoading(true);
    try {
      const suggestion = await suggestPriority(token, {
        title,
        description: description || undefined,
      });
      setPriority(suggestion.priority);
      setAiReason(suggestion.reason);
    } catch (error) {
      setTaskError((error as Error).message);
    } finally {
      setAiLoading(false);
    }
  }

  async function handleCreateTask(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setTaskError('');
    try {
      const created = await createTask(token, {
        title,
        description: description || undefined,
        priority,
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setAiReason('');
    } catch (error) {
      setTaskError((error as Error).message);
    }
  }

  async function handleToggleTask(task: TaskItem) {
    if (!token) return;
    try {
      const updated = await updateTask(token, task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((item) => (item.id === task.id ? updated : item)));
    } catch (error) {
      setTaskError((error as Error).message);
    }
  }

  async function handleDeleteTask(id: number) {
    if (!token) return;
    try {
      await deleteTask(token, id);
      setTasks((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      setTaskError((error as Error).message);
    }
  }

  if (!token) {
    return (
      <main className="container auth-container">
        <section className="card">
          <h1>Task Manager</h1>
          <p className="subtitle">
            {authMode === 'login' ? 'Masuk ke akun untuk mengelola task' : 'Daftar akun baru'}
          </p>

          <form onSubmit={handleAuthSubmit} className="stack">
            {authMode === 'register' && (
              <label className="field">
                <span>Nama</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </label>

            {authError && <p className="error">{authError}</p>}

            <button type="submit" className="btn-primary" disabled={authLoading}>
              {authLoading ? 'Memproses...' : authMode === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>

          <div className="auth-switch">
            {authMode === 'login' ? (
              <button
                type="button"
                className="btn-link"
                onClick={() => setAuthMode('register')}
              >
                Belum punya akun? Daftar
              </button>
            ) : (
              <button
                type="button"
                className="btn-link"
                onClick={() => setAuthMode('login')}
              >
                Sudah punya akun? Masuk
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="topbar">
        <div>
          <h1>Daftar Task</h1>
          <p className="subtitle">{user ? `${user.name} (${user.email})` : 'Pengguna aktif'}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Keluar
        </button>
      </header>

      <section className="card">
        <h2>Tambah Task Baru</h2>
        <form onSubmit={handleCreateTask} className="stack">
          <label className="field">
            <span>Judul Task</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Submit laporan praktikum"
              required
              minLength={3}
              maxLength={200}
            />
          </label>

          <label className="field">
            <span>Deskripsi (opsional)</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Detail atau tenggat waktu task"
            />
          </label>

          <div className="row">
            <label className="field grow">
              <span>Prioritas</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </label>

            <button
              type="button"
              className="btn-secondary align-end"
              onClick={handleSuggestPriority}
              disabled={aiLoading || title.trim().length < 3}
            >
              {aiLoading ? 'Menganalisis...' : 'Saran Prioritas AI'}
            </button>
          </div>

          {aiReason && (
            <p className="ai-note">
              Saran AI ({priority}): {aiReason}
            </p>
          )}
          {taskError && <p className="error">{taskError}</p>}

          <button type="submit" className="btn-primary">
            Simpan Task
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Task Tersimpan ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <p className="subtitle">Belum ada task.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={task.completed ? 'task-item done' : 'task-item'}>
                <div className="task-main">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task)}
                  />
                  <div>
                    <div className="task-title">
                      <strong>{task.title}</strong>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    </div>
                    {task.description && <p className="task-desc">{task.description}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDeleteTask(task.id)}
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
