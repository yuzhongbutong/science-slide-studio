# Inline Animation Recipes

Use this file to turn a motion idea into deterministic code inside the static deck. It is a routing and implementation guide, not a fixed template library. Deeper category rules belong to `science-motion-studio` and should arrive through the public handoff response; this file shows how to express the accepted design in one HTML file without reading the other Skill's internals.

## Scene Contract

Each scene renderer receives the current step, the current step's entrance progress, and an ambient time in seconds:

```js
function drawScene(step, progress, time) {
  // step: integer index, 0-based
  // progress: 0..1 for the current step's entrance
  // time: seconds, deterministic and derived from the master clock
}

const renderers = {
  handshake: () => drawHandshake(progress, ambientTime),
  flow: () => drawFlow(progress, ambientTime)
};
```

Rules:

- Earlier steps must remain visible. Use a `phase(index, draw, progress)` helper that draws prior phases at full opacity and the current phase at `progress`.
- Each step must have a readable hold. Do not animate continuously through a conclusion the viewer needs to read.
- Use `save()`/`restore()` around styles and transforms. Never leak `globalAlpha`, `textAlign`, or `shadowBlur` into later drawing.
- Do not use frame-to-frame state. Two calls with the same inputs must produce the same visual.
- Prefer closed-form positions such as `sin(time)` over accumulating velocities. For particles, derive position from a seed and time.

## Living-Slide Idle Motion

Every slide must remain visibly alive when the user is reading, recording, or waiting. The runtime keeps the ambient clock moving and draws one low-emphasis idle layer before the scene renderer.

| `idle` | Best for | Repeatable motion |
|---|---|---|
| `pulse` | focus, camera, highlighted subsystem | expanding focus rings |
| `scan` | protocol traces, timelines, flow inspection | a slow scan line and glow band |
| `drift` | particle, data, network, AI topics | deterministic drifting points |
| `glint` | comparison, metrics, material or hardware | a moving light band |
| `orbit` | synthesis, relationships, system overview | small orbiting markers |

Rules:

- Vary the idle type across the deck; do not use the same background loop on every page.
- Drive idle motion from `ambientTime`; do not add a second timer or a hidden RAF loop.
- Keep idle amplitude low and never move the main conclusion or the current label.
- A long beat should include secondary motion in the scene itself: packets on a wire, a focus pulse, a moving bar shimmer, or orbit rotation.
- Respect `prefers-reduced-motion`: stop the loop and draw the final readable state.
- The scene still needs at least one content-specific motion. The idle layer is a floor, not a substitute for explaining the knowledge point.

## Step Grammar

A useful step has four internal motion phases (not four narration segments per slide):

1. **Enter**: the new node, arrow, bar, or label appears over 0.35-0.8 s.
2. **Main motion**: the relationship is demonstrated (draw-on, travel, grow, split, merge).
3. **Hold**: the viewer can read the result; keep the visual stable for at least 1.5-3 s in auto mode.
4. **Exit or hand-off**: the next step either extends the same composition or replaces it with a clear transition.

Do not use the same entrance for every category. A protocol arrow grows, a camera pushes, a bar counts up, a matrix row highlights, and an exploded part moves along its axis.

## A. Kinetic Typography

Use for a key phrase, definition, contrast, or a short sequence of words that carries the argument. Avoid using it for dense paragraphs.

Canvas recipe:

- Split the phrase into characters, words, or semantic chunks.
- Give each unit a staggered local progress: `clamp(progress * 1.6 - index * 0.06, 0, 1)`.
- Animate opacity plus a small translate/scale; do not animate letter spacing every frame.
- Keep the final text at a stable size; animate into it, then hold.

Snippet:

```js
function drawKinetic(progress) {
  const phrase = "先交换能力，再确认身份";
  [...phrase].forEach((char, index) => {
    const local = easeOutCubic(clamp(progress * 1.8 - index * 0.05, 0, 1));
    text(char, 40 + index * 34, 220 - (1 - local) * 18, 30, index < 4 ? C.teal : C.ink, "left", 700);
  });
}
```

CSS recipe: use inline `<span>` children with `transform: translateY(...)` and `opacity`, driven by a step class. Keep text in DOM for accessibility, but do not animate the entire paragraph as one block.

## B. Morphing

Use to show a change of state, structure, or representation: request → response, list → tree, token → vector, architecture A → architecture B.

Canvas recipe:

