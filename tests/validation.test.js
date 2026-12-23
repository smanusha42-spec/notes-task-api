import request from 'supertest';
import app from '../src/app.js';

// These tests never reach the database: every request is rejected earlier.
describe('Health and routing', () => {
  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
 
  it('unknown route returns 404 in the standard error shape', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false });
  });
});
// These tests never reach the database: every request is rejected earlier.
describe('Input validation (no database needed)', () => {
  it('POST without title returns 400', async () => {
    const res = await request(app).post('/api/notes').send({ content: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors[0].field).toBe('title');
  });

  it('POST with invalid status returns 400', async () => {
    const res = await request(app).post('/api/notes').send({ title: 'a', status: 'done' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('status');
  });

  it('POST with malformed JSON returns 400', async () => {
    const res = await request(app).post('/api/notes').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/malformed json/i);
  });

  it.each([
    ['get', 'GET'],
    ['patch', 'PATCH'],
    ['delete', 'DELETE']
  ])('%s with an invalid ID returns 400', async (method) => {
    const res = await request(app)[method]('/api/notes/not-an-id').send({ title: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('id');
  });

  it.each([
    ['status=bogus'],
    ['priority=urgent'],
    ['sort=password'],
    ['page=0'],
    ['limit=1000'],
    ['limit=abc']
  ])('GET list with bad query "%s" returns 400', async (qs) => {
    const res = await request(app).get(`/api/notes?${qs}`);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
