import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { defaultTemplatePath, templatePath, loadDeck, validateDeck } from "../scripts/static-deck-harness.mjs";

const templates = [
  { orientation: "landscape", file: templatePath("landscape") },
  { orientation: "portrait", file: templatePath("portrait") }
];

function press(deckBundle, key, target = { tagName: "BODY", isContentEditable: false, closest: () => null }) {
  const handler = deckBundle.windowListeners.get("keydown");
  assert.equal(typeof handler, "function", "keydown handler should be registered");
  const event = {
    key,
    target,
    defaultPrevented: false,
    isComposing: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    preventDefault() { this.defaultPrevented = true; }
  };
  handler(event);
  return event;
}

function textBox(draw) {
  const left = draw.align === "center" ? draw.x - draw.width / 2 : draw.align === "right" ? draw.x - draw.width : draw.x;
  return {
    left,
    right: left + draw.width,
    top: draw.y - draw.size / 2,
    bottom: draw.y + draw.size / 2
  };
}

function boxesOverlap(a, b, tolerance = 0.5) {
  return a.left < b.right - tolerance
    && a.right > b.left + tolerance
    && a.top < b.bottom - tolerance
    && a.bottom > b.top + tolerance;
}

test("default template is the landscape 16:9 deck", () => {
  assert.equal(defaultTemplatePath(), templatePath("landscape"));
  const result = validateDeck(defaultTemplatePath());
  assert.deepEqual(result.errors, []);
  assert.equal(result.orientation, "landscape");
  assert.equal(result.aspectRatio, "16:9");
});

