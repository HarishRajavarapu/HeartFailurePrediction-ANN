import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { faqs } from "../../data/appData";

function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-slate-900/45 px-6 py-24">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
            FAQ
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-white">
            Clear answers before backend work begins
          </h2>
          <p className="mt-5 leading-8 text-slate-400">
            This MVP avoids database setup while keeping the future production
            architecture straightforward.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, index) => (
            <div key={item.question} className="rounded-2xl border border-slate-800 bg-slate-950/70">
              <button
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-white"
                onClick={() => setOpen(open === index ? -1 : index)}
              >
                {item.question}
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-cyan-300 transition ${open === index ? "rotate-180" : ""}`}
                />
              </button>
              {open === index && (
                <p className="border-t border-slate-800 px-5 py-4 leading-7 text-slate-400">
                  {item.answer}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
