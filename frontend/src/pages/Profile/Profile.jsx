import { Camera, KeyRound, Save, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import DashboardShell from "../../components/layout/DashboardShell";
import { getProfile, saveProfile } from "../../lib/storage";

function Profile() {
  const [profile, setProfile] = useState(getProfile());
  const [avatarPreview, setAvatarPreview] = useState(profile.avatarUrl || "");
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ defaultValues: profile });

  const save = async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const next = saveProfile({ ...profile, ...values, avatarUrl: avatarPreview });
    setProfile(next);
    toast.success("Profile updated");
  };

  const changePassword = async (event) => {
    event.preventDefault();
    await new Promise((resolve) => setTimeout(resolve, 350));
    toast.success("Password change UI verified");
    event.currentTarget.reset();
  };

  const onAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <DashboardShell title="Profile" eyebrow="Account settings">
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <aside className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={profile.name}
                  className="h-28 w-28 rounded-2xl object-cover"
                />
              ) : (
                <div className="grid h-28 w-28 place-items-center rounded-2xl bg-cyan-400/10 text-3xl font-bold text-cyan-300">
                  {profile.avatar}
                </div>
              )}
              <label className="absolute -bottom-3 -right-3 grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-slate-700 bg-slate-950 text-cyan-300">
                <Camera size={18} />
                <input type="file" accept="image/*" onChange={onAvatar} className="hidden" />
              </label>
            </div>
            <h2 className="mt-6 text-2xl font-bold text-white">{profile.name}</h2>
            <p className="mt-1 text-slate-400">{profile.role}</p>
            <div className="mt-6 w-full rounded-2xl border border-slate-800 bg-slate-950 p-4 text-left">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
                <ShieldCheck size={16} />
                Local profile mode
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Profile and avatar updates are stored in browser storage until
                database persistence is added.
              </p>
            </div>
          </div>
        </aside>

        <section className="grid gap-6">
          <form onSubmit={handleSubmit(save)} className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
            <h2 className="text-xl font-bold text-white">Update profile</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                ["name", "Full Name"],
                ["email", "Email"],
                ["phone", "Phone"],
                ["organization", "Organization"],
                ["role", "Role"],
              ].map(([name, label]) => (
                <label key={name} className={name === "role" ? "md:col-span-2" : ""}>
                  <span className="mb-2 block text-sm font-semibold text-slate-300">{label}</span>
                  <input
                    type={name === "email" ? "email" : "text"}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                    {...register(name, { required: true })}
                  />
                </label>
              ))}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 font-bold text-white disabled:opacity-70"
            >
              <Save size={18} />
              {isSubmitting ? "Saving..." : "Save profile"}
            </button>
          </form>

          <form onSubmit={changePassword} className="rounded-2xl border border-slate-800 bg-slate-900/65 p-6">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-950 text-cyan-300">
                <KeyRound size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Change password</h2>
                <p className="mt-1 text-sm text-slate-400">UI ready for future JWT-backed authentication.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">Current password</span>
                <input
                  required
                  type="password"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                />
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-300">New password</span>
                <input
                  required
                  minLength={8}
                  type="password"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 outline-none transition focus:border-cyan-400"
                />
              </label>
            </div>
            <button className="mt-6 rounded-xl border border-slate-800 px-5 py-3 font-semibold text-slate-300">
              Update password
            </button>
          </form>
        </section>
      </div>
    </DashboardShell>
  );
}

export default Profile;
