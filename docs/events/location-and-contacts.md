# Webhook: location and contact cards

A customer shares a place or one or more contact cards.

## Location

On the `messages` field, `"type": "location"`:

```json
{ "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "location",
  "location": { "latitude": 45.7745, "longitude": 8.5791, "name": "Rocca di Angera", "address": "Via Rocca Castello 2, Angera" } }
```

`latitude` and `longitude` are always there. `name` and `address` are present when the customer picked a named place rather than a pin.

Live location is not available in coexistence: Meta turns it off for one-to-one chats of a connected number.

## Contact cards

`"type": "contacts"`, with one object per card:

```json
{ "from": "393330000000", "id": "wamid.XXXX", "timestamp": "1795000000", "type": "contacts",
  "contacts": [
    { "name": { "formatted_name": "Marco Rossi", "first_name": "Marco", "last_name": "Rossi" },
      "phones": [ { "phone": "+39 333 000 0001", "wa_id": "393330000001", "type": "CELL" } ] }
  ] }
```

A card can also carry `emails`, `addresses`, `org`, `urls` and `birthday`. `phones[].wa_id` is present when that number is on WhatsApp.

Do not confuse this array with `value.contacts[]` one level up, which holds the profile of the customer who is writing.

Related: [all events](../events.md), [text message](text-message.md).
