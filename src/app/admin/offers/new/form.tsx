'use client';

import { useFormState } from 'react-dom';
import { useRef, useState } from 'react';
import { saveOffer, type FormState } from '../../actions';
import { supabaseBrowser } from '@/lib/supabase/client';
import { IconSpark } from '@/components/icons';

const initial: FormState = {};

const DURATIONS = [
  { days: 3, label: '٣ أيام' },
  { days: 7, label: 'أسبوع' },
  { days: 14, label: 'أسبوعين' },
  { days: 30, label: 'شهر' },
];

/**
 * The phone form: what he needs to post an offer is a shop, a title, a price,
 * a photo and a button. Everything technical moved behind "تفاصيل إضافية".
 */
export default function NewOfferForm({
  categories,
  businessNames,
}: {
  categories: { id: number; name_ar: string }[];
  businessNames: string[];
}) {
  const [state, action] = useFormState(saveOffer, initial);
  const [photo, setPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [customDate, setCustomDate] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPickPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const client = supabaseBrowser();
    if (!client) {
      setPhotoError('مفيش اتصال بقاعدة البيانات، الصورة مش هتترفع.');
      return;
    }
    setPhotoError(null);
    setUploading(true);
    const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const stamp = new Date().toISOString().slice(0, 10);
    const path = `${stamp}/${crypto.randomUUID()}.${ext}`;
    const { error } = await client.storage
      .from('offer-images')
      .upload(path, file, { cacheControl: '31536000', contentType: file.type || 'image/jpeg', upsert: false });
    if (error) {
      setPhotoError(`الصورة مترفعتش: ${error.message}`);
      setUploading(false);
      return;
    }
    const { data } = client.storage.from('offer-images').getPublicUrl(path);
    setPhoto(data.publicUrl);
    setUploading(false);
  }

  return (
    <form action={action} className="space-y-3.5">
      {/* Photo first: it is the offer. */}
      <div>
        <input type="file" ref={fileRef} accept="image/*" capture="environment" onChange={onPickPhoto} className="hidden" />
        <input type="hidden" name="cover_path" value={photo ?? ''} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="tap relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-sand/70 text-sm text-muted"
        >
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="صورة العرض" className="h-full w-full object-cover" />
          ) : uploading ? (
            <span>بيرفع الصورة…</span>
          ) : (
            <span className="flex flex-col items-center gap-1.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand shadow-card">
                <IconSpark className="h-5 w-5" />
              </span>
              <span className="font-semibold text-ink">صوّر العرض أو اختار صورة</span>
              <span className="text-[11px]">الصورة هي أول حاجة الناس تشوفها</span>
            </span>
          )}
          {photo ? (
            <span className="absolute bottom-2 start-2 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] text-white">
              تغيير الصورة
            </span>
          ) : null}
        </button>
        {photoError ? <p className="pt-1 text-[11px] text-clay">{photoError}</p> : null}
      </div>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-muted">أو رابط صورة المنتج من صفحة البراند</span>
        <input
          name="product_image_url"
          type="url"
          dir="ltr"
          inputMode="url"
          placeholder="https://…/product.jpg"
          className="h-12 w-full rounded-xl border border-line px-3 text-[13px] outline-none focus:border-brand/40"
        />
        <span className="block text-[11px] leading-5 text-muted">
          بنحمّلها وبنخزّنها عندنا، مش بنسيبها مربوطة بموقع البراند. لو الرابط مش راضي يتحمّل، صوّر المنتج من الموبايل فوق.
        </span>
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-muted">المتجر</span>
        <input
          name="business_name"
          required
          list="business-names"
          autoComplete="off"
          placeholder="اكتب اسم المتجر"
          className="h-12 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand/40"
        />
        <datalist id="business-names">
          {businessNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-muted">العرض في سطر</span>
        <input
          name="title"
          required
          placeholder="مثال: وجبة برجر مزدوجة بـ ١٨٩ بدل ٢٦٠"
          className="h-12 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand/40"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-muted">الفئة</span>
        <select
          name="category_id"
          required
          defaultValue=""
          className="h-12 w-full appearance-none rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand/40"
        >
          <option value="" disabled>
            اختار الفئة
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name_ar}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[12px] font-semibold text-muted">سعر العرض</span>
          <input
            name="offer_price"
            required
            inputMode="decimal"
            dir="ltr"
            placeholder="189"
            className="h-12 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand/40"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[12px] font-semibold text-muted">قبل الخصم</span>
          <input
            name="original_price"
            inputMode="decimal"
            dir="ltr"
            placeholder="260"
            className="h-12 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand/40"
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold text-muted">العرض شغال لمدة</span>
          <button
            type="button"
            onClick={() => setCustomDate((value) => !value)}
            className="text-[11px] font-semibold text-brand"
          >
            {customDate ? 'اختيار سريع' : 'تاريخ محدد'}
          </button>
        </div>
        {customDate ? (
          <input
            type="date"
            name="ends_at"
            dir="ltr"
            required
            className="h-12 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand/40"
          />
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {DURATIONS.map((duration) => (
              <label key={duration.days}>
                <input
                  type="radio"
                  name="ends_days"
                  value={duration.days}
                  defaultChecked={duration.days === 7}
                  className="peer sr-only"
                />
                <span className="tap block rounded-xl border border-line bg-white py-2 text-center text-[12px] font-semibold peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white">
                  {duration.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      <details className="rounded-2xl border border-line bg-white/60 px-3 py-2">
        <summary className="cursor-pointer text-[12px] font-semibold text-muted">تفاصيل إضافية (اختياري)</summary>
        <div className="space-y-3 pt-3">
          <label className="block space-y-1">
            <span className="text-[12px] text-muted">وصف</span>
            <textarea name="description" rows={2} className="w-full rounded-xl border border-line px-3 py-2 text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-muted">الشروط</span>
            <textarea name="terms" rows={2} className="w-full rounded-xl border border-line px-3 py-2 text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-muted">لينك المصدر</span>
            <input name="source_url" dir="ltr" className="w-full rounded-xl border border-line px-3 py-2 text-sm" />
          </label>
          <label className="block space-y-1">
            <span className="text-[12px] text-muted">سطر المصدر</span>
            <input name="attribution" className="w-full rounded-xl border border-line px-3 py-2 text-sm" />
          </label>
        </div>
      </details>

      {state.error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm">{state.error}</p>
      ) : null}
      {state.ok ? <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">{state.ok}</p> : null}

      <div className="sticky bottom-3 z-10 flex gap-2 rounded-2xl bg-surface/90 p-1 backdrop-blur">
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={uploading}
          className="tap h-12 flex-1 rounded-xl bg-brand text-sm font-bold text-white disabled:opacity-60"
        >
          انشر العرض
        </button>
        <button
          type="submit"
          name="intent"
          value="draft"
          disabled={uploading}
          className="tap h-12 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink disabled:opacity-60"
        >
          كمسودة
        </button>
      </div>
    </form>
  );
}
