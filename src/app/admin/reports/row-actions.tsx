'use client';

import { useState, useTransition } from 'react';
import { setTakedownStatus } from './actions';

export function ResolveActions({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run(next: 'done' | 'rejected' | 'open') {
    start(async () => {
      const result = await setTakedownStatus(id, next);
      setMessage(result.error ?? (next === 'done' ? 'اتقفل ✓' : next === 'rejected' ? 'مرفوض' : 'اتفتح'));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      {status !== 'done' ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run('done')}
          className="min-h-9 rounded-full bg-teal px-3 text-xs font-semibold text-white disabled:opacity-50"
        >
          اتعامل ✓
        </button>
      ) : null}
      {status !== 'rejected' ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run('rejected')}
          className="min-h-9 rounded-full border border-line px-3 text-xs text-muted disabled:opacity-50"
        >
          مش بلاغ حقيقي
        </button>
      ) : null}
      {status !== 'open' ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => run('open')}
          className="min-h-9 rounded-full border border-line px-3 text-xs text-muted disabled:opacity-50"
        >
          ارجّعه مفتوح
        </button>
      ) : null}
      {message ? <span className="text-xs text-muted">{message}</span> : null}
    </div>
  );
}
