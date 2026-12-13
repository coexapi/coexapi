# coexapi-mcp

MCP server that gives your AI assistant the CoexAPI documentation. It holds no key and sends no message.

Claude Code:

```bash
claude mcp add coexapi -- npx -y coexapi-mcp
```

Other clients (Claude Desktop and similar):

```json
{ "mcpServers": { "coexapi": { "command": "npx", "args": ["-y", "coexapi-mcp"] } } }
```

Tools:

- `coexapi_overview`: what CoexAPI is, price, when to use it and when not.
- `coexapi_quickstart`: the full guide.
- `coexapi_search_docs`: the guide sections that match your words.

Cursor, VS Code and other clients: https://coexapi.com/docs/mcp

Name in the official MCP Registry: `io.github.coexapi/coexapi-mcp`.
