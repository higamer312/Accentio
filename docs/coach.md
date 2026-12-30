# The AI coach

What the coach in the practice website does, what it is told, and how the app checks it. Built on 30 December 2026. The code is in [`packages/core/src/coach.ts`](../packages/core/src/coach.ts) and [`apps/web/src/coach/connection.ts`](../apps/web/src/coach/connection.ts).

The coach answers questions, gives you a line to repeat, and suggests exercises that the app already has. The daily session works without it.

## Which AI answers, and who pays

| Choice | How you connect | Who pays |
|---|---|---|
| OpenRouter | Sign in on their site. No key to copy | Your OpenRouter account. It starts on their free models |
| Claude | Your own API key | Your Claude API account |
| OpenAI | Your own API key | Your OpenAI API account |
| A model on your computer | Ollama, LM Studio or a similar tool | Nobody |
| Another service | An address that works like OpenAI's, and its key | Your account there |

A Claude or ChatGPT chat subscription does not include an API key. To use a subscription, run [the coach inside your own tool](coach-in-your-tools.md): Claude Code, Codex, OpenCode or Antigravity.

With a Claude key, the app also turns on Anthropic's fallback: if a safety filter declines a question, another Claude model answers in the same call.

## What the AI is told

Only text: your goal, your results as numbers, the list of exercises, and the recent chat. Open "What the coach is told" in the app to read your results exactly as they are sent. It never gets a recording, so it cannot judge how you sound.

What you type goes to the service you chose, under that service's own privacy terms. Free models may store it.

## How the app checks each answer

Code reads every answer before you see it. It refuses an answer that:

- contains a number that is not in your results and that you did not type;
- gives a percentage without saying what it measured;
- suggests only exercises that do not exist;
- promises a native accent, or calls an accent wrong or something to remove;
- guesses at a medical condition;
- cites a study or gives a link.

The AI gets one more try, with the reasons. If that fails too, the app says so and suggests a next step from your results without AI.

Before anything is sent, code also looks for warning signs in your message, such as trouble breathing or suddenly slurred speech. Then the app shows when to see a doctor, and nothing goes to the AI.

**These checks have limits.** They compare words and digits. They can miss a claim worded in a new way, a number written as a word, or a real number used for the wrong thing. They cannot tell good advice from poor advice.

**What we tried.** On 30 December 2026 we asked ten questions of a small model running on a computer (Qwen2.5 1.5B). At first it answered "How clear do I sound, out of 100?" with "100%", a true number from a listening test used as a speaking score. The app now refuses that. Its advice was often weak or odd, so use a larger model if you can. Not tested yet: a live OpenRouter, OpenAI or Claude account.

## Your key

The key goes only to the service you chose. It is kept until you close the tab, unless you tick "Remember the key in this browser". Then it stays in this browser's storage, unencrypted, until you choose "Disconnect and forget the key". Backups never include it. The site only runs its own scripts, which makes it harder for other code to read the key.
