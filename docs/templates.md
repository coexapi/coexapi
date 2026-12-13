# Templates

A template is a message Meta approves in advance. It is the only kind of message the API can send outside the [24-hour window](window.md).

The endpoints take the parameters and bodies of Meta's `message_templates` endpoint.

| Call | What it does |
| --- | --- |
| `GET /message_templates` | Lists templates. Page with `?after=<cursor>` |
| `POST /message_templates` | Creates a template |
| `GET /message_templates/{id}` | Reads one template |
| `POST /message_templates/{id}` | Edits one template |
| `DELETE /message_templates?name=<name>` | Deletes a template |

## Create

```bash
curl -X POST $COEXAPI_BASE/message_templates \
  -H "Authorization: Bearer $COEXAPI_KEY" -H "Content-Type: application/json" \
  -d '{
    "name": "order_shipped",
    "language": "en",
    "category": "UTILITY",
    "components": [
      { "type": "BODY", "text": "Hi {{1}}, your order {{2}} has shipped.", "example": { "body_text": [["Anna", "1234"]] } }
    ]
  }'
```

The template starts as `PENDING`. Meta's decision arrives on your webhook as `message_template_status_update` with `event` `APPROVED` or `REJECTED`. Later changes, such as a pause, arrive the same way: see [all values](events/template-status.md).

## Send

```json
{
  "messaging_product": "whatsapp",
  "to": "393330000000",
  "type": "template",
  "template": {
    "name": "order_shipped",
    "language": { "code": "en" },
    "components": [
      { "type": "body", "parameters": [ { "type": "text", "text": "Anna" }, { "type": "text", "text": "1234" } ] }
    ]
  }
}
```

## Categories

| Category | Use |
| --- | --- |
| `UTILITY` | Order updates, reminders, receipts: tied to something the customer did |
| `AUTHENTICATION` | One-time codes |
| `MARKETING` | Offers and news |

Meta prices each category differently and can change the category of a template it judges to be marketing.

## Good to know

- Templates belong to the WhatsApp Business Account. If reconnecting a number creates a new account, create the templates again.
- Meta needs a payment method on the account before it sends paid templates.
- Template calls are not counted by CoexAPI; sending a template is counted like any message.
