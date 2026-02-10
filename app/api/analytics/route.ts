export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") ?? "7d";

  const days = range === "30d" ? 30 : range === "90d" ? 90 : 7;

  const now = new Date();
  const series = Array.from({ length: days }).map((_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (days - 1 - i));

    return {
      date: d.toISOString().slice(0, 10),
      queries: 1200 + i * 20,
      latency: 80 + (i % 10) * 5,
      errors: i % 12 === 0 ? 5 : 1,
    };
  });

  const totalQueries = series.reduce((a, b) => a + b.queries, 0);
  const avgLatency = Math.round(series.reduce((a, b) => a + b.latency, 0) / series.length);
  const totalErrors = series.reduce((a, b) => a + b.errors, 0);

  return Response.json({
    ok: true,
    kpis: {
      totalQueries,
      avgLatencyMs: avgLatency,
      totalErrors,
      errorRatePct: ((totalErrors / totalQueries) * 100).toFixed(2),
    },
    series,
    generatedAt: new Date().toISOString(),
  });
}
