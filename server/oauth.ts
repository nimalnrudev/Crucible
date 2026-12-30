import crypto from 'node:crypto';
import type { OAuthProviderId, OAuthProviderStatus } from '../src/types/curriculum.ts';

export interface OAuthIdentityResult {
  provider: OAuthProviderId;
  providerUserId: string;
  email: string;
  displayName: string;
  preferredHandle?: string;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = b64url(crypto.randomBytes(32));
  const codeChallenge = b64url(crypto.createHash('sha256').update(codeVerifier).digest());
  return { codeVerifier, codeChallenge };
}

export function isProviderConfigured(provider: OAuthProviderId): boolean {
  if (provider === 'google') {
    return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  }
  if (provider === 'github') {
    return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  }
  if (provider === 'apple') {
    return Boolean(
      process.env.APPLE_CLIENT_ID &&
        process.env.APPLE_TEAM_ID &&
        process.env.APPLE_KEY_ID &&
        process.env.APPLE_PRIVATE_KEY
    );
  }
  return false;
}

export function getOAuthProviderStatuses(baseUrl: string): OAuthProviderStatus[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return [
    {
      id: 'google',
      name: 'Google',
      configured: isProviderConfigured('google'),
      callbackUrl: `${cleanBase}/api/auth/oauth/google/callback`,
      requiredEnvVars: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
    },
    {
      id: 'github',
      name: 'GitHub',
      configured: isProviderConfigured('github'),
      callbackUrl: `${cleanBase}/api/auth/oauth/github/callback`,
      requiredEnvVars: ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'],
    },
    {
      id: 'apple',
      name: 'Apple',
      configured: isProviderConfigured('apple'),
      callbackUrl: `${cleanBase}/api/auth/oauth/apple/callback`,
      requiredEnvVars: ['APPLE_CLIENT_ID', 'APPLE_TEAM_ID', 'APPLE_KEY_ID', 'APPLE_PRIVATE_KEY'],
    },
  ];
}

export function buildAuthorizeUrl(params: {
  provider: OAuthProviderId;
  state: string;
  codeChallenge: string;
  callbackUrl: string;
}): string {
  const { provider, state, codeChallenge, callbackUrl } = params;

  if (provider === 'google') {
    const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID || '');
    u.searchParams.set('redirect_uri', callbackUrl);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('scope', 'openid email profile');
    u.searchParams.set('state', state);
    u.searchParams.set('code_challenge', codeChallenge);
    u.searchParams.set('code_challenge_method', 'S256');
    u.searchParams.set('prompt', 'select_account');
    return u.toString();
  }

  if (provider === 'github') {
    const u = new URL('https://github.com/login/oauth/authorize');
    u.searchParams.set('client_id', process.env.GITHUB_CLIENT_ID || '');
    u.searchParams.set('redirect_uri', callbackUrl);
    u.searchParams.set('scope', 'read:user user:email');
    u.searchParams.set('state', state);
    return u.toString();
  }

  // Apple ID Sign In (OIDC response_mode=form_post)
  const u = new URL('https://appleid.apple.com/auth/authorize');
  u.searchParams.set('client_id', process.env.APPLE_CLIENT_ID || '');
  u.searchParams.set('redirect_uri', callbackUrl);
  u.searchParams.set('response_type', 'code');
  u.searchParams.set('response_mode', 'form_post');
  u.searchParams.set('scope', 'name email');
  u.searchParams.set('state', state);
  return u.toString();
}

