export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") ?? "7d";

  const days = range === "30d" ? 30 : range === "90d" ? 90 : 7;

  // generate simple deterministic-ish data
  const now = new Date();
  const data = Array.from({ length: days }).map((_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (days - 1 - i));
    const base = 1200 + i * 15;
    const noise = (i % 7) * 18;
    const queries = base + noise;
    const latency = 85 + (i % 10) * 3; // ms
    const errors = i % 13 === 0 ? 6 : i % 11 === 0 ? 4 : 1;

    return {
      date: d.toISOString().slice(0, 10),
      queries,
      latency,
      errors,
    };
  });

  const totalQueries = data.reduce((a, b) => a + b.queries, 0);
  const avgLatency = Math.round(data.reduce((a, b) => a + b.latency, 0) / data.length);
  const totalErrors = data.reduce((a, b) => a + b.errors, 0);
  const errorRate = +(totalErrors / Math.max(totalQueries, 1) * 100).toFixed(2);

  return Response.json({
    ok: true,
    range,
    kpis: {
      totalQueries,
      avgLatencyMs: avgLatency,
      totalErrors,
      errorRatePct: errorRate,
    },
    series: data,
    generatedAt: new Date().toISOString(),
  });
}
