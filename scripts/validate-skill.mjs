#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { templatePath, validateDeck } from "./static-deck-harness.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(scriptDir, "..");
const errors = [];

function read(relative) {
  const file = path.join(skillDir, relative);
  if (!fs.existsSync(file)) {
    errors.push(`missing file: ${relative}`);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

const skill = read("SKILL.md");
if (!skill.startsWith("---")) errors.push("SKILL.md must start with YAML frontmatter");
if (!/^name:\s*science-slide-studio\s*$/m.test(skill)) errors.push("SKILL.md name must be science-slide-studio");
if (!/^description:\s*.+\S/m.test(skill)) errors.push("SKILL.md description is required");
if (skill.includes("[TODO:")) errors.push("SKILL.md contains an unfinished TODO");
if (!/single.*static|static.*single/i.test(skill)) errors.push("SKILL.md must describe the single-file static delivery");
if (!/16:9/.test(skill)) errors.push("SKILL.md must describe the default 16:9 stage");
if (!/9:16/.test(skill)) errors.push("SKILL.md must describe the optional 9:16 stage");
if (!/safe|安全区/i.test(skill)) errors.push("SKILL.md must describe the portrait safe area");
if (!/15px/.test(skill)) errors.push("SKILL.md must set the 15px minimum font size");
if (!/header|页眉/i.test(skill) || !/footer|页脚/i.test(skill)) errors.push("SKILL.md must forbid slide headers and footers");
if (!/layout/i.test(skill) || !/variant/i.test(skill)) errors.push("SKILL.md must require varied layout variants");
if (!/theme|palette/i.test(skill)) errors.push("SKILL.md must allow content-derived themes and palettes");
if (!/step count|narration steps|fixed four/i.test(skill)) errors.push("SKILL.md must allow variable narration step counts");
if (!/idle|持续动效|持续活化/i.test(skill)) errors.push("SKILL.md must require a repeatable idle animation on every slide");
if (/node\s+scripts\/serve|serve-runtime|localhost:4174/i.test(skill)) errors.push("SKILL.md must not recommend a local server as delivery");

const uiMetadata = read("agents/openai.yaml");
if (!/interface:\s*$/m.test(uiMetadata)) errors.push("agents/openai.yaml must define interface");
if (!/display_name:\s*".+\S"/.test(uiMetadata)) errors.push("agents/openai.yaml display_name is required");
const shortDescription = uiMetadata.match(/short_description:\s*"([^"]+)"/)?.[1] || "";
if (shortDescription.length < 25 || shortDescription.length > 64) errors.push("agents/openai.yaml short_description must be 25-64 characters");
if (!/default_prompt:\s*"[^"]*\$science-slide-studio[^"]*"/.test(uiMetadata)) errors.push("agents/openai.yaml default_prompt must mention $science-slide-studio");
if (!/brand_color:\s*"#[0-9a-fA-F]{6}"/.test(uiMetadata)) errors.push("agents/openai.yaml brand_color must be a 6-digit hex color");
if (!/allow_implicit_invocation:\s*(true|false)/.test(uiMetadata)) errors.push("agents/openai.yaml allow_implicit_invocation must be boolean");

for (const file of [
  "agents/openai.yaml",
  "references/content-analysis.md",
  "references/visual-storytelling.md",
  "references/slide-layouts.md",
  "references/storyboard.md",
  "references/narration-mapping.md",
  "references/animation-recipes.md",
  "references/motion-handoff.md",
  "references/html-runtime.md",
  "references/recording.md",
  "references/quality-gates.md",
  "references/contracts/presentation.schema.json",
  "references/contracts/motion-request.schema.json",
  "references/contracts/recording.schema.json",
  "references/contracts/types.ts",
  "assets/templates/static-deck/landscape.html",
  "assets/templates/static-deck/portrait.html",
  "assets/templates/static-deck/README.md",
  "scripts/validate-static-deck.mjs",
  "scripts/static-deck-harness.mjs"
]) read(file);

for (const file of [
  "references/contracts/presentation.schema.json",
  "references/contracts/motion-request.schema.json",
  "references/contracts/recording.schema.json",
  "assets/templates/themes/technical.json",
  "assets/templates/themes/minimalist.json",
  "assets/templates/themes/cinematic.json",
  "assets/templates/themes/futuristic.json"
]) {
  const text = read(file);
  if (!text) continue;
  try { JSON.parse(text); } catch (error) { errors.push(`${file}: invalid JSON (${error.message})`); }
}

const decks = ["landscape", "portrait"].map((kind) => ({ kind, result: validateDeck(templatePath(kind)) }));
for (const { kind, result } of decks) {
  for (const error of result.errors) errors.push(`${kind} deck: ${error}`);
}

if (/assets\/templates\/static-deck\/template\.html/.test(skill)) errors.push("SKILL.md still references the removed template.html");

if (errors.length > 0) {
  console.error("Slide skill validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log("science-slide-studio is structurally valid");
for (const { kind, result } of decks) {
  console.log(`- ${kind} deck: ${result.slideCount} slides, ${result.stepCount} steps, ${result.duration}s`);
}
