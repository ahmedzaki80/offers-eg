import { createClient } from '@supabase/supabase-js';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * The service-role key is a Worker secret. On Cloudflare it arrives as a
 * binding on the request env, not in the process environment, so the binding is
 * read first and process.env is the local-dev fallback.
 */
function serviceRoleKey(): string | undefined {
  try {
    const env = getCloudflareContext()?.env as Record<string, unknown> | undefined;
    const bound = env?.['SUPABASE_SERVICE_ROLE_KEY'];
    if (typeof bound === 'string' && bound.length > 0) return bound;
  } catch {
    // Not running inside a Worker (build, local dev): fall through.
  }
  return process.env.SUPABASE_SERVICE_ROLE_KEY;
}

/**
 * Server-only client holding the service-role key. It is never sent to the
 * browser: this module is imported only from server actions, and the key is a
 * Worker secret, never a NEXT_PUBLIC_ value.
 *
 * It exists for one job the publishable key cannot do: creating the account of
 * a person the owner has just given access to. Every permission decision is
 * still made by the database, not by this key.
 */
export function supabaseAdmin() {
  // Written out in full so Next inlines it at build time, the same way the
  // publishable client reads it.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = serviceRoleKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function adminConfigMissing(): string | null {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!serviceRoleKey()) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  return missing.length ? missing.join(', ') : null;
}
