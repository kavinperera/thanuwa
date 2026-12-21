import { computed, signal } from '@preact/signals';
import type { AuthError, Session } from '@supabase/supabase-js';
import { backendConfigured, getClient } from '../data/supabase';
import type { Database } from '../data/database.types';

export type ProfileRow = Pick<
  Database['public']['Tables']['profiles']['Row'],
  'display_name' | 'avatar_url' | 'city' | 'bio' | 'role' | 'is_banned' | 'created_at'
>;
export interface Account {
  id: string;
  email?: string;
  phone?: string;
  provider: string;
}

/** The signed-in person, or null. */
export const account = signal<Account | null>(null);
/** Their profile row (name, photo, city, bio, role). */
export const myProfile = signal<ProfileRow | null>(null);
/** False until the stored session has been checked, so the UI doesn't flash "signed out". */
export const authReady = signal(!backendConfigured);

export const isModerator = computed(() => {
  const r = myProfile.value?.role;
  return !!r && r !== 'user' && !myProfile.value?.is_banned;
});
export const displayName = computed(
  () => myProfile.value?.display_name || account.value?.email?.split('@')[0] || account.value?.phone || '',
);

const listeners = new Set<(id: string | null, prev: string | null) => void>();
/** Runs when the signed-in user changes (sign in, sign out, switch). */
export function onAccountChange(fn: (id: string | null, prev: string | null) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function apply(session: Session | null) {
  const prev = account.value?.id ?? null;
  const u = session?.user;
  account.value = u
    ? {
        id: u.id,
        email: u.email || undefined,
        phone: u.phone ? '+' + u.phone.replace(/^\+/, '') : undefined,
        provider: (u.app_metadata?.provider as string) || 'email',
      }
    : null;
  const next = account.value?.id ?? null;
  if (next !== prev) {
    myProfile.value = null;
    if (next) void loadProfile();
    for (const fn of listeners) fn(next, prev);
  }
}

let started = false;
export async function initAuth(): Promise<void> {
  const sb = getClient();
  if (!sb || started) return;
  started = true;
  const client = await sb;
  const { data } = await client.auth.getSession();
  apply(data.session);
  authReady.value = true;
  client.auth.onAuthStateChange((_event, session) => apply(session));
}

export async function loadProfile(): Promise<void> {
  const sb = await getClient();
  const id = account.value?.id;
  if (!sb || !id) return;
  const { data } = await sb
    .from('profiles')
    .select('display_name, avatar_url, city, bio, role, is_banned, created_at')
    .eq('id', id)
    .maybeSingle();
  if (account.value?.id === id) myProfile.value = data;
}

export type AuthProblem = 'invalidEmail' | 'invalidPhone' | 'badCode' | 'tooMany' | 'offline' | 'smsOff' | 'failed';
export type AuthResult = { ok: true } | { ok: false; problem: AuthProblem };

function problemOf(e: AuthError | Error | null | undefined): AuthResult {
  if (!e) return { ok: true };
  const code = 'code' in e ? String(e.code ?? '') : '';
  const status = 'status' in e ? Number(e.status) : 0;
  if (status === 429 || /rate_limit/.test(code)) return { ok: false, problem: 'tooMany' };
  if (/phone_provider|sms_send_failed/.test(code)) return { ok: false, problem: 'smsOff' };
  if (/otp_expired|invalid|token/i.test(code + e.message)) return { ok: false, problem: 'badCode' };
  if (/fetch|network/i.test(e.message)) return { ok: false, problem: 'offline' };
  return { ok: false, problem: 'failed' };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function run(
  fn: (sb: Awaited<NonNullable<ReturnType<typeof getClient>>>) => Promise<{ error: AuthError | null }>,
) {
  const sb = getClient();
  if (!sb) return { ok: false, problem: 'offline' } as AuthResult;
  try {
    const { error } = await fn(await sb);
    return problemOf(error);
  } catch (e) {
    return problemOf(e as Error);
  }
}

export function signInWithGoogle(): Promise<AuthResult> {
  return run((sb) =>
    sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }),
  );
}

export function sendEmailCode(email: string, captchaToken?: string): Promise<AuthResult> {
  if (!EMAIL_RE.test(email)) return Promise.resolve({ ok: false, problem: 'invalidEmail' });
  return run((sb) =>
    sb.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, captchaToken, emailRedirectTo: location.origin + location.pathname },
    }),
  );
}

export function verifyEmailCode(email: string, token: string): Promise<AuthResult> {
  return run((sb) => sb.auth.verifyOtp({ email, token: token.trim(), type: 'email' }));
}

export function sendPhoneCode(phone: string, captchaToken?: string): Promise<AuthResult> {
  return run((sb) => sb.auth.signInWithOtp({ phone, options: { shouldCreateUser: true, captchaToken } }));
}

export function verifyPhoneCode(phone: string, token: string): Promise<AuthResult> {
  return run((sb) => sb.auth.verifyOtp({ phone, token: token.trim(), type: 'sms' }));
}

export async function signOut(): Promise<void> {
  const sb = getClient();
  if (!sb) return;
  await (await sb).auth.signOut();
}

export type ProfilePatch = Partial<Pick<ProfileRow, 'display_name' | 'city' | 'bio' | 'avatar_url'>>;
export async function updateProfile(patch: ProfilePatch): Promise<boolean> {
  const sb = await getClient();
  const id = account.value?.id;
  if (!sb || !id) return false;
  const { error } = await sb.from('profiles').update(patch).eq('id', id);
  if (!error) myProfile.value = myProfile.value ? { ...myProfile.value, ...patch } : myProfile.value;
  return !error;
}

export async function deleteAccount(): Promise<boolean> {
  const sb = await getClient();
  if (!sb || !account.value) return false;
  const { error } = await sb.rpc('delete_my_account');
  if (error) return false;
  await sb.auth.signOut();
  return true;
}
