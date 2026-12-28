'use client';

import { useEffect, useRef } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

// Supabase's confirmation and recovery emails land on the site with the session
// in the URL fragment (#access_token=...). The server never sees a fragment, so
// this turns it into a real session cookie and then cleans the address bar.
export default function AuthFragmentHandler() {
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;

    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;

    const params = new URLSearchParams(hash.slice(1));
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    if (!accessToken || !refreshToken) return;

    handled.current = true;

    const clean = window.location.pathname + window.location.search;
    const supabase = supabaseBrowser();
    if (!supabase) {
      window.history.replaceState(null, '', clean);
      return;
    }

    supabase.auth
      .setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        if (error) {
          window.history.replaceState(null, '', clean);
          return;
        }
        // A hard reload, not router.refresh(): the first paint came from a server
        // that could not see the cookie yet, and only a fresh request will.
        window.location.replace(clean);
      });
  }, []);

  return null;
}
