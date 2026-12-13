import { createClient } from "npm:@supabase/supabase-js@2";

const SECRET = Deno.env.get("COEXAPI_WEBHOOK_SECRET")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  // Read the raw bytes first: the signature is computed on them.
  const raw = await req.arrayBuffer();
  if (!(await valid(raw, req.headers.get("X-Hub-Signature-256")))) {
    return new Response("Bad signature", { status: 401 });
  }

  // Answer now, work after: CoexAPI waits 4 seconds.
  if (req.headers.get("X-CoexAPI-Test") !== "1") {
    EdgeRuntime.waitUntil(store(JSON.parse(new TextDecoder().decode(raw))));
  }
  return new Response("ok");
});

async function valid(raw: ArrayBuffer, header: string | null) {
  const hex = (header ?? "").replace(/^sha256=/, "");
  if (!/^[0-9a-f]{64}$/.test(hex)) return false;
  const signature = Uint8Array.from(hex.match(/../g)!, (byte) => parseInt(byte, 16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key, signature, raw);
}

async function store(event: any) {
  const rows = [];
  for (const entry of event.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const fromCustomer = change.field === "messages" ? change.value.messages ?? [] : [];
      const fromPhone = change.field === "smb_message_echoes" ? change.value.message_echoes ?? [] : [];
      for (const message of [...fromCustomer, ...fromPhone]) {
        rows.push({
          id: message.id,
          customer: message.to ?? message.from,
          direction: message.to ? "out_phone" : "in",
          type: message.type,
          body: message.text?.body ?? null,
          sent_at: new Date(Number(message.timestamp) * 1000).toISOString(),
          payload: message,
        });
      }
    }
  }
  if (rows.length === 0) return;
  // The same event can arrive twice: the primary key on id makes the second one a no-op.
  const { error } = await db.from("whatsapp_messages").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
  if (error) console.error("Insert failed", error.message);
}
