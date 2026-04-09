import Link from "next/link";
import { Scale, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <Scale className="mb-4 h-12 w-12 text-accent/40" />
      <h1 className="text-4xl font-bold text-navy dark:text-zinc-100">404</h1>
      <p className="mt-2 text-lg text-slate-500 dark:text-zinc-400">
        Page not found
      </p>
      <p className="mt-1 text-sm text-slate-400 dark:text-zinc-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent/90"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
