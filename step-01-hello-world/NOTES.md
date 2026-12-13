https://learn-mcp-step-01.fde-hackathon.workers.dev/mcp

# Step 01 — Hello World MCP Server

## Stockroom's requirement

Stockroom needed a small public remote MCP server so customers can connect from Claude and ChatGPT and verify that those clients can discover and call tools.

## What is implemented

The `learn-mcp-step-01` Cloudflare Worker exposes two tools at `/mcp`:

- `greet` accepts a required, non-empty name and returns a text greeting plus structured JSON.
- `get_time` accepts an optional IANA timezone, defaults to UTC, and returns the timezone, an ISO timestamp and a localized time. Invalid timezones are rejected with a recoverable tool error.

There is no authentication or database in this step, as required. The public endpoint only offers these read-only tools.

## Architecture and dependencies

The Worker uses TypeScript strict mode, MCP SDK v2, Zod 4 and Cloudflare's stateless `createMcpHandler` with Streamable HTTP. The handler is made once at module scope. Its factory creates a fresh `McpServer` and registers tools for each request, so request data is not retained in module-level state. The endpoint is `/mcp`; the Worker name is `learn-mcp-step-01`; the compatibility date is `2026-12-12`; there is no `nodejs_compat` flag.

Pinned direct dependencies:

- `agents` 0.36.0
- `@modelcontextprotocol/server` 2.4.0 (matches the `agents` peer dependency exactly)
- `zod` 4.6.7
- `cf` 1.1.0 (step-local development dependency)
- `@cloudflare/vite-plugin` 2.0.3
- `@cloudflare/vitest-plugin` 1.11.3
- `typescript` 7.0.2
- `vite` 8.4.2
- `vitest` 5.1.2
- `@types/node` 24.19.5

`package-lock.json` uses lockfile version 3. A clean `npm ci --no-audit --no-fund` completed successfully earlier in this work. No global Cloudflare CLI installation was used.

## Run, test and deploy

Run these commands from this folder:

```powershell
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run deploy
```

`npm run deploy` publishes the Worker; review the target account and obtain approval before running it. Do not put secret values in chat. This step does not require a secret.

## Verification results

- Final typecheck: passed (`cf workers types` and `tsc --noEmit`).
- Final automated tests: 10 passed, 0 failed. This includes tool discovery, required and invalid `greet` inputs, UTC default, `Asia/Karachi`, `America/New_York`, invalid timezone, unknown tool and response schema checks.
- Concurrency: the Vitest Cloudflare Worker test sent 20 simultaneous `greet` calls with distinct names. All 20 returned their own expected text and structured result, and each response was checked for the other 19 names; passed.
- Local MCP Inspector: I manually tested tool discovery, `greet` with Bilal, `get_time` with omitted timezone, `Asia/Karachi` and an invalid timezone. I reported all four manual Inspector checks passed. These are my manual results, not independently captured Inspector logs.
- Live endpoint: a read-only `tools/list` request returned HTTP 200 with JSON content and both tools (`greet`, `get_time`). The concurrency test above ran against the local Worker test runtime; this note does not claim a separate live 20-request run.
During the initial deployment verification, Codex also
reported 20 successful concurrent greet requests against
the live endpoint. The final audit did not repeat this
live concurrency test.

- Build: the local Cloudflare Vite build passed earlier in the implementation session.

For manual local Inspector testing, start `npm run dev` and connect Inspector to `http://localhost:5173/mcp` using Streamable HTTP. The launch command used was:

```powershell
npx.cmd @modelcontextprotocol/inspector --server-url http://localhost:5173/mcp --transport http
```

## Claude and ChatGPT

I manually tested the deployed server from Free accounts:

- **Claude:** the Stockroom Step 01 connector connected without authentication and discovered both tools. Calling `greet` with `Bilal` returned `Hello, Bilal!`. Calling `get_time` with `Asia/Karachi` returned December 13, 2026, at 9:19:09 AM GMT+5.
- **ChatGPT:** the Stockroom Step 01 custom MCP plugin connected. Calling `greet` with `Bilal` returned structured JSON containing `Hello, Bilal!`. Calling `get_time` with `Asia/Karachi` returned December 13, 2026, at 9:32:54 AM GMT+5.

These client results are my manual observations. The screenshots were visually reviewed, but the underlying Claude and ChatGPT service logs were not independently inspected.

## Screenshot evidence

The saved evidence files are `claude.png`, `chatgpt.png`, `claude_connector.png`, `claude-get-time.png` and `chatgpt-get-time.png`. The required greet screenshots are `claude.png` and `chatgpt.png`.

I manually cropped the unrelated ChatGPT sidebar chat
titles before submission, preserving the tool calls
and their actual results.

## Security and limitations

- Tool arguments use strict Zod object schemas, length checks and IANA timezone validation. Both tools declare read-only and non-destructive annotations.
- No credential, `.dev.vars`, database URL or token is needed by this step. The checked source/config files contained no obvious Cloudflare token, live Stripe key, bearer token or Neon connection string pattern. This is a lightweight pattern check, not proof against every possible secret format.
- `node_modules/`, `.cloudflare/`, `.wrangler/` and `dist/` are covered by the step `.gitignore`; `node_modules/` and `.cloudflare/` were confirmed ignored by Git. The generated `dist/` directory was not present at the final check.
- The server is intentionally unauthenticated and publicly reachable for Step 01. It has no persistence and should not be used for private data or privileged operations.
- Cloudflare, Neon and Stripe account access was not tested as part of this final audit. Deployment to the FDE-Hackathon account and workers.dev subdomain was previously confirmed in this work.
- No deployment was performed during this final audit.

## Codex workflow

Codex was used in place of the README's Claude workflow. The official build-mcp-server skill was used as a technical reference. Package download and deployment steps were separately approved earlier; tests and final review were run locally. I performed the Inspector and Claude/ChatGPT checks myself. Codex did not commit, tag or push.

## My explanation of the implementation

is step me mene codex ki help se typescript me ek remote MCP server banaya aur us ko cloudflare workers per live kiya. is me 2 tools banaye hain greet aur get_time. greet me jo name dete hain us ke mutabiq greeting aati hai aur get_time se jis timezone ka time chahiye wo mil jata hai, agar timezone na den to UTC ka time aata hai.

is me stateless architecture use kiya hai. handler ek bar create hota hai magar har request per new MCP server instance banta hai q k agar multiple users ek sath request karen to unka data apas me mix na ho.

mene phele MCP inspector me khud testing ki phir server live karne ke bad claude aur chatgpt dono me connect kar ke tools check kiye. codex se automated tests bhi karwaye jis me 10 tests pass huwe aur 20 requests ek sath send kar ke bhi check kiya gaya.


## Remaining submission actions

- Submit or update the official form after the fork contains the committed and pushed files and tag.

## Reflection

What I learned:

MCP server me phele bhi bana chuka hun is liye basic concepts muje maloom the magar is step me mene cloudflare workers per MCP server live karna aur MCP inspector se us ki testing karna sikha. ek hi server ko claude aur chatgpt dono me connect kar ke dekha. stateless architecture aur ek sath multiple requests ki testing ke bare me bhi mazeed samajh aai.

What was hard and how I got past it:

coding aur local testing me muje koi khas mushkil nahi hui. 

What I will learn next on my own:

abhi is step me simple tools banaye hain age me aise MCP tools banana chahta hun jo real business ke kaam aa saken. mera asal maqsad ye hai ke me apne MCP servers bana kar live karun aur clients ko sell kar sakun. Cloudflare phele bhi mere istimal me hai magar is project se is me mazeed chezen sikhne ko mil rahi hain.