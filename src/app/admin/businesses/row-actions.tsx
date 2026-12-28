'use client';

import { useState, useTransition } from 'react';
import { setBusinessStatus, approveMany } from './actions';

export function RowActions({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run(status: 'approved' | 'suspended') {
    start(async () => {
      const result = await setBusinessStatus(id, status);
      setMessage(result.error ?? (status === 'approved' ? 'اتعمد ✓' : 'اترفض'));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => run('approved')}
        className="min-h-11 flex-1 rounded-xl bg-teal px-4 text-sm font-semibold text-white disabled:opacity-50"
      >
        اعتمد
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => run('suspended')}
        className="min-h-11 flex-1 rounded-xl border border-line px-4 text-sm text-muted disabled:opacity-50"
      >
        ارفض
      </button>
      {message ? <span className="w-full text-xs text-muted">{message}</span> : null}
    </div>
  );
}

export function BulkApprove({ ids }: { ids: string[] }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  if (!ids.length) return null;

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`تعتمد ${ids.length} نشاط ظاهرين دلوقتي؟`)) return;
          start(async () => {
            const result = await approveMany(ids);
            setMessage(result.error ?? `اتعمد ${result.ok}`);
          });
        }}
        className="min-h-12 w-full rounded-2xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? 'بيتعتمد…' : `اعتمد كل المعروض (${ids.length})`}
      </button>
      {message ? <p className="text-xs text-muted">{message}</p> : null}
    </div>
  );
}
