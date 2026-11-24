export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "*";
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers });
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return new Response("KOORA PLUS API", { headers });
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405, headers });
    if (!env.API_FOOTBALL_KEY) return Response.json({ error: "API key not configured" }, { status: 500, headers });
    const allowed = new Set(["fixtures", "standings", "leagues", "teams", "players"]);
    const endpoint = url.pathname.replace("/api/", "");
    if (!allowed.has(endpoint)) return Response.json({ error: "Endpoint not allowed" }, { status: 404, headers });
    const upstream = new URL("https://v3.football.api-sports.io/" + endpoint);
    for (const [k, v] of url.searchParams) upstream.searchParams.set(k, v);
    try {
      const response = await fetch(upstream.toString(), {
        headers: { "x-apisports-key": env.API_FOOTBALL_KEY }
      });
      const body = await response.text();
      return new Response(body, {
        status: response.status,
        headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=30" }
      });
    } catch {
      return Response.json({ error: "Upstream service unavailable" }, { status: 502, headers });
    }
  }
};
