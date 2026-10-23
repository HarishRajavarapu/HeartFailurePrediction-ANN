import {
  HeartPulse,
  ShieldCheck,
  Brain,
  Activity,
  ArrowRight,
  Play,
  LockKeyhole,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroImage from "../../assets/heartguard-hero.png";

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#0f1b33_0%,#020617_42%,#020617_100%)] pt-28">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

      <div className="relative mx-auto grid min-h-[calc(100vh-96px)] max-w-7xl items-center gap-12 px-6 pb-12 pt-8 lg:grid-cols-[1fr_0.92fr] lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-200">
            <HeartPulse size={18} />
            AI Powered Healthcare
          </div>

          <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-tight text-white md:text-7xl">
            Predict Heart Disease
            <span className="block bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
              Before It Becomes Critical.
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
            HeartGuard AI analyzes patient medical data using Artificial
            Intelligence and predicts heart disease risk within seconds. This
            no-database version is ready for polished demos while the backend
            can be connected later.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/prediction"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 font-semibold text-white shadow-xl shadow-cyan-500/25 transition hover:-translate-y-0.5"
            >
              Get Started
              <ArrowRight size={20} />
            </Link>
            <a
              href="#process"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 font-semibold text-white transition hover:border-cyan-400/60 hover:bg-slate-900"
            >
              <Play size={18} />
              Watch Demo
            </a>
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-3 gap-4">
            {[
              ["98.2%", "Accuracy"],
              ["10K+", "Predictions"],
              ["24/7", "Availability"],
            ].map(([value, label]) => (
              <div key={label} className="border-l border-slate-700 pl-4">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.7 }}
        >
          <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-slate-900 shadow-2xl shadow-cyan-950/30">
            <img
              src={heroImage}
              alt="AI rendered anatomical heart with clinical network analysis"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>

          <div className="pointer-events-none absolute -left-4 top-8 hidden rounded-2xl border border-slate-700 bg-slate-950/80 p-4 shadow-2xl backdrop-blur-xl sm:block">
            <Brain className="mb-2 text-cyan-300" size={22} />
            <p className="font-semibold text-white">AI Analysis</p>
            <p className="text-sm text-slate-400">Neural risk scoring</p>
          </div>

          <div className="pointer-events-none absolute -right-3 top-1/2 hidden rounded-2xl border border-slate-700 bg-slate-950/80 p-4 shadow-2xl backdrop-blur-xl sm:block">
            <Activity className="mb-2 text-red-300" size={22} />
            <p className="font-semibold text-white">98.2% Accuracy</p>
            <p className="text-sm text-slate-400">Target model quality</p>
          </div>

          <div className="pointer-events-none absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3 sm:left-auto sm:w-72">
            <div className="rounded-2xl border border-slate-700 bg-slate-950/80 p-4 backdrop-blur-xl">
              <ShieldCheck className="mb-2 text-emerald-300" size={20} />
              <p className="text-sm font-semibold text-white">100% Secure</p>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-950/80 p-4 backdrop-blur-xl">
              <LockKeyhole className="mb-2 text-cyan-300" size={20} />
              <p className="text-sm font-semibold text-white">Local Demo</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
