# Webhook: message status (sent, delivered, read, failed)

After you send a message through the API, Meta reports what happened to it.

## The event

On the `messages` field, in `value.statuses[]` (not in `value.messages[]`):

```json
{ "id": "wamid.XXXX", "status": "delivered", "timestamp": "1795000003", "recipient_id": "393330000000",
  "pricing": { "billable": true, "pricing_model": "PMP", "category": "utility", "type": "regular" } }
```

`id` is the id that `POST /messages` returned.

| status | Meaning |
| --- | --- |
| `sent` | Meta accepted the message and sent it. One tick |
| `delivered` | It reached the customer's phone. Two ticks |
| `read` | The customer opened the chat. Two blue ticks. Not sent when the customer turned read receipts off |
| `played` | A voice message was played for the first time |
| `failed` | It was not delivered. `errors[]` says why |

## A failed message

```json
{ "id": "wamid.XXXX", "status": "failed", "timestamp": "1795000003", "recipient_id": "393330000000",
  "errors": [ { "code": 131047 } ] }
```

Look the code up in [Meta error codes](../meta-errors.md). A message can be accepted by `POST /messages` with status 200 and fail afterwards: the status event is the only place you learn it.

## pricing

Meta adds `pricing` to one of the events of a message, with the category Meta charged (`marketing`, `utility`, `authentication`, `service`) and `type` (`regular` or a free kind such as `free_customer_service`). It describes Meta's fee, which Meta bills to you directly. It is separate from the CoexAPI price.

## Good to know

- Statuses are for messages sent through the API. Messages typed on the phone arrive as [smb_message_echoes](smb-message-echoes.md) and have no statuses.
- `delivered` can be skipped when the customer reads at once. Treat `read` as delivered too.
- Statuses can arrive out of order. Never move a message back from `read` to `delivered`.
- CoexAPI counts a message when Meta accepts it, whatever status follows. See [Price and credit](../billing.md).

Related: [all events](../events.md), [Send messages](../messages.md).
