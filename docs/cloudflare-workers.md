# Receive WhatsApp webhooks on Cloudflare Workers

A Worker is a good home for a WhatsApp webhook: it has a public HTTPS address, answers in milliseconds and can keep working after it has answered.

## The code

`src/index.js`:

```js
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
```

It uses the Web Crypto API, which Workers provide. `crypto.subtle.verify` compares in constant time.

## Deploy

```bash
npm create cloudflare@latest whatsapp-webhook
cd whatsapp-webhook
npx wrangler secret put COEXAPI_WEBHOOK_SECRET
npx wrangler secret put COEXAPI_KEY
npx wrangler secret put COEXAPI_BASE
npx wrangler deploy
```

Wrangler prints the address of the Worker, such as `https://whatsapp-webhook.<your-subdomain>.workers.dev`.

## Connect it to CoexAPI

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://whatsapp-webhook.<your-subdomain>.workers.dev"}'
```

The response holds the `secret`: store it with `wrangler secret put COEXAPI_WEBHOOK_SECRET` and deploy again. Then check with `POST /webhook/test`.

## Why it is written this way

- `request.arrayBuffer()` reads the raw bytes, which the signature is computed on.
- `ctx.waitUntil` lets the Worker answer 200 at once and finish the work afterwards. CoexAPI waits 4 seconds.
- For work that takes long or must not be lost, put the event on a Cloudflare Queue inside `waitUntil` and process it in a consumer.

## Good to know

- The same event can arrive twice: keep processed ids in KV or D1 if a second reply would be a problem.
- Before an automated reply, check for [human takeover](handoff.md).

Related: [Webhooks](webhooks.md), [events reference](events.md), [Send messages](messages.md).
