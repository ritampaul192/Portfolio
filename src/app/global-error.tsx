"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>Ritam Paul | Applied AI, NLP &amp; Full-Stack Engineer</title>
        <meta
          name="description"
          content="Portfolio of Ritam Paul — B.Tech CSE (AI & ML) undergraduate and 2x National Hackathon Finalist building transformer NLP pipelines, predictive decision-support systems, and full-stack web applications."
        />
        <link
          rel="canonical"
          href="https://portfolio-gules-eta-rt75b3pwhf.vercel.app"
        />
      </head>
      <body className="bg-[#060609] text-zinc-100 min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold">Temporary Render Issue</h1>
        <p className="text-sm text-zinc-400 mt-2">
          Click below to reload the portfolio workspace.
        </p>
        <button
          onClick={() => reset()}
          className="mt-4 px-5 py-2 rounded-full bg-cyan-400 text-black font-mono text-xs font-semibold uppercase"
        >
          Reload
        </button>
      </body>
    </html>
  );
}