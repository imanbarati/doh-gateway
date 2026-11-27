const DEFAULT_UPSTREAM = "https://cloudflare-dns.com/dns-query";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/dns-query") {
      return new Response("Not found", { status: 404 });
    }
    if (request.method !== "GET" && request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, POST" } });
    }

    let body;
    if (request.method === "POST") {
      const contentType = request.headers.get("content-type") || "";
      if (!contentType.toLowerCase().includes("application/dns-message")) {
        return new Response("Expected application/dns-message", { status: 415 });
      }
      body = await request.arrayBuffer();
    } else {
      const encoded = url.searchParams.get("dns");
      if (!encoded) return new Response("Missing dns query parameter", { status: 400 });
      try {
        body = decodeBase64Url(encoded);
      } catch {
        return new Response("Invalid dns query parameter", { status: 400 });
      }
    }

    if (body.byteLength < 12 || body.byteLength > 4096) {
      return new Response("Invalid DNS message length", { status: 400 });
    }

    const upstream = env.UPSTREAM_URL || DEFAULT_UPSTREAM;
    let upstreamUrl;
    try { upstreamUrl = new URL(upstream); } catch { return new Response("Invalid upstream", { status: 500 }); }
    if (upstreamUrl.protocol !== "https:") return new Response("Upstream must use HTTPS", { status: 500 });

    try {
      const response = await fetch(upstreamUrl.toString(), {
        method: "POST",
        headers: { "content-type": "application/dns-message", accept: "application/dns-message" },
        body,
      });
      const responseType = response.headers.get("content-type") || "";
      if (!response.ok || !responseType.toLowerCase().includes("application/dns-message")) {
        return new Response("DNS upstream error", { status: 502 });
      }
      return new Response(await response.arrayBuffer(), {
        status: 200,
        headers: {
          "content-type": "application/dns-message",
          "cache-control": "no-store",
          "access-control-allow-origin": "*",
        },
      });
    } catch {
      return new Response("DNS upstream unreachable", { status: 502 });
    }
  },
};

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return bytes.buffer;
}
