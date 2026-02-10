"use client";

import { useEffect, useMemo, useState } from "react";

type Health = { ok: boolean; time: string };

export default function Home() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [health, setHealth] = useState<Health | null>(null);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((x) => x.toLowerCase().includes(s));
  }, [q, items]);

  const add = () => {
    const v = q.trim();
    if (!v) return;
    setItems((prev) => [v, ...prev]);
    setQ("");
  };

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth({ ok: false, time: "error" }));
  }, []);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold">Mini Dashboard</h1>
          <p className="text-zinc-400">
            Simple full-stack demo: UI + API endpoint + basic filtering.
          </p>
          <div className="text-sm text-zinc-400">
            API status:{" "}
            <span className={health?.ok ? "text-emerald-400" : "text-rose-400"}>
              {health?.ok ? `OK (${health.time})` : "Not ready"}
            </span>
          </div>
        </header>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 space-y-3">
          <div className="flex gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              placeholder="Type something and press Enter…"
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 outline-none focus:border-zinc-600"
            />
            <button
              onClick={add}
              className="rounded-lg bg-zinc-100 text-zinc-950 px-4 py-2 font-medium hover:bg-white"
            >
              Add
            </button>
          </div>

          <div className="text-sm text-zinc-400">
            Showing {filtered.length} of {items.length}
          </div>

          <ul className="space-y-2">
            {filtered.map((x, i) => (
              <li
                key={`${x}-${i}`}
                className="rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-2"
              >
                {x}
              </li>
            ))}
            {!filtered.length && (
              <li className="text-zinc-500 text-sm">No items yet.</li>
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}