function signAppleClientSecret(): string {
  const header = b64url(JSON.stringify({ alg: 'ES256', kid: process.env.APPLE_KEY_ID }));
  const nowSec = Math.floor(Date.now() / 1000);
  const claims = b64url(
    JSON.stringify({
      iss: process.env.APPLE_TEAM_ID,
      iat: nowSec,
      exp: nowSec + 300,
      aud: 'https://appleid.apple.com',
      sub: process.env.APPLE_CLIENT_ID,
    })
  );
  const signingInput = `${header}.${claims}`;
  const rawKey = (process.env.APPLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  const sig = crypto.sign('sha256', Buffer.from(signingInput), {
    key: rawKey,
    dsaEncoding: 'ieee-p1363',
  });
  return `${signingInput}.${b64url(sig)}`;
}

async function verifyAppleIdToken(idToken: string): Promise<Record<string, unknown>> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Apple id_token.');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
    kid?: string;
    alg?: string;
  };
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Record<
    string,
    unknown
  >;

  const jwksRes = await fetch('https://appleid.apple.com/auth/keys');
  if (!jwksRes.ok) {
    throw new Error('Unable to fetch Apple JWKS public keys.');
  }
  const jwks = (await jwksRes.json()) as { keys: Array<Record<string, unknown>> };
  const matchKey = jwks.keys.find((k) => k.kid === header.kid);
  if (!matchKey) {
    throw new Error('Matching Apple signing key not found.');
  }

  const publicKey = crypto.createPublicKey({ key: matchKey as crypto.webcrypto.JsonWebKey, format: 'jwk' });
  const verified = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${headerB64}.${payloadB64}`),
    publicKey,
    Buffer.from(sigB64, 'base64url')
  );
  if (!verified) {
    throw new Error('Apple id_token signature verification failed.');
  }
  if (payload.aud !== process.env.APPLE_CLIENT_ID) {
    throw new Error('Apple id_token audience mismatch.');
  }
  if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) {
    throw new Error('Apple id_token expired.');
  }
  return payload;
}

export async function exchangeOAuthCallback(params: {
  provider: OAuthProviderId;
  code: string;
  codeVerifier: string;
  callbackUrl: string;
  appleUserJson?: string;
}): Promise<OAuthIdentityResult> {
  const { provider, code, codeVerifier, callbackUrl, appleUserJson } = params;

  if (provider === 'google') {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error || 'Google OAuth token exchange failed.');
    }

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userInfo = (await userRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
    };
    if (!userRes.ok || !userInfo.sub || !userInfo.email) {
      throw new Error('Failed to load Google profile information.');
    }
    return {
      provider: 'google',
      providerUserId: userInfo.sub,
      email: userInfo.email.toLowerCase(),
      displayName: userInfo.name || userInfo.email.split('@')[0],
      preferredHandle: userInfo.email.split('@')[0],
    };
  }

  if (provider === 'github') {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID || '',
        client_secret: process.env.GITHUB_CLIENT_SECRET || '',
        code,
        redirect_uri: callbackUrl,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string; error_description?: string };
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || 'GitHub OAuth token exchange failed.');
    }

    const headers = {
      Authorization: `Bearer ${tokenData.access_token}`,
      'User-Agent': 'Crucible-Python-Academy',
    };
    const userRes = await fetch('https://api.github.com/user', { headers });
    const ghUser = (await userRes.json()) as {
      id?: number;
      login?: string;
      name?: string | null;
      email?: string | null;
    };
    if (!userRes.ok || !ghUser.id) {
      throw new Error('Failed to fetch GitHub user profile.');
    }

    let email = ghUser.email || '';
    if (!email) {
      const emailsRes = await fetch('https://api.github.com/user/emails', { headers });
      if (emailsRes.ok) {
        const list = (await emailsRes.json()) as Array<{
          email: string;
          primary: boolean;
          verified: boolean;
        }>;
        const primary = list.find((e) => e.primary && e.verified) || list.find((e) => e.verified) || list[0];
        email = primary?.email || '';
      }
    }
    if (!email) {
      email = `${ghUser.login || `gh-${ghUser.id}`}@users.noreply.github.com`;
    }

    return {
      provider: 'github',
      providerUserId: String(ghUser.id),
      email: email.toLowerCase(),
      displayName: ghUser.name || ghUser.login || 'GitHub Learner',
      preferredHandle: ghUser.login,
    };
  }

  // Apple token exchange + verified id_token claims
  const clientSecret = signAppleClientSecret();
  const tokenRes = await fetch('https://appleid.apple.com/auth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.APPLE_CLIENT_ID || '',
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: callbackUrl,
    }),
  });
  const tokenData = (await tokenRes.json()) as { id_token?: string; error?: string };
  if (!tokenRes.ok || !tokenData.id_token) {
    throw new Error(tokenData.error || 'Apple OAuth token exchange failed.');
  }

  const claims = await verifyAppleIdToken(tokenData.id_token);
  const sub = String(claims.sub || '');
  const email = String(claims.email || `${sub}@privaterelay.appleid.com`).toLowerCase();
  let displayName = email.split('@')[0];
  if (appleUserJson) {
    try {
      const parsedUser = JSON.parse(appleUserJson) as {
        name?: { firstName?: string; lastName?: string };
      };
      const full = [parsedUser.name?.firstName, parsedUser.name?.lastName].filter(Boolean).join(' ').trim();
      if (full) displayName = full;
    } catch {
      // optional first-time name payload
    }
  }

  return {
    provider: 'apple',
    providerUserId: sub,
    email,
    displayName,
    preferredHandle: email.split('@')[0],
  };
}
