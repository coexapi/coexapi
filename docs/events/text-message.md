# Webhook: text message from a customer

A customer writes a text message to your number. This is the event most integrations start from.

## The event

It arrives on the `messages` field, in `value.messages[]`, with `"type": "text"`. This is the whole body, envelope included:

```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "<WABA_ID>",
      "changes": [
        {
          "field": "messages",
          "value": {
            "messaging_product": "whatsapp",
            "metadata": { "display_phone_number": "393510000000", "phone_number_id": "<PHONE_NUMBER_ID>" },
            "contacts": [ { "profile": { "name": "Anna" }, "wa_id": "393330000000" } ],
            "messages": [
              { "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "text", "text": { "body": "Hi! Is my order on its way?" } }
            ]
          }
        }
      ]
    }
  ]
}
```

## Fields

| Field | Meaning |
| --- | --- |
| `metadata.display_phone_number` | Your number |
| `contacts[].profile.name` | The name the customer set in WhatsApp. It is not the name saved in your address book |
| `contacts[].wa_id` | The customer's number, digits only |
| `messages[].from` | The customer's number. Use it as `to` when you reply |
| `messages[].id` | The message id. Use it to de-duplicate, to mark as read and to reply in thread |
| `messages[].timestamp` | Unix time in seconds, as a string |
| `messages[].text.body` | The text |
| `messages[].context` | Present when the customer replied to a specific message: `context.id` is that message |

## What to do

- Answer 200 within 4 seconds, then work. See [Webhooks](../webhooks.md).
- A customer message opens the 24-hour window: until it closes you can reply with free-form messages. See [The 24-hour window](../window.md).
- Before an automated reply, check that a person has not taken over the chat on the phone. See [Human takeover](../handoff.md).
- Read every element of `entry`, `changes` and `messages`: one POST can carry more than one.

Related: [all events](../events.md), [Send messages](../messages.md).
