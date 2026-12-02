import { useEffect, useState } from 'react';
import { api, setToken } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProjectBoard from './pages/ProjectBoard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [currentProject, setCurrentProject] = useState(null);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    async function restoreSession() {
      if (!localStorage.getItem('taskflow_token')) {
        setChecking(false);
        return;
      }
      try {
        const { user: me } = await api.getMe();
        setUser(me);
      } catch {
        setToken(null);
      } finally {
        setChecking(false);
      }
    }
    restoreSession();
  }, []);

  async function handleAuth(mode, { name, email, password }) {
    setAuthError('');
    const data = mode === 'login' ? await api.login(email, password) : await api.register(name, email, password);
    setToken(data.token);
    setUser(data.user);
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setCurrentProject(null);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>TaskFlow</h1>
        {user && (
          <div className="header-user">
            <span>{user.name}</span>
            <button type="button" className="btn btn-small" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>

      <main className="app-main">
        {checking ? (
          <p className="muted">Loading…</p>
        ) : !user ? (
          <>
            <p className="hero">
              Organize your projects, track your tasks, and see your work move from to-do to done.
            </p>
            {authError && (
              <p className="error" role="alert">
                {authError}
              </p>
            )}
            <AuthForm onAuth={handleAuth} />
          </>
        ) : currentProject ? (
          <ProjectBoard project={currentProject} onBack={() => setCurrentProject(null)} />
        ) : (
          <Dashboard onOpenProject={setCurrentProject} />
        )}
      </main>

      <footer className="app-footer">
        <span>TaskFlow — a personal portfolio project. Built with React, Node.js, Express and MongoDB.</span>
      </footer>
    </div>
  );
}
