// Lets Claude Code, Codex, OpenCode, Antigravity and other MCP tools act as the Accentio coach.
// It talks to the tool on standard input and output, so nothing else may print there.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { Files } from './files.ts';
import { keepSiteOpen } from './site.ts';
import { coachServer } from './tools.ts';

const port = Number(process.env.ACCENTIO_PORT ?? 4785);
const files = new Files();
const openSite = keepSiteOpen(files, port);
const problem = await openSite();
if (problem) console.error(problem);
await coachServer(files, `http://localhost:${port}/`, openSite).connect(new StdioServerTransport());
process.stdin.on('close', () => process.exit(0));
