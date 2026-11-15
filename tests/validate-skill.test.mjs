import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defaultTemplatePath, templatePath, validateDeck } from "../scripts/static-deck-harness.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(here, "..");

test("skill entrypoint and static delivery files exist", () => {
  for (const file of [
    "SKILL.md",
    "agents/openai.yaml",
    "references/html-runtime.md",
    "references/animation-recipes.md",
    "references/motion-handoff.md",
    "references/quality-gates.md",
    "assets/templates/static-deck/landscape.html",
    "assets/templates/static-deck/portrait.html",
    "assets/templates/static-deck/README.md",
    "scripts/validate-static-deck.mjs",
    "scripts/static-deck-harness.mjs"
  ]) {
    assert.ok(fs.existsSync(path.join(skillDir, file)), `${file} should exist`);
  }
});

test("skill entrypoint describes the static single-file default", () => {
  const skill = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
  assert.match(skill, /single self-contained static HTML/i);
  assert.match(skill, /16:9/);
  assert.match(skill, /9:16/);
  assert.match(skill, /安全区|safe area/i);
  assert.match(skill, /15px/);
  assert.match(skill, /header|页眉/i);
  assert.match(skill, /footer|页脚/i);
  assert.match(skill, /layout/i);
  assert.match(skill, /theme|palette/i);
  assert.match(skill, /step count|narration steps|fixed four/i);
  assert.match(skill, /file:\/\//);
  assert.doesNotMatch(skill, /node\s+scripts\/serve/);
});

test("default template is a valid static deck", () => {
  const result = validateDeck(defaultTemplatePath());
  assert.deepEqual(result.errors, []);
  assert.equal(result.orientation, "landscape");
});

test("portrait template declares a verified Douyin safe area", () => {
  const result = validateDeck(templatePath("portrait"));
  assert.deepEqual(result.errors, []);
  assert.equal(result.orientation, "portrait");
  assert.equal(result.safeX, 52);
  assert.equal(result.safeWidth, 436);
});

test("presentation schema remains valid JSON with animation definitions", () => {
  const schemaPath = path.join(skillDir, "references/contracts/presentation.schema.json");
  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
  assert.equal(schema.$schema, "http://json-schema.org/draft-07/schema#");
  assert.ok(schema.definitions?.slide);
  assert.ok(schema.definitions?.animation);
  assert.ok(schema.definitions?.narration);
});
