'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useState, useTransition } from 'react';
import { addAccess, removeAccess, changePassword, type AccessState } from './actions';

const initial: AccessState = {};

function Submit({ label, tone = 'solid' }: { label: string; tone?: 'solid' | 'quiet' }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        tone === 'solid'
          ? 'min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50'
          : 'min-h-11 rounded-xl border border-line px-4 text-sm disabled:opacity-50'
      }
    >
      {pending ? 'لحظة…' : label}
    </button>
  );
}

export function AddAccessForm() {
  const [state, action] = useFormState(addAccess, initial);

  return (
    <form action={action} className="space-y-3 rounded-2xl border border-line bg-white p-4">
      <h2 className="text-base font-semibold">ضيف مشرف</h2>
      <p className="text-xs leading-6 text-muted">
        اكتب إيميله. لو عنده حساب قديم هياخد الصلاحية على طول، ولو مفيش حساب هنعمله واحد
        ونطلعلك كلمة سر مؤقتة تبعتهاله مرة واحدة.
      </p>
      <label className="block space-y-1 text-sm">
        <span className="text-muted">الإيميل</span>
        <input
          name="email"
          type="email"
          required
          dir="ltr"
          className="w-full rounded-xl border border-line px-3 py-2"
        />
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.ok ? <p className="text-sm text-teal">{state.ok}</p> : null}
      {state.tempPassword ? (
        <div className="rounded-xl border border-line bg-sand p-3">
          <p className="text-xs text-muted">كلمة السر المؤقتة لـ {state.email}</p>
          <p dir="ltr" className="select-all pt-1 font-mono text-base tracking-wide">
            {state.tempPassword}
          </p>
          <p className="pt-1 text-[11px] text-muted">
            بتظهر مرة واحدة هنا. لو ضاعت، غيّرها من الفورم اللي تحت باسم الشخص ده بدل ما تعمل حساب جديد.
          </p>
        </div>
      ) : null}
      <Submit label="أضف الصلاحية" />
    </form>
  );
}

export function RemoveButton({ id, email }: { id: string; email: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`تشيل صلاحية ${email}؟ الحساب بيفضل موجود، بس بيرجع زائر عادي.`)) return;
          start(async () => {
            const result = await removeAccess(id);
            setMessage(result.error ?? result.ok ?? null);
          });
        }}
        className="min-h-9 rounded-full border border-line px-3 text-xs text-muted disabled:opacity-50"
      >
        شيل الصلاحية
      </button>
      {message ? <span className="text-xs text-muted">{message}</span> : null}
    </div>
  );
}

export function PasswordForm() {
  const [state, action] = useFormState(changePassword, initial);

  return (
    <form action={action} className="space-y-3 rounded-2xl border border-line bg-white p-4">
      <h2 className="text-base font-semibold">غيّر كلمة السر بتاعتك</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="text-muted">كلمة السر الجديدة</span>
          <input
            name="password"
            type="password"
            required
            dir="ltr"
            minLength={8}
            className="w-full rounded-xl border border-line px-3 py-2"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-muted">تاني مرة</span>
          <input
            name="password_again"
            type="password"
            required
            dir="ltr"
            minLength={8}
            className="w-full rounded-xl border border-line px-3 py-2"
          />
        </label>
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.ok ? <p className="text-sm text-teal">{state.ok}</p> : null}
      <Submit label="غيّر" tone="quiet" />
    </form>
  );
}
