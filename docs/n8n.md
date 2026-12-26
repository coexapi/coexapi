# WhatsApp in n8n with CoexAPI

Receive the messages of a WhatsApp Business app number in an n8n workflow and reply from it, in one of two ways:

- **With the CoexAPI nodes**, the short way: one credential, no code.
- **With two core nodes**, Webhook and HTTP Request, where you cannot install community nodes.

## With the CoexAPI nodes

1. In n8n open **Settings**, **Community nodes**, **Install**, and enter `@coexapi/n8n-nodes-coexapi`.
2. Create a **CoexAPI API** credential with your key. A `cx_test_` key simulates everything, a `cx_live_` key works on your number.
3. Start the workflow with **CoexAPI Trigger**. It registers its address and checks the signature of every event. It can also start when someone on your team answers from the phone, so the bot can step aside.
4. Reply with the **CoexAPI** node: texts, templates, files and buttons.

A number sends its events to one address. If yours already sends them elsewhere, the trigger stops and tells you, unless you turn on **Replace Existing Address**.

The [repository](https://github.com/coexapi/n8n-nodes-coexapi) has every option and an example workflow.

The rest of this page is the way with core nodes.

## 1. Receive: the Webhook node

Add a **Webhook** node and set:

| Setting | Value |
| --- | --- |
| HTTP Method | `POST` |
| Respond | `Immediately` |
| Options, Raw Body | On |

`Immediately` makes n8n answer 200 before the rest of the workflow runs. CoexAPI waits 4 seconds; a workflow that calls a language model takes longer.

`Raw Body` keeps the exact bytes of the request, which the signature check needs.

## 2. Give the address to CoexAPI

Copy the **Production URL** of the node and publish the workflow. The Test URL works only while the editor is listening.

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://<your-n8n>/webhook/<path>"}'
```

Keep the `secret` from the response.

## 3. Check the signature: a Code node

Add a **Code** node after the Webhook node, in JavaScript, and paste:

```js
const crypto = require("crypto");

const SECRET = "PASTE_YOUR_WEBHOOK_SECRET";

// With Raw Body on, the Webhook node puts the body in the binary field "data".
const raw = await this.helpers.getBinaryDataBuffer(0, "data");
const received = String($input.first().json.headers["x-hub-signature-256"] ?? "");
const expected = "sha256=" + crypto.createHmac("sha256", SECRET).update(raw).digest("hex");

if (received.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected))) {
  throw new Error("Bad signature");
}

// Test events from POST /webhook/test stop here.
if ($input.first().json.headers["x-coexapi-test"] === "1") return [];

// One output item per customer message.
const out = [];
const event = JSON.parse(raw.toString("utf8"));
for (const entry of event.entry ?? []) {
  for (const change of entry.changes ?? []) {
    if (change.field !== "messages") continue;
    for (const message of change.value.messages ?? []) out.push({ json: message });
  }
}
return out;
```

The node stops the workflow when the signature is wrong, and passes on one item per customer message. In the next nodes the fields are `{{ $json.from }}`, `{{ $json.type }}` and `{{ $json.text.body }}`.

On n8n Cloud the `crypto` module is available in the Code node. On a self-hosted n8n, allow it with the environment variable `NODE_FUNCTION_ALLOW_BUILTIN=crypto`.

If the node cannot find the binary field, open the output of the Webhook node and use the name shown there in place of `data`.

## 4. Reply: the HTTP Request node

| Setting | Value |
| --- | --- |
| Method | `POST` |
| URL | your API base followed by `/messages` |
| Authentication | Generic Credential Type, Header Auth: name `Authorization`, value `Bearer cx_live_...` |
| Send Body | On, JSON |

Body:

```json
{
  "messaging_product": "whatsapp",
  "to": "{{ $json.from }}",
  "type": "text",
  "text": { "body": "Thanks, we got your message." }
}
```

Between the Code node and this one, put your logic: an IF node, an AI Agent node, a lookup in your database.

## 5. Try it

```bash
curl -X POST $COEXAPI_BASE/webhook/test -H "Authorization: Bearer $COEXAPI_KEY"
```

The call returns the status n8n answered. The execution appears in the Executions tab and stops at the Code node, because test events are not real messages. Then write to the number from another phone.

## Good to know

- To pause the bot when a person answers from the phone, handle `smb_message_echoes` in the Code node too. See [Human takeover](handoff.md).
- The same event can arrive twice. If a second reply would be a problem, store processed message ids and check them first.
- Replies are free-form messages: they work within [24 hours](window.md) of the customer's last message. After that, send a [template](templates.md).

Related: [Webhooks](webhooks.md), [events reference](events.md), [Send messages](messages.md).
