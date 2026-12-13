# Webhook: image, video, audio, document or sticker from a customer

A customer sends a file. The event carries a media `id`, not the file.

## The event

On the `messages` field, in `value.messages[]`. `type` names the kind of media, and an object with the same name holds the details:

```json
{ "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "image",
  "image": { "id": "<MEDIA_ID>", "mime_type": "image/jpeg", "sha256": "<HASH>", "caption": "The damaged box" } }
```

| type | Object | Extra fields |
| --- | --- | --- |
| `image` | `image` | `caption` when the customer wrote one |
| `video` | `video` | `caption` when the customer wrote one |
| `audio` | `audio` | `voice` is `true` for a voice note recorded in the chat |
| `document` | `document` | `filename`, and `caption` when present |
| `sticker` | `sticker` | `animated` |

Every object has `id`, `mime_type` and `sha256`.

## Download the file

1. `GET /media/{id}` returns Meta's media object. Its `url` points to CoexAPI.
2. `GET` that address with your CoexAPI key.

```bash
curl -L $COEXAPI_BASE/media/MEDIA_ID/download \
  -H "Authorization: Bearer $COEXAPI_KEY" -o file.jpg
```

Meta keeps media for a limited time: download it when the event arrives. When Meta no longer has the file, the call answers `404 media_unavailable`. See [Media](../media.md).

## Good to know

- A voice note is `audio` with `"voice": true`, usually `audio/ogg`.
- A caption is not a second message: it is inside the media object.
- Media calls are not counted as sent messages.
- View-once media is not available in coexistence: Meta turns it off for one-to-one chats of a connected number.

Related: [all events](../events.md), [text message](text-message.md).
