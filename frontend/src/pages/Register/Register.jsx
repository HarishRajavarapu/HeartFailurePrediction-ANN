import { ArrowRight, BadgeCheck, HeartPulse, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, saveProfile } from "../../lib/storage";

function Register() {
  const [verificationSent, setVerificationSent] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "Harish Kumar",
      email: "harish@example.com",
      organization: "HeartGuard AI",
      password: "HeartGuard123",
    },
  });

  const submit = async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const profile = {
      name: values.name,
      email: values.email,
      role: "Product Demo User",
      phone: "+91 98765 43210",
      organization: values.organization,
    };
    saveProfile(profile);
    loginUser(profile);
    setVerificationSent(true);
    toast.success("Account created");
    setTimeout(() => navigate("/dashboard"), 550);
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl overflow-hidden rounded-[28px] border border-slate-800 bg-slate-900/40 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="flex flex-col justify-between bg-[radial-gradient(circle_at_top_left,#13315f_0%,#020617_52%)] p-8 lg:p-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400">
              <HeartPulse size={22} />
            </div>
            <span className="text-xl font-bold">HeartGuard AI</span>
          </Link>

          <div className="my-16">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              Start assessment
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
              Create a secure workspace for cardiac risk predictions.
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-300">
              This registration flow includes email verification UI while keeping
              data local until the backend is connected.
            </p>
          </div>

          <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-3 lg:grid-cols-1">
            {["JWT-ready auth screens", "No database dependency", "Mobile-friendly dashboard"].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <BadgeCheck className="text-cyan-300" size={17} />
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-lg">
            {verificationSent && (
              <div className="mb-6 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm text-emerald-200">
                Email verification UI completed. Redirecting to dashboard.
              </div>
            )}

            <h2 className="text-3xl font-bold tracking-tight">Create account</h2>
            <p className="mt-2 text-slate-400">Set up the local demo profile.</p>

            <form onSubmit={handleSubmit(submit)} className="mt-8 grid gap-4">
              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">Full name</span>
                <span className="relative block">
                  <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-10 py-3.5 outline-none transition focus:border-cyan-400"
                    {...register("name", { required: "Name is required" })}
                  />
                </span>
                {errors.name && <span className="mt-1 block text-sm text-red-300">{errors.name.message}</span>}
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">Email</span>
                <span className="relative block">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="email"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-10 py-3.5 outline-none transition focus:border-cyan-400"
                    {...register("email", { required: "Email is required" })}
                  />
                </span>
                {errors.email && <span className="mt-1 block text-sm text-red-300">{errors.email.message}</span>}
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">Organization</span>
                <input
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3.5 outline-none transition focus:border-cyan-400"
                  {...register("organization", { required: "Organization is required" })}
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">Password</span>
                <input
                  type="password"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3.5 outline-none transition focus:border-cyan-400"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 8, message: "Use at least 8 characters" },
                  })}
                />
                {errors.password && <span className="mt-1 block text-sm text-red-300">{errors.password.message}</span>}
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:opacity-70"
              >
                {isSubmitting ? "Creating..." : "Create account"}
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-cyan-300">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
