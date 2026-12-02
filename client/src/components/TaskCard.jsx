const STATUS_LABELS = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  return (
    <article className="task-card">
      <div className="task-card-head">
        <h4>{task.title}</h4>
        <span className={`priority priority-${task.priority}`}>{task.priority}</span>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      <div className="task-meta">
        {task.dueDate && (
          <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
        )}
        {task.assignee && <span>Assignee: {task.assignee}</span>}
      </div>
      <div className="task-actions">
        <label className="sr-only" htmlFor={`status-${task._id}`}>
          Change status
        </label>
        <select
          id={`status-${task._id}`}
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          aria-label="Change status"
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-small" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="btn btn-small btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </article>
  );
}
