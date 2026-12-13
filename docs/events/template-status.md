# Webhook: message_template_status_update

Meta approves, rejects, pauses or disables one of your templates.

## The event

`"field": "message_template_status_update"`:

```json
{
  "field": "message_template_status_update",
  "value": {
    "event": "APPROVED",
    "message_template_id": 1234567890,
    "message_template_name": "order_shipped",
    "message_template_language": "en",
    "reason": "NONE"
  }
}
```

## event

| event | Meaning |
| --- | --- |
| `PENDING` | In review |
| `APPROVED` | You can send it |
| `REJECTED` | Not approved. `reason` says why. Edit it and submit again, or appeal |
| `FLAGGED` | Customers gave negative feedback: it is at risk of being disabled |
| `PAUSED` | Meta paused it because of low quality. It cannot be sent until the pause ends |
| `DISABLED` | Disabled because of feedback. `disable_info.disable_date` says when |
| `REINSTATED` | No longer flagged or disabled |
| `IN_APPEAL` | An appeal is being reviewed |
| `PENDING_DELETION`, `DELETED` | Being deleted, deleted |
| `ARCHIVED`, `UNARCHIVED` | Archived by Meta after a long time unused, or restored |
| `LOCKED` | It cannot be edited. `other_info` says why |
| `LIMIT_EXCEEDED` | The account reached its number of templates |

## reason, for a rejection

| reason | Meaning |
| --- | --- |
| `INVALID_FORMAT` | Placeholders or components are malformed. `rejection_info` may add a recommendation |
| `INCORRECT_CATEGORY`, `TAG_CONTENT_MISMATCH` | The text does not match the category you chose |
| `ABUSIVE_CONTENT`, `PROMOTIONAL`, `SCAM` | The text breaks Meta's policies |
| `NONE` | No reason given |

## What to do

- Before sending a template in bulk, wait for `APPROVED`.
- Alert a person on `FLAGGED`, `PAUSED`, `DISABLED` and `REJECTED`. A send with a paused or disabled template fails: see [Meta error codes](../meta-errors.md).
- Templates belong to the WhatsApp Business Account. If a reconnection creates a new account, create them again. See [Disconnect and reconnect](../disconnect.md).

Related: [Templates](../templates.md), [all events](../events.md).
