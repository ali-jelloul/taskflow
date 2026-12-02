import { useState } from 'react';

const EMPTY = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', assignee: '' };

export default function TaskForm({ initial = {}, submitLabel = 'Add task', onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [error, setError] = useState('');

  function set(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!values.title.trim()) {
      setError('Title is required.');
      return;
    }
    setError('');
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate || null,
      assignee: values.assignee.trim(),
    });
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          type="text"
          value={values.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="What needs to be done?"
        />
      </label>
      <label>
        Description
        <textarea
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Optional details…"
          rows={3}
        />
      </label>
      <div className="form-row">
        <label>
          Status
          <select value={values.status} onChange={(e) => set('status', e.target.value)}>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>
        <label>
          Priority
          <select value={values.priority} onChange={(e) => set('priority', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          Due date
          <input type="date" value={values.dueDate || ''} onChange={(e) => set('dueDate', e.target.value)} />
        </label>
        <label>
          Assignee
          <input
            type="text"
            value={values.assignee}
            onChange={(e) => set('assignee', e.target.value)}
            placeholder="Who is doing it?"
          />
        </label>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
