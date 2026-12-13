# WhatsApp coexistence: how it works

Coexistence is Meta's name for running one phone number in the WhatsApp Business app and on the WhatsApp Cloud API at the same time. The owner keeps chatting from the phone; software reads and sends on the same number.

Meta's own page calls it "onboarding WhatsApp Business app users": https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users

## Who can turn it on

Only a Meta Solution Partner or Tech Provider can connect a WhatsApp Business app number to the API, through Meta's Embedded Signup window. A business cannot do it alone from WhatsApp Manager. CoexAPI is operated by a Tech Provider and exists for this step: see [Connect a number](connect.md).

## What you need

- The WhatsApp Business app, version 2.24.17 or later. Regular WhatsApp does not work.
- A Facebook account that manages the business on Meta.
- A payment method on Meta for Meta's message fees.

## What changes on the phone

| Feature | After connecting |
| --- | --- |
| One-to-one chats | Stay in the app; new messages are mirrored to the API |
| Group chats | Stay in the app; not available through the API |
| Broadcast lists | Existing lists become read-only; new ones cannot be created |
| Disappearing messages, view-once, live location | Turned off in one-to-one chats |
| Linked devices | Unlinked when you connect. Up to four can be linked again. WhatsApp for Windows and Wear OS are not supported |
| Calls | Stay on the phone; not available through the API |

## What the API gets

- Every customer message, as a `messages` webhook.
- Every message typed in the phone app, as an `smb_message_echoes` webhook. See [Human takeover](handoff.md).
- Once, on request: contacts and up to 180 days of chats. See [History and contacts](history.md).
- Sending through the API at 20 messages per second per number. This limit is fixed by Meta for coexistence numbers.

## What it costs with Meta

Messages sent from the phone app stay free. Messages sent through the API follow Meta's Cloud API pricing, billed by Meta to the business. A provider's fee, if any, is separate: see [Price and credit](billing.md).

## What can disconnect the number

- The phone app is not opened for about 14 days. See [The 14-day rule](inactivity.md).
- The owner taps Disconnect in the app.
- The number is registered in regular WhatsApp instead of WhatsApp Business.

See [Disconnect and reconnect](disconnect.md).
