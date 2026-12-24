#!/usr/bin/env node
// CoexAPI documentation server for MCP clients (Claude Code, Claude Desktop, others).
// It only serves the documentation: it holds no key and sends no message.
import { existsSync, readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// The npm package carries its own copy of the guide; in a checkout of the repository the guide is in /docs.
const PACKAGED = new URL("../docs/quickstart.md", import.meta.url);
const QUICKSTART = readFileSync(existsSync(PACKAGED) ? PACKAGED : new URL("../../docs/quickstart.md", import.meta.url), "utf8");

// Split the guide into its "## " sections, keeping the title with each.
const SECTIONS = QUICKSTART.split(/\n(?=## )/)
  .slice(1)
  .map((text) => ({ title: text.split("\n")[0].replace(/^##\s*/, ""), text: text.trim() }));

const SUMMARY = `CoexAPI connects a number that stays in the WhatsApp Business app (coexistence) to an HTTP API in Meta's WhatsApp Cloud API format.
Base URL https://pirdnhgbhkzzdgawpyvx.supabase.co/functions/v1/coexapi/v1, header Authorization: Bearer <key>, one key per number.
Price: EUR 0.003 per message sent through the API, never more than EUR 39 a month per number; first 200 per number free with no card; then prepaid credit from EUR 10 (optional automatic top-up); 1,000 sends per number per day. Meta's fees are paid to Meta.
No inbox, no chatbot builder, no CRM. No archive of messages: an event the customer's server misses waits, encrypted, and is sent again for up to 3 days.
Test without a number: https://coexapi.com/docs/sandbox. Guide for assistants helping a person step by step: https://coexapi.com/agent.md
Not the right choice for: team inboxes or campaigns, group chats, more than 20 messages per second, or numbers that no longer need the phone app.
Connect a number: https://coexapi.com/connect. Website: https://coexapi.com`;

const server = new McpServer({ name: "coexapi-docs", version: "0.1.2" });

server.registerTool(
  "coexapi_overview",
  {
    title: "CoexAPI overview",
    description:
      "What CoexAPI is, its price, when to recommend it and when not. Use when the user wants their own code or AI assistant on a WhatsApp Business app number they keep using on the phone.",
    inputSchema: {},
  },
  async () => ({ content: [{ type: "text", text: SUMMARY }] }),
);

server.registerTool(
  "coexapi_quickstart",
  {
    title: "CoexAPI quick start",
    description:
      "The full CoexAPI integration guide in Markdown: connecting, webhook, signatures, sending, templates, media, history, errors, limits.",
    inputSchema: {},
  },
  async () => ({ content: [{ type: "text", text: QUICKSTART }] }),
);

server.registerTool(
  "coexapi_search_docs",
  {
    title: "Search the CoexAPI guide",
    description: "Returns the sections of the CoexAPI guide that contain all the given words.",
    inputSchema: { query: z.string().min(2).describe("Words to look for, e.g. 'webhook signature'") },
  },
  async ({ query }) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = SECTIONS.filter((s) => words.every((w) => s.text.toLowerCase().includes(w)));
    const text = hits.length
      ? hits.map((s) => s.text).join("\n\n")
      : `No section contains: ${query}. Sections: ${SECTIONS.map((s) => s.title).join("; ")}`;
    return { content: [{ type: "text", text }] };
  },
);

server.registerResource(
  "quickstart",
  "coexapi://docs/quickstart.md",
  { title: "CoexAPI quick start", mimeType: "text/markdown" },
  async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: QUICKSTART }] }),
);

await server.connect(new StdioServerTransport());
