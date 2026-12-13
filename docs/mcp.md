# CoexAPI MCP server: the WhatsApp API guide inside your AI assistant

`coexapi-mcp` is a small MCP server that gives Claude Code, Claude Desktop, Cursor, VS Code and other MCP clients the CoexAPI integration guide. Your assistant then writes the webhook receiver and the send calls from the real documentation, not from memory. It only serves documentation: it holds no key and sends no message.

## Install

You need Node.js 18 or later. Nothing else to configure: there is no key and no setting.

### Claude Code

```bash
claude mcp add coexapi -- npx -y coexapi-mcp
```

### Claude Desktop

Open Settings, Developer, Edit Config, and add the server to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "coexapi": { "command": "npx", "args": ["-y", "coexapi-mcp"] }
  }
}
```

Restart Claude Desktop.

### Cursor

Put the same JSON in `.cursor/mcp.json` in your project, or in `~/.cursor/mcp.json` to have it in every project.

### VS Code

```bash
code --add-mcp '{"name":"coexapi","type":"stdio","command":"npx","args":["-y","coexapi-mcp"]}'
```

Or, for one workspace, in `.vscode/mcp.json`:

```json
{
  "servers": {
    "coexapi": { "type": "stdio", "command": "npx", "args": ["-y", "coexapi-mcp"] }
  }
}
```

### Any other client

It is a local server on standard input and output: the command is `npx`, the arguments are `-y coexapi-mcp`.

## What the assistant gets

| Tool | What it returns |
| --- | --- |
| `coexapi_overview` | What CoexAPI is, the price, when it fits and when it does not |
| `coexapi_quickstart` | The full integration guide in Markdown: connecting, webhook, signatures, sending, templates, media, history, errors, limits |
| `coexapi_search_docs` | The sections of the guide that contain the words you give |

The guide is also exposed as a resource, `coexapi://docs/quickstart.md`.

## Try it

Once the server is installed, ask in your own words. For example:

- "Use the CoexAPI docs to write a webhook receiver in Node.js that checks the signature and answers within 4 seconds."
- "With CoexAPI, how do I tell a message typed on the phone from one sent by my code?"
- "Add a function that sends a template message through CoexAPI and handles the 402 and 429 errors."

## What it does not do

- It does not send or read WhatsApp messages. Your code does that, with your API key, as described in [Send messages](messages.md) and [Webhooks](webhooks.md).
- It does not know your key, your number or your chats, and it never asks for them.
- The server makes no network calls: the guide is inside the package, so it shows the guide as it was when that version was published. To be sure you start the newest version, use `coexapi-mcp@latest` as the package name.

## Without MCP

Any assistant that can read a web page can use the same documentation as plain text:

- `https://coexapi.com/llms.txt`: a short summary with the links.
- `https://coexapi.com/llms-full.txt`: the whole documentation in one file.

## Source

- npm: [coexapi-mcp](https://www.npmjs.com/package/coexapi-mcp)
- Code, MIT licence: [github.com/coexapi/coexapi](https://github.com/coexapi/coexapi/tree/main/mcp)
- Name in the official MCP Registry: `io.github.coexapi/coexapi-mcp`
