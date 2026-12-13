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
| `PUT /webhook` | Sets the address. With `"rotate_secret": true` it also issues a new secret |
| `GET /webhook` | Returns the address, the secret and the result of the last delivery |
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
- Events are not stored. If your server answers 5xx at once, or the connection drops, CoexAPI tries once more immediately. After a timeout it does not try again. This is the price of keeping no messages.
- After at least 500 failed deliveries in a row over more than 72 hours, forwarding stops. Set the webhook again, or pass a test, to resume.
- The same event can arrive twice: de-duplicate on the message `id`.
- Order is not guaranteed: sort by `timestamp`.
- `GET /account` shows the result of the last delivery and the failures since the last success.
- Test events carry the header `X-CoexAPI-Test: 1` and a message id that starts with `wamid.COEXAPI_TEST_`. Do not reply to them. `POST /webhook/test` waits up to 8 seconds for your answer.

## What arrives

See the [events reference](events.md).
