# Webhook: reaction

A customer reacts with an emoji to a message in the chat.

## The event

On the `messages` field, `"type": "reaction"`:

```json
{ "from": "393330000000", "id": "wamid.YYYY", "timestamp": "1795000000", "type": "reaction",
  "reaction": { "message_id": "wamid.XXXX", "emoji": "👍" } }
```

| Field | Meaning |
| --- | --- |
| `reaction.message_id` | The message the customer reacted to |
| `reaction.emoji` | The emoji. When the customer removes the reaction, the field is missing or empty |

## Good to know

- A reaction is not a question. Most bots should store it and not reply.
- To react yourself, send `"type": "reaction"` with `message_id` and `emoji` through [POST /messages](../messages.md). It is counted like any message.

Related: [all events](../events.md).
