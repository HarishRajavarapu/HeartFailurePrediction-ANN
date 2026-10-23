import { ChevronLeft, ChevronRight, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import DashboardShell from "../../components/layout/DashboardShell";
import { deletePrediction, getPredictions } from "../../lib/storage";

const pageSize = 5;

function riskTone(risk) {
  if (risk === "High Risk") return "border-red-400/25 bg-red-400/10 text-red-200";
  if (risk === "Medium Risk") return "border-amber-400/25 bg-amber-400/10 text-amber-200";
  return "border-emerald-400/25 bg-emerald-400/10 text-emerald-200";
}

function History() {
  const [predictions, setPredictions] = useState(getPredictions());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return predictions.filter((item) => {
      const matchesQuery = item.patientName.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === "All" || item.risk === filter;
      return matchesQuery && matchesFilter;
    });
  }, [filter, predictions, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const remove = (id) => {
    setPredictions(deletePrediction(id));
    setPage(1);
    toast.success("Prediction deleted");
  };

  return (
    <DashboardShell title="Prediction History" eyebrow="Local records">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/65">
        <div className="flex flex-col gap-4 border-b border-slate-800 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Saved predictions</h2>
            <p className="mt-1 text-sm text-slate-400">
              Search, filter, paginate, and remove local prediction records.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search patient"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-10 py-3 text-sm outline-none transition focus:border-cyan-400 sm:w-64"
              />
            </label>
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              {["All", "Low Risk", "Medium Risk", "High Risk"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-950/70 text-xs uppercase tracking-[0.18em] text-slate-500">
              <tr>
                <th className="px-5 py-4">Patient</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Risk</th>
                <th className="px-5 py-4">Probability</th>
                <th className="px-5 py-4">Confidence</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {pageItems.map((item) => (
                <tr key={item.id} className="text-sm text-slate-300">
                  <td className="px-5 py-4 font-semibold text-white">{item.patientName}</td>
                  <td className="px-5 py-4">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${riskTone(item.risk)}`}>
                      {item.risk}
                    </span>
                  </td>
                  <td className="px-5 py-4">{item.probability}%</td>
                  <td className="px-5 py-4">{item.confidence}%</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => remove(item.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 text-slate-400 transition hover:border-red-400/50 hover:text-red-300"
                      aria-label={`Delete ${item.patientName} prediction`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="px-5 py-12 text-center text-slate-400">No predictions match your search.</div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">
            Showing {pageItems.length} of {filtered.length} records
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 px-3 py-2 text-sm font-semibold text-slate-300 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Prev
            </button>
            <span className="rounded-xl border border-slate-800 px-3 py-2 text-sm text-slate-300">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 px-3 py-2 text-sm font-semibold text-slate-300 disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}

export default History;
