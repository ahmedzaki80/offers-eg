import { CardSkeleton } from '@/components/business-card';

export default function BrandsLoading() {
  return (
    <main className="min-h-dvh pb-16">
      <header className="hero-mesh border-b border-line">
        <div className="mx-auto max-w-5xl px-4 pb-5 pt-5 md:px-6">
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="skeleton mt-4 h-7 w-56 rounded-xl" />
          <div className="skeleton mt-2 h-3 w-40 rounded-full" />
          <div className="skeleton mt-4 h-13 w-full rounded-2xl py-6" />
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-4 md:px-6">
        <div className="grid gap-2.5 md:grid-cols-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <CardSkeleton key={index} index={index} />
          ))}
        </div>
      </div>
    </main>
  );
}
