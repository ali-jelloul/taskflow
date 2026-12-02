import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from './TaskForm.jsx';

describe('TaskForm', () => {
  test('shows an error and does not submit when the title is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Title is required.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits the entered values when the title is provided', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText('What needs to be done?'), 'Write unit tests');
    await user.selectOptions(screen.getByLabelText('Priority'), 'high');
    await user.click(screen.getByRole('button', { name: 'Add task' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Write unit tests', priority: 'high', status: 'todo' })
    );
  });

  test('pre-fills the form when editing an existing task', () => {
    render(
      <TaskForm
        initial={{ title: 'Fix the login bug', description: 'Token expires too fast', status: 'in-progress', priority: 'high', dueDate: '', assignee: 'Ali' }}
        submitLabel="Save changes"
        onSubmit={() => {}}
      />
    );

    expect(screen.getByDisplayValue('Fix the login bug')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Token expires too fast')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });
});
