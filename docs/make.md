# WhatsApp in Make with CoexAPI

Receive the messages of a WhatsApp Business app number in a Make scenario and reply from it, with two built-in modules: Webhooks and HTTP.

## 1. Receive: Custom webhook

Add the module **Webhooks, Custom webhook** and create a webhook.

Make shows the address of the webhook. Set the scenario to run immediately and switch it on.

## 2. Give the address to CoexAPI

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://hook.<zone>.make.com/<id>"}'
```

Keep the `secret` from the response.

## 3. Let Make learn the format

With the scenario open, run it once and send a sample event:

```bash
curl -X POST $COEXAPI_BASE/webhook/test -H "Authorization: Bearer $COEXAPI_KEY"
```

Make reads the structure of the event, and from now on you can map its fields.

Make answers `200 Accepted` by itself as soon as it has the event, well within the 4 seconds CoexAPI waits. Do not add a **Webhook response** module at the end of a slow scenario: it would delay the answer.

## 4. Take the messages

1. Add **Flow control, Iterator** on `entry`, then on `changes`, then on `value.messages`. One event can carry more than one message.
2. Add a filter with two conditions: `type` equal to `text`, and `id` does not start with `wamid.COEXAPI_TEST_`. The second one stops test events.

After the iterators the fields you need are `from` (the customer's number) and `text.body`.

## 5. Reply: HTTP, Make a request

| Setting | Value |
| --- | --- |
| URL | your API base followed by `/messages` |
| Method | `POST` |
| Headers | `Authorization`: `Bearer cx_live_...` |
| Body type | Raw, JSON |

Request content:

```json
{
  "messaging_product": "whatsapp",
  "to": "{{from}}",
  "type": "text",
  "text": { "body": "Thanks, we got your message." }
}
```

## About the signature

CoexAPI signs the exact bytes of each event. Make parses the body before your scenario sees it, so a scenario cannot always rebuild those bytes, and a check made with Make's `sha256` function can fail on messages with emoji or accented letters.

Two ways to stay safe:

- Treat the address of the webhook as a secret: it is long and random. If it leaks, create a new webhook in Make and set it again with `PUT /webhook`.
- For a strict check, put a small [Cloudflare Worker](cloudflare-workers.md) in front: it verifies the signature and forwards valid events to Make.

## Good to know

- To pause the scenario's replies when a person answers from the phone, handle the `smb_message_echoes` field too. See [Human takeover](handoff.md).
- When the scenario is off, Make still accepts events and queues them: CoexAPI sees them as delivered.
- Replies are free-form messages: they work within [24 hours](window.md) of the customer's last message. After that, send a [template](templates.md).

Related: [Webhooks](webhooks.md), [events reference](events.md), [Send messages](messages.md).
