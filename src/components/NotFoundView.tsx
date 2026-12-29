import { ArrowLeft, Search } from "lucide-react";

interface NotFoundViewProps {
  path?: string;
  navigate: (to: string) => void;
}

export function NotFoundView({ path, navigate }: NotFoundViewProps) {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-teal-700 mb-2">
        404 &middot; Page Not Found
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
        Page not found
      </h1>
      <p className="text-sm sm:text-base text-slate-600 mb-8 max-w-lg mx-auto leading-relaxed">
        The page{path ? ` (${path})` : ""} does not exist on homevisit.ai. Try searching the US or
        Canadian home care directory instead.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
          Search US Directory
        </button>
        <button
          type="button"
          onClick={() => navigate("/ca")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse Canada Directory
        </button>
      </div>
    </main>
  );
}
