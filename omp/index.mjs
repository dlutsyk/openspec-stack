import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const routing = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "routing.md"), "utf8");
const marker = routing.split("\n")[0];

// Subagents get no routing text: the main agent's brief names the skill URLs they need.
export default function openspecSkills(omp) {
  omp.on("before_agent_start", (event, ctx) => {
    if (ctx.agent.kind !== "main" || event.systemPrompt.some((section) => section.includes(marker))) return;
    return { systemPrompt: [...event.systemPrompt, routing] };
  });
}
