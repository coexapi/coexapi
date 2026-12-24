# Webhooks

CoexAPI forwards every event Meta sends for your number to one HTTPS address of yours, in Meta's format, signed with your secret.

## Set the address

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/whatsapp"}'
```

The response holds `url`, `secret` and `signature_header`. Keep `secret`.

| Call | What it does |
| --- | --- |
| `PUT /webhook` | Sets the address. With `"rotate_secret": true` it also issues a new secret. With `"retries": false` events your server misses are not kept (see below) |
| `GET /webhook` | Returns the address, the secret, the result of the last delivery and how many events are waiting |
| `DELETE /webhook` | Stops forwarding |
| `POST /webhook/test` | Sends a sample event and returns what your server answered |

Optional: pass `"verify_token"` in the `PUT`. CoexAPI then checks the address the way Meta does, with a GET carrying `hub.mode=subscribe`, `hub.verify_token` and `hub.challenge`. Answer 200 with the challenge as the body within 5 seconds; otherwise the call answers `400 webhook_verification_failed`.

## Verify the signature

Every POST carries `X-Hub-Signature-256: sha256=<hex>`. The value is the HMAC-SHA256 of the raw request body, keyed with your webhook secret. It is Meta's scheme with the CoexAPI secret in place of Meta's app secret, so code written for Meta works unchanged.

Compute it on the raw bytes, before parsing JSON:

```js
import { createHmac, timingSafeEqual } from "node:crypto";

function valid(rawBody, header, secret) {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = String(header ?? "");
  return received.length === expected.length && timingSafeEqual(Buffer.from(received), Buffer.from(expected));
}
```

```python
import hmac, hashlib

def valid(raw_body: bytes, header: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header or "")
```

## Delivery rules

- Answer with a 2xx status within 4 seconds. Do slow work after answering.
- If your server answers with an error, does not answer in time or cannot be reached, the event is not lost: it waits, encrypted, and CoexAPI sends it again for up to 3 days. See [If your server is down](#if-your-server-is-down).
- The same event can arrive twice: de-duplicate on the message `id`. Every attempt of the same event carries the same `X-CoexAPI-Delivery` header.
- Order is not guaranteed: sort by `timestamp`.
- `GET /account` shows the result of the last delivery, the failures since the last success and the events that are waiting (`waiting_events`, `oldest_waiting_at`, `next_attempt_at`).
- Test events carry the header `X-CoexAPI-Test: 1` and a message id that starts with `wamid.COEXAPI_TEST_`. Do not reply to them. `POST /webhook/test` waits up to 8 seconds for your answer.

## If your server is down

1. If your server answers 5xx at once or the connection drops, CoexAPI tries once more immediately.
2. If that fails, or after a timeout or any answer that is not 2xx, the event waits. We try again after 1, 2, 5, 10 and 20 minutes, then every 30 minutes, for up to 3 days.
3. When your server is back, the waiting events arrive within half an hour, oldest first, usually much sooner: a new event that gets through, a successful `POST /webhook/test` or setting the address again starts them at once, within a minute. New events do not queue behind them, so sort by `timestamp`.
4. After 3 days an event that could not be delivered is deleted. `lost_events` in `GET /webhook` counts them.

An event that waited can be hours or days old. If your software replies by itself, check `timestamp` first: an old question is better left to a person.

While an event waits it is encrypted in our database in Frankfurt. Its content is deleted as soon as your server accepts it. It is also deleted at once if you remove the webhook, disconnect the number in your account or turn retries off.

We email you when your server has not received events for 15 minutes. If your software company manages the number, the email goes to them.

You prefer that nothing is ever kept? Send `"retries": false` with `PUT /webhook`. Then an event your server misses is gone. `"retries": true` turns them on again.

At most 20,000 events or 100 MB wait for each number. After at least 500 failed deliveries in a row over more than 72 hours, forwarding stops: set the webhook again, or pass a test, to resume.

## What arrives

See the [events reference](events.md).
