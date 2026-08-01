import { Activity, AlertTriangle, BadgeCheck, HeartPulse, Plus, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import DashboardShell from "../../components/layout/DashboardShell";
import { getPredictions, getProfile } from "../../lib/storage";

function Dashboard() {
  const profile = getProfile();
  const predictions = getPredictions();
  const latest = predictions[0];
  const highRiskCount = predictions.filter((item) => item.risk === "High Risk").length;
  const averageRisk = predictions.length
    ? Math.round(predictions.reduce((sum, item) => sum + item.probability, 0) / predictions.length)
    : 0;

  const chartData = predictions
    .slice(0, 7)
    .reverse()
    .map((item) => ({
      name: new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      risk: item.probability,
    }));

  const cards = [
    {
      label: "Prediction Count",
      value: predictions.length,
      icon: Activity,
      accent: "text-cyan-300",
    },
    {
      label: "Average Risk",
      value: `${averageRisk}%`,
      icon: TrendingUp,
      accent: "text-blue-300",
    },
    {
      label: "High Risk Cases",
      value: highRiskCount,
      icon: AlertTriangle,
      accent: "text-red-300",
    },
    {
      label: "Model Accuracy",
      value: "98.2%",
      icon: BadgeCheck,
      accent: "text-emerald-300",
    },
  ];

  return (
    <DashboardShell title="Dashboard" eyebrow={`Welcome, ${profile.name.split(" ")[0] || "there"}`}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-400">{card.label}</p>
                <Icon className={card.accent} size={21} />
              </div>
              <p className="mt-4 text-3xl font-bold text-white">{card.value}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Risk trend</h2>
              <p className="mt-1 text-sm text-slate-400">Last seven local predictions</p>
            </div>
            <Link
              to="/prediction"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950"
            >
              <Plus size={17} />
              New Prediction
            </Link>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                />
                <Area type="monotone" dataKey="risk" stroke="#06b6d4" fill="url(#riskGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <h2 className="text-xl font-bold text-white">Recent Prediction</h2>
          {latest ? (
            <div className="mt-5">
              <div className="grid h-20 w-20 place-items-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <HeartPulse size={34} />
              </div>
              <p className="mt-5 text-sm text-slate-400">{latest.patientName}</p>
              <p className="mt-2 text-3xl font-bold text-white">{latest.risk}</p>
              <p className="mt-2 text-slate-400">{latest.probability}% probability · {latest.confidence}% confidence</p>
              <p className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm leading-6 text-slate-300">
                {latest.recommendation}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-slate-400">No predictions yet.</p>
          )}
        </aside>
      </div>
    </DashboardShell>
  );
}

export default Dashboard;
