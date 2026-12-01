import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { z } from 'zod';
import type { McpConnection, McpScope } from '../../shared/types';
import type { AppEnv, Ctx, UserRow } from '../env';
import { rateLimit } from '../lib/guard';
import { fail, readBody } from '../lib/http';
import { loginOptions, verifyLogin } from '../lib/login';
import { currentUser, requireUser } from '../lib/session';
import { canonicalCode, clientIp, DAY, groupCode, now, parseJson, randomId, randomToken, sha256Hex } from '../lib/util';
import { domains, transfers } from './domains';

const APPROVAL_WINDOW = 10 * 60_000;
const GRANT_TTL = 30 * DAY;
const TOKEN = /^Bearer (dotlo_mcp_[A-Za-z0-9_-]{43})$/;
const codeInput = z.object({ code: z.string().max(32).transform(canonicalCode).pipe(z.string().length(12)) });

export const mcp = new Hono<AppEnv>();

// Only these paths accept native writes. Each handler is independent of the browser cookie.
export function isMcpWrite(path: string, method: string) {
  if (path === '/api/mcp/device') return method === 'POST' || method === 'DELETE';
  return /^\/api\/mcp\/(domains|transfers)(\/|$)/.test(path);
}

async function tokenHash(c: Ctx) {
  const token = TOKEN.exec(c.req.header('authorization') ?? '')?.[1];
  if (!token) fail(401, 'mcp_unauthorized');
  return sha256Hex(token);
}

mcp.post('/device', async (c) => {
  const { scope } = await readBody(c, z.object({ scope: z.enum(['read', 'manage']) }));
  await rateLimit(c.env.DB, 'mcp-start:' + clientIp(c), 15, 60_000);
  const token = 'dotlo_mcp_' + randomToken();
  const code = randomId(8).slice(0, 12);
  const [hash, codeHash] = await Promise.all([sha256Hex(token), sha256Hex(code)]);
  await c.env.DB.prepare('INSERT INTO mcp_authorizations (id, token_hash, code_hash, scope, expires_at) VALUES (?, ?, ?, ?, ?)')
    .bind(randomId(16), hash, codeHash, scope, now() + APPROVAL_WINDOW).run();
  return c.json({ token, code: groupCode(code).toUpperCase(), expiresIn: APPROVAL_WINDOW / 1000, interval: 3 }, 201);
});

mcp.get('/device', async (c) => {
  const hash = await tokenHash(c);
  const row = await c.env.DB.prepare(
    'SELECT a.approved_at, a.expires_at, a.scope, u.username FROM mcp_authorizations a LEFT JOIN users u ON u.id = a.user_id WHERE a.token_hash = ? AND a.expires_at > ? AND (a.user_id IS NULL OR u.status = ?)',
  ).bind(hash, now(), 'active').first<{ approved_at: number | null; expires_at: number; scope: McpScope; username: string | null }>();
  if (!row) fail(401, 'mcp_unauthorized');
  return row.approved_at === null
    ? c.json({ status: 'pending' })
    : c.json({ status: 'approved', expiresAt: row.expires_at, scope: row.scope, username: row.username });
});

mcp.delete('/device', async (c) => {
  await c.env.DB.prepare('DELETE FROM mcp_authorizations WHERE token_hash = ?').bind(await tokenHash(c)).run();
  return c.json({ ok: true });
});

async function pendingApproval(c: Ctx) {
  await rateLimit(c.env.DB, 'mcp-code:' + clientIp(c), 15, 60_000);
  const { code } = await readBody(c, codeInput);
  const row = await c.env.DB.prepare('SELECT id, scope FROM mcp_authorizations WHERE code_hash = ? AND expires_at > ?')
    .bind(await sha256Hex(code), now()).first<{ id: string; scope: McpScope }>();
  if (!row) fail(400, 'mcp_code_expired');
  return row;
}

mcp.post('/approve/preview', async (c) => c.json({ scope: (await pendingApproval(c)).scope }));
mcp.post('/approve/options', async (c) => loginOptions(c, 'mcp-login', (await pendingApproval(c)).id));
mcp.post('/approve/verify', async (c) => {
  const { user, credentialId, challenge } = await verifyLogin(c, 'mcp-login');
  const { authorizationId } = parseJson<{ authorizationId?: string }>(challenge.data, {});
  if (!authorizationId) fail(400, 'mcp_code_expired');
  const t = now();
  const row = await c.env.DB.prepare(
    `UPDATE mcp_authorizations SET code_hash = NULL, user_id = ?, credential_id = ?, approved_at = ?, expires_at = ?
     WHERE id = ? AND code_hash IS NOT NULL AND expires_at > ?
       AND EXISTS (SELECT 1 FROM credentials WHERE id = ? AND user_id = ?)
       AND EXISTS (SELECT 1 FROM users WHERE id = ? AND status = 'active')
     RETURNING id`,
  ).bind(user.id, credentialId, t, t + GRANT_TTL, authorizationId, t, credentialId, user.id, user.id).first();
  if (!row) fail(400, 'mcp_code_expired');
  return c.json({ username: user.username });
});

mcp.get('/connections', requireUser, async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT id, scope, approved_at AS approvedAt, expires_at AS expiresAt FROM mcp_authorizations WHERE user_id = ? AND expires_at > ? ORDER BY approved_at DESC',
  ).bind(currentUser(c).id, now()).all<McpConnection>();
  return c.json(results);
});

mcp.delete('/connections/:id', requireUser, async (c) => {
  await c.env.DB.prepare('DELETE FROM mcp_authorizations WHERE id = ? AND user_id = ?')
    .bind(c.req.param('id'), currentUser(c).id).run();
  return c.json({ ok: true });
});

const requireMcp = createMiddleware<AppEnv>(async (c, next) => {
  const row = await c.env.DB.prepare(
    `SELECT u.*, a.scope AS mcp_scope
     FROM mcp_authorizations a JOIN users u ON u.id = a.user_id
     WHERE a.token_hash = ? AND a.expires_at > ? AND u.status = 'active'`,
  ).bind(await tokenHash(c), now()).first<UserRow & { mcp_scope: McpScope }>();
  if (!row) fail(401, 'mcp_unauthorized');
  const { mcp_scope, ...user } = row;
  if (mcp_scope === 'read' && !['GET', 'HEAD'].includes(c.req.method)) fail(403, 'mcp_read_only');
  c.set('user', user);
  c.set('mcpScope', mcp_scope);
  await next();
});

const mcpDomains = new Hono<AppEnv>().use('*', requireMcp).route('/', domains);
const mcpTransfers = new Hono<AppEnv>().use('*', requireMcp).route('/', transfers);
mcp.route('/domains', mcpDomains);
mcp.route('/transfers', mcpTransfers);
