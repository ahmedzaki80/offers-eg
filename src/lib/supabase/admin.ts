import { createClient } from '@supabase/supabase-js';

/**
 * Server-only client holding the service-role key. It is never sent to the
 * browser: the key lives in the Worker's environment, this module is imported
 * only from server actions, and nothing here is prefixed NEXT_PUBLIC_.
 *
 * It exists for one job the publishable key cannot do: creating the account of
 * a person the owner has just given access to. Every actual permission check
 * still happens in the database, not with this key.
 */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
