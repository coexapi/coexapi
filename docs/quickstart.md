# CoexAPI quick start

CoexAPI gives one WhatsApp Business app number a plain HTTP API. Requests and webhooks use the format of Meta's WhatsApp Cloud API. Three things change:

- Base URL: `https://pirdnhgbhkzzdgawpyvx.supabase.co/functions/v1/coexapi/v1` (it will move to api.coexapi.com; the examples read it from `COEXAPI_BASE`, so only that value changes).
- Key: send `Authorization: Bearer <your CoexAPI key>` on every request. Keys start with `cx_live_`. One key belongs to one number.
- Paths carry no phone number ID and no WhatsApp Business Account ID: the key selects the number.

Are you an AI assistant guiding a person? Follow https://coexapi.com/agent.md.

For the endpoints on this page, code written for Meta's Cloud API works after these three changes.

No number yet? [Test without a number](https://coexapi.com/docs/sandbox), with a test key.

## 1. Connect your number

Open https://coexapi.com/connect, log in with Facebook, choose to connect a WhatsApp Business app number and confirm in the app on the phone. When the page shows Connected, copy the API key and store it as a secret. The key is shown once. If you lose it, create a new key in your account (https://coexapi.com/account), or connect the number again: you get a new key and the old one stops working.

You need the WhatsApp Business app (regular WhatsApp does not work), a Facebook account that manages your business, and a payment card on Meta for Meta's own message fees.

## 2. Set your webhook

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/whatsapp"}'
```

The response returns `url`, `secret` and `signature_header`. Keep `secret`: you need it to verify events. The URL must be public and start with `https://`.

- Optional: add `"verify_token": "<your token>"`. CoexAPI then checks your endpoint the way Meta does: a GET with `hub.mode=subscribe`, `hub.verify_token` and `hub.challenge`, which you answer with status 200 and the challenge as the body.
- `GET /webhook` returns the URL, the secret and the result of the last delivery. `DELETE /webhook` stops forwarding. `PUT` with `"rotate_secret": true` issues a new secret.
- `POST /webhook/test` sends a sample event to your URL and returns the status your server answered.

## 3. Receive messages

Each event for your number arrives at your URL as a POST. The body is Meta's webhook format, unchanged:

```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "<WABA_ID>",
      "changes": [
        {
          "field": "messages",
          "value": {
            "messaging_product": "whatsapp",
            "metadata": { "display_phone_number": "393510000000", "phone_number_id": "<PHONE_NUMBER_ID>" },
            "contacts": [ { "profile": { "name": "Anna" }, "wa_id": "393330000000" } ],
            "messages": [
              { "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "text", "text": { "body": "Hello" } }
            ]
          }
        }
      ]
    }
  ]
}
```

| field | What it carries |
| --- | --- |
| `messages` | Messages from customers in `value.messages`; delivery statuses of messages you sent in `value.statuses` |
| `smb_message_echoes` | Messages sent from the WhatsApp Business app on the phone, in `value.message_echoes` |
| `history` | Past chats, after you request them (step 5), in `value.history` |
| `smb_app_state_sync` | Contacts from the phone app, in `value.state_sync` |
| `message_template_status_update` | A template was approved, rejected, paused or disabled, or its status changed in another way |
| `account_update` | Account changes. `"event": "PARTNER_REMOVED"` means the number was disconnected |

Rules:

- Verify the signature. The header `X-Hub-Signature-256` holds `sha256=` followed by the HMAC-SHA256 of the raw request body, keyed with your webhook secret. This is Meta's scheme, with the CoexAPI secret in place of Meta's app secret.
- Answer 200 within 4 seconds. Do slow work (an AI model, a database) after you answer.
- If your server misses an event, CoexAPI keeps it encrypted and sends it again for up to 3 days: see [Webhooks](webhooks.md#if-your-server-is-down). `GET /account` shows the result of the last delivery and the events that are waiting.
- The same event can arrive twice: use the message id to ignore repeats. Do not rely on the order of arrival: use `timestamp`.
- After at least 500 failed deliveries in a row over more than 72 hours, forwarding stops. Set the webhook again, or pass a test, to resume.
- Test events carry the header `X-CoexAPI-Test: 1` and a message id that starts with `wamid.COEXAPI_TEST_`. Do not reply to them.

A complete receiver in Node.js, with no dependencies: [examples/webhook-node/server.js](../examples/webhook-node/server.js).

## 4. Send a message

```bash
curl -X POST $COEXAPI_BASE/messages \
  -H "Authorization: Bearer $COEXAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "to": "393330000000", "type": "text", "text": {"body": "Your order has shipped."}}'
```

The response is Meta's:

```json
{ "messaging_product": "whatsapp", "contacts": [ { "input": "393330000000", "wa_id": "393330000000" } ], "messages": [ { "id": "wamid.XXXX" } ] }
```

Free-form messages are allowed only within 24 hours of the customer's last message. Outside that window send an approved template:

```json
{
  "messaging_product": "whatsapp",
  "to": "393330000000",
  "type": "template",
  "template": { "name": "order_shipped", "language": { "code": "en" } }
}
```

- Mark a message as read with `{"messaging_product":"whatsapp","status":"read","message_id":"wamid.XXXX"}` on the same endpoint. It is not counted.
- Messages sent through the API also appear in the WhatsApp Business app on the phone.
- Sent, delivered, read and failed statuses arrive on your webhook in `value.statuses`.
- Messages typed in the phone app do not open or extend the 24-hour window for the API.

## 5. Chat history and contacts (optional, once)

Within 24 hours of connecting you can ask Meta to send the phone app's contacts and the last 180 days of chats to your webhook. Each request works once. Set your webhook first.

```bash
curl -X POST $COEXAPI_BASE/smb_app_data \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "sync_type": "smb_app_state_sync"}'

curl -X POST $COEXAPI_BASE/smb_app_data \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "sync_type": "history"}'
```

- Chats arrive only if the owner agreed to share them while connecting. If not, a `history` event carries error code 2593109.
- Group chats are not included. Media in past chats arrives as `media_placeholder`; the files follow only for media from the 14 days before connecting.
- After 24 hours Meta refuses these requests. To sync later, disconnect the number and connect it again.

## 6. Media

- Receive: the event carries a media id. `GET /media/{id}` returns Meta's media object, with `url` set to `$COEXAPI_BASE/media/{id}/download`. GET that URL with your CoexAPI key to download the file. Meta keeps media for a limited time: download it when the event arrives.
- Send by link, with no upload: `"image": {"link": "https://..."}`.
- Or upload first: `POST /media` as `multipart/form-data` with Meta's fields (`messaging_product`, `type`, `file`), up to 20 MB. The response holds the id to use in a message.
- `DELETE /media/{id}` removes an uploaded file.

## 7. Templates

`GET /message_templates`, `POST /message_templates` and `DELETE /message_templates?name=<name>` take the parameters and bodies of Meta's message_templates endpoint. `GET` or `POST /message_templates/{template_id}` reads or edits one template. To page, pass the cursor: `GET /message_templates?after=<cursor>`. The result of Meta's review arrives on your webhook as `message_template_status_update`.

## 8. Account, number and key

- `GET /account`: connection status, webhook health, the `credit` block, and the messages sent this month and today (UTC).
- `GET /number`: Meta's view of the number, including `quality_rating`, `status` and `verified_name`.
- `POST /key/rotate`: returns a new key, shown once. The previous key stops working at once.

## 9. Price and credit

- €0.003 for each message Meta accepts from `POST /messages`, and never more than €39 a month per number. The response then holds a message id.
- The first 200 messages of each number are free, once, with no card.
- Then prepaid credit, from €10 (3,333 messages) up to €1,000 per top-up. Before the first one, enter your billing details in your account (https://coexapi.com/account), or the call answers `409 billing_details_missing`. Each send is deducted from the credit, until the number has paid €39 in the calendar month. When the credit runs out, sends through the API stop with `402 insufficient_credit` until you top up. Receiving keeps working.
- Top up: `POST /billing/topup` with `{"amount_eur": 10, "return_url": "https://example.com/done"}` returns a `checkout_url` to open in a browser.
- Automatic top-up (optional): `PUT /billing/auto_topup` with `{"enabled": true, "threshold_eur": 2, "amount_eur": 10}`. It needs a saved card: save it in your account, or send `"save_card": true` with a top-up.
- Not counted: messages you receive, messages typed in the phone app, read receipts, sends that Meta refuses, media and template calls.
- Meta's own fees are billed to your business by Meta.

## 10. Errors

CoexAPI's own errors have this form:

```json
{ "error": { "message": "Webhook URL must start with https://", "type": "CoexAPIError", "code": "invalid_webhook_url" } }
```

| HTTP | code | What to do |
| --- | --- | --- |
| 401 | `missing_key`, `invalid_key` | Send the key as `Authorization: Bearer cx_live_...` |
| 402 | `insufficient_credit` | Top up with `POST /billing/topup`. Not returned once the number has reached its monthly cap. |
| 429 | `daily_limit_reached` | Wait until tomorrow (UTC): 1,000 sends per number per day |
| 403 | `account_suspended`, `number_paused` | Write to info@igineo.com. Sends pause when Meta flags the number's quality |
| 409 | `no_saved_card` | Save a card in your account, or make a top-up with `"save_card": true`, before turning on automatic top-up |
| 409 | `billing_details_missing` | Enter your billing details in your account first |
| 503 | `billing_not_ready` | Card payments are switched off for the moment. Try again later or write to info@igineo.com |
| 409 | `number_disconnected` | The number was disconnected in the app: connect it again |
| 409 | `number_not_ready`, `webhook_not_set` | Finish connecting; set the webhook before you test it |
| 400 | `invalid_json`, `invalid_amount`, `invalid_webhook_url`, `webhook_verification_failed`, `invalid_media_id` | Fix the request: the message says what is wrong |
| 404, 405 | `not_found`, `method_not_allowed` | Check path and method; a 404 lists the endpoints |
| 411, 413, 415 | `length_required`, `media_too_large`, `body_too_large`, `multipart_required` | Uploads are multipart, with a Content-Length, 20 MB at most |
| 500, 502 | `internal_error`, `meta_unreachable` | Try again in a few seconds |

Errors from Meta pass through unchanged, with Meta's status and body. Tell them apart by `error.type`: Meta's is never `CoexAPIError`.

## 11. Limits

- 20 messages per second per number, no group chats and no calls through the API: these are Meta's limits for numbers that also use the phone app.
- If the phone app stays unused for about 14 days, Meta disconnects the number from the API.
- 1,000 sends through the API per number per day by default. Sends pause if Meta flags the number's quality; write to info@igineo.com to resume.
- Webhook answers: 4 seconds. Events your server misses are sent again for up to 3 days.
- Uploads through CoexAPI: 20 MB. JSON bodies: 512 KB.

## 12. Disconnect

In the WhatsApp Business app: Settings, Account, Business Platform, Disconnect Account. Your webhook receives `account_update` with `"event": "PARTNER_REMOVED"`, and `GET /account` shows the number as disconnected.

## Rules to respect

- Message only people who asked to be contacted, and stop when they ask.
- When a person answers a chat from the phone (you see it in `smb_message_echoes`), pause automated replies in that chat.
- Use the API for your own business: support, orders, bookings, sales. Meta's terms restrict general-purpose AI assistants offered as a product on WhatsApp.
