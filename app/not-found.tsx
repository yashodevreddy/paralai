import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ParaLaiMark } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 opacity-40">
        <ParaLaiMark size={48} />
      </div>
      <h1 className="text-4xl font-bold text-ink-900 dark:text-ink-100">404</h1>
      <p className="mt-2 text-lg text-ink-500 dark:text-ink-400">
        Page not found
      </p>
      <p className="mt-1 text-sm text-ink-400 dark:text-ink-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-6 flex items-center gap-2 rounded-lg bg-oxblood-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-oxblood-700/90"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
