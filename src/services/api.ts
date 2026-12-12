import { AuditLog, AuditLogActorRole, Listing, ReviewSummary, StudentReview, VerifierStats } from '../types';

export async function safeFetchJson(url: string, options?: RequestInit) {
  const maxAttempts = 2;
  let lastHtmlStatus = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let res: Response;
    try {
      const mergedHeaders = new Headers(options?.headers || {});
      if (!mergedHeaders.has('Accept')) {
        mergedHeaders.set('Accept', 'application/json');
      }
      res = await fetch(url, {
        ...options,
        headers: mergedHeaders,
        credentials: options?.credentials ?? 'same-origin'
      });
    } catch {
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      throw new Error('Network connection error. Please check your connection and try again.');
    }

    const text = await res.text().catch(() => '');
    const trimmed = text.trim();

    // Explicitly validate that response is NOT an HTML document or doctype
    if (trimmed.startsWith('<') || trimmed.toLowerCase().startsWith('<!doctype')) {
      lastHtmlStatus = res.status;
      console.warn(`[safeFetchJson] Received HTML response (HTTP ${res.status}, attempt ${attempt}) for ${url}:`, trimmed.substring(0, 120));
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      if (res.url && res.url.includes('__cookie_check')) {
        throw new Error('Session verification cookie expired. Please refresh the page and try sending the verification email again.');
      }
      throw new Error(`Server returned an HTML response (HTTP ${lastHtmlStatus || res.status}) for ${url}. Please refresh or retry in a moment.`);
    }

    let data: any;
    try {
      data = trimmed ? JSON.parse(trimmed) : {};
    } catch (parseErr: any) {
      console.warn(`[safeFetchJson] JSON parse failed for ${url}:`, parseErr?.message || parseErr);
      throw new Error('Failed to parse server response as valid JSON.');
    }

    if (!res.ok || data?.success === false) {
      const err = new Error(data.error || data.message || `Request failed with status ${res.status}`) as Error & {
        status?: number;
        data?: Record<string, any>;
      };
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }
}

export async function fetchListings(filters?: {
  status?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  facility?: string;
  zone?: string;
  owner_id?: string;
}): Promise<Listing[]> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.min_price) params.append('min_price', filters.min_price.toString());
    if (filters.max_price) params.append('max_price', filters.max_price.toString());
    if (filters.facility) params.append('facility', filters.facility);
    if (filters.zone) params.append('zone', filters.zone);
    if (filters.owner_id) params.append('owner_id', filters.owner_id);
  }

  return safeFetchJson(`/api/listings?${params.toString()}`);
}

export async function fetchListingById(id: string): Promise<Listing> {
  return safeFetchJson(`/api/listings/${id}`);
}

