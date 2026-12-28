'use client';

import { useState, useTransition } from 'react';
import { setBusinessStatus, approveMany, setBusinessBrand, archiveMany, markBrandMany } from './actions';

export function RowActions({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run(status: 'approved' | 'suspended') {
    start(async () => {
      const result = await setBusinessStatus(id, status);
      setMessage(result.error ?? (status === 'approved' ? 'اتعمد ✓' : 'اتأرشف'));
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
        أرشف
      </button>
      {message ? <span className="w-full text-xs text-muted">{message}</span> : null}
    </div>
  );
}

export function BrandToggle({ id, isBrand }: { id: string; isBrand: boolean }) {
  const [pending, start] = useTransition();
  const [brand, setBrand] = useState(isBrand);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const next = !brand;
        setBrand(next);
        start(async () => {
          await setBusinessBrand(id, next);
        });
      }}
      className={`min-h-9 rounded-full border px-3 text-xs ${
        brand ? 'border-teal bg-teal/15 text-ink' : 'border-line text-muted'
      } disabled:opacity-50`}
    >
      {brand ? 'براند ✓' : 'علّمه براند'}
    </button>
  );
}

export function BulkBar({ ids }: { ids: string[] }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  if (!ids.length) return null;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`تعتمد ${ids.length} نشاط ظاهرين دلوقتي؟`)) return;
            start(async () => {
              const r = await approveMany(ids);
              setMessage(r.error ?? `اتعمد ${r.ok}`);
            });
          }}
          className="min-h-12 rounded-2xl bg-ink px-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          اعتمد المعروض
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            start(async () => {
              const r = await markBrandMany(ids);
              setMessage(r.error ?? `اتعلّم ${r.ok} كبراند`);
            });
          }}
          className="min-h-12 rounded-2xl border border-teal px-2 text-xs font-semibold disabled:opacity-50"
        >
          علّمهم براند
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`تأرشف ${ids.length} نشاط؟ بيتشالوا من قائمة المراجعة ومن غير حذف.`)) return;
            start(async () => {
              const r = await archiveMany(ids);
              setMessage(r.error ?? `اتأرشف ${r.ok}`);
            });
          }}
          className="min-h-12 rounded-2xl border border-line px-2 text-xs text-muted disabled:opacity-50"
        >
          أرشف المعروض
        </button>
      </div>
      {message ? <p className="text-xs text-muted">{message}</p> : null}
    </div>
  );
}
