import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import Note from '../src/models/Note.js';

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Note.deleteMany({});
});

const missingId = '64b7f0f2a1b2c3d4e5f60789';

describe('CRUD', () => {
  it('creates a note with defaults (201)', async () => {
    const res = await request(app).post('/api/notes').send({ title: '  Buy milk  ' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ title: 'Buy milk', status: 'pending', priority: 'medium' });
  });

  it('ignores fields that are not part of the schema', async () => {
    const res = await request(app).post('/api/notes').send({ title: 'a', _id: missingId, admin: true });
    expect(res.status).toBe(201);
    expect(res.body.data._id).not.toBe(missingId);
    expect(res.body.data.admin).toBeUndefined();
  });

  it('reads one note, and returns 404 for a missing one', async () => {
    const { body } = await request(app).post('/api/notes').send({ title: 'Read me' });
    expect((await request(app).get(`/api/notes/${body.data._id}`)).status).toBe(200);
    expect((await request(app).get(`/api/notes/${missingId}`)).status).toBe(404);
  });

  it('updates a note, rejects an empty body, and 404s on a missing note', async () => {
    const { body } = await request(app).post('/api/notes').send({ title: 'Old' });
    const ok = await request(app).patch(`/api/notes/${body.data._id}`).send({ title: 'New', status: 'completed' });
    expect(ok.status).toBe(200);
    expect(ok.body.data).toMatchObject({ title: 'New', status: 'completed' });

    expect((await request(app).patch(`/api/notes/${body.data._id}`).send({})).status).toBe(400);
    expect((await request(app).patch(`/api/notes/${missingId}`).send({ title: 'x' })).status).toBe(404);
  });

  it('deletes a note, then 404s', async () => {
    const { body } = await request(app).post('/api/notes').send({ title: 'Bye' });
    expect((await request(app).delete(`/api/notes/${body.data._id}`)).status).toBe(200);
    expect((await request(app).delete(`/api/notes/${body.data._id}`)).status).toBe(404);
  });
});

describe('List: filter, sort, paginate, search', () => {
  beforeEach(async () => {
    await Note.create([
      { title: 'Alpha', status: 'pending', priority: 'high' },
      { title: 'Bravo', status: 'completed', priority: 'low', content: 'cost is $5 (approx.)' },
      { title: 'Charlie', status: 'pending', priority: 'low' },
      { title: 'Delta', status: 'in-progress', priority: 'medium' },
      { title: 'Echo', status: 'pending', priority: 'medium' }
    ]);
  });

  it('filters by status and priority', async () => {
    const res = await request(app).get('/api/notes?status=pending&priority=low');
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].title).toBe('Charlie');
  });

  it('sorts ascending and descending', async () => {
    const asc = await request(app).get('/api/notes?sort=title');
    expect(asc.body.data.map((n) => n.title)).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
    const desc = await request(app).get('/api/notes?sort=-title');
    expect(desc.body.data[0].title).toBe('Echo');
  });

  it('paginates with page and limit', async () => {
    const res = await request(app).get('/api/notes?sort=title&page=2&limit=2');
    expect(res.body).toMatchObject({ count: 2, total: 5, page: 2, limit: 2, totalPages: 3 });
    expect(res.body.data.map((n) => n.title)).toEqual(['Charlie', 'Delta']);
  });

  it('searches text and treats regex characters literally', async () => {
    const hit = await request(app).get('/api/notes?search=' + encodeURIComponent('$5 (approx.)'));
    expect(hit.status).toBe(200);
    expect(hit.body.total).toBe(1);
    const wildcard = await request(app).get('/api/notes?search=' + encodeURIComponent('.*'));
    expect(wildcard.body.total).toBe(0);
  });
});
