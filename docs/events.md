# Webhook events reference

Every event has Meta's envelope: `object`, then `entry[].changes[]`, each change with a `field` and a `value`. CoexAPI does not change it. Each event has its own page with an example and what to do.

| field | When it arrives | Where the data is |
| --- | --- | --- |
| `messages` | A customer writes, or a message you sent changes status | `value.messages`, `value.statuses` |
| [`smb_message_echoes`](events/smb-message-echoes.md) | Someone types in the WhatsApp Business app on the phone | `value.message_echoes` |
| [`history`](events/history.md) | After you request chat history | `value.history` |
| [`smb_app_state_sync`](events/smb-app-state-sync.md) | After you request contacts, and when a contact changes on the phone | `value.state_sync` |
| [`message_template_status_update`](events/template-status.md) | Meta approves, rejects or pauses a template | `value.event`, `value.message_template_name` |
| [`account_update`](events/account-update.md) | The account changes, including disconnection | `value.event` |

## messages: customer messages

`value.messages[]` holds `from`, `id`, `timestamp`, `type` and one object named after the type.

| type | Object | Page |
| --- | --- | --- |
| `text` | `text.body` | [Text message](events/text-message.md) |
| `image`, `video`, `audio`, `document`, `sticker` | An object with the media `id`, `mime_type` and, where present, `caption` or `filename` | [Media message](events/media-message.md) |
| `interactive`, `button` | The reply button, list item or template button the customer chose | [Button and list replies](events/interactive-reply.md) |
| `location`, `contacts` | `location.latitude`, `location.longitude`; `contacts[]` | [Location and contact cards](events/location-and-contacts.md) |
| `reaction` | `reaction.emoji` and the `message_id` it refers to | [Reaction](events/reaction.md) |
| `edit`, `revoke` | A message was edited or deleted; `original_message_id` says which | [Edited and deleted messages](events/edit-and-revoke.md) |
| `unsupported` | A message the API cannot represent, with `errors[]` | [Unsupported message](events/unsupported.md) |

`value.contacts[]` carries the customer's profile name and `wa_id`.

## messages: statuses

`value.statuses[]` holds `id` (the message you sent), `status`, `timestamp` and `recipient_id`. See [Message status](events/message-status.md).

| status | Meaning |
| --- | --- |
| `sent` | Meta accepted and sent the message |
| `delivered` | It reached the customer's phone |
| `read` | The customer opened it |
| `played` | A voice message was played |
| `failed` | It was not delivered; `errors[]` says why |

## account_update

| event | Meaning |
| --- | --- |
| `PARTNER_REMOVED` | The number was disconnected from the API. `disconnection_info.reason` and `initiated_by` say why |
| `ACCOUNT_OFFBOARDED` | The account went offline after a change of device or a new registration of the number |
| `ACCOUNT_RECONNECTED` | The account is connected again |

See [account_update](events/account-update.md) and [Disconnect and reconnect](disconnect.md).

## Unknown values

Meta adds fields, types and events over time. Ignore fields you do not know, and log types and events you do not handle: do not answer with an error, or the event counts as a failed delivery.

Related: [Human takeover](handoff.md), [History and contacts](history.md), [Templates](templates.md).
