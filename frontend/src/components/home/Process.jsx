import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { processSteps } from "../../data/appData";

function Process() {
  return (
    <section
      id="process"
      className="bg-slate-900/45 px-6 py-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <p className="font-semibold uppercase tracking-[0.24em] text-cyan-300">
            AI Workflow
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">
            How HeartGuard AI Works
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-400">
            From patient data to intelligent prediction, every step is powered
            by a backend-ready workflow.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-4">
          {processSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.07 }}
                className="relative rounded-2xl border border-slate-800 bg-slate-950/70 p-6"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
                    <Icon size={22} />
                  </div>
                  <span className="text-sm font-bold text-slate-500">0{index + 1}</span>
                </div>
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 leading-7 text-slate-400">{step.description}</p>
                {index !== processSteps.length - 1 && (
                  <div className="absolute -right-5 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-800 bg-slate-950 text-cyan-300 lg:flex">
                    <ArrowRight size={18} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Process;
