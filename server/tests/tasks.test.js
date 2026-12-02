import request from 'supertest';
import { createApp } from '../src/app.js';
import { startTestDb, stopTestDb, clearTestDb } from './db.js';

const app = createApp();

async function registerAndLogin(email = 'ali@example.com') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Ali', email, password: 'secret123' });
  return res.body.token;
}

async function createProject(token, name = 'Website Redesign') {
  const res = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({ name, description: 'Redesign the marketing website' });
  return res.body.project;
}

beforeAll(async () => {
  await startTestDb();
});

afterAll(async () => {
  await stopTestDb();
});

beforeEach(async () => {
  await clearTestDb();
});

describe('Tasks', () => {
  test('creates a task inside a project', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Design the homepage', priority: 'high', status: 'todo' });

    expect(res.status).toBe(201);
    expect(res.body.task.title).toBe('Design the homepage');
    expect(res.body.task.priority).toBe('high');
    expect(res.body.task.status).toBe('todo');
    expect(res.body.task.project).toBe(project._id);
  });

  test('lists tasks of a project', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);

    await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'First task' });
    await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Second task' });

    const res = await request(app)
      .get(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(2);
  });

  test('updates a task status', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Write the API docs' });

    const res = await request(app)
      .put(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in-progress' });

    expect(res.status).toBe(200);
    expect(res.body.task.status).toBe('in-progress');
  });

  test('deletes a task', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);
    const created = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Temporary task' });

    const del = await request(app)
      .delete(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);

    const get = await request(app)
      .get(`/api/tasks/${created.body.task._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(get.status).toBe(404);
  });

  test('rejects creating a task without a title', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'No title here' });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('title');
  });

  test('rejects an invalid task status', async () => {
    const token = await registerAndLogin();
    const project = await createProject(token);

    const res = await request(app)
      .post(`/api/projects/${project._id}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Bad status', status: 'almost-done' });

    expect(res.status).toBe(400);
  });

  test('does not let a user see another user project tasks', async () => {
    const tokenA = await registerAndLogin('a@example.com');
    const tokenB = await registerAndLogin('b@example.com');
    const projectA = await createProject(tokenA, 'Private project');

    const res = await request(app)
      .get(`/api/projects/${projectA._id}/tasks`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
  });

  test('projects are owner-only: list shows only my projects', async () => {
    const tokenA = await registerAndLogin('a@example.com');
    const tokenB = await registerAndLogin('b@example.com');
    await createProject(tokenA, 'My project');

    const res = await request(app).get('/api/projects').set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(200);
    expect(res.body.projects).toHaveLength(0);
  });
});
