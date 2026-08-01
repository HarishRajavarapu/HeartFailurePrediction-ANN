import { ArrowRight, HeartPulse, KeyRound, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../lib/storage";

function Login() {
  const [forgotMode, setForgotMode] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "harish@example.com",
      password: "HeartGuard123",
    },
  });

  const submit = async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 450));

    if (forgotMode) {
      toast.success("Password reset UI verified");
      setForgotMode(false);
      return;
    }

    loginUser({
      name: "Harish Kumar",
      email: values.email,
      role: "Product Demo User",
      phone: "+91 98765 43210",
      organization: "HeartGuard AI",
      avatar: "HK",
    });
    toast.success("Welcome back");
    navigate("/dashboard");
  };

  return (
    <main className="grid min-h-screen bg-slate-950 text-white lg:grid-cols-[0.95fr_1.05fr]">
      <section className="hidden border-r border-slate-800 bg-[radial-gradient(circle_at_top,#102042_0%,#020617_50%)] px-10 py-12 lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400">
            <HeartPulse size={22} />
          </div>
          <span className="text-xl font-bold">HeartGuard AI</span>
        </Link>
        <div className="mt-auto max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
            Secure clinical workspace
          </p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight">
            Continue monitoring cardiac risk with confidence.
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">
            Login is fully wired for the demo using local auth state. JWT and
            database persistence can replace it later without changing the UI.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400">
              <HeartPulse size={20} />
            </div>
            <span className="text-lg font-bold">HeartGuard AI</span>
          </Link>

          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
            {forgotMode ? "Forgot password" : "Welcome back"}
          </p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            {forgotMode ? "Reset access" : "Sign in to your account"}
          </h2>
          <p className="mt-3 leading-7 text-slate-400">
            {forgotMode
              ? "Enter your email to preview the reset flow."
              : "Use the prefilled demo credentials or enter your own email."}
          </p>

          <form onSubmit={handleSubmit(submit)} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-300">Email</span>
              <span className="relative block">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="email"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 px-10 py-3.5 outline-none transition focus:border-cyan-400"
                  {...register("email", { required: "Email is required" })}
                />
              </span>
              {errors.email && <span className="mt-1 block text-sm text-red-300">{errors.email.message}</span>}
            </label>

            {!forgotMode && (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-300">Password</span>
                <span className="relative block">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="password"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-10 py-3.5 outline-none transition focus:border-cyan-400"
                    {...register("password", { required: "Password is required" })}
                  />
                </span>
                {errors.password && <span className="mt-1 block text-sm text-red-300">{errors.password.message}</span>}
              </label>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Processing..." : forgotMode ? "Send reset link" : "Sign in"}
              <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
            <button
              className="font-semibold text-cyan-300"
              onClick={() => setForgotMode((value) => !value)}
            >
              {forgotMode ? "Back to sign in" : "Forgot password?"}
            </button>
            <Link to="/register" className="text-slate-300 hover:text-white">
              Create an account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
