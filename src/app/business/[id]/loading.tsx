export default function BusinessLoading() {
  return (
    <main className="min-h-dvh pb-24">
      <header className="hero-mesh border-b border-line">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-5 md:px-6">
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="mt-5 flex items-center gap-4">
            <div className="skeleton h-24 w-24 rounded-3xl" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-6 w-40 rounded-xl" />
              <div className="skeleton h-3 w-24 rounded-full" />
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-2.5 px-4 py-5 md:px-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-3xl border border-line bg-white p-4">
            <div className="skeleton h-3 w-24 rounded-full" />
            <div className="skeleton mt-3 h-3.5 w-3/4 rounded-full" />
            <div className="skeleton mt-3 h-11 w-36 rounded-xl" />
          </div>
        ))}
      </div>
    </main>
  );
}
