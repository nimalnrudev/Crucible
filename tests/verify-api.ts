import assert from 'node:assert/strict';
import {
  authenticateUser,
  changeUserPassword,
  completePasswordReset,
  consumeOAuthState,
  createDemoSession,
  createOAuthState,
  createPasswordResetRequest,
  deleteSession,
  getCertificateBySlug,
  getUserIdFromSession,
  getUserProfile,
  recordItemPass,
  registerUser,
  resetUserProgress,
  signInOrLinkOAuth,
  unlinkOAuthAccount,
} from '../server/db.ts';
import { buildAuthorizeUrl, generatePkcePair, getOAuthProviderStatuses } from '../server/oauth.ts';

function main() {
  console.log('Running Crucible Auth, OAuth Linking, Password Reset & Isolation integration tests...');

  const unique = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const emailA = `qa-user-${unique}@example.edu`;
  const handleA = `qa-${unique}`;

  // 1. Register a fresh user -> starts at 0 XP & empty progress
  const reg = registerUser({
    fullName: 'QA Learner',
    handle: handleA,
    email: emailA,
    password: 'password123',
  });
  assert.ok(!('error' in reg), `Expected signup success, got ${JSON.stringify(reg)}`);
  assert.equal(reg.profile.xp, 0);
  assert.equal(Object.keys(reg.profile.progress).length, 0);
  assert.equal(getUserIdFromSession(reg.token), reg.profile.learner.id);

  // 2. Reject duplicate email & bad password login
  const dup = registerUser({
    fullName: 'Dup User',
    handle: `${handleA}-2`,
    email: emailA,
    password: 'password123',
  });
  assert.ok('error' in dup, 'Expected duplicate email rejection');

  const badLogin = authenticateUser({ identifier: emailA, password: 'wrong-password' });
  assert.ok('error' in badLogin, 'Expected bad password rejection');

  // 3. Link Google + GitHub + Apple OAuth accounts and sign in via linked email
  const linkGoogle = signInOrLinkOAuth({
    provider: 'google',
    providerUserId: `g-${unique}`,
    email: emailA,
    displayName: 'QA Learner Google',
    linkToUserId: reg.profile.learner.id,
  });
  assert.ok(!('error' in linkGoogle));
  assert.equal(linkGoogle.profile.learner.linkedProviders?.length, 1);

  const oauthGitHub = signInOrLinkOAuth({
    provider: 'github',
    providerUserId: `gh-${unique}`,
    email: emailA, // matches existing user email!
    displayName: 'QA GitHub',
    preferredHandle: 'qagh',
  });
  assert.ok(!('error' in oauthGitHub));
  assert.equal(oauthGitHub.profile.learner.id, reg.profile.learner.id, 'Same verified email links cleanly');
  assert.equal(oauthGitHub.profile.learner.linkedProviders?.length, 2);

  // Brand-new Apple OAuth-only user (no password yet)
  const appleEmail = `apple-${unique}@icloud.com`;
  const appleSignup = signInOrLinkOAuth({
    provider: 'apple',
    providerUserId: `ap-${unique}`,
    email: appleEmail,
    displayName: 'Apple Learner',
    preferredHandle: 'apple-learner',
  });
  assert.ok(!('error' in appleSignup));
  assert.equal(appleSignup.profile.learner.hasPassword, false);

  // Unlinking only login method must fail safely
  const blockedUnlink = unlinkOAuthAccount(appleSignup.profile.learner.id, 'apple');
  assert.ok('error' in blockedUnlink, 'Cannot unlink sole sign-in method');

  // Setting password unlocks unlinking safely
  const setPw = changeUserPassword(appleSignup.profile.learner.id, '', 'newpass456');
  assert.ok(!('error' in setPw));
  assert.equal(setPw.profile.learner.hasPassword, true);
  const cleanUnlink = unlinkOAuthAccount(appleSignup.profile.learner.id, 'apple');
  assert.ok(!('error' in cleanUnlink));
  assert.equal(cleanUnlink.profile.learner.linkedProviders?.length, 0);

  // 4. Per-user progress isolation + reset
  recordItemPass({ userId: reg.profile.learner.id, itemId: 'py-u1-1', xpReward: 10, scorePct: 100 });
  assert.equal(getUserProfile(reg.profile.learner.id).xp, 10);
  assert.equal(getUserProfile(appleSignup.profile.learner.id).xp, 0, 'Other user progress must remain isolated');

  const resetOut = resetUserProgress(reg.profile.learner.id);
  assert.equal(resetOut.xp, 0);
  assert.equal(Object.keys(resetOut.progress).length, 0);

  // 5. Password reset token round-trip
  const reqReset = createPasswordResetRequest(emailA);
  assert.ok(reqReset.resetToken, 'Expected generated password reset token');
  const completedReset = completePasswordReset(reqReset.resetToken!, 'updated789');
  assert.ok(!('error' in completedReset));
  const loginUpdated = authenticateUser({ identifier: handleA, password: 'updated789' });
  assert.ok(!('error' in loginUpdated), 'Expected login with new reset password');

  // 6. PKCE + OAuth state lifecycle & authorize URL generation
  const { codeVerifier, codeChallenge } = generatePkcePair();
  const state = createOAuthState({ provider: 'google', codeVerifier });
  const consumed = consumeOAuthState(state, 'google');
  assert.ok(consumed && consumed.codeVerifier === codeVerifier);
  assert.equal(consumeOAuthState(state, 'google'), null, 'OAuth state must be single-use');

  const authUrl = buildAuthorizeUrl({
    provider: 'google',
    state: 'test-state',
    codeChallenge,
    callbackUrl: 'http://localhost:5173/api/auth/oauth/google/callback',
  });
  assert.ok(authUrl.includes('accounts.google.com/o/oauth2/v2/auth'));
  assert.ok(authUrl.includes('code_challenge_method=S256'));

  const statuses = getOAuthProviderStatuses('http://localhost:5173');
  assert.deepEqual(
    statuses.map((s) => s.id),
    ['google', 'github', 'apple']
  );

  // 7. Demo user + certificate verification + session logout
  const demo = createDemoSession();
  assert.equal(demo.profile.learner.handle, 'nimal');
  if (demo.profile.certificate) {
    const verifiedCert = getCertificateBySlug(demo.profile.certificate.slug);
    assert.ok(verifiedCert && verifiedCert.recipientName === demo.profile.certificate.recipientName);
  }
  deleteSession(reg.token);
  assert.equal(getUserIdFromSession(reg.token), null);

  console.log('ALL AUTH, OAUTH, PASSWORD RESET & ISOLATION CHECKS PASSED!');
}

main();
