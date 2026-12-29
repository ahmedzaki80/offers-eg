'use client';

import { useTransition } from 'react';
import { signOut } from './sign-out-action';

export function SignOut() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => { await signOut(); })}
      className="text-sm text-muted disabled:opacity-50"
    >
      خروج
    </button>
  );
}
