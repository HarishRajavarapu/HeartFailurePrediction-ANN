function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-slate-800 bg-slate-950 py-10 text-slate-400"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-bold text-white">HeartGuard AI</p>
          <p className="mt-1 text-sm">AI-powered cardiac risk intelligence. Local-first until your database is ready.</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <a className="transition hover:text-cyan-300" href="/#features">Features</a>
          <a className="transition hover:text-cyan-300" href="/prediction">Prediction</a>
          <a className="transition hover:text-cyan-300" href="/profile">Profile</a>
        </div>
        <p className="text-sm">© {new Date().getFullYear()} HeartGuard AI. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
