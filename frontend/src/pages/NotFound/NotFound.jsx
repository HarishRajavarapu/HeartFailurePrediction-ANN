import { ArrowLeft, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-white">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl border border-slate-800 bg-slate-900 text-cyan-300">
          <SearchX size={28} />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
          404
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-4 leading-7 text-slate-400">
          The page you requested is not available in HeartGuard AI.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-semibold text-white"
        >
          <ArrowLeft size={18} />
          Back home
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
