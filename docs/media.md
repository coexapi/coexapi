# Media

## Receive

A media message on your webhook carries a media `id`, not the file.

1. `GET /media/{id}` returns Meta's media object. Its `url` points to `$COEXAPI_BASE/media/{id}/download`.
2. `GET` that address with your CoexAPI key to download the file.

```bash
curl -L $COEXAPI_BASE/media/MEDIA_ID/download \
  -H "Authorization: Bearer $COEXAPI_KEY" -o file.jpg
```

Meta keeps media for a limited time. Download it when the event arrives: later the call answers `404 media_unavailable`.

## Send by link

No upload needed:

```json
{ "messaging_product": "whatsapp", "to": "393330000000", "type": "image", "image": { "link": "https://example.com/photo.jpg", "caption": "Your order" } }
```

The link must be public and served over HTTPS.

## Upload, then send

```bash
curl -X POST $COEXAPI_BASE/media \
  -H "Authorization: Bearer $COEXAPI_KEY" \
  -F messaging_product=whatsapp -F type=application/pdf -F file=@invoice.pdf
```

The response holds an `id`. Use it in a message: `"document": {"id": "<id>", "filename": "invoice.pdf"}`.

`DELETE /media/{id}` removes an uploaded file.

## Limits

- Uploads through CoexAPI: 20 MB, as `multipart/form-data` with a `Content-Length`.
- Meta's own limits per media type also apply.
- Media calls are not counted as sent messages.
- In [history sync](history.md), files are available only for recent messages.
