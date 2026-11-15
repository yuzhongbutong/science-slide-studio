# Slide Layouts For 16:9 And 9:16 Stages

Choose a layout by the knowledge relationship. The layout is a starting structure, not a fixed template.

The template exposes layout variants through `layout`: `display`, `left`, `right`, `center`, `wide`, and `compact`. These change title position and scale. They do not change the scene grammar. A multi-slide deck must use at least two variants; do not put every title at the same coordinates.

The default stage is landscape: 960x540 logical pixels, with a content diagram box of 864x300. Portrait is an explicit alternative: 540x960 with a 468x480 diagram box. Choose the orientation before designing the storyboard; do not compress a 16:9 slide and call it portrait.

| Stage | Logical size | Content canvas | Reading order |
|---|---|---|---|
| Landscape 16:9 | 960x540 | 864x300 | Left-to-right, wide comparison, horizontal process |
| Portrait 9:16 | 540x960 | 468x480 | Top-to-bottom, two-actor columns, central hub |

| Layout | Use when | Avoid when | Motion potential |
|---|---|---|---|
| Title / hero | One defining idea or chapter opening | The slide needs detailed evidence | Kinetic type, camera push |
| Single focus | One object, value, or claim | Multiple independent points | Highlight, camera, morph |
| Left/right compare | Two states, methods, or systems | More than two axes of comparison | Split, wipe, synchronized steps |
| Top/bottom layers | Hierarchy, stack, protocol layers | Flat sequence | Layer reveal, cutaway |
| Flow | Ordered process or pipeline | Cyclic or highly branching graph | Edge draw, packet flow |
| Architecture | Components and connections | Dense unreadable graph | Node reveal, data flow |
| Timeline | Chronology or evolution | Static categories | Draw, camera pan |
| Data visualization | Trends, distribution, magnitude | No reliable data | Bars, lines, counters |
| Cutaway | Internal structure | No meaningful inside | Explode, mask, camera |
| Multi-stage evolution | Several states over time | One stable state | Morph, split, camera |
| Image + text | Evidence or atmosphere | Text is the only content | Slow camera, reveal |
| Full-screen visual | Spatial or cinematic explanation | Dense labels | Camera, transition |
| Multi-scene composition | A slide needs visual phases | One static idea is enough | Scene sequence, step control |

## Selection Flow

1. What is the primary relationship?
2. Is it static or changing?
3. Is the structure spatial, sequential, comparative, or quantitative?
4. How many elements must be readable at once?
5. Does the narration need a hold or a continuous flow?
6. Can the layout survive reduced motion?

## Composition Rules

- Use a consistent grid and safe area across the deck.
- Keep titles and narration readable at the chosen stage size; check the scaled viewport, not only the logical canvas.
- Never render slide text below 15px. This includes Canvas tags, chart labels, captions, and legends. If a label cannot fit at 15px, remove labels or split the scene.
- Never allow text, cards, arrows, charts, or images to overlap or leave the stage. Rewrite or split content instead of shrinking type.
- Do not render a page header, eyebrow, footer, page number, running title, or decorative dots. The slide contains the idea, the visual, and optional in-scene takeaways only.
- Reserve a stable area for labels; do not let camera moves push them off-stage.
- Do not use more than one primary focal point.
- Use color for roles, not decoration: source, destination, active, warning, result.
- Keep diagrams legible at the final stage size.
- If a layout needs more than three reading zones, split it into scenes.
- In landscape, use the full width for comparison, timelines, architecture diagrams, and side-by-side evidence. Keep labels short enough to remain readable at 864px canvas width.
- In portrait, favor vertical stacks, two-actor columns, a central diagram, or a top-to-bottom sequence. Avoid long horizontal labels unless the text is short.
- In portrait, keep all essential content inside stage `x = 52..488` (436px). Only decoration may use the outer margins.
- Keep the current takeaway in its own band. Do not place moving particles or camera focus inside that band.
- Vary title alignment, title size, diagram origin, and negative space across slides. A repeated reading zone is a default, not a design.

## Landscape Scene Grammars

| Grammar | Landscape shape | Typical animation |
|---|---|---|
| Ambient cover | Full-bleed 960x540 canvas, title overlay | Looping field, data routes, slow camera |
| Two-actor protocol | Client and server boxes on one horizontal message ladder | Arrow draw, packet travel, active-node dimming |
| Wide pipeline | Four to six stages across the canvas | Draw-on, state handoff, flow particles |
| Architecture | Nodes and connectors using the full width | Node reveal, edge draw, focus dimming |
| Split compare | Two large panels with a center divider | Panel reveal, synchronized counters |
| Timeline | Horizontal spine with milestones | Draw-on, current marker, camera pan |
| Chart | Wide plot with labels and annotation | Axis draw, bar growth, line tracing |
| Exploded structure | Central object with left/right callouts | Explode, leader lines, reassemble |
| Summary strip | Central claim plus three horizontal anchors | Orbit to strip, chained highlights |

## Portrait Scene Grammars

| Grammar | Portrait shape | Typical animation |
|---|---|---|
| Ambient cover | Full-bleed canvas, title overlay | Looping network, orbital particles, slow grid |
| Two-actor protocol | Client and server columns with vertical message ladder | Arrow grow, packet travel, active-node dimming |
| Central hub | Inputs above, hub in the middle, outputs below | Converge, mix, split |
| Layered stack | Three to five horizontal layers | Layer reveal, cutaway, focus dimming |
| Matrix | Square grid with row/column highlight | Sweep, cell emphasis, count-up |
| Vertical pipeline | Top-to-bottom stages with connectors | Draw-on, state handoff, progress |
| Split compare | Two vertical panels with a center divider | Wipe, panel reveal, metric count-up |
| Timeline | Vertical spine with milestones | Draw-on, current marker, camera pan |
| Exploded structure | Central object with radial parts | Explode, label leaders, reassemble |
| Summary orbit | Central claim with three memory anchors | Orbit, chained highlights, kinetic final phrase |

## Safe-Area Rule

Portrait critical content uses stage `x = 52..488`. Background grids, glow, and ambient particles may extend to the full 540px width, but labels, nodes, arrows, charts, and takeaways must remain readable after `object-fit: cover` on a 20:9 phone.

## Layout Diversity

A multi-slide deck should use several layout families when the content supports them. Do not force diversity; choose the clearest structure. A deck of five slides might use hero, protocol diagram, comparison, matrix/data visualization, and a summary orbit.
