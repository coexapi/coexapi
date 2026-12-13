# Webhook: account_update

Something changed on the WhatsApp Business Account behind your number. For a coexistence number the important case is disconnection.

## Disconnection: PARTNER_REMOVED

```json
{
  "field": "account_update",
  "value": {
    "event": "PARTNER_REMOVED",
    "waba_info": { "waba_id": "<WABA_ID>", "owner_business_id": "<BUSINESS_ID>" },
    "disconnection_info": { "reason": "PRIMARY_INACTIVITY", "initiated_by": "SYSTEM" }
  }
}
```

From this moment the API no longer works for the number: sends answer `409 number_disconnected`. The number, the account and the chats on the phone are not touched.

| `disconnection_info.reason` | Cause |
| --- | --- |
| `PRIMARY_INACTIVITY` | The WhatsApp Business app on the main phone was not opened for about 14 days. See [The 14-day rule](../inactivity.md) |
| `BUSINESS_DOWNGRADE` | The number was registered in regular WhatsApp |
| `ACCOUNT_DISCONNECTED` | The account was disconnected from the API, for example with Disconnect in the app |
| `CHANGE_NUMBER` | The phone number of the account was changed |
| `USER_RE_REGISTERED` | The number was registered again, for example on a new phone |
| `COMPANION_INACTIVITY` | Meta's value for a linked device that stayed inactive for about 30 days |

`initiated_by` is `USER` when a person did it and `SYSTEM` when Meta did.

After `PARTNER_REMOVED`, connect again at https://coexapi.com/connect to use the API: you get a new key. See [Disconnect and reconnect](../disconnect.md).

## Change of device: ACCOUNT_OFFBOARDED and ACCOUNT_RECONNECTED

Meta sends `"event": "ACCOUNT_OFFBOARDED"` when the account goes offline because the phone was changed or the number was registered again, and `"event": "ACCOUNT_RECONNECTED"` when it is back. CoexAPI marks the number as disconnected on the first and as connected again on the second; `GET /account` shows the current state.

## Other values

The event reaches every CoexAPI number of the account that has a webhook. Meta uses the same field for account-level news such as `ACCOUNT_VIOLATION`, `ACCOUNT_RESTRICTION` and `DISABLED_UPDATE` (the account broke a policy, or is restricted or banned). Log every value you do not know and show it to a person: do not fail on it.

## What to do

- Alert a person at once on `PARTNER_REMOVED`. A bot that keeps sending only collects errors.
- `GET /account` shows whether the number is connected.

Related: [all events](../events.md), [Disconnect and reconnect](../disconnect.md).
