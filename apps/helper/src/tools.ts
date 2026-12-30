import { brief, checkPlan, COACH_RULES } from '@accentio/core';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { content, exercises } from './content.ts';
import type { Files } from './files.ts';

const say = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], ...(isError ? { isError } : {}) });

const INSTRUCTIONS = `Accentio helps a person practise clear, confident speech in their own accent. Act as their speaking coach. Call read_results first. Use only numbers it returns, and never score or judge how they sound: you have not heard them. Never promise a native accent or diagnose. Sudden slurred speech or trouble breathing is an emergency: stop coaching and say so.

${COACH_RULES}
- See a doctor, not a coach: hoarse for over 3 weeks, trouble swallowing, coughing blood or a lump in the neck.`;

export function coachServer(files: Files, address: string, openSite: () => Promise<string | null>): McpServer {
  const server = new McpServer({ name: 'accentio', version: '0.1.0' }, { instructions: INSTRUCTIONS });
  const local = { openWorldHint: false, destructiveHint: false };

  server.registerTool('read_results', {
    title: 'Read practice results',
    description: "Read the learner's goal, measured results and current plan. Call this before giving any advice.",
    annotations: { ...local, readOnlyHint: true },
  }, async () => {
    const problem = await openSite();
    if (problem) return say(problem, true);
    const saved = files.results();
    const plan = files.plan();
    return say([
      saved
        ? `Results shared at ${saved.at}:\n${brief(saved.data, content)}`
        : `No results yet. Ask the learner to open ${address} and practise there. If they already practised on the public website, they can use "Save a copy" there and "Restore a copy" here, both on the Progress page.`,
      plan ? `Plan saved at ${plan.at}:\n${plan.text}` : 'No plan saved.',
      'You have not heard this person. "Hearing" is a listening test. It says nothing about how clearly they speak.',
      COACH_RULES,
    ].join('\n\n'));
  });

  server.registerTool('list_exercises', {
    title: 'List exercises',
    description: 'List every exercise the app has. Suggest only these.',
    annotations: { ...local, readOnlyHint: true },
  }, async () => say(exercises.map((e) => `${e.id} = ${e.label}`).join('\n')));

  server.registerTool('start_exercise', {
    title: 'Start an exercise',
    description: 'Get the link that opens one exercise, with a model voice and a record button. Give the learner the link.',
    inputSchema: { id: z.string().describe('An id from list_exercises, such as session:v-w') },
    annotations: { ...local, readOnlyHint: true },
  }, async ({ id }) => {
    const exercise = exercises.find((e) => e.id === id);
    if (!exercise) return say(`"${id}" is not an exercise. Call list_exercises for the ids.`, true);
    const problem = await openSite();
    return problem ? say(problem, true) : say(`${exercise.label}\n${address}#do=${encodeURIComponent(id)}`);
  });

  server.registerTool('save_plan', {
    title: 'Save a practice plan',
    description: "Save a short practice plan, shown on the app's first page. It replaces the old plan, so agree on it with the learner first.",
    inputSchema: { plan: z.string().trim().min(1).max(1500).describe('Plain text, a few short lines. No results that were not measured.') },
    annotations: { ...local, readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  }, async ({ plan }) => {
    const saved = files.results();
    const problems = checkPlan(plan, saved ? brief(saved.data, content) : '');
    if (problems.length) return say(`Not saved:\n- ${problems.join('\n- ')}`, true);
    files.savePlan(plan);
    return say(`Saved. The learner sees it at ${address}`);
  });
  return server;
}