export async function submitListing(data: {
  owner_id?: string;
  owner_name?: string;
  contact_information?: string;
  name: string;
  description: string;
  monthly_price: number;
  address: string;
  latitude?: number;
  longitude?: number;
  facilities: string[];
  photos: string[];
}): Promise<Listing> {
  return safeFetchJson('/api/listings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function resubmitListing(id: string, data: Partial<Listing>): Promise<Listing> {
  return safeFetchJson(`/api/listings/${id}/resubmit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function recordInquiry(listing_id: string, message?: string, student_email?: string): Promise<{ success: true }> {
  return safeFetchJson('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ listing_id, message, student_email })
  });
}

export async function verifierLogin(email: string, password: string, role?: string): Promise<{ token: string; user: { id?: string; email: string; name: string; role?: string } }> {
  return safeFetchJson('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role })
  });
}

export async function fetchLockStatus(email: string): Promise<{
  locked: boolean;
  locked_until?: number | null;
  retry_after_seconds: number;
  attempts: number;
  attempts_remaining: number;
}> {
  const params = new URLSearchParams({ email: email.trim().toLowerCase() });
  return safeFetchJson(`/api/auth/lock-status?${params.toString()}`);
}

export async function registerAccount(data: {
  name: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'OWNER';
  contact_information?: string;
}): Promise<{
  success: boolean;
  requires_verification: boolean;
  email: string;
  role: string;
  expires_in_seconds?: number;
  message: string;
}> {
  return safeFetchJson('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function verifyRegistrationCode(
  email: string,
  code: string
): Promise<{
  success: boolean;
  token: string;
  user: { id?: string; email: string; name: string; role: string };
  message: string;
}> {
  return safeFetchJson('/api/auth/register/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code })
  });
}

export async function resendRegistrationCode(
  email: string
): Promise<{ success: boolean; email?: string; message: string }> {
  return safeFetchJson('/api/auth/register/resend-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
}

export async function brevoLogin(email: string, name: string, provider: string): Promise<{ success: boolean; token: string; user: { email: string; name: string; role: string } }> {
  return safeFetchJson('/api/auth/brevo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, provider })
  });
}

export async function sendGoogleVerificationCode(email: string, role: string): Promise<{ success: boolean; message: string; email: string; role: string; brevo_delivered?: boolean }> {
  return safeFetchJson('/api/auth/google/send-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, role })
  });
}

export async function verifyGoogleCode(email: string, code: string, role: string): Promise<{ success: boolean; token: string; user: { id?: string; email: string; name: string; role: string }; message: string }> {
  return safeFetchJson('/api/auth/google/verify-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, role })
  });
}

export async function fetchVerifierStats(): Promise<VerifierStats> {
  return safeFetchJson('/api/verifier/stats');
}

export async function reviewListing(id: string, data: {
  action: 'APPROVE' | 'REJECT';
  price_checked: boolean;
  photos_checked: boolean;
  availability_checked: boolean;
  notes?: string;
  rejection_reason?: string;
  verifier_name?: string;
}): Promise<Listing> {
  return safeFetchJson(`/api/verifier/listings/${id}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function updateListingStatus(id: string, status: string): Promise<Listing> {
  return safeFetchJson(`/api/verifier/listings/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
}

export async function forgotPassword(email: string, role?: string): Promise<{ success: boolean; message: string; brevo_delivered?: boolean; preview_reset_link?: string; email?: string; role?: string }> {
  return safeFetchJson('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, role })
  });
}

export async function validateResetToken(
  token: string,
  email?: string
): Promise<{ valid: boolean; email?: string; role?: string; expires_in_seconds?: number; error?: string }> {
  const params = new URLSearchParams({ token });
  if (email) params.append('email', email);
  return safeFetchJson(`/api/auth/reset-password/validate?${params.toString()}`);
}

export async function resetPassword(email: string, new_password: string, token?: string): Promise<{ success: boolean; message: string; brevo_notified?: boolean }> {
  return safeFetchJson('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, new_password, token })
  });
}

export async function fetchAuditLogs(filters?: {
  action?: string;
  role?: string;
  limit?: number;
}): Promise<AuditLog[]> {
  const params = new URLSearchParams();
  if (filters?.action) params.append('action', filters.action);
  if (filters?.role) params.append('role', filters.role);
  if (filters?.limit) params.append('limit', filters.limit.toString());
  const qs = params.toString();
  return safeFetchJson(`/api/audit-logs${qs ? `?${qs}` : ''}`);
}

export async function createAuditLog(payload: {
  user_id?: string;
  actor_email: string;
  actor_name: string;
  actor_role: AuditLogActorRole;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: Record<string, unknown>;
}): Promise<{ success: boolean; log: AuditLog }> {
  return safeFetchJson('/api/audit-logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function resetAllAccounts(): Promise<{ success: boolean; message: string }> {
  return safeFetchJson('/api/reset-all', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function fetchListingReviews(
  listingId: string
): Promise<{ reviews: StudentReview[]; summary: ReviewSummary }> {
  return safeFetchJson(`/api/listings/${encodeURIComponent(listingId)}/reviews`);
}

export async function submitListingReview(
  listingId: string,
  payload: {
    student_name: string;
    student_program?: string;
    stay_period?: string;
    rating: number;
    cleanliness_rating: number;
    safety_rating: number;
    responsiveness_rating: number;
    comment: string;
    verified_student?: boolean;
  }
): Promise<{ success: boolean; review: StudentReview; reviews: StudentReview[]; summary: ReviewSummary }> {
  return safeFetchJson(`/api/listings/${encodeURIComponent(listingId)}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}
