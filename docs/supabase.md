# Store WhatsApp messages in Supabase

An Edge Function that receives CoexAPI webhooks, checks the signature and saves every message of a chat in a Postgres table: what customers write and what your team types on the phone.

## The table

```sql
create table whatsapp_messages (
  id text primary key,
  customer text not null,
  direction text not null,
  type text not null,
  body text,
  sent_at timestamptz not null,
  payload jsonb not null
);
alter table whatsapp_messages enable row level security;
```

`id` is Meta's message id. As the primary key it also removes duplicates. With row level security on and no policy, only the service role, which the function uses, can read and write.

## The function

`supabase/functions/whatsapp/index.ts`:

```ts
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
```

`direction` is `in` for a customer message and `out_phone` for a message typed in the WhatsApp Business app, which arrives as an [echo](events/smb-message-echoes.md).

## Deploy

```bash
supabase functions new whatsapp
supabase secrets set COEXAPI_WEBHOOK_SECRET=<your webhook secret>
supabase functions deploy whatsapp --no-verify-jwt
```

`--no-verify-jwt` matters. By default Supabase rejects calls that carry no Supabase token, and CoexAPI sends none: without the flag every event gets a 401. The signature check in the function is what protects the address.

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are already set inside Edge Functions.

## Connect it to CoexAPI

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://<project-ref>.supabase.co/functions/v1/whatsapp"}'
```

The response holds the `secret`: set it with `supabase secrets set`. Then check with `POST /webhook/test`.

## Messages you send through the API

They do not come back as events: save them when you send. `POST /messages` returns the `id`; insert a row with `direction` `out_api` and update it when a [status](events/message-status.md) arrives.

## Good to know

- `EdgeRuntime.waitUntil` lets the function answer 200 at once and finish the insert afterwards. CoexAPI waits 4 seconds.
- To import past chats into the same table, see [History and contacts](history.md).
- CoexAPI keeps no archive of messages: this table is the only lasting copy outside the phone.

Related: [Webhooks](webhooks.md), [events reference](events.md).
