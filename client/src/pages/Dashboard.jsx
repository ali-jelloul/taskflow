import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Dashboard({ onOpenProject }) {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await api.listProjects();
      setProjects(data.projects);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    setError('');
    try {
      const { project } = await api.createProject(name.trim(), description.trim());
      setProjects((prev) => [project, ...prev]);
      setName('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete the project "${project.name}" and all its tasks?`)) return;
    try {
      await api.deleteProject(project._id);
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h2>Your projects</h2>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project name"
          aria-label="New project name"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          aria-label="Project description"
        />
        <button type="submit" className="btn btn-primary">
          Create project
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted">Loading projects…</p>
      ) : projects.length === 0 ? (
        <p className="muted">No projects yet. Create your first one above.</p>
      ) : (
        <ul className="project-list">
          {projects.map((project) => (
            <li key={project._id} className="project-item">
              <button type="button" className="project-open" onClick={() => onOpenProject(project)}>
                <strong>{project.name}</strong>
                {project.description && <span className="muted">{project.description}</span>}
              </button>
              <button type="button" className="btn btn-small btn-danger" onClick={() => handleDelete(project)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
