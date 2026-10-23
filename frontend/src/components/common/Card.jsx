function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 transition hover:border-cyan-500 hover:-translate-y-1 ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;