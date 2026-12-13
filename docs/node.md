# Receive WhatsApp webhooks in Node.js

A complete receiver in one file, with no dependencies: it checks the signature, answers at once and reads customer messages, statuses and messages typed on the phone.

## The code

`server.js`, for Node.js 18 or later:

```js
import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";

const SECRET = process.env.COEXAPI_WEBHOOK_SECRET;
const PORT = Number(process.env.PORT ?? 3000);
if (!SECRET) throw new Error("Set COEXAPI_WEBHOOK_SECRET");

function validSignature(raw, header) {
  const expected = "sha256=" + createHmac("sha256", SECRET).update(raw).digest("hex");
  const received = String(header ?? "");
  return (
    received.length === expected.length &&
    timingSafeEqual(Buffer.from(received), Buffer.from(expected))
  );
}

createServer((req, res) => {
  if (req.method !== "POST") return res.writeHead(405).end();
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    const raw = Buffer.concat(chunks);
    const valid = validSignature(raw, req.headers["x-hub-signature-256"]);

    // Answer first, work after: CoexAPI waits 4 seconds at most.
    res.writeHead(valid ? 200 : 401).end();
    if (!valid) return;
    if (req.headers["x-coexapi-test"] === "1") return console.log("test event received");

    const event = JSON.parse(raw.toString("utf8"));
    for (const entry of event.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value ?? {};
        if (change.field === "messages") {
          for (const message of value.messages ?? []) {
            console.log("customer", message.from, message.type, message.text?.body ?? "");
          }
          for (const status of value.statuses ?? []) {
            console.log("status", status.id, status.status);
          }
        } else if (change.field === "smb_message_echoes") {
          for (const echo of value.message_echoes ?? []) {
            console.log("sent from phone to", echo.to, echo.text?.body ?? "");
          }
        } else {
          console.log("event", change.field);
        }
      }
    }
  });
}).listen(PORT, () => console.log(`listening on :${PORT}`));
```

Run it:

```bash
COEXAPI_WEBHOOK_SECRET=<your webhook secret> node server.js
```

## Connect it to CoexAPI

The address must be public and start with `https://`. On your own machine, use a tunnel while you test.

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://your-server.example.com/"}'
```

The response holds the `secret` to pass to the server. Then send a sample event:

```bash
curl -X POST $COEXAPI_BASE/webhook/test -H "Authorization: Bearer $COEXAPI_KEY"
```

The server prints `test event received`.

## Reply to a message

```js
await fetch(`${process.env.COEXAPI_BASE}/messages`, {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.COEXAPI_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ messaging_product: "whatsapp", to: message.from, type: "text", text: { body: "Thanks, we got your message." } }),
});
```

## With Express

Express parses JSON before you see it, and the signature needs the raw bytes. Keep them:

```js
app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));
```

Then check `req.rawBody` against the `X-Hub-Signature-256` header with the same function.

## Good to know

- The answer goes out before the work starts: CoexAPI waits 4 seconds.
- The same event can arrive twice: keep the ids you have processed.
- Before an automated reply, check for [human takeover](handoff.md).

Related: [Webhooks](webhooks.md), [events reference](events.md), [Send messages](messages.md).
