# Webhook: edited and deleted messages

In coexistence Meta tells you when a message changes after it was sent.

## A customer edits a message

On the `messages` field, `"type": "edit"`. Customers can edit within 15 minutes of sending.

```json
{ "from": "393330000000", "id": "wamid.YYYY", "timestamp": "1795000060", "type": "edit",
  "edit": { "original_message_id": "wamid.XXXX",
            "message": { "type": "text", "text": { "body": "Is my order 1234 on its way?" } } } }
```

`original_message_id` is the message that changed; `message` is its new content.

## A customer deletes a message

`"type": "revoke"`. Customers can delete for everyone within about two days of sending.

```json
{ "from": "393330000000", "id": "wamid.YYYY", "timestamp": "1795000120", "type": "revoke",
  "revoke": { "original_message_id": "wamid.XXXX" } }
```

## Your team edits or deletes on the phone

The same two types arrive on the `smb_message_echoes` field, in `value.message_echoes[]`, when someone edits or deletes a message they sent from the WhatsApp Business app. See [smb_message_echoes](smb-message-echoes.md).

## What to do

- If you store messages, update or remove the row with `id` equal to `original_message_id`.
- If a bot already answered the old text, do not answer again for the edit unless the meaning changed.
- Messages sent through the API cannot be edited or deleted through the API.

Related: [all events](../events.md), [Human takeover](../handoff.md).
