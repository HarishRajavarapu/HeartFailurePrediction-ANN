import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, PanelLeftClose, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { dashboardLinks } from "../../data/appData";
import { getProfile, logoutUser } from "../../lib/storage";

function DashboardShell({ title, eyebrow, children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const profile = getProfile();

  const logout = () => {
    logoutUser();
    toast.success("Signed out");
    navigate("/");
  };

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-800 bg-slate-950/95 px-4 py-5">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 shadow-lg shadow-cyan-500/20">
            <PanelLeftClose size={20} />
          </div>
          <div>
            <p className="text-base font-bold text-white">HeartGuard AI</p>
            <p className="text-xs text-slate-400">Clinical risk workspace</p>
          </div>
        </Link>
        <button
          className="grid h-9 w-9 place-items-center rounded-lg border border-slate-800 text-slate-300 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="mt-8 space-y-2">
        {dashboardLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.href}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/20"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`
              }
              onClick={() => setOpen(false)}
            >
              <Icon size={18} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-3">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="h-11 w-11 rounded-xl object-cover"
            />
          ) : (
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-800 text-sm font-bold text-cyan-300">
              {profile.avatar}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{profile.name}</p>
            <p className="truncate text-xs text-slate-400">{profile.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-red-400/50 hover:text-red-300"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">{sidebar}</div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/70"
            onClick={() => setOpen(false)}
            aria-label="Close navigation backdrop"
          />
          <div className="relative h-full">{sidebar}</div>
        </div>
      )}

      <main className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
                {eyebrow}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
            </div>
            <button
              className="grid h-11 w-11 place-items-center rounded-xl border border-slate-800 text-slate-300 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}

export default DashboardShell;
