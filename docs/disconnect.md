# Disconnect and reconnect

## Leave CoexAPI

In the WhatsApp Business app: Settings, Account, Business Platform, Disconnect Account.

- Your webhook receives `account_update` with `"event": "PARTNER_REMOVED"`.
- `GET /account` shows the number as disconnected, and sends answer `409 number_disconnected`.
- The number, the WhatsApp account and the chats stay yours. There is nothing to export: CoexAPI keeps no archive of your messages.

To move to another provider, disconnect and then connect with them.

## Why a number disconnects by itself

`disconnection_info.reason` in the `PARTNER_REMOVED` event says why. The full event is in [account_update](events/account-update.md).

| Reason | Cause | Fix |
| --- | --- | --- |
| `PRIMARY_INACTIVITY` | The phone app was not opened for about 14 days | Open the app and connect again. See [The 14-day rule](inactivity.md) |
| `BUSINESS_DOWNGRADE` | The number was registered in regular WhatsApp | Register it in WhatsApp Business again, remove regular WhatsApp for that number, connect again |
| `ACCOUNT_DISCONNECTED` | The account was disconnected from the API, for example with Disconnect in the app | Connect again |
| `CHANGE_NUMBER`, `USER_RE_REGISTERED` | The phone number of the account was changed, or the number was registered again | Connect again |

## Reconnect

Open https://coexapi.com/connect and connect the number again.

- You get a new API key. The old one stops working.
- Use the same email as before: the webhook address, the credit and the remaining free messages stay with the number. With a different email the number starts fresh, with no webhook and no credit, and the 200 free messages are not given again.
- A number that was paused stays paused.
- Meta may create a new WhatsApp Business Account for the number. If it does, add the payment method again and create your [templates](templates.md) again.
- [History and contacts](history.md) can be requested again, once, within 24 hours.
