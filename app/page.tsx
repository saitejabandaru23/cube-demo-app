"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Analytics = {
  ok: boolean;
  range: string;
  generatedAt: string;
  kpis: {
    totalQueries: number;
    avgLatencyMs: number;
    totalErrors: number;
    errorRatePct: number;
  };
  series: { date: string; queries: number; latency: number; errors: number }[];
};

const DEMO_USER_KEY = "cube_demo_user";

function Card({ title, value, sub }: { title: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 shadow-sm">
      <div className="text-sm text-zinc-400">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {sub ? <div className="mt-1 text-xs text-zinc-500">{sub}</div> : null}
    </div>
  );
}

export default function Home() {
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [range, setRange] = useState<"7d" | "30d" | "90d">("7d");
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const u = localStorage.getItem(DEMO_USER_KEY);
    if (u) setUser(u);
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?range=${range}`);
      const json = (await res.json()) as Analytics;
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, range]);

  const chartData = useMemo(() => data?.series ?? [], [data]);

  const login = () => {
    const v = email.trim();
    if (!v) return;
    localStorage.setItem(DEMO_USER_KEY, v);
    setUser(v);
  };

  const logout = () => {
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
    setEmail("");
    setData(null);
  };

  if (!user) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div className="text-2xl font-semibold">AI Analytics Infrastructure Prototype </div>
          <div className="mt-2 text-sm text-zinc-400">
            Demo login (no password). This is a deployed full-stack prototype with API + charts.
          </div>

          <div className="mt-6 space-y-2">
            <label className="text-sm text-zinc-300">Email</label>
            <input
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 outline-none focus:border-zinc-600"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
            />
            <button
              onClick={login}
              className="w-full rounded-xl bg-zinc-100 text-zinc-950 py-2 font-medium hover:bg-white"
            >
              Continue
            </button>
          </div>

          <div className="mt-4 text-xs text-zinc-500">
            Tip: use any email. This simulates auth to show a real product flow.
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-3xl font-semibold">AI Analytics Infrastructure Prototype </div>
            <div className="mt-1 text-sm text-zinc-400">
              Signed in as <span className="text-zinc-200">{user}</span>
              {data?.generatedAt ? (
                <span className="ml-2 text-zinc-500">• updated {new Date(data.generatedAt).toLocaleString()}</span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as any)}
              className="rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm outline-none focus:border-zinc-600"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>

            <button
              onClick={load}
              className="rounded-xl bg-zinc-100 text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-white"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              onClick={logout}
              className="rounded-xl border border-zinc-800 bg-transparent px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-900/40"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Card
            title="Total queries"
            value={data ? data.kpis.totalQueries.toLocaleString() : "—"}
            sub="Across selected range"
          />
          <Card
            title="Avg latency"
            value={data ? `${data.kpis.avgLatencyMs} ms` : "—"}
            sub="API response time"
          />
          <Card
            title="Total errors"
            value={data ? data.kpis.totalErrors.toLocaleString() : "—"}
            sub="Simulated failures"
          />
          <Card
            title="Error rate"
            value={data ? `${data.kpis.errorRatePct}%` : "—"}
            sub="Errors / queries"
          />
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold">Query volume</div>
              <div className="text-sm text-zinc-400">API-backed time series</div>
            </div>
            <div className="text-xs text-zinc-500">Endpoint: /api/analytics</div>
          </div>

          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="queries" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <div className="text-lg font-semibold">Notes</div>
          <ul className="mt-2 text-sm text-zinc-400 list-disc pl-5 space-y-1">
            <li>Full-stack Next.js app with deployed API routes.</li>
            <li>Demo auth flow via localStorage to show real product UX.</li>
            <li>Analytics endpoint returns KPIs + chart series and supports date-range filters.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
