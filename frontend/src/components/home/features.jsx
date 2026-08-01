import { motion } from "framer-motion";
import { featureCards } from "../../data/appData";

function Features() {
  return (
    <section
      id="features"
      className="bg-slate-950 py-24 text-white"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
            Premium clinical toolkit
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Everything needed for a credible AI healthcare demo
          </h2>
          <p className="mt-5 text-lg leading-8 text-slate-400">
            HeartGuard AI combines a polished SaaS interface with a no-database
            workflow that can later connect to Express, MongoDB, and FastAPI.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.04 }}
                className="group rounded-2xl border border-slate-800 bg-slate-900/65 p-6 shadow-lg transition hover:-translate-y-1 hover:border-cyan-400/50"
              >
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                  <Icon size={22} />
                </div>
                <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 leading-7 text-slate-400">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Features;
