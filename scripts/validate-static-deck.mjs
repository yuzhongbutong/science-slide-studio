#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { templatePath, validateDeck } from "./static-deck-harness.mjs";

const requested = process.argv[2];
const files = requested
  ? [path.resolve(requested)]
  : [templatePath("landscape"), templatePath("portrait")];
let failed = false;

for (const file of files) {
  const result = validateDeck(file);
  if (result.errors.length > 0) {
    failed = true;
    console.error(`Static deck validation failed: ${file}`);
    for (const error of result.errors) console.error(`- ${error}`);
    continue;
  }

  console.log(`Static deck is valid: ${file}`);
  console.log(`- orientation: ${result.orientation} ${result.aspectRatio} (${result.logicalWidth}x${result.logicalHeight})`);
  console.log(`- content canvas: ${result.canvasWidth}x${result.canvasHeight}`);
  if (result.orientation === "portrait") console.log(`- Douyin safe width: ${result.safeWidth}px (inset ${result.safeX}px)`);
  console.log(`- slides: ${result.slideCount}`);
  console.log(`- steps: ${result.stepCount}`);
  console.log(`- duration: ${result.duration}s`);
  console.log(`- scenes: ${[...result.scenes].join(", ")}`);
}

if (failed) process.exit(1);
