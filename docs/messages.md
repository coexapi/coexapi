# Send messages

`POST /messages` takes the body of Meta's Cloud API messages endpoint. There is no phone number ID in the path: the key selects the number.

## Text

```bash
curl -X POST $COEXAPI_BASE/messages \
  -H "Authorization: Bearer $COEXAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "to": "393330000000", "type": "text", "text": {"body": "Your order has shipped."}}'
```

The response is Meta's:

```json
{ "messaging_product": "whatsapp", "contacts": [ { "input": "393330000000", "wa_id": "393330000000" } ], "messages": [ { "id": "wamid.XXXX" } ] }
```

Keep the `id`: delivery statuses on your webhook refer to it.

## Other types

| type | Body |
| --- | --- |
| `image`, `video`, `audio`, `document` | `{"link": "https://..."}` or `{"id": "<media id>"}`, with optional `caption` |
| `template` | `{"name": "...", "language": {"code": "en"}, "components": [...]}`. See [Templates](templates.md) |
| `interactive` | Reply buttons or a list, as in Meta's documentation |
| `location` | `latitude`, `longitude`, optional `name` and `address` |
| `reaction` | `message_id` and `emoji` |

To reply to a specific message, add `"context": {"message_id": "wamid.XXXX"}`.

## Mark as read

```json
{ "messaging_product": "whatsapp", "status": "read", "message_id": "wamid.XXXX" }
```

Same endpoint. It is not counted as a sent message.

## What you see on the phone

Messages sent through the API appear in the WhatsApp Business app in the same chat, like messages typed there.

## Keep calls in the EU

A call runs in the Supabase region nearest to the caller. Add the header `x-region: eu-central-1` to each request to keep your calls in Frankfurt.

## Rules

- Free-form messages only within 24 hours of the customer's last message. See [The 24-hour window](window.md).
- 20 messages per second per number, set by Meta.
- 1,000 sends through the API per number per day to start. See [Limits](limits.md).
- Each message Meta accepts is counted. See [Price and credit](billing.md).
