function AnimatedButton({ text = "Get Started", onClick }) {
  return (
    <button className="discover-btn" onClick={onClick}>
      <span className="discover-text">{text}</span>

      <span className="discover-svg">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 74 74"
          fill="none"
        >
          <path
            d="M23 37H51"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M41 27L51 37L41 47"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
}

export default AnimatedButton;