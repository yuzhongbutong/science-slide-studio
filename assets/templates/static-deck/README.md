# Static Deck Templates

This folder contains the two self-contained shells for `science-slide-studio`. Both open directly through `file://`; there is no server, build step, CDN, or module import.

| Template | Use | Logical stage | Content canvas |
|---|---|---|---|
| `landscape.html` | Default: desktop, course, YouTube, 16:9 | 960x540 | 864x300 |
| `portrait.html` | Douyin, Reels, Shorts, 9:16 | 540x960 | 468x480, safe width 436 |

## Use It

1. Copy `landscape.html` for a 16:9 deck, or `portrait.html` for a 9:16 deck, to the project's output file, for example `science-video.html`.
2. Keep the root `data-*` stage metadata and the `episodes / slides / lines / cues / beatSeconds` shape.
3. Replace `presentation` with the real storyboard data.
4. Choose a `layout` per slide: `display`, `left`, `right`, `center`, `wide`, or `compact`. Do not reuse one position for every page.
5. Give every slide an `idle` value: `pulse`, `scan`, `drift`, `glint`, or `orbit`. Vary it across pages; the runtime draws it from ambient time even while paused.
6. Add one Canvas renderer per `scene` and register it in the `renderers` map in `draw()`.
7. Keep every rendered font at 15px or larger. If a label cannot fit, remove it or split the scene.
8. Do not add page headers, eyebrows, footers, page numbers, dots, or running titles.
9. Set `presentation.theme.tokens` to a palette derived from the subject. The runtime applies those tokens to the app CSS variables and the Canvas `C` palette.
10. For portrait, keep all essential content inside stage `x = 52..488`. Decoration may use the outer margins.
11. Run `node scripts/validate-static-deck.mjs <output.html>` and the structural tests.
12. Open the file by double-click and check the browser quality gates.

## Portrait Douyin Check

Portrait video is commonly shown with `object-fit: cover`. On a 1080x2376 phone, the 540x960 stage is scaled by height and about 52 logical pixels on each side are cropped. Open `portrait.html?safe=1` to display the safe-area overlay. The overlay is hidden by default and is not part of the recorded clean frame.

## Data Shape

```js
slides: [{
  key: "handshake",
  scene: "handshake",
  layout: "left",
  idle: "scan",
  title: "先交换能力，<br><em>再确认身份</em>",
  sub: "三条消息，建立一条加密通道。",
  seconds: 44,
  loop: true,
  lines: ["...", "...", "...", "..."],
  cues: ["...", "...", "...", "..."],
  tip: "每一步只强调一个消息角色。",
  beatSeconds: [9, 12, 12, 11]
}]
```

`presentation.theme` drives both the page shell and Canvas:

```js
theme: {
  id: "content-specific-id",
  motionProfile: "technical",
  tokens: {
    background: "#111315",
    surface: "#1b1f22",
    text: "#f4f6f8",
    muted: "#9fa9ad",
    accent: "#38c9b0",
    accentSecondary: "#ff766b",
    highlight: "#f2cd60",
    line: "#374145",
    fontSans: '"PingFang SC","Microsoft YaHei",Arial,sans-serif',
    fontMono: '"SFMono-Regular",Consolas,monospace'
  }
}
```

Treat the values above as the TLS fixture, not a default brand. Change them when the content, audience, and tone call for another visual language.

`lines`, `cues`, and `beatSeconds` are index-aligned. Step 0 must already show the first meaningful visual.

The number of steps follows the animation. One long reveal can be one beat; a five-stage process can be five. Do not force four segments per slide.

Every slide also needs one repeatable idle animation. A long narration beat should keep a secondary system moving slowly: packets, scan lines, focus pulses, bar shimmer, ambient particles, or orbit markers. The main conclusion must stay stable.

## Add A Scene

```js
function drawMyScene(progress, time) {
  phase(0, (amount) => {
    box("Input", 40, 80, 140, 44, C.teal);
    growArrow(180, 102, 300, 102, amount, C.teal, 2);
    tag("first relationship", 240, 84, C.muted, 15, "center");
  }, progress);
  phase(1, (amount) => {
    box("Output", 300, 80, 140, 44, C.coral);
    growArrow(300, 160, 200, 220, amount, C.coral, 2);
  }, progress);
}

const renderers = {
  // ...
  myScene: () => drawMyScene(progress, ambientTime)
};
```

Use `phase(index, drawFn, progress)` so prior steps remain visible. Use `growArrow`, `growCurve`, `text`, `box`, `tag`, and the template palette as a starting point. Replace the palette when the subject calls for another visual language; keep role contrast intact.

## Animation Budget

- Step count may be 1 for a single continuous hero animation and 5+ for a long sequence. The count must match the visual phases, not a template.
- At least four scene grammars and three animation categories in a multi-slide deck.
- One primary focal point per step.
- A readable hold after each change.
- No `Math.random()` per frame; use deterministic `(time + seed) % 1` positions.
- Reduced motion must produce the final readable state.

## Validation

```bash
node science-slide-studio/scripts/validate-static-deck.mjs
node --test science-slide-studio/tests/static-deck.test.mjs
```

Without a file argument, the validator checks both templates. With a file argument, it validates that one output deck. The Node harness stubs DOM and Canvas to execute every slide/step and catches missing renderers, data mismatches, external dependencies, invalid timing, sub-15px Canvas text, text-box collisions, stage overflow, missing idle motion, stalled frame scheduling, and portrait safe-area metadata.
