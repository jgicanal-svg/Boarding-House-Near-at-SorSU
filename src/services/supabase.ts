import { createClient, Session, User } from '@supabase/supabase-js';

// Supabase client initialization for SSU Bulan Housing System
// Uses environment variables VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

function validateAndFormatUrl(urlInput?: string): string | null {
  if (!urlInput || typeof urlInput !== 'string') return null;
  let str = urlInput.trim();
  if (
    !str ||
    str === 'undefined' ||
    str === 'null' ||
    str.includes('placeholder') ||
    str.includes('your-project-id')
  ) {
    return null;
  }
  // If user provided a domain without protocol (e.g. 'xyz.supabase.co')
  if (!str.startsWith('http://') && !str.startsWith('https://')) {
    str = `https://${str}`;
  }
  try {
    const u = new URL(str);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.toString().replace(/\/$/, '');
    }
  } catch {
    return null;
  }
  return null;
}

function validateKey(keyInput?: string): string | null {
  if (!keyInput || typeof keyInput !== 'string') return null;
  const str = keyInput.trim();
  if (
    !str ||
    str === 'undefined' ||
    str === 'null' ||
    str.includes('placeholder') ||
    str.includes('your-supabase-anon-key')
  ) {
    return null;
  }
  return str;
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const validUrl = validateAndFormatUrl(rawUrl);
const validKey = validateKey(rawKey);

export const isSupabaseConfigured = Boolean(validUrl && validKey);

// Guaranteed valid fallback URL and key structure that pass Supabase internal validation
const FALLBACK_URL = 'https://placeholder.supabase.co';
const FALLBACK_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder';

function createMockClient(): any {
  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: async () => ({ data: null, error: new Error('Supabase not configured') }),
      signInWithOAuth: async () => ({ data: null, error: new Error('Supabase not configured') }),
      signOut: async () => ({ error: null }),
      resetPasswordForEmail: async () => ({ data: null, error: new Error('Supabase not configured') }),
    },
    from: () => ({
      select: () => Promise.resolve({ data: [], error: null }),
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => Promise.resolve({ data: null, error: null }),
      delete: () => Promise.resolve({ data: null, error: null }),
    })
  };
}

function initializeSupabaseClient() {
  const targetUrl = validUrl || FALLBACK_URL;
  const targetKey = validKey || FALLBACK_KEY;

  try {
    return createClient(targetUrl, targetKey, {
      auth: {
        persistSession: isSupabaseConfigured,
        autoRefreshToken: isSupabaseConfigured,
        detectSessionInUrl: isSupabaseConfigured,
      }
    });
  } catch (initErr) {
    console.warn('[Supabase] Failed to initialize client with config, using mock fallback client:', initErr);
    return createMockClient();
  }
}

export const supabase = initializeSupabaseClient();

export interface SupabaseProfile {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'OWNER' | 'VERIFIER';
  created_at: string;
}

export interface SupabaseMessage {
  id: string;
  listing_id: string;
  sender_email: string;
  recipient_email: string;
  message: string;
  created_at: string;
}

/**
 * Validates whether an incoming response text is JSON or an HTML document.
 * Prevents "Unexpected token '<', '<!doctype '... is not valid JSON" errors.
 */
export function validateResponseText(text: string): { isValidJson: boolean; parsed: any; error?: string } {
  if (!text) {
    return { isValidJson: false, parsed: null, error: 'Empty response received.' };
  }
  const trimmed = text.trim();
  if (trimmed.startsWith('<') || trimmed.toLowerCase().startsWith('<!doctype')) {
    return {
      isValidJson: false,
      parsed: null,
      error: 'Unexpected HTML response received instead of JSON. The service may be redirecting or unavailable.'
    };
  }
  try {
    const parsed = JSON.parse(trimmed);
    return { isValidJson: true, parsed };
  } catch (err: any) {
    return {
      isValidJson: false,
      parsed: null,
      error: err.message || 'Malformed JSON response.'
    };
  }
}

/**
 * Safely executes Supabase Email/Password sign-in
 */
export async function safeSupabaseSignIn(email: string, password: string): Promise<{
  data: { user: User | null; session: Session | null } | null;
  error: Error | null;
}> {
  if (!isSupabaseConfigured) {
    return { data: null, error: new Error('Supabase is not configured. Falling back to local credentials.') };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { data: null, error: new Error(error.message) };
    }
    return { data, error: null };
  } catch (err: any) {
    const msg = err?.message || 'Supabase authentication failed.';
    if (typeof msg === 'string' && (msg.includes('Unexpected token') || msg.includes('doctype'))) {
      return { data: null, error: new Error('Supabase service returned an unhandled redirect format.') };
    }
    return { data: null, error: new Error(msg) };
  }
}

/**
 * Safely executes Supabase Google OAuth sign-in
 */
export async function safeSupabaseGoogleSignIn(redirectTo?: string): Promise<{
  url?: string;
  error: Error | null;
}> {
  if (!isSupabaseConfigured) {
    return { error: new Error('Supabase is not configured with Google OAuth.') };
  }

  try {
    const targetRedirect = redirectTo || (typeof window !== 'undefined' ? window.location.origin : '');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: targetRedirect,
        skipBrowserRedirect: false
      }
    });

    if (error) {
      return { error: new Error(error.message) };
    }
    return { url: data?.url, error: null };
  } catch (err: any) {
    return { error: new Error(err?.message || 'Failed to initiate Supabase Google sign-in.') };
  }
}

/**
 * Safely executes Supabase Password Reset Request
 */
export async function safeSupabaseResetPassword(email: string): Promise<{ error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { error: new Error('Supabase is not configured. Using standard password recovery.') };
  }

  try {
    const targetRedirect = typeof window !== 'undefined' ? `${window.location.origin}/login` : '';
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: targetRedirect
    });
    if (error) {
      return { error: new Error(error.message) };
    }
    return { error: null };
  } catch (err: any) {
    return { error: new Error(err?.message || 'Failed to dispatch Supabase recovery email.') };
  }
}
