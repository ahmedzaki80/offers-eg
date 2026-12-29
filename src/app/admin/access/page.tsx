import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentStaff } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { AddAccessForm, RemoveButton, PasswordForm } from './forms';

export const dynamic = 'force-dynamic';

type Person = { id: string; email: string; full_name: string | null; role: 'admin' | 'editor'; created_at: string };

export default async function AccessPage() {
  const staff = await currentStaff();
  if (!staff) redirect('/login');

  let people: Person[] = [];
  let loadError: string | null = null;

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.rpc('staff_list');
    if (error) loadError = error.message;
    people = (data ?? []) as Person[];
  }

  const isOwner = staff.role === 'admin';

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/admin" className="text-sm text-muted">
        → لوحة التحكم
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">الصلاحيات</h1>
        <p className="text-sm leading-6 text-muted">
          المالك واحد، وبيملك إضافة المشرفين وشيلهم. المشرف بيدخل العروض والأنشطة زي المالك،
          بس مبيشيلش حد ومبيضيفش حد، ومبيلمسش حساب المالك.
        </p>
      </header>

      {loadError ? (
        <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">
          تعذّر تحميل القائمة: {loadError}
        </p>
      ) : null}

      <ul className="space-y-2">
        {people.map((person) => (
          <li key={person.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold" dir="ltr">
                  {person.email}
                </div>
                <div className="pt-1 text-xs text-muted">
                  {person.role === 'admin' ? 'المالك · كل الصلاحيات' : 'مشرف · عروض وأنشطة'}
                  {person.full_name ? ` · ${person.full_name}` : ''}
                </div>
              </div>
              {isOwner && person.role === 'editor' ? (
                <RemoveButton id={person.id} email={person.email} />
              ) : null}
            </div>
          </li>
        ))}
        {people.length === 0 && !loadError ? (
          <li className="rounded-2xl border border-line bg-sand px-4 py-3 text-sm text-muted">
            مفيش حد غيرك في القائمة.
          </li>
        ) : null}
      </ul>

      {isOwner ? <AddAccessForm /> : (
        <p className="rounded-2xl border border-line bg-sand px-4 py-3 text-sm text-muted">
          إضافة الصلاحيات وشيلها بيد المالك. إنت تقدر تدخل العروض والأنشطة من لوحة التحكم.
        </p>
      )}

      <PasswordForm />
    </main>
  );
}
