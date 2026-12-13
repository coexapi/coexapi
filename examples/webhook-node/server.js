// CoexAPI webhook receiver in Node.js, with no dependencies.
// Run: COEXAPI_WEBHOOK_SECRET=... node server.js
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
