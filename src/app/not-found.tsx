import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#060609] text-zinc-100 flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
        404 // SIGNAL LOST
      </p>
      <h1 className="font-heading text-4xl md:text-5xl font-bold mt-2">
        Page Not Found
      </h1>
      <p className="text-sm text-zinc-400 mt-3 max-w-md">
        The requested route does not exist on this deployment.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-full bg-accent text-obsidian font-mono text-xs font-semibold uppercase tracking-wider hover:brightness-110 transition"
      >
        Return to Portfolio
      </Link>
    </main>
  );
}