- Store the start and end as point arrays with the same count.
- Interpolate each point with `lerp(a, b, eased)`, then draw a polygon or path.
- For text-to-shape or shape-to-shape changes, cross-fade the labels while the geometry moves.
- Use a single morph per step; too many simultaneous morphs become unreadable.

Snippet:

```js
const square = [[0,0],[60,0],[60,60],[0,60]];
const diamond = [[30,-20],[80,30],[30,80],[-20,30]];
function drawMorph(progress) {
  const t = easeInOutCubic(progress);
  ctx.beginPath();
  square.forEach(([x, y], i) => {
    const [tx, ty] = diamond[i];
    const px = lerp(x, tx, t), py = lerp(y, ty, t);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.strokeStyle = C.teal;
  ctx.stroke();
}
```

## C. Camera Animation

Use when spatial context matters: zoom into a subsystem, pan across a pipeline, track a packet, or return from a detail to the whole system.

Canvas recipe:

- Build a world coordinate system and draw nodes at fixed world positions.
- Apply `translate(center)`, `scale(z)`, `translate(-camera.x, -camera.y)`.
- Interpolate camera keyframes per step; keep a visible anchor or breadcrumb so the viewer knows where they are.
- Add a HUD label such as `CAMERA x2.1 / FOCUS: KEY SCHEDULE`.

Snippet:

```js
const from = { x: 234, y: 240, z: 1 };
const to = { x: 326, y: 115, z: 2.1 };
const t = easeInOutCubic(progress);
ctx.save();
ctx.translate(234, 240);
ctx.scale(lerp(from.z, to.z, t), lerp(from.z, to.z, t));
ctx.translate(-lerp(from.x, to.x, t), -lerp(from.y, to.y, t));
drawWorld();
ctx.restore();
```

Avoid camera motion while the narration introduces a new term; give the viewer a stable hold on the focused region.

## D. Diagram Animation

Use for protocols, pipelines, architectures, causal chains, and system interactions. This is the default for technical explainers, but it must be staged.

Canvas recipe:

- Draw actors/nodes first, then paths, then messages, then labels.
- Grow arrows with `growArrow` rather than popping them in.
- Use dashed life lines for time and solid arrows for messages.
- Highlight one active node or edge per step; dim the rest to 50-70% opacity.
- Keep labels outside the arrow path and away from the current takeaway.

Snippet:

```js
phase(0, (p) => {
  box("Client", 34, 28, 116, 46, C.teal);
  box("Server", 318, 28, 116, 46, C.coral);
  growArrow(92, 126, 376, 126, p, C.teal, 2);
  tag("ClientHello", 234, 110, C.teal, 12, "center");
}, progress);
```

## E. Particle & Data Flow

Use for transfer, propagation, aggregation, dispersion, packet flow, and signal strength. Every particle needs a source, destination, and meaning.

Canvas recipe:

- Define a path (line or Bezier curve).
- Sample a deterministic position: `bezierAt(start, c1, c2, end, (time * speed + seed) % 1)`.
- Use 4-12 particles per lane, not hundreds. Use `shadowBlur` sparingly.
- Vary direction, color, or density to show multiple flows; do not use an undifferentiated particle cloud.
- Stop or slow the flow when the narration reaches the conclusion.

Snippet:

```js
function packet(start, c1, c2, end, time, seed, color) {
  const p = bezierAt(start, c1, c2, end, (time * 0.22 + seed) % 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
  ctx.fill();
}
```

For a deterministic pseudo-random distribution, use a hash of the particle index, not `Math.random()`.

## F. Exploded View & Cutaway

Use for internal structure, components, layers, and reassembly: CPU internals, a protocol stack, a model architecture, a machine.

Canvas recipe:

- Define each component with a base position and an explode vector.
- In the first step, show the assembled object; in the next, move components along their vectors with `easeOutCubic`.
- Add leader lines and labels only after the parts have separated.
- For a cutaway, clip a region and draw the internal layer; do not draw an opaque box over the section.
- Reassemble at the end to reinforce the whole.

Snippet:

```js
parts.forEach((part, i) => {
  const t = easeOutCubic(progress);
  const x = part.x + part.dx * t;
  const y = part.y + part.dy * t;
  box(part.label, x, y, part.w, part.h, part.color);
});
```

## G. Split Screen & Comparison

Use for before/after, two algorithms, two architectures, cost/benefit, or the same process from two viewpoints.

Canvas recipe:

- Establish the divider first, then each side separately, then the comparison conclusion.
- Use matched scales and axes. Do not let one side use a different visual unit without labeling it.
- Animate the divider with a wipe or vertical scale; animate metrics with count-up.
- Add a center badge only after both sides are readable.

