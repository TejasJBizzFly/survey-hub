// import { Link } from 'react-router-dom';

// export default function NotFoundPage() {
//   return <div className="flex min-h-screen items-center justify-center px-4 text-center"><div><p className="text-6xl font-bold text-slate-200">404</p><h1 className="mt-4 text-xl font-bold">Page not found</h1><Link to="/" className="btn-primary mt-6">Go home</Link></div></div>;
// }

import { Link } from 'react-router-dom';
import { Compass, Home, ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 px-4 py-12 text-center">
      {/* Subtle decorative background blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-brand-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-brand-600/10 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/90 p-8 shadow-xl shadow-slate-200/60 backdrop-blur-sm sm:p-10">
        {/* Icon Badge */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-600/15 transition-transform duration-300 hover:scale-105 hover:rotate-6">
          <Compass className="h-8 w-8" />
        </div>

        {/* 404 Display */}
        <p className="mt-6 bg-gradient-to-r from-brand-600 to-slate-400 bg-clip-text text-7xl font-extrabold tracking-tight text-transparent select-none">
          404
        </p>

        {/* Copy */}
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>

        {/* Primary Action */}
        <Link
          to="/"
          className="btn-primary group mt-7 inline-flex w-full items-center justify-center gap-2 shadow-sm shadow-brand-600/20 transition-all duration-200 hover:shadow-md active:scale-[0.98]"
        >
          <Home size={17} />
          <span>Go home</span>
          <ArrowRight
            size={17}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </div>
    </div>
  );
}