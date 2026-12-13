# The 14-day rule

If the WhatsApp Business app on the main phone is not opened for about 14 days, Meta disconnects the number from the API. This is Meta's rule for every coexistence provider.

## What happens

- Meta sends an `account_update` webhook with `"event": "PARTNER_REMOVED"`. Its `disconnection_info.reason` is `PRIMARY_INACTIVITY`.
- `GET /account` shows the number as disconnected and sends answer `409 number_disconnected`.
- The number, the account and the chats on the phone are not touched.

Linked devices have their own rule: a companion device that stays inactive for about 30 days is unlinked (`COMPANION_INACTIVITY`). That does not disconnect the API.

## How to avoid it

- Open the app on the phone at least once a week. Opening it is enough.
- Do not leave the business phone switched off in a drawer: a number run only by software should use the Cloud API without coexistence.
- Watch for `account_update` on your webhook and alert a person when it arrives.

## How to recover

Open the app, then [connect the number again](connect.md). You get a new API key. History can be requested again within 24 hours of the new connection.
