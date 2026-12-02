import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskCard from './TaskCard.jsx';

const task = {
  _id: 'task-1',
  title: 'Design the dashboard',
  description: 'Create the layout for the project board',
  status: 'todo',
  priority: 'high',
  dueDate: '2026-12-15T00:00:00.000Z',
  assignee: 'Ali',
};

describe('TaskCard', () => {
  test('renders the task title, description, priority and assignee', () => {
    render(<TaskCard task={task} onStatusChange={() => {}} onEdit={() => {}} onDelete={() => {}} />);

    expect(screen.getByText('Design the dashboard')).toBeInTheDocument();
    expect(screen.getByText('Create the layout for the project board')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
    expect(screen.getByText(/Assignee: Ali/)).toBeInTheDocument();
  });

  test('calls onStatusChange when the status is changed', async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();
    render(<TaskCard task={task} onStatusChange={onStatusChange} onEdit={() => {}} onDelete={() => {}} />);

    await user.selectOptions(screen.getByLabelText('Change status'), 'done');

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith(task, 'done');
  });

  test('calls onDelete when the delete button is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TaskCard task={task} onStatusChange={() => {}} onEdit={() => {}} onDelete={onDelete} />);

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(task);
  });
});
