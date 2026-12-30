import type {
  CrucibleProfileState,
  OAuthProviderId,
  OAuthProviderStatus,
  ProjectFile,
  RunExecutionResult,
  VerificationCertificate,
} from '../types/curriculum.ts';
import type { SocraticResponse } from '../../server/mentor/socraticEngine.ts';

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export const api = {
  getSession(): Promise<{ authenticated: boolean; profile: CrucibleProfileState | null }> {
    return jsonFetch('/api/auth/me');
  },
  getOAuthProviders(): Promise<{ providers: OAuthProviderStatus[] }> {
    return jsonFetch('/api/auth/oauth/providers');
  },
  localOAuthSignIn(params: {
    provider: OAuthProviderId;
    email: string;
    displayName: string;
  }): Promise<{ authenticated: boolean; profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/oauth/local-callback', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  unlinkOAuth(provider: OAuthProviderId): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch(`/api/auth/oauth/${encodeURIComponent(provider)}`, {
      method: 'DELETE',
    });
  },
  register(params: {
    fullName: string;
    handle: string;
    email: string;
    password: string;
  }): Promise<{ authenticated: boolean; profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(params) });
  },
  login(params: {
    identifier: string;
    password: string;
  }): Promise<{ authenticated: boolean; profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(params) });
  },
  demoLogin(): Promise<{ authenticated: boolean; profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/demo', { method: 'POST' });
  },
  logout(): Promise<{ ok: boolean }> {
    return jsonFetch('/api/auth/logout', { method: 'POST' });
  },
  forgotPassword(identifier: string): Promise<{
    ok: boolean;
    message: string;
    devResetToken?: string;
  }> {
    return jsonFetch('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    });
  },
  resetPassword(params: {
    token: string;
    newPassword: string;
  }): Promise<{ authenticated: boolean; profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  changePassword(params: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  verifyCertificate(slug: string): Promise<{ valid: boolean; certificate: VerificationCertificate }> {
    return jsonFetch(`/api/verify/${encodeURIComponent(slug)}`);
  },
  getProfile(): Promise<CrucibleProfileState> {
    return jsonFetch('/api/profile');
  },
  patchProfile(patch: Record<string, unknown>): Promise<CrucibleProfileState> {
    return jsonFetch('/api/profile', { method: 'PATCH', body: JSON.stringify(patch) });
  },
  resetProgress(): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch('/api/profile/reset', { method: 'POST' });
  },
  getWorkspace(itemId: string, optionId?: string): Promise<{ files: ProjectFile[]; isSaved: boolean }> {
    const qs = optionId ? `?optionId=${encodeURIComponent(optionId)}` : '';
    return jsonFetch(`/api/workspace/${encodeURIComponent(itemId)}${qs}`);
  },
  saveWorkspace(itemId: string, files: ProjectFile[], optionId?: string): Promise<{ ok: boolean }> {
    return jsonFetch(`/api/workspace/${encodeURIComponent(itemId)}`, {
      method: 'PUT',
      body: JSON.stringify({ files, optionId }),
    });
  },
  executeLab(params: {
    itemId: string;
    optionId?: string;
    files: ProjectFile[];
    skipHidden?: boolean;
  }): Promise<{ execution: RunExecutionResult; profile: CrucibleProfileState }> {
    return jsonFetch('/api/execute', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  completePracticeReview(itemId: string): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch('/api/practice/review', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  },
  askMentor(params: {
    itemId: string;
    optionId?: string;
    question: string;
    files: ProjectFile[];
    lastResult?: RunExecutionResult | null;
    hintIndex: number;
  }): Promise<{ reply: SocraticResponse; profile: CrucibleProfileState }> {
    return jsonFetch('/api/mentor/ask', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
  checkoutAssessment(methodLabel?: string): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch('/api/assessment/checkout', {
      method: 'POST',
      body: JSON.stringify({ methodLabel }),
    });
  },
  payAssessmentFee(): Promise<{ profile: CrucibleProfileState }> {
    return jsonFetch('/api/assessment/unlock-fee', { method: 'POST' });
  },
  submitAssessment(params: {
    files: ProjectFile[];
    completionSeconds?: number;
  }): Promise<{ execution: RunExecutionResult; profile: CrucibleProfileState }> {
    return jsonFetch('/api/assessment/submit', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
};
