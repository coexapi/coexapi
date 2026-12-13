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
