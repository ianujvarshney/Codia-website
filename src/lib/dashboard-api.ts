export interface ActiveOfferGrant {
  code: string;
  label: string;
  bonusStorageBytes: number;
  bonusQuestions: number;
  grantedAt: string;
  expiresAt: string | null;
}

export interface StorageSummary {
  saveHistoryContent: boolean;
  usedBytes: number;
  baseLimitBytes: number;
  bonusBytes: number;
  effectiveLimitBytes: number;
  remainingBytes: number;
  percentUsed: number;
  isFull: boolean;
  unlimited: boolean;
  activeOffers: ActiveOfferGrant[];
}

export interface QuotaSummary {
  plan: 'free' | 'pro' | 'team';
  status: string;
  aiMode: string;
  paidAccess: boolean;
  baseLimit?: number;
  bonusQuestions?: number;
  limit: number;
  used: number;
  remaining: number;
  lifetimeLimit: boolean;
  periodEnd: string | null;
  features: Record<string, boolean>;
}

export interface HistoryItemSummary {
  requestId: string;
  plan: 'free' | 'pro' | 'team';
  feature: string;
  mode: string;
  skill: string | null;
  provider: 'gemini' | 'claude';
  model: string;
  questionPreview: string;
  answerPreview: string;
  contentBytes: number;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  isStarred: boolean;
  createdAt: string;
  updatedAt: string;
  questionText?: string;
  answerText?: string;
}

export interface DashboardOverviewResponse {
  user: {
    id: string;
    email: string | null;
    createdAt: string | null;
  };
  quota: QuotaSummary;
  storage: StorageSummary;
  stats: {
    totalSavedQuestions: number;
    starredCount: number;
    lastActivityAt: string | null;
    byFeature: Record<string, number>;
  };
  recentItems: HistoryItemSummary[];
}

export class DashboardApiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 500) {
    super(message);
    this.name = 'DashboardApiError';
    this.code = code;
    this.status = status;
  }
}

export function getBackendBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_CODIA_BACKEND_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:4000';
  }
  return '';
}

export function formatBytes(bytes: number): string {
  const safe = Math.max(0, Number(bytes) || 0);
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  if (safe < 1024 * 1024 * 1024) return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
  return `${(safe / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

async function callBackendJson<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    throw new DashboardApiError(
      'BACKEND_NOT_CONFIGURED',
      'NEXT_PUBLIC_CODIA_BACKEND_URL is not configured for this environment.',
      503
    );
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const code = payload?.error?.code || 'REQUEST_FAILED';
    const message = payload?.error?.message || `Backend request failed (${res.status}).`;
    throw new DashboardApiError(code, message, res.status);
  }

  return payload as T;
}

export function fetchDashboardOverview(accessToken: string): Promise<DashboardOverviewResponse> {
  return callBackendJson<DashboardOverviewResponse>('/v1/dashboard/overview', accessToken);
}

export function updateHistoryPreference(
  accessToken: string,
  saveHistoryContent: boolean
): Promise<{ storage: StorageSummary }> {
  return callBackendJson<{ storage: StorageSummary }>('/v1/dashboard/preferences', accessToken, {
    method: 'PATCH',
    body: JSON.stringify({ saveHistoryContent }),
  });
}

export function redeemFestivalOffer(
  accessToken: string,
  code: string
): Promise<{ offer: ActiveOfferGrant; storage: StorageSummary; quota: QuotaSummary }> {
  return callBackendJson<{ offer: ActiveOfferGrant; storage: StorageSummary; quota: QuotaSummary }>(
    '/v1/dashboard/offers/redeem',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ code }),
    }
  );
}

export function createBillingCheckout(
  accessToken: string,
  plan: 'pro' | 'team'
): Promise<{ checkoutUrl: string }> {
  const returnUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/checkout/success`
    : undefined;
  return callBackendJson<{ checkoutUrl: string }>('/v1/billing/checkout', accessToken, {
    method: 'POST',
    body: JSON.stringify({ plan, returnUrl }),
  });
}

export function createBillingPortal(accessToken: string): Promise<{ portalUrl: string }> {
  return callBackendJson<{ portalUrl: string }>('/v1/billing/portal', accessToken, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
