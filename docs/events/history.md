# Webhook: history

After you ask for chat history, Meta sends the phone app's past chats to your webhook in chunks. This event exists only in coexistence.

## When it arrives

Only after `POST /smb_app_data` with `"sync_type": "history"`, which works once, within 24 hours of connecting. See [History and contacts](../history.md).

## The event

`"field": "history"`, with the chunks in `value.history[]`:

```json
{
  "field": "history",
  "value": {
    "messaging_product": "whatsapp",
    "metadata": { "display_phone_number": "393510000000", "phone_number_id": "<PHONE_NUMBER_ID>" },
    "history": [
      {
        "metadata": { "phase": 1, "chunk_order": 4, "progress": 55 },
        "threads": [
          { "id": "393330000000",
            "messages": [
              { "from": "393330000000", "id": "wamid.AAAA", "timestamp": "1790000000", "type": "text", "text": { "body": "Do you ship to Spain?" }, "history_context": { "status": "READ" } },
              { "from": "393510000000", "to": "393330000000", "id": "wamid.BBBB", "timestamp": "1790000100", "type": "text", "text": { "body": "Yes, in 3 days" }, "history_context": { "status": "DELIVERED" } }
            ] }
        ]
      }
    ]
  }
}
```

| Field | Meaning |
| --- | --- |
| `metadata.phase` | `0` is the last day, `1` is days 1 to 90, `2` is days 90 to 180. A phase with no chats sends nothing |
| `metadata.chunk_order` | Chunks can arrive out of order: sort by this number |
| `metadata.progress` | 0 to 100. At 100 the sync is complete |
| `threads[].id` | The customer's number: one thread per chat |
| `messages[].from` | Your number when your team wrote, the customer's number otherwise. Messages from your side also carry `to` |
| `messages[].history_context.status` | `SENT`, `DELIVERED`, `READ`, `PLAYED`, `PENDING` or `ERROR` |

## Media

In the chunks, a media message arrives with `"type": "media_placeholder"` and no file. For media of about the last 14 days, Meta then sends separate events with the media `id`, which you download as usual. See [Media](../media.md). Older files are not available.

## If the owner said no

If the owner did not agree to share chats while connecting, one `history` event carries error [2593109](../errors/2593109.md) and no threads.

## What to do

- History can be thousands of messages. Answer 200 at once and process in the background.
- Store by message `id`, so a chunk that arrives twice creates no duplicates.
- CoexAPI forwards history and keeps no archive. A chunk your server misses is sent again for up to 3 days.
- Group chats are not included.

Related: [all events](../events.md), [smb_app_state_sync](smb-app-state-sync.md).
