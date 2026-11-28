// export default function Loading({ label = 'Loading...' }) {
//   return <div className="flex min-h-48 items-center justify-center text-sm text-slate-500"><div className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />{label}</div>;
// }

export default function Loading({ label = 'Loading...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-56 flex-col items-center justify-center px-4 py-12"
    >
      <div className="flex flex-col items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 px-8 py-6 shadow-sm backdrop-blur-sm">
        {/* Layered Spinner */}
        <div className="relative flex h-11 w-11 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-slate-100" />
          <div className="h-11 w-11 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          <div className="absolute h-2.5 w-2.5 animate-pulse rounded-full bg-brand-600/80" />
        </div>

        {/* Label */}
        <p className="text-sm font-medium tracking-tight text-slate-600">
          {label}
        </p>
      </div>
    </div>
  );
}