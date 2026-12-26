# CoexAPI

WhatsApp Cloud API for a number that stays in the WhatsApp Business app (coexistence).

You keep answering customers from the phone. Your software, or the AI assistant that builds it for you, reads and sends messages on the same number through a plain HTTP API.

- **Format:** Meta's WhatsApp Cloud API. Only the base URL and the key change.
- **Price:** €0.003 per message sent through the API, never more than €39 a month per number. The first 200 messages of each number are free, with no card. Then prepaid credit, from €10, with optional automatic top-up.
- **Meta's fees:** paid by you directly to Meta, at Meta's rates.
- **Storage:** messages pass through and no archive is kept. An event your server misses waits, encrypted, and is sent again for up to 3 days; `"retries": false` turns this off. See [docs/webhooks.md](docs/webhooks.md#if-your-server-is-down).
- **Not included:** no inbox, no chatbot builder, no CRM. Your numbers, keys, credit and billing details are at https://coexapi.com/account.

Operated by Igineo S.r.l. (Italy), a Meta Tech Provider. Website: https://coexapi.com

## Quick start

No number yet? [Test without a number](https://coexapi.com/docs/sandbox), with a free test key and no sign-up.

1. Connect your number at https://coexapi.com/connect and copy the API key (shown once). Set `COEXAPI_BASE=https://pirdnhgbhkzzdgawpyvx.supabase.co/functions/v1/coexapi/v1` and `COEXAPI_KEY`.
2. Set your webhook:

   ```bash
   curl -X PUT $COEXAPI_BASE/webhook \
     -H "Authorization: Bearer $COEXAPI_KEY" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://example.com/whatsapp"}'
   ```

   Keep the `secret` in the response: it signs every event.

3. Receive events: see [examples/webhook-node](examples/webhook-node/server.js).
4. Send a message:

   ```bash
   curl -X POST $COEXAPI_BASE/messages \
     -H "Authorization: Bearer $COEXAPI_KEY" \
     -H "Content-Type: application/json" \
     -d '{"messaging_product": "whatsapp", "to": "393330000000", "type": "text", "text": {"body": "Hello"}}'
   ```

Full guide: [docs/quickstart.md](docs/quickstart.md).

## Examples and guides

| Where your code runs | Example | Guide |
| --- | --- | --- |
| Node.js | [examples/webhook-node](examples/webhook-node/server.js) | [docs/node.md](docs/node.md) |
| Python (FastAPI) | [examples/python-fastapi](examples/python-fastapi/main.py) | [docs/python.md](docs/python.md) |
| Cloudflare Workers | [examples/cloudflare-worker](examples/cloudflare-worker/index.js) | [docs/cloudflare-workers.md](docs/cloudflare-workers.md) |
| Supabase Edge Functions | [examples/supabase-function](examples/supabase-function/index.ts) | [docs/supabase.md](docs/supabase.md) |
| n8n | [n8n-nodes-coexapi](https://github.com/coexapi/n8n-nodes-coexapi) | [docs/n8n.md](docs/n8n.md) |
| Make | | [docs/make.md](docs/make.md) |

Every webhook event has a page with an example: [docs/events.md](docs/events.md). The same pages are on https://coexapi.com/docs.

## For AI assistants

- Guiding a person step by step: https://coexapi.com/agent.md
- Plain-text guide: [docs/quickstart.md](docs/quickstart.md)
- Summary for assistants: https://coexapi.com/llms.txt
- MCP server with the documentation, for Claude Code, Claude Desktop, Cursor and VS Code: `npx -y coexapi-mcp` ([how to install](docs/mcp.md), [source](mcp/), [npm](https://www.npmjs.com/package/coexapi-mcp))

Store the API key as a secret. Never print it or put it in a web page: the API sends no CORS headers on purpose.

## Software makers

You make software for other businesses and connect their numbers? See https://coexapi.com/docs/partners.

## When CoexAPI is not the right choice

| Your situation | Better choice |
| --- | --- |
| You want a team inbox, campaigns or a chatbot builder | A full WhatsApp platform |
| You have developers and already use Telnyx | Telnyx supports coexistence, $0.004 per message |
| You send more than about 3,700 API messages a month on one number | A lower flat fee such as Dualhook ($12 a month for one number) costs less; CoexAPI stops at €39 a month per number |
| You no longer need the phone app | Meta's Cloud API, directly |

## Limits set by Meta

No group chats and no calls through the API. 20 messages per second per number. If the phone app is not used for about 14 days, Meta disconnects the number from the API. History can be requested once, within 24 hours of connecting.

## How to leave

In the WhatsApp Business app: Settings, Account, Business Platform, Disconnect Account. The number, the account and the chats stay yours.

## License

Documentation and examples: MIT.
