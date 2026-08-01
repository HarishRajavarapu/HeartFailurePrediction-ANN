function SectionTitle({ badge, title, subtitle }) {
  return (
    <div className="text-center mb-16">
      <p className="uppercase tracking-widest text-cyan-400 font-semibold">
        {badge}
      </p>

      <h2 className="text-4xl md:text-5xl font-bold text-white mt-3">
        {title}
      </h2>

      <p className="text-slate-400 max-w-2xl mx-auto mt-5">
        {subtitle}
      </p>
    </div>
  );
}

export default SectionTitle;