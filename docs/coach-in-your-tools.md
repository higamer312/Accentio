# The coach inside your own AI tool

Claude Code, Codex, OpenCode and Antigravity can act as your Accentio coach. The tool uses the plan or key it already has. Accentio never sees your login.

A small helper runs on your computer. It opens the practice website there, and gives the AI tool four things it can do: read your results, list the exercises, open an exercise, and save a plan.

## Set it up

You need [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) 22.18 or newer. In a terminal:

```sh
git clone https://github.com/higamer312/Accentio.git
cd Accentio
npm install
npm run build
```

Then start your tool in that folder. The setup files are already there.

| Tool | Start it with | The first time |
|---|---|---|
| Claude Code | `claude` | Approve the `accentio` server when asked |
| Codex | `codex` | Trust the folder when asked. Codex skips the setup file otherwise |
| OpenCode | `opencode` | Nothing to do |
| Antigravity | `agy` | Trust the folder when asked |

Now ask: **"What should I practise today?"** The coach reads your results and gives you a link. Open it, listen, and record.

To get updates later, run `git pull`, `npm install` and `npm run build` again.

## Bring your earlier results

The website on your computer keeps its own results. To move them from the public website, open Progress there and press **Save a copy**. Then open <http://localhost:4785/> while your tool is running, and use **Restore a copy** on its Progress page.

## What it shares

- The helper keeps your goal, results and plan in a folder called `.accentio` in your home folder. Recordings stay in the browser.
- When your tool reads your results, it sends them to its own AI service, under your account's terms there.
- The website and helper answer only to this computer. Other websites cannot read them.

## Limits

- In the website's own coach, code checks every answer before you see it ([how](coach.md#how-the-app-checks-each-answer)). Here the tool shows its answers itself, so Accentio cannot check them. It sends the rules, and checks only the exercises and the plan. If the coach gives you a score for how you sound, ignore it: nobody measured one.
- The website is open only while the tool is running.
- Checked on 30 December 2026: Claude Code and OpenCode connected to the helper, and Codex listed it. Antigravity's setup follows [its documentation](https://www.antigravity.google/docs/cli/mcp) but was not run. A full coaching chat in each tool has not been tested yet.

## If it does not work

| What you see | What to do |
|---|---|
| "The practice website is not built yet" | Run `npm install` and `npm run build` in the Accentio folder |
| "Port 4785 is used by another program" | Set `ACCENTIO_PORT` to another number, such as 4786, before you start the tool |
| The tool does not know Accentio | Start it inside the Accentio folder, and approve or trust it |
