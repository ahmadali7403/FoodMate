import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold text-primary">404</p>
      <h1 className="mt-1 text-2xl font-bold text-text">Page Not Found</h1>
      <p className="mt-2 text-xs sm:text-sm text-muted">
        The page you requested could not be found on FoodMate.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-primary-hover"
      >
        Back to Home
      </Link>
    </div>
  );
}
