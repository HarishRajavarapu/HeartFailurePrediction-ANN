function Button({
  children,
  variant = "primary",
  type = "button",
  className = "",
  ...props
}) {
  const base =
    "px-6 py-3 rounded-xl font-semibold transition duration-300";

  const styles = {
    primary:
      "bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:scale-105 shadow-lg shadow-cyan-500/20",

    secondary:
      "border border-slate-700 bg-slate-900 text-white hover:bg-slate-800",

    outline:
      "border border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-white",
  };

  return (
    <button
      type={type}
      className={`${base} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;