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
  sessionId?: string | null;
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
  accessToken: string | null,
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
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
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

export type HistorySortBy = 'created_at' | 'content_bytes' | 'latency_ms' | 'feature_key' | 'is_starred';
export type HistorySortOrder = 'asc' | 'desc';

export interface HistoryListParams {
  q?: string;
  feature?: string[];
  mode?: string[];
  provider?: 'gemini' | 'claude' | '';
  skill?: string;
  starred?: boolean | null;
  sessionId?: string;
  from?: string;
  to?: string;
  sortBy?: HistorySortBy;
  sortOrder?: HistorySortOrder;
  limit?: number;
  offset?: number;
}

export interface HistoryListResponse {
  items: HistoryItemSummary[];
  total: number;
  limit: number;
  offset: number;
  sort: {
    sortBy: HistorySortBy;
    sortOrder: HistorySortOrder;
  };
  appliedFilters: Record<string, unknown>;
}

export function fetchHistoryList(
  accessToken: string,
  params: HistoryListParams = {}
): Promise<HistoryListResponse> {
  const qs = new URLSearchParams();
  if (params.q && params.q.trim()) qs.set('q', params.q.trim());
  if (params.feature && params.feature.length > 0) qs.set('feature', params.feature.join(','));
  if (params.mode && params.mode.length > 0) qs.set('mode', params.mode.join(','));
  if (params.provider) qs.set('provider', params.provider);
  if (params.skill && params.skill.trim()) qs.set('skill', params.skill.trim().toLowerCase());
  if (typeof params.starred === 'boolean') qs.set('starred', String(params.starred));
  if (params.sessionId && params.sessionId.trim()) qs.set('sessionId', params.sessionId.trim());
  if (params.from) qs.set('from', params.from);
  if (params.to) qs.set('to', params.to);
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  if (params.sortOrder) qs.set('sortOrder', params.sortOrder);
  if (typeof params.limit === 'number') qs.set('limit', String(params.limit));
  if (typeof params.offset === 'number') qs.set('offset', String(params.offset));

  const query = qs.toString();
  return callBackendJson<HistoryListResponse>(
    query ? `/v1/dashboard/history?${query}` : '/v1/dashboard/history',
    accessToken
  );
}

export function fetchHistoryItemDetail(
  accessToken: string,
  requestId: string
): Promise<{ item: HistoryItemSummary }> {
  return callBackendJson<{ item: HistoryItemSummary }>(
    `/v1/dashboard/history/${encodeURIComponent(requestId)}`,
    accessToken
  );
}

export function toggleHistoryItemStar(
  accessToken: string,
  requestId: string,
  isStarred: boolean
): Promise<{ item: HistoryItemSummary }> {
  return callBackendJson<{ item: HistoryItemSummary }>(
    `/v1/dashboard/history/${encodeURIComponent(requestId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ isStarred }),
    }
  );
}

export function deleteHistoryItem(
  accessToken: string,
  requestId: string
): Promise<{ deleted: boolean; requestId: string; reclaimedBytes: number; storage: StorageSummary }> {
  return callBackendJson<{ deleted: boolean; requestId: string; reclaimedBytes: number; storage: StorageSummary }>(
    `/v1/dashboard/history/${encodeURIComponent(requestId)}`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
}

export function clearAllHistoryItems(
  accessToken: string
): Promise<{ cleared: boolean; deletedCount: number; storage: StorageSummary }> {
  return callBackendJson<{ cleared: boolean; deletedCount: number; storage: StorageSummary }>(
    '/v1/dashboard/history',
    accessToken,
    {
      method: 'DELETE',
    }
  );
}

export interface SessionSummary {
  id: string;
  title: string;
  skill: string | null;
  questionCount: number;
  hasSummary: boolean;
  summaryMarkdown: string | null;
  followUpEmail: string | null;
  shareToken: string | null;
  isShared: boolean;
  startedAt: string;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionDetailResponse {
  session: SessionSummary;
  items: HistoryItemSummary[];
}

export interface PublicRecapSummary {
  title: string;
  skill: string | null;
  questionCount: number;
  summaryMarkdown: string | null;
  followUpEmail: string | null;
  startedAt: string;
  lastActivityAt: string;
}

export function fetchSessionsList(
  accessToken: string,
  params: { q?: string; limit?: number; offset?: number } = {}
): Promise<{ sessions: SessionSummary[]; total: number; limit: number; offset: number }> {
  const qs = new URLSearchParams();
  if (params.q && params.q.trim()) qs.set('q', params.q.trim());
  if (typeof params.limit === 'number') qs.set('limit', String(params.limit));
  if (typeof params.offset === 'number') qs.set('offset', String(params.offset));
  const query = qs.toString();
  return callBackendJson(query ? `/v1/dashboard/sessions?${query}` : '/v1/dashboard/sessions', accessToken);
}

export function fetchSessionDetail(
  accessToken: string,
  sessionId: string
): Promise<SessionDetailResponse> {
  return callBackendJson<SessionDetailResponse>(
    `/v1/dashboard/sessions/${encodeURIComponent(sessionId)}`,
    accessToken
  );
}

export function updateSessionMeta(
  accessToken: string,
  sessionId: string,
  payload: { title?: string; isShared?: boolean }
): Promise<{ session: SessionSummary }> {
  return callBackendJson<{ session: SessionSummary }>(
    `/v1/dashboard/sessions/${encodeURIComponent(sessionId)}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export function generateSessionRecap(
  accessToken: string,
  sessionId: string,
  provider: 'gemini' | 'claude' = 'gemini'
): Promise<{ session: SessionSummary; quota: QuotaSummary }> {
  return callBackendJson<{ session: SessionSummary; quota: QuotaSummary }>(
    `/v1/dashboard/sessions/${encodeURIComponent(sessionId)}/recap`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ provider }),
    }
  );
}

