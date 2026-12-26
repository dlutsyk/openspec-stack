#!/usr/bin/env node
// Checks the plugin tree: skill frontmatter, skill:// references, playbook list, catalog.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node scripts/check.mjs [--limit N]

Checks the plugin tree. Reads files only.

Options:
  --limit N   Print at most N findings for each check (default 15).
  --help      Print this text.

Exit codes:
  0  every check passed
  1  at least one check failed
  2  wrong command-line arguments
`;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const MODE = "openspec-mode";
const SKILL_URL = /skill:\/\/([a-z0-9-]+)((?:\/[A-Za-z0-9_.-]+)*)/g;

const skillNames = () => readdirSync(SKILLS).filter((name) => statSync(join(SKILLS, name)).isDirectory());

function markdownFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) markdownFiles(path, out);
    else if (entry.endsWith(".md")) out.push(path);
  }
  return out;
}

function frontmatter(text) {
  const block = text.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!block) return undefined;
  return Object.fromEntries([...block.matchAll(/^([a-z-]+):[ \t]*(.*)$/gm)].map(([, key, value]) => [key, value]));
}

function runChecks() {
  const names = skillNames();
  const findings = { frontmatter: [], references: [], playbooks: [], catalog: [] };

  for (const name of names) {
    const file = join(SKILLS, name, "SKILL.md");
    if (!existsSync(file)) {
      findings.frontmatter.push(`${name}: no SKILL.md`);
      continue;
    }
    const front = frontmatter(readFileSync(file, "utf8"));
    if (!front) findings.frontmatter.push(`${name}: no frontmatter`);
    else {
      if (front.name !== name) findings.frontmatter.push(`${name}: name is "${front.name}"`);
      if (!("description" in front)) findings.frontmatter.push(`${name}: no description`);
      if (front["disable-model-invocation"] !== "true") findings.frontmatter.push(`${name}: disable-model-invocation is not true`);
    }
  }

  // Vendored skills are generated upstream text, so only our own files are checked.
  for (const file of [...markdownFiles(join(SKILLS, MODE)), join(ROOT, "omp", "routing.md"), join(ROOT, "claude", "routing.md")]) {
    const text = readFileSync(file, "utf8");
    for (const [url, name, path] of text.matchAll(SKILL_URL)) {
      const target = join(SKILLS, name, path);
      if (!names.includes(name) || !existsSync(target)) findings.references.push(`${relative(ROOT, file)}: ${url}`);
    }
  }

  const playbookDir = join(SKILLS, MODE, "playbooks");
  const listed = [...readFileSync(join(SKILLS, MODE, "SKILL.md"), "utf8").matchAll(/^\| .*\| `([a-z-]+)` \|$/gm)].map((m) => m[1]);
  const files = readdirSync(playbookDir).map((file) => file.replace(/\.md$/, ""));
  for (const name of listed.filter((name) => !files.includes(name))) findings.playbooks.push(`listed, no file: ${name}`);
  for (const name of files.filter((name) => !listed.includes(name))) findings.playbooks.push(`file, not listed: ${name}`);

  const catalog = readFileSync(join(SKILLS, MODE, "catalog.md"), "utf8");
  for (const name of names.filter((name) => name !== MODE && !catalog.includes(`\`${name}\``))) findings.catalog.push(`not in catalog: ${name}`);

  return findings;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help")) return process.stdout.write(USAGE), 0;
  const limitIndex = args.indexOf("--limit");
  const limit = limitIndex === -1 ? 15 : Number(args[limitIndex + 1]);
  if (!Number.isInteger(limit) || limit < 1 || args.length !== (limitIndex === -1 ? 0 : 2)) return process.stderr.write(USAGE), 2;

  const findings = runChecks();
  let failed = false;
  for (const [check, list] of Object.entries(findings)) {
    process.stdout.write(`${list.length ? "FAIL" : "ok  "} ${check}${list.length ? ` (${list.length})` : ""}\n`);
    for (const finding of list.slice(0, limit)) process.stdout.write(`  ${finding}\n`);
    if (list.length > limit) process.stdout.write(`  … ${list.length - limit} more\n`);
    failed ||= list.length > 0;
  }
  return failed ? 1 : 0;
}

// exitCode, not exit(): exit() can cut a piped stdout before the report is flushed.
process.exitCode = main();
