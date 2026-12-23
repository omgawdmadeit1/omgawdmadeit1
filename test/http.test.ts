import { createServer } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createHttpApp } from '../src/http/app.js';

const hasDatabase = Boolean(process.env.DATABASE_URL);

describe('MCP HTTP routes', () => {
  const app = createHttpApp();
  const server = createServer(app);
  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Failed to bind test server');
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('lists MCP tools', async () => {
    const response = await fetch(`${baseUrl}/mcp/tools`);
    expect(response.status).toBe(200);
    const tools = (await response.json()) as Array<{ name: string }>;
    expect(tools.some((tool) => tool.name === 'search_skills')).toBe(true);
  });

  it('returns 404 for unknown tools', async () => {
    const response = await fetch(`${baseUrl}/mcp/invoke/not_a_tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    });
    expect(response.status).toBe(404);
  });

  it.skipIf(!hasDatabase)('reports health against Postgres', async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ ok: true, db: 'up' });
  });

  it.skipIf(!hasDatabase)('invokes search_skills', async () => {
    const response = await fetch(`${baseUrl}/mcp/invoke/search_skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    });
    expect(response.status).toBe(200);
    const payload = (await response.json()) as { result?: { skills?: unknown[] } };
    expect(Array.isArray(payload.result?.skills)).toBe(true);
  });
});
