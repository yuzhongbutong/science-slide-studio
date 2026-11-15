# Motion Handoff

## Principle

The two Skills do not call each other programmatically. The coordinating Codex agent loads them and uses project files as the mailbox. Neither Skill may read the other's private implementation or assume an installation path.

For the static deck, the default handoff is **design plus inline renderer**, not an imported runtime package.

## Request

Write:

```text
contracts/motion-requests/<requestId>.json
```

Use `references/contracts/motion-request.schema.json`. Required content:

- `presentationId`, `slideId`, `sceneId`;
- knowledge point;
- animation purpose;
- visual change;
- target element IDs;
- expected duration;
- playback mode (`auto`, `step`, or `both`);
- neighboring scenes;
- visual style;
- timeline constraints;
- preferred technologies, if the scene needs Canvas/SVG/DOM/Three.js.

The request must state the **knowledge relationship** the motion explains. "Make it dynamic" is not a request.

## Accepted Response: Inline Renderer

For a single-file deck, Motion returns:

```text
contracts/motion-responses/<animationId>/
├── response.json          metadata, steps, timing, assumptions
├── renderer.js            deterministic draw code, inline-ready
├── preview.html           optional standalone visual check
└── notes.md               integration notes and fallback
```

`renderer.js` must be a plain script or code block, not an ES module. It should expose a function shaped like:

```js
function drawScene(ctx, frame, helpers) {
  // frame = { step, progress, time, reducedMotion }
  // helpers = { text, line, arrow, box, tag, lerp, clamp, easeOutCubic }
}
```

Alternatively it may return a renderer with the deck's own signature:

```js
function drawHandshake(progress, time) {
  phase(0, (amount) => { /* ... */ }, progress);
}
```

The response must include:

- animation category (one or more of the ten categories);
- step table with `id`, `index`, `label`, `atMs`, `durationMs`, `holdMs`;
- deterministic time behavior;
- repeatable idle behavior for long holds, including period and reduced-motion state;
- target element mapping;
- integration notes;
- reduced-motion behavior;
- any scientific caveat or illustrative-data label.

## Response Metadata

```json
{
  "schemaVersion": "1.0",
  "animationId": "tls-handshake-flow",
  "category": ["diagram", "particle-data-flow"],
  "sceneId": "handshake",
  "durationMs": 12000,
  "playbackMode": "both",
  "idle": { "kind": "pulse", "periodMs": 3200, "description": "焦点环持续呼吸，不改变步骤状态" },
  "steps": [
    { "id": "client-hello", "index": 0, "label": "ClientHello", "atMs": 0, "durationMs": 900, "holdMs": 2200 },
    { "id": "server-hello", "index": 1, "label": "ServerHello", "atMs": 3000, "durationMs": 900, "holdMs": 2400 }
  ],
  "technologies": ["canvas2d"],
  "integrationNotes": "Paste renderer.js above the renderers map; keep all colors from the deck palette."
}
```

## Acceptance Checklist

- Category matches the knowledge relationship.
- Step 0 is meaningful; there is no empty first frame.
- Steps are sorted, unique, and within duration.
- The renderer is deterministic and seekable.
- The renderer exposes a repeatable idle motion for long narration holds without mutating step state.
- No `Math.random()` per frame, network call, module import, or external library.
- It uses the deck's chosen stage correctly: 960x540 with an 864x300 canvas, or 540x960 with a 468x480 canvas.
- In portrait, it keeps essential targets inside the 436px cover-safe width (`x = 52..488`).
- It keeps every label at 15px or larger and does not rely on tiny annotation text.
- It does not draw over the title, takeaway, or other labels, and it does not add page headers or footers.
- Its composition is designed for the slide's `layout` variant rather than one fixed set of coordinates.
- Labels and the current takeaway remain readable.
- Prior steps remain visible where the explanation depends on them.
- Reduced motion produces a readable final state.
- It can be pasted inline without touching another Skill's files.

## Standalone Package Response

`science-motion-studio` may also deliver a package:

```text
<animation-id>/
├── manifest.json
├── index.js
├── preview.html
└── assets/
```

Treat that as a design and preview artifact. Do not import `index.js` into a `file://` deck. Reimplement the deterministic drawing logic inline, or use the package only during design review. The deck must remain self-contained.

## Fallback

If motion is unavailable or invalid:

1. Keep the request and response notes.
2. Implement an inline fallback with a meaningful visual change: draw-on, reveal, count-up, or camera push.
3. Mark the animation `fallback` in the slide metadata or response notes.
4. Tell the user which visual change is simplified.

Never silently remove a visual change that is required for comprehension.
