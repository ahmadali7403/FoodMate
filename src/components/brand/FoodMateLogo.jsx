import Link from "next/link";

export function FoodMateLogo({ className = "", light = false }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg ${className}`}
      aria-label="FoodMate Home"
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Red map-pin silhouette with a crisp white heart inside */}
        <path
          d="M18 2C10.82 2 5 7.72 5 14.78C5 23.45 16.36 33.19 17.34 34.01C17.72 34.33 18.28 34.33 18.66 34.01C19.64 33.19 31 23.45 31 14.78C31 7.72 25.18 2 18 2Z"
          fill="#D40000"
        />
        <path
          d="M18 21.8C17.77 21.8 17.55 21.72 17.37 21.56C13.68 18.38 11.4 16.21 11.4 13.57C11.4 11.46 13.02 9.85 15.08 9.85C16.26 9.85 17.38 10.42 18 11.31C18.62 10.42 19.74 9.85 20.92 9.85C22.98 9.85 24.6 11.46 24.6 13.57C24.6 16.21 22.32 18.38 18.63 21.56C18.45 21.72 18.23 21.8 18 21.8Z"
          fill="#FFFFFF"
        />
      </svg>
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-text"
        }`}
      >
        Food<span className="text-primary">Mate</span>
      </span>
    </Link>
  );
}
