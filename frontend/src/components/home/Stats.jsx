import { motion } from "framer-motion";
import { stats } from "../../data/appData";

function Stats() {
  return (
    <section className="border-y border-slate-800 bg-slate-950 py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: index * 0.06 }}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg transition hover:-translate-y-1 hover:border-cyan-400/50"
            >
              <Icon className="mb-5 text-cyan-300" size={30} />
              <h2 className="text-4xl font-bold text-white">{item.value}</h2>
              <p className="mt-2 text-sm text-slate-400">{item.label}</p>
            </motion.div>
          )})}
        </div>
      </div>
    </section>
  );
}

export default Stats;
