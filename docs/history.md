# Chat history and contacts

Once, within 24 hours of connecting, you can ask Meta to send the phone app's contacts and past chats to your webhook. CoexAPI forwards them unchanged and keeps no archive.

## Request them

Set your [webhook](webhooks.md) first, then:

```bash
curl -X POST $COEXAPI_BASE/smb_app_data \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "sync_type": "smb_app_state_sync"}'

curl -X POST $COEXAPI_BASE/smb_app_data \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{"messaging_product": "whatsapp", "sync_type": "history"}'
```

Each call returns `{"messaging_product":"whatsapp","request_id":"..."}`. Each sync type works once per connection.

## Contacts: smb_app_state_sync

Contacts arrive in `value.state_sync`, one object per contact:

- `type`: `contact`
- `contact`: `full_name`, `first_name`, `phone_number`
- `action`: `add` or `remove`
- `metadata.timestamp`

After the first sync, the same event arrives whenever a contact is added, edited or removed on the phone.

## Chats: history

Chats arrive in `value.history`, in chunks:

- `metadata.phase`: 0 covers the last day, 1 covers days 1 to 90, 2 covers days 90 to 180.
- `metadata.chunk_order`: chunks can arrive out of order; sort by this number.
- `metadata.progress`: 0 to 100. At 100 the sync is complete.
- `threads`: one per chat, each with its `messages`.

## Limits

- 180 days of one-to-one chats. Group chats are not included.
- In the chunks every media message is a placeholder with no file. For media of about the last 14 days Meta then sends separate events with the media id; older files are not available. See the [history event](events/history.md).
- If the owner did not agree to share history while connecting, a `history` event carries error 2593109.
- After 24 hours Meta refuses the request. To sync later, disconnect the number and connect it again.

## Tips

- History is large: answer 200 at once and process chunks in the background.
- Store messages by `id` so chunks that arrive twice do not create duplicates.
