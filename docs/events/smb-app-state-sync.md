# Webhook: smb_app_state_sync

The contacts saved in the WhatsApp Business app, sent to your webhook. This event exists only in coexistence.

## When it arrives

- After `POST /smb_app_data` with `"sync_type": "smb_app_state_sync"`, which works once, within 24 hours of connecting: every contact arrives. See [History and contacts](../history.md).
- Later, each time someone adds, edits or removes a contact on the phone.

## The event

`"field": "smb_app_state_sync"`, with the contacts in `value.state_sync[]`:

```json
{
  "field": "smb_app_state_sync",
  "value": {
    "messaging_product": "whatsapp",
    "metadata": { "display_phone_number": "393510000000", "phone_number_id": "<PHONE_NUMBER_ID>" },
    "state_sync": [
      { "type": "contact",
        "contact": { "full_name": "Anna Bianchi", "first_name": "Anna", "phone_number": "393330000000" },
        "action": "add",
        "metadata": { "timestamp": "1795000000" } }
    ]
  }
}
```

| Field | Meaning |
| --- | --- |
| `contact.full_name`, `contact.first_name` | The name as saved in the phone's address book. Missing when `action` is `remove` |
| `contact.phone_number` | The contact's WhatsApp number |
| `action` | `add` for a new or edited contact, `remove` for a deleted one |
| `metadata.timestamp` | Unix time in seconds |

## What to do

- Use `phone_number` as the key. An edit arrives as `add` with the new name: overwrite.
- These are the names your team chose. They are usually better than the profile name in [customer messages](text-message.md), which the customer sets.
- A first sync can carry many contacts over several events. Answer 200 at once.

Related: [all events](../events.md), [history](history.md).
