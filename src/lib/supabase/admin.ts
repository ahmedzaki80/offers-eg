import { createClient } from '@supabase/supabase-js';
import { getCloudflareContext } from '@opennextjs/cloudflare';

/**
 * Read a server-only setting. On Cloudflare Workers the value arrives as a
 * binding on the request's env, not in the process environment, so the
 * binding is checked first and process.env is the local-dev fallback.
 */
function serverEnv(key: string): string | undefined {
  try {
    const env = getCloudflareContext()?.env as Record<string, unknown> | undefined;
    const bound = env?.[key];
    if (typeof bound === 'string' && bound.length > 0) return bound;
  } catch {
    // Not running inside a Worker (build, local dev): fall through.
  }
  return process.env[key];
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
  const url = serverEnv('NEXT_PUBLIC_SUPABASE_URL');
  const key = serverEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