for (const { orientation, file } of templates) {
  test(`${orientation} template is a valid single-file static deck`, () => {
    const result = validateDeck(file);
    assert.deepEqual(result.errors, []);
    assert.equal(result.orientation, orientation);
    assert.ok(result.slideCount >= 6);
    assert.ok(result.stepCount >= 20);
    assert.ok(result.duration > 0);
    assert.equal(result.scenes.has("cover"), true);
    assert.equal(result.scenes.has("handshake"), true);
    assert.ok(result.layouts.size >= 2, "multi-slide sample should demonstrate layout variety");
    assert.doesNotMatch(result.html, /class="(?:eyebrow|slide-footer)"/);
  });

  test(`${orientation} all slides and steps render without a missing scene`, () => {
    const { deck, ctx } = loadDeck(file);
    for (let episodeIndex = 0; episodeIndex < deck.presentation.episodes.length; episodeIndex += 1) {
      deck.changeEpisode(episodeIndex);
      for (let pageIndex = 0; pageIndex < deck.slides.length; pageIndex += 1) {
        for (let stepIndex = 0; stepIndex < deck.slides[pageIndex].lines.length; stepIndex += 1) {
          deck.go(pageIndex, stepIndex);
          ctx.calls.length = 0;
          ctx.fontSizes.length = 0;
          ctx.textDraws.length = 0;
          deck.draw(1, 0);
          assert.ok(ctx.calls.length > 0, `step ${pageIndex + 1}.${stepIndex + 1} should draw visible labels or values`);
          assert.ok(ctx.calls.length <= 200, `step ${pageIndex + 1}.${stepIndex + 1} should not redraw an unbounded label list`);
          assert.ok(ctx.fontSizes.length > 0, `step ${pageIndex + 1}.${stepIndex + 1} should draw text`);
          assert.ok(ctx.fontSizes.every((size) => size >= 15), `step ${pageIndex + 1}.${stepIndex + 1} must keep canvas text at 15px or larger`);
          const logicalWidth = ctx.canvas.width / 2;
          const logicalHeight = ctx.canvas.height / 2;
          const boxes = [];
          for (const draw of ctx.textDraws) {
            const box = textBox(draw);
            boxes.push({ draw, box });
            const left = box.left;
            assert.ok(left >= -2, `step ${pageIndex + 1}.${stepIndex + 1} text starts outside canvas: ${draw.value}`);
            assert.ok(left + draw.width <= logicalWidth + 2, `step ${pageIndex + 1}.${stepIndex + 1} text overflows canvas: ${draw.value}`);
            assert.ok(draw.y - draw.size / 2 >= -2, `step ${pageIndex + 1}.${stepIndex + 1} text top outside canvas: ${draw.value}`);
            assert.ok(draw.y + draw.size / 2 <= logicalHeight + 2, `step ${pageIndex + 1}.${stepIndex + 1} text bottom outside canvas: ${draw.value}`);
          }
          for (let first = 0; first < boxes.length; first += 1) {
            for (let second = first + 1; second < boxes.length; second += 1) {
              assert.equal(
                boxesOverlap(boxes[first].box, boxes[second].box),
                false,
                `step ${pageIndex + 1}.${stepIndex + 1} text overlaps: "${boxes[first].draw.value}" and "${boxes[second].draw.value}"`
              );
            }
          }
          assert.doesNotThrow(() => deck.draw(0, 0));
          assert.doesNotThrow(() => deck.draw(0.5, 1.3));
          assert.doesNotThrow(() => deck.draw(1, 2.6));
        }
      }
    }
    assert.equal(deck.missingScenes.length, 0);
  });

  test(`${orientation} narration, cue, and beat arrays stay index-aligned`, () => {
    const { deck } = loadDeck(file);
    for (const episode of deck.presentation.episodes) {
      for (const slide of episode.slides) {
        assert.equal(slide.lines.length, slide.cues.length, slide.key);
        assert.equal(slide.lines.length, slide.beatSeconds.length, slide.key);
        assert.equal(slide.beatSeconds.reduce((sum, value) => sum + value, 0), slide.seconds, slide.key);
      }
    }
  });

  test(`${orientation} keyboard navigation follows Up/Down and Left/Right`, () => {
    const bundle = loadDeck(file);
    const { deck } = bundle;
    deck.go(0, 0);

    press(bundle, "ArrowDown");
    assert.equal(deck.state.page, 1);
    assert.equal(deck.state.step, 0);

    press(bundle, "ArrowRight");
    assert.equal(deck.state.page, 1);
    assert.equal(deck.state.step, 1);

    press(bundle, "ArrowLeft");
    assert.equal(deck.state.step, 0);

    press(bundle, "ArrowUp");
    assert.equal(deck.state.page, 0);

    press(bundle, "ArrowUp");
    assert.equal(deck.state.page, 0, "must not go before the first page");

    press(bundle, "End");
    assert.equal(deck.state.page, deck.slides.length - 1);

    press(bundle, "Home");
    assert.equal(deck.state.page, 0);
    assert.equal(deck.state.step, 0);
  });

  test(`${orientation} inputs, selects, buttons, and local-key elements are isolated`, () => {
    const bundle = loadDeck(file);
    const { deck } = bundle;
    deck.go(0, 0);
    press(bundle, "ArrowDown", { tagName: "INPUT", isContentEditable: false, closest: () => null });
    assert.equal(deck.state.page, 0);
    press(bundle, "ArrowDown", { tagName: "SELECT", isContentEditable: false, closest: () => null });
    assert.equal(deck.state.page, 0);
    press(bundle, " ", { tagName: "BUTTON", isContentEditable: false, closest: () => true });
    assert.equal(deck.state.playing, false);
    press(bundle, "ArrowDown", { tagName: "DIV", isContentEditable: false, closest: (selector) => selector === "[data-local-keys]" });
    assert.equal(deck.state.page, 0);
  });

  test(`${orientation} auto playback advances by beat duration and speed`, () => {
    const bundle = loadDeck(file);
    const { deck, elements } = bundle;
    deck.go(0, 0);
    deck.setPlaying(true);
    const start = deck.state.lastTick;
    deck.tick(start + 1000);
    assert.equal(deck.state.playing, true);
    assert.ok(deck.state.spent >= 0.9 && deck.state.spent <= 1.1);

    elements.get("speed").value = "1.5";
    deck.tick(start + 2000);
    assert.ok(deck.state.spent >= 2.3 && deck.state.spent <= 2.7);

    deck.tick(start + 30000);
    assert.ok(deck.state.page > 0, "a long tick should advance past the cover beat");
    deck.setPlaying(false);
  });

  test(`${orientation} presentation exposes a QA debug surface`, () => {
    const { deck } = loadDeck(file);
    assert.equal(typeof deck.go, "function");
    assert.equal(typeof deck.draw, "function");
    assert.equal(typeof deck.advance, "function");
    assert.equal(typeof deck.setPlaying, "function");
    assert.equal(typeof deck.changeEpisode, "function");
    assert.equal(typeof deck.tick, "function");
    assert.ok(deck.presentation.sources.length > 0);
  });

  test(`${orientation} theme tokens drive the page and Canvas palette`, () => {
    const { deck, sandbox } = loadDeck(file);
    const tokens = deck.presentation.theme.tokens;
    assert.equal(sandbox.document.body.style.getPropertyValue("--accent"), tokens.accent);
    assert.equal(sandbox.document.body.style.getPropertyValue("--surface"), tokens.surface);
    assert.equal(sandbox.document.body.style.getPropertyValue("--ink"), tokens.text);
  });

  test(`${orientation} every slide has a repeating idle animation without input`, () => {
    const { deck, ctx, sandbox } = loadDeck(file);
    for (let pageIndex = 0; pageIndex < deck.slides.length; pageIndex += 1) {
      const slide = deck.slides[pageIndex];
      assert.ok(slide.idle, `slide ${slide.key} should declare an idle animation`);
      deck.go(pageIndex, 0);

      ctx.motionOps.length = 0;
      deck.draw(1, 0);
      const firstFrame = JSON.stringify(ctx.motionOps);
      ctx.motionOps.length = 0;
      deck.draw(1, 2.7);
      const laterFrame = JSON.stringify(ctx.motionOps);
      assert.notEqual(firstFrame, laterFrame, `slide ${slide.key} should keep moving while the user reads`);

      const callback = sandbox.__rafCallback;
      assert.equal(typeof callback, "function", `slide ${slide.key} should schedule animation frames`);
      const requestCount = sandbox.__rafCount;
      callback(sandbox.performance.now() + 4000);
      assert.ok(sandbox.__rafCount > requestCount, `slide ${slide.key} should keep requesting frames after entrance`);
    }
  });
}

test("validator rejects a remote script dependency", () => {
  const html = fs.readFileSync(templatePath("landscape"), "utf8").replace(
    "</head>",
    '<script src="https://cdn.example.invalid/deck.js"></script></head>'
  );
  const file = path.join(os.tmpdir(), `science-deck-${process.pid}.html`);
  fs.writeFileSync(file, html);
  try {
    const result = validateDeck(file);
    assert.ok(result.errors.some((error) => /external script src/.test(error)));
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test("portrait template keeps essential content inside the Douyin cover-safe area", () => {
  const result = validateDeck(templatePath("portrait"));
  assert.deepEqual(result.errors, []);
  assert.equal(result.safeX, 52);
  assert.equal(result.safeWidth, 436);
  assert.match(result.html, /class="safe-guide"/);
  assert.match(result.html, /COVER 安全区/);
});
