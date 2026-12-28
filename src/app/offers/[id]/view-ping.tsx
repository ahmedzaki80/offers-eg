'use client';

import { useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';

let client: ReturnType<typeof createBrowserClient> | null = null;

function browserClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    );
  }
  return client;
}

export default function ViewPing({ offerId }: { offerId: string }) {
  useEffect(() => {
    const key = `viewed:${offerId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // sessionStorage can be blocked; the view still counts once per mount.
    }

    browserClient()
      .from('offer_views')
      .insert({ offer_id: offerId, referrer: document.referrer || null })
      .then(({ error }) => {
        if (error) console.warn('view not recorded:', error.message);
      });
  }, [offerId]);

  return null;
}
