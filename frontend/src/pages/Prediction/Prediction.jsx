import { Download, Loader2, RotateCcw, Save, Send, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardShell from "../../components/layout/DashboardShell";
import { predictionFields } from "../../data/appData";
import { predictHeartRisk } from "../../lib/riskEngine";
import { savePrediction } from "../../lib/storage";

function ResultMeter({ result }) {
  const color =
    result.risk === "High Risk"
      ? "text-red-300"
      : result.risk === "Medium Risk"
        ? "text-amber-300"
        : "text-emerald-300";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
      <div className="mx-auto grid h-48 w-48 place-items-center rounded-full border-[14px] border-slate-800 bg-slate-950">
        <div className="text-center">
          <p className={`text-4xl font-extrabold ${color}`}>{result.probability}%</p>
          <p className="mt-1 text-sm text-slate-400">Risk probability</p>
        </div>
      </div>
      <div className="mt-6 text-center">
        <p className={`text-2xl font-bold ${color}`}>{result.risk}</p>
        <p className="mt-2 text-slate-400">{result.confidence}% confidence score</p>
      </div>
    </div>
  );
}

function Prediction() {
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const defaultValues = useMemo(() => {
    return predictionFields.reduce(
      (acc, field) => ({ ...acc, [field.name]: field.defaultValue }),
      { patientName: "Demo Patient" },
    );
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { isSubmitting },
  } = useForm({ defaultValues });

  const submit = async (values) => {
    setSaved(false);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const next = predictHeartRisk(values);
    setResult(next);
    toast.success("Prediction generated");
  };

  const persistResult = () => {
    if (!result) return;
    const values = getValues();
    const prediction = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      patientName: values.patientName || "Unnamed Patient",
      createdAt: new Date().toISOString(),
      ...result,
      inputs: values,
    };
    savePrediction(prediction);
    setSaved(true);
    toast.success("Saved to local history");
  };

  const downloadReport = () => {
    if (!result) return;
    const values = getValues();
    const report = `
      <html>
        <head><title>HeartGuard AI Report</title></head>
        <body style="font-family: Arial, sans-serif; padding: 32px; color: #0f172a;">
          <h1>HeartGuard AI Prediction Report</h1>
          <p><strong>Patient:</strong> ${values.patientName || "Unnamed Patient"}</p>
          <p><strong>Risk:</strong> ${result.risk}</p>
          <p><strong>Probability:</strong> ${result.probability}%</p>
          <p><strong>Confidence:</strong> ${result.confidence}%</p>
          <p><strong>Recommendation:</strong> ${result.recommendation}</p>
          <p style="margin-top: 32px;">This is a decision-support demo, not a medical diagnosis.</p>
        </body>
      </html>
    `;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(report);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <DashboardShell title="Prediction" eyebrow="AI risk assessment">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Patient assessment form</h2>
              <p className="mt-1 text-sm text-slate-400">
                Fill every field to generate a local no-database prediction.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-200">
              <ShieldCheck size={16} />
              Local engine
            </div>
          </div>

          <form onSubmit={handleSubmit(submit)} className="grid gap-4 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-300">Patient Name</span>
              <input
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                {...register("patientName", { required: true })}
              />
            </label>

            {predictionFields.map((field) => (
              <label key={field.name}>
                <span className="mb-2 block text-sm font-semibold text-slate-300">{field.label}</span>
                {field.type === "select" ? (
                  <select
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                    {...register(field.name, { required: true })}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    min={field.min}
                    max={field.max}
                    step={field.step || 1}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                    {...register(field.name, { required: true, valueAsNumber: true })}
                  />
                )}
              </label>
            ))}

            <div className="flex flex-wrap gap-3 pt-3 md:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-bold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                {isSubmitting ? "Analyzing..." : "Run Prediction"}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset(defaultValues);
                  setResult(null);
                  setSaved(false);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 px-5 py-3 font-semibold text-slate-300"
              >
                <RotateCcw size={18} />
                Reset
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-6">
          {result ? (
            <>
              <ResultMeter result={result} />
              <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
                <h2 className="text-xl font-bold text-white">Recommendation</h2>
                <p className="mt-3 leading-7 text-slate-300">{result.recommendation}</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <button
                    onClick={persistResult}
                    disabled={saved}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 font-bold text-slate-950 disabled:opacity-60"
                  >
                    <Save size={18} />
                    {saved ? "Saved" : "Save Result"}
                  </button>
                  <button
                    onClick={downloadReport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 px-4 py-3 font-semibold text-slate-300"
                  >
                    <Download size={18} />
                    Download PDF
                  </button>
                </div>
              </section>
            </>
          ) : (
            <section className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-6">
              <h2 className="text-xl font-bold text-white">Result preview</h2>
              <p className="mt-3 leading-7 text-slate-400">
                Submit the form to view a circular risk meter, confidence score,
                and care recommendation.
              </p>
            </section>
          )}
        </aside>
      </div>
    </DashboardShell>
  );
}

export default Prediction;