Snippet:

```js
phase(0, (p) => drawPanel(18, "TLS 1.2", 2, C.coral, p), progress);
phase(1, (p) => drawPanel(246, "TLS 1.3", 1, C.teal, p), progress);
phase(2, (p) => box("CERT + FINISHED", 52, 424, 364, 34, C.yellow), progress);
```

## H. Data Visualization

Use when magnitude, trend, distribution, ranking, or change is the knowledge point.

Canvas recipe:

- Draw axes and labels first; keep them stable.
- Animate bars by height, lines by path progress, scatter points by position/opacity.
- Use count-up only when the number itself matters; otherwise animate the geometry.
- Keep the final values readable and label the unit. Label illustrative data.
- If multiple series appear, use color plus a direct label, not color alone.

Snippet:

```js
bars.forEach((bar, i) => {
  const h = bar.value / max * 120 * easeOutCubic(progress);
  ctx.fillStyle = bar.color;
  ctx.fillRect(40 + i * 46, 300 - h, 28, h);
  text(bar.label, 54 + i * 46, 316, 11, C.muted, "center");
});
```

Matrix/heatmap recipe:

- Draw an `N x N` grid with a fixed cell size.
- Map each weight to opacity or color, not to a new random value per frame.
- Sweep a focus row/column with a highlight rectangle; dim unrelated cells.
- Animate the summary label or top-k selection after the grid is readable.

```js
for (let row = 0; row < n; row += 1) {
  for (let col = 0; col < n; col += 1) {
    const weight = weights[row][col];
    ctx.globalAlpha = 0.08 + weight * 0.8;
    ctx.fillStyle = row === focusRow ? C.teal : C.yellow;
    ctx.fillRect(x + col * cell, y + row * cell, cell - 2, cell - 2);
  }
}
ctx.globalAlpha = 1;
```

## I. Depth & 3D

Use only when depth is part of the explanation: layers, spatial relations, rotations, or a 3D structure that cannot be shown as a 2D diagram.

Default recipe: 2.5D projection in Canvas.

- Project `(x, y, z)` to `(x + z * cos(angle), y + z * sin(angle))`.
- Sort objects by depth before drawing.
- Animate the view angle or the object rotation with `sin`/`cos` of time.
- Add a ground grid or axis triad for orientation.

Use CSS 3D for simple layered cards. Use Three.js only when real lighting, mesh geometry, or orbit interaction is necessary; if used, keep the scene deterministic and drive it from `(step, progress, time)`.

## J. Transition & Visual Effects

Use for scene changes and emphasis, not as a substitute for explanation.

- Fade and cross-dissolve for continuity.
- Wipe/mask for a deliberate comparison or reveal.
- Zoom transition for moving between scale levels.
- Morph transition only when the two shapes share a semantic relation.
- Blur/glitch/light effects are optional accents; keep them under 300-500 ms and never obscure text.

Snippet:

```js
ctx.save();
ctx.globalAlpha = 1 - progress;
drawPreviousScene();
ctx.restore();
ctx.save();
ctx.globalAlpha = progress;
drawNextScene();
ctx.restore();
```

## Combining Categories

A scene may combine a primary category with a supporting one:

- Diagram + Camera: push into a subsystem, then reveal its messages.
- Particle Flow + Data Visualization: packets feed a bar or timeline.
- Morphing + Kinetic Typography: a word becomes a shape while the label changes.
- Exploded View + Camera: separate parts, then orbit or pan across the structure.

Keep one primary explanation per step. A second category should support the same knowledge point, not compete with it.

## Performance Budget

- Target 60 fps on a laptop; degrade to a static hold when `prefers-reduced-motion` is set.
- Avoid allocating large arrays inside `draw()` every frame. Precompute geometry outside the renderer when possible.
- Cap the backing store at 2x; do not use 3x on a 960x540 or 540x960 stage.
- Avoid full-canvas blur/shadow on every particle. Use them on a few accent elements.
- Pause RAF when the document is hidden or the stage is offscreen.
- Use `requestAnimationFrame` only for visual interpolation; beat progression uses the presentation clock.

## Review Checklist

- The category matches the knowledge relationship.
- Step 0 is already meaningful.
- Every step has an entrance, a main change, and a readable hold.
- The active element is visually dominant.
- Prior steps remain visible when needed.
- No label is covered by an arrow, particle, or camera move.
- The final state is understandable without motion.
- The renderer is deterministic and has no network or module dependency.