export function deleteSession(
  accessToken: string,
  sessionId: string,
  deleteItems = false
): Promise<{ deleted: boolean; sessionId: string; deletedItemsCount: number; reclaimedBytes: number }> {
  return callBackendJson(
    `/v1/dashboard/sessions/${encodeURIComponent(sessionId)}?deleteItems=${deleteItems ? 'true' : 'false'}`,
    accessToken,
    {
      method: 'DELETE',
    }
  );
}

export function fetchPublicRecap(shareToken: string): Promise<{ recap: PublicRecapSummary }> {
  return callBackendJson<{ recap: PublicRecapSummary }>(
    `/v1/public/recaps/${encodeURIComponent(shareToken)}`,
    null
  );
}

export type PersonaStyle = 'concise_bullets' | 'balanced' | 'conversational' | 'star_behavioral';

export interface CloudAiContext {
  resumeText: string;
  resumeFileName: string | null;
  resumeMimeType: string | null;
  hasDownloadableFile: boolean;
  jobDescription: string;
  targetRole: string | null;
  companyName: string | null;
  personaStyle: PersonaStyle;
  customInstructions: string;
  isEnabled: boolean;
  updatedAt: string | null;
  limits: {
    maxResumeChars: number;
    maxJobDescriptionChars: number;
    maxCustomInstructionsChars: number;
    unlimited: boolean;
  };
}

export interface UpsertCloudAiContextPayload {
  resumeText?: string;
  resumeFileName?: string | null;
  resumeMimeType?: string | null;
  resumeFileBase64?: string | null;
  jobDescription?: string;
  targetRole?: string;
  companyName?: string;
  personaStyle?: PersonaStyle;
  customInstructions?: string;
  isEnabled?: boolean;
}

export interface ExtractResumeResponse {
  fileName: string;
  fileSize: number;
  characterCount: number;
  truncated: boolean;
  resumeText: string;
}

export function fetchCloudAiContext(accessToken: string): Promise<{ context: CloudAiContext }> {
  return callBackendJson<{ context: CloudAiContext }>('/v1/dashboard/context', accessToken);
}

export function extractResumeTextFromFile(
  accessToken: string,
  payload: { fileName: string; mimeType: string; dataBase64: string }
): Promise<ExtractResumeResponse> {
  return callBackendJson<ExtractResumeResponse>('/v1/dashboard/context/extract-resume', accessToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function downloadSavedResume(
  accessToken: string
): Promise<{ blob: Blob; fileName: string }> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) {
    throw new DashboardApiError(
      'BACKEND_NOT_CONFIGURED',
      'NEXT_PUBLIC_CODIA_BACKEND_URL is not configured for this environment.',
      503
    );
  }
  const res = await fetch(`${baseUrl}/v1/dashboard/context/download-resume`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    const errPayload = await res.json().catch(() => null);
    throw new DashboardApiError(
      errPayload?.error?.code || 'DOWNLOAD_FAILED',
      errPayload?.error?.message || `Unable to download resume (${res.status}).`,
      res.status
    );
  }
  const disposition = res.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const fileName = match?.[1]?.trim() || 'codia-resume.pdf';
  const blob = await res.blob();
  return { blob, fileName };
}

export function saveCloudAiContext(
  accessToken: string,
  payload: UpsertCloudAiContextPayload
): Promise<{ context: CloudAiContext }> {
  return callBackendJson<{ context: CloudAiContext }>('/v1/dashboard/context', accessToken, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function clearCloudAiContext(
  accessToken: string
): Promise<{ cleared: boolean; context: CloudAiContext }> {
  return callBackendJson<{ cleared: boolean; context: CloudAiContext }>('/v1/dashboard/context', accessToken, {
    method: 'DELETE',
  });
}

export interface AnalyticsBreakdownSkill {
  skill: string;
  count: number;
  percentage: number;
}

export interface AnalyticsBreakdownFeature {
  feature: string;
  count: number;
  percentage: number;
}

export interface AnalyticsBreakdownProvider {
  provider: string;
  count: number;
  percentage: number;
}

export interface DashboardAnalyticsResponse {
  windowDays: 7 | 30 | 90;
  totals: {
    totalQuestions: number;
    starredCount: number;
    avgLatencyMs: number;
    totalContentBytes: number;
    totalSessions: number;
  };
  bySkill: AnalyticsBreakdownSkill[];
  byFeature: AnalyticsBreakdownFeature[];
  byProvider: AnalyticsBreakdownProvider[];
  dailyActivity: Array<{ date: string; count: number }>;
}

export function fetchDashboardAnalytics(
  accessToken: string,
  days: 7 | 30 | 90 = 30
): Promise<DashboardAnalyticsResponse> {
  return callBackendJson<DashboardAnalyticsResponse>(
    `/v1/dashboard/analytics?days=${days}`,
    accessToken
  );
}
