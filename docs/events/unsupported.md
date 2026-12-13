# Webhook: unsupported message

A customer sent something the API cannot represent. The event tells you that a message exists, without its content.

## The event

On the `messages` field, `"type": "unsupported"`, with an `errors` array:

```json
{ "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "unsupported",
  "errors": [ { "code": 131051 } ] }
```

Meta adds a title and details to the error; do not rely on their wording.

## When it happens

- The customer used a message kind the Cloud API does not carry.
- In coexistence, a message that arrives while the number is being connected can show up this way for a few minutes.

## What to do

- Nothing is lost: the message is readable in the WhatsApp Business app on the phone.
- Do not let a bot reply "I did not understand" to every unsupported message. Alerting a person is usually better.

Related: [error 131051](../errors/131051.md), [all events](../events.md).
