function Badge({ children }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-medium">
      {children}
    </div>
  );
}

export default Badge;