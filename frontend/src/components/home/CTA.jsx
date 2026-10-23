import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

function CTA() {
  return (
    <section className="bg-slate-950 px-6 py-24">
      <div className="mx-auto grid max-w-7xl gap-8 rounded-[28px] border border-cyan-400/20 bg-gradient-to-br from-blue-600/25 via-slate-900 to-cyan-500/20 p-8 shadow-2xl shadow-cyan-950/30 md:grid-cols-[1fr_auto] md:items-center md:p-12">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-200">
            <ShieldCheck size={16} />
            No database required right now
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            Ready to run a polished prediction workflow?
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">
            Use the finished client-side app now, then connect MongoDB,
            JWT, and FastAPI when you are ready.
          </p>
        </div>

        <Link
          to="/prediction"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-slate-950 transition hover:-translate-y-0.5"
        >
          Get Started
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}

export default CTA;
