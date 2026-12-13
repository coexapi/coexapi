# Webhook: button and list replies

A customer taps a reply button, picks an item from a list, or taps a quick-reply button of a template.

## Reply button or list item

You sent an `interactive` message; the customer chose. On the `messages` field, `"type": "interactive"`:

```json
{ "from": "393330000000", "id": "wamid.YYYY", "timestamp": "1795000000", "type": "interactive",
  "context": { "from": "393510000000", "id": "wamid.XXXX" },
  "interactive": { "type": "button_reply", "button_reply": { "id": "confirm", "title": "Confirm" } } }
```

| `interactive.type` | Object | Fields |
| --- | --- | --- |
| `button_reply` | `button_reply` | `id`, `title` |
| `list_reply` | `list_reply` | `id`, `title`, `description` |

`id` is the value you set when you sent the message. Decide on `id`, not on `title`: the title is text for people.

## Quick-reply button of a template

A different type, `button`:

```json
{ "from": "393330000000", "id": "wamid.YYYY", "timestamp": "1795000000", "type": "button",
  "context": { "from": "393510000000", "id": "wamid.XXXX" },
  "button": { "payload": "STOP_REMINDERS", "text": "Stop reminders" } }
```

`payload` is the value you set for that button when you sent the template; `text` is the label.

## Good to know

- `context.id` is the message that carried the buttons. Use it to match the answer to the question.
- A tap is a customer message: it opens or extends the [24-hour window](../window.md).

Related: [all events](../events.md), [Send messages](../messages.md), [Templates](../templates.md).
