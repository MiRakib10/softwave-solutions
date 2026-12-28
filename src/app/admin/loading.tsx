export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="surface-card rounded-3xl p-6 sm:p-7">
        <div className="h-3 w-36 rounded-full bg-white/10" />
        <div className="mt-3 h-7 w-64 rounded-lg bg-white/10" />
        <div className="mt-2 h-3.5 w-96 max-w-full rounded-full bg-white/5" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="surface-card rounded-2xl p-5">
            <div className="h-3 w-20 rounded-full bg-white/10" />
            <div className="mt-4 h-8 w-24 rounded-lg bg-white/10" />
            <div className="mt-2 h-2.5 w-28 rounded-full bg-white/5" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="surface-card h-64 rounded-2xl p-6">
          <div className="h-5 w-40 rounded-lg bg-white/10" />
          <div className="mt-5 space-y-3">
            <div className="h-12 rounded-xl bg-white/5" />
            <div className="h-12 rounded-xl bg-white/5" />
            <div className="h-12 rounded-xl bg-white/5" />
          </div>
        </div>
        <div className="surface-card h-64 rounded-2xl p-6">
          <div className="h-5 w-40 rounded-lg bg-white/10" />
          <div className="mt-5 space-y-3">
            <div className="h-12 rounded-xl bg-white/5" />
            <div className="h-12 rounded-xl bg-white/5" />
            <div className="h-12 rounded-xl bg-white/5" />
          </div>
        </div>
      </div>
    </div>
  );
}
