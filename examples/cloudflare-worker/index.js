export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });

    // Read the raw bytes first: the signature is computed on them.
    const raw = await request.arrayBuffer();
    if (!(await valid(raw, request.headers.get("X-Hub-Signature-256"), env.COEXAPI_WEBHOOK_SECRET))) {
      return new Response("Bad signature", { status: 401 });
    }

    // Answer now, work after: CoexAPI waits 4 seconds.
    if (request.headers.get("X-CoexAPI-Test") !== "1") {
      ctx.waitUntil(handle(JSON.parse(new TextDecoder().decode(raw)), env));
    }
    return new Response("ok");
  },
};

async function valid(raw, header, secret) {
  const hex = (header ?? "").replace(/^sha256=/, "");
  if (!/^[0-9a-f]{64}$/.test(hex)) return false;
  const signature = Uint8Array.from(hex.match(/../g), (byte) => parseInt(byte, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, signature, raw);
}

async function handle(event, env) {
  for (const entry of event.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "messages") continue;
      for (const message of change.value.messages ?? []) {
        if (message.type === "text" && message.text.body.trim().toLowerCase() === "ping") {
          await sendText(env, message.from, "pong");
        }
      }
    }
  }
}

async function sendText(env, to, body) {
  const response = await fetch(`${env.COEXAPI_BASE}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.COEXAPI_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body } }),
  });
  if (!response.ok) console.error("CoexAPI answered", response.status, await response.text());
}
