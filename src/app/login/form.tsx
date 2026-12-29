'use client';

import { useFormState } from 'react-dom';
import { signIn, type AuthState } from './actions';

const initial: AuthState = {};

export default function AuthForm() {
  const [inState, inAction] = useFormState(signIn, initial);

  return (
    <div className="max-w-md">
      <form action={inAction} className="space-y-3 rounded-2xl border border-line p-4">
        <h2 className="text-lg font-semibold">دخول</h2>
        <label className="block space-y-1 text-sm">
          <span className="text-muted">الإيميل</span>
          <input name="email" type="email" required dir="ltr" className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-muted">كلمة السر</span>
          <input name="password" type="password" required dir="ltr" className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        {inState.error ? <p className="text-sm text-red-600">{inState.error}</p> : null}
        <button type="submit" className="rounded-full bg-ink px-5 py-2 text-sm text-white">
          دخول
        </button>
      </form>

    </div>
  );
}
