# Receive WhatsApp webhooks in Python (FastAPI)

A receiver in FastAPI that checks the signature, answers at once and replies "pong" when a customer writes "ping".

## The code

`main.py`, for Python 3.10 or later:

```python
import hashlib
import hmac
import json
import os

import httpx
from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Request

BASE = os.environ["COEXAPI_BASE"]
KEY = os.environ["COEXAPI_KEY"]
SECRET = os.environ["COEXAPI_WEBHOOK_SECRET"]

app = FastAPI()


def valid(raw: bytes, header: str | None) -> bool:
    expected = "sha256=" + hmac.new(SECRET.encode(), raw, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header or "")


def send_text(to: str, body: str) -> None:
    response = httpx.post(
        f"{BASE}/messages",
        headers={"Authorization": f"Bearer {KEY}"},
        json={"messaging_product": "whatsapp", "to": to, "type": "text", "text": {"body": body}},
        timeout=10,
    )
    if response.is_error:
        print("CoexAPI answered", response.status_code, response.text)


def handle(event: dict) -> None:
    for entry in event.get("entry", []):
        for change in entry.get("changes", []):
            if change.get("field") != "messages":
                continue
            for message in change["value"].get("messages", []):
                if message.get("type") == "text" and message["text"]["body"].strip().lower() == "ping":
                    send_text(message["from"], "pong")


@app.post("/whatsapp")
async def whatsapp(
    request: Request,
    background: BackgroundTasks,
    x_hub_signature_256: str | None = Header(default=None),
    x_coexapi_test: str | None = Header(default=None),
):
    # Read the raw bytes first: the signature is computed on them.
    raw = await request.body()
    if not valid(raw, x_hub_signature_256):
        raise HTTPException(status_code=401, detail="Bad signature")
    # Answer now, work after: CoexAPI waits 4 seconds.
    if x_coexapi_test != "1":
        background.add_task(handle, json.loads(raw))
    return {"ok": True}
```

Run it:

```bash
pip install fastapi uvicorn httpx
export COEXAPI_BASE=<the API base>
export COEXAPI_KEY=<your cx_live_ key>
export COEXAPI_WEBHOOK_SECRET=<your webhook secret>
uvicorn main:app --port 3000
```

## Connect it to CoexAPI

The address must be public and start with `https://`. On your own machine, use a tunnel while you test.

```bash
curl -X PUT $COEXAPI_BASE/webhook \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"url": "https://your-server.example.com/whatsapp"}'
```

The response holds the `secret`. Then send a sample event with `POST /webhook/test`: the server answers 200 and does nothing else, because test events carry `X-CoexAPI-Test: 1`.

## Why it is written this way

- `await request.body()` reads the raw bytes. The signature is computed on them: if you let the framework parse JSON and then serialise it again, the bytes change and the check fails.
- `hmac.compare_digest` compares in constant time.
- `BackgroundTasks` runs `handle` after the response is sent. CoexAPI waits 4 seconds; a call to a language model takes longer.

## With Flask

```python
raw = request.get_data()
if not valid(raw, request.headers.get("X-Hub-Signature-256")):
    abort(401)
```

Answer first and hand the work to a queue or a thread.

## Good to know

- The same event can arrive twice: keep the ids you have processed.
- Before an automated reply, check for [human takeover](handoff.md).
- Replies are free-form messages: they work within [24 hours](window.md) of the customer's last message.

Related: [Webhooks](webhooks.md), [events reference](events.md), [Send messages](messages.md).
