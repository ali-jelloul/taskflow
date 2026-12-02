import { useEffect, useState } from 'react';
import { api } from '../api.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskCard from '../components/TaskCard.jsx';

const COLUMNS = [
  { key: 'todo', label: 'To do' },
  { key: 'in-progress', label: 'In progress' },
  { key: 'done', label: 'Done' },
];

export default function ProjectBoard({ project, onBack }) {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const data = await api.listTasks(project._id);
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project._id]);

  async function handleCreate(values) {
    try {
      const { task } = await api.createTask(project._id, values);
      setTasks((prev) => [task, ...prev]);
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdate(values) {
    try {
      const { task } = await api.updateTask(editing._id, values);
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
      setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(task, status) {
    try {
      const { task: updated } = await api.updateTask(task._id, { status });
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete the task "${task.title}"?`)) return;
    try {
      await api.deleteTask(task._id);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <button type="button" className="link-btn" onClick={onBack}>
        ← Back to projects
      </button>
      <h2>{project.name}</h2>
      {project.description && <p className="muted">{project.description}</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {showForm ? (
        <div className="form-card">
          <h3>New task</h3>
          <TaskForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </div>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
          + New task
        </button>
      )}

      {editing && (
        <div className="form-card">
          <h3>Edit task</h3>
          <TaskForm
            initial={{
              title: editing.title,
              description: editing.description || '',
              status: editing.status,
              priority: editing.priority,
              dueDate: editing.dueDate ? editing.dueDate.slice(0, 10) : '',
              assignee: editing.assignee || '',
            }}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {loading ? (
        <p className="muted">Loading tasks…</p>
      ) : (
        <div className="board">
          {COLUMNS.map((column) => (
            <div key={column.key} className="board-column">
              <h3>
                {column.label} ({tasks.filter((t) => t.status === column.key).length})
              </h3>
              {tasks
                .filter((t) => t.status === column.key)
                .map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onStatusChange={handleStatusChange}
                    onEdit={setEditing}
                    onDelete={handleDelete}
                  />
                ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
