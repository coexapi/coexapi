# Errors

There are two kinds of error. Tell them apart by `error.type`.

## CoexAPI errors

```json
{ "error": { "message": "Webhook URL must start with https://", "type": "CoexAPIError", "code": "invalid_webhook_url" } }
```

| HTTP | code | What to do |
| --- | --- | --- |
| 401 | `missing_key`, `invalid_key` | Send the key as `Authorization: Bearer cx_live_...`. A key stops working when the number is connected again or the key is rotated |
| 402 | `insufficient_credit` | The free messages are used up and the credit is zero. Top up: see [Price and credit](billing.md). Not returned once the number has reached its monthly cap. |
| 403 | `account_suspended`, `number_paused` | Sending is paused, by us or because Meta flagged the number's quality. Write to info@igineo.com to resume |
| 409 | `number_disconnected` | The number was disconnected in the app or by Meta. [Connect it again](connect.md) |
| 409 | `number_not_ready`, `webhook_not_set` | Finish connecting; set the webhook before testing it |
| 409 | `no_saved_card` | Save a card before turning on automatic top-up: with `save_card` during a top-up, or in your account |
| 409 | `billing_details_missing` | Enter your billing details in your account (https://coexapi.com/account) before the first top-up. See [Price and credit](billing.md) |
| 409 | `paid_by_other` | The credit of this number is paid by the software company that manages it: top-ups and automatic top-up are theirs to make |
| 429 | `daily_limit_reached` | 1,000 sends per number per day reached. It resets at midnight UTC |
| 400 | `invalid_json`, `invalid_amount`, `invalid_auto_topup`, `invalid_webhook_url`, `webhook_verification_failed`, `invalid_media_id` | Fix the request: `message` says what is wrong |
| 404, 405 | `not_found`, `method_not_allowed` | Check path and method |
| 404, 502 | `media_unavailable` | Meta no longer has the file, or did not hand it over. Media can be downloaded only for a limited time: fetch it when the event arrives. See [Media](media.md) |
| 411, 413, 415 | `length_required`, `media_too_large`, `body_too_large`, `multipart_required` | Uploads are multipart, with a Content-Length, 20 MB at most |
| 503 | `billing_not_ready` | Card payments are switched off for the moment. Try again later or write to info@igineo.com |
| 500, 502 | `internal_error`, `meta_unreachable`, `stripe_customer_failed`, `stripe_checkout_failed` | Try again in a few seconds |

## Meta errors

Errors from Meta pass through unchanged, with Meta's HTTP status and body. Their `error.type` is never `CoexAPIError`, and `error.code` is Meta's number.

| Meta code | Meaning | What to do |
| --- | --- | --- |
| 131047 | More than 24 hours since the customer's last message | Send a [template](templates.md) |
| 131026 | Message undeliverable | The number may not be on WhatsApp, or the recipient has not accepted Meta's latest terms or uses an old version |
| 131056 | Too many messages to the same recipient in a short time | Wait and retry |
| 130429 | Rate limit hit | Slow down: 20 messages per second |
| 131048 | Meta restricts how many messages this number can send | Check the number's quality status in WhatsApp Manager and review who you message |
| 131049 | Meta did not deliver the message, to keep the recipient's engagement healthy | Wait at least 24 hours before sending that template again |
| 131050 | The recipient opted out of marketing messages from your business | Do not retry |
| 132000 | The number of parameter values does not match the template | Send a value for every variable |
| 132001 | The template does not exist in that language, or is not approved | Check the name, the language code and the approval status |
| 132012 | A parameter value has the wrong format | Use the format the template defines |
| 131042 | Problem with the payment method of the WhatsApp Business Account | Check the payment method, the currency and the time zone in WhatsApp Manager |
| 131031 | The account is restricted or disabled for a policy violation | See Meta's policy enforcement page in WhatsApp Manager |
| 131000 | Unknown error on Meta's side | Try again |
| 131051 | Unsupported message type | Check `type` and its object |
| 190 | Access token problem | CoexAPI turns this into `number_disconnected` |

One page per code, with causes and fixes: [Meta error codes](meta-errors.md).

Meta's full list: https://developers.facebook.com/documentation/business-messaging/whatsapp/support/error-codes

Failures after sending arrive on your webhook, in `value.statuses[]` with `"status": "failed"` and the same codes in `errors[]`.
