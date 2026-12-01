import { generateAuthenticationOptions, verifyAuthenticationResponse, type AuthenticationResponseJSON } from '@simplewebauthn/server';
import type { Ctx, UserRow } from '../env';
import { challengeRp, transportsOf, verificationBody, type CredentialRow } from './credentials';
import { rateLimit } from './guard';
import { fail, readBody } from './http';
import { clientIp, now } from './util';
import { putChallenge, rpInfo, takeChallenge } from './webauthn';

type LoginKind = 'login' | 'mcp-login';

export async function loginOptions(c: Ctx, kind: LoginKind, authorizationId?: string) {
  const { DB } = c.env;
  await rateLimit(DB, 'login-options:' + clientIp(c), 40, 60_000);
  const rp = rpInfo(c);
  const options = await generateAuthenticationOptions({ rpID: rp.rpID, userVerification: 'required' });
  const challengeId = await putChallenge(DB, kind, options.challenge, null, { origin: rp.origin, rpID: rp.rpID, authorizationId });
  return c.json({ challengeId, options });
}

export async function verifyLogin(c: Ctx, kind: LoginKind) {
  const { DB } = c.env;
  await rateLimit(DB, 'login-verify:' + clientIp(c), 40, 60_000);
  const body = await readBody(c, verificationBody);
  const challenge = await takeChallenge(DB, body.challengeId, kind);
  const expected = challengeRp(c, challenge);
  const row = await DB.prepare('SELECT * FROM credentials WHERE id = ?').bind(body.response.id).first<CredentialRow>();
  if (!row) fail(400, 'passkey_unknown');
  const user = await DB.prepare('SELECT * FROM users WHERE id = ?').bind(row.user_id).first<UserRow>();
  if (!user) fail(400, 'passkey_unknown');
  const response = body.response as unknown as AuthenticationResponseJSON;
  const handle = response.response?.userHandle;
  if (handle && handle !== btoa(user.id).replace(/=+$/, '')) fail(400, 'passkey_failed');
  const result = await verifyAuthenticationResponse({
    response, ...expected, requireUserVerification: true,
    credential: { id: row.id, publicKey: Uint8Array.from(atob(row.public_key), (v) => v.charCodeAt(0)), counter: row.counter, transports: transportsOf(row) },
  }).catch(() => fail(400, 'passkey_failed'));
  if (!result.verified) fail(400, 'passkey_failed');
  if (user.status === 'banned') fail(403, 'banned', { reason: user.ban_reason ?? '' });
  const info = result.authenticationInfo;
  const t = now();
  const saved = await DB.prepare(
    'UPDATE credentials SET counter = ?, backed_up = ?, last_used_at = ? WHERE id = ? AND counter = ? AND EXISTS (SELECT 1 FROM users WHERE id = ? AND status = ?)',
  ).bind(info.newCounter, +info.credentialBackedUp, t, row.id, row.counter, user.id, 'active').run();
  if (!saved.meta.changes) fail(400, 'passkey_failed');
  if (kind === 'login') await DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(t, user.id).run();
  return { user, credentialId: row.id, challenge };
}
