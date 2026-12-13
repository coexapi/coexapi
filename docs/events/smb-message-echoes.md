# Webhook: smb_message_echoes

Someone on your team sends a message from the WhatsApp Business app, on the phone or on a linked device. Meta sends you a copy. This event exists only in coexistence.

## The event

`"field": "smb_message_echoes"`, with the messages in `value.message_echoes[]`:

```json
{
  "field": "smb_message_echoes",
  "value": {
    "messaging_product": "whatsapp",
    "metadata": { "display_phone_number": "393510000000", "phone_number_id": "<PHONE_NUMBER_ID>" },
    "message_echoes": [
      { "from": "393510000000", "to": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "text", "text": { "body": "I'll call you in five minutes" } }
    ]
  }
}
```

| Field | Meaning |
| --- | --- |
| `from` | Your number |
| `to` | The customer |
| `type` | `text`, `image`, `video`, `document` and other message types, with an object of the same name, as in customer messages |

## Edits and deletions on the phone

When someone edits or deletes a message they sent from the app, an echo arrives with `"type": "edit"` or `"type": "revoke"` and an `original_message_id`. See [edited and deleted messages](edit-and-revoke.md).

## What it is for

- Keeping your CRM or inbox complete: without echoes you would see only half of each chat.
- Human takeover: when an echo arrives, pause your bot for that customer. See [Human takeover](../handoff.md).

## Good to know

- Messages sent through the API do not come back as echoes. They produce [statuses](message-status.md).
- Echoes have no statuses: you do not learn whether a message typed on the phone was delivered or read.
- A message typed on the phone does not open or extend the [24-hour window](../window.md) for the API.
- Linked devices: Meta sends no echoes for messages sent from WhatsApp for Windows or from a watch.

Related: [all events](../events.md).
