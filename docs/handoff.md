# Human takeover: smb_message_echoes

In coexistence a person can answer from the phone at any moment. Your software learns about it through the `smb_message_echoes` webhook, and should step back.

## The event

Each message typed in the WhatsApp Business app arrives with `"field": "smb_message_echoes"`. The messages are in `value.message_echoes`:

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

`to` is the customer. Messages your software sends through the API do not come back as echoes: they arrive as `statuses` on the `messages` field.

## A simple rule

1. When an echo arrives for a customer, store `paused_until = now + 2 hours` for that customer's number.
2. Before every automated reply, check that value. If it is in the future, do not reply.
3. Each new echo moves the pause forward.

Choose the pause to match how your team works. Two hours suits a shop; a support desk may prefer the rest of the day.

## Two things to know

- Messages typed in the phone app do not open or extend the 24-hour window for the API. Only customer messages do. See [The 24-hour window](window.md).
- When someone edits or deletes on the phone a message they sent, an echo arrives with `type` `edit` or `revoke` and an `original_message_id`. A customer's own edits and deletions arrive on the `messages` field. See [edited and deleted messages](events/edit-and-revoke.md).
