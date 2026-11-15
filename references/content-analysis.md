# Content Analysis

## Inputs

- A topic only.
- A full script.
- An outline.
- A technical article or document.
- Reference material supplied by the user.

## Required Outputs

- Audience and purpose.
- Learning objectives.
- Claim/concept map.
- Prerequisite chain.
- Misconception or difficulty list.
- Chapter structure.
- Slide goals.
- Scene goals.
- Narration beats.
- Visual opportunities.
- Animation necessity decisions.
- Source ledger.

## Analysis Pipeline

1. Normalize the source into claims, concepts, examples, and evidence.
2. Mark the intended audience and assumed prior knowledge.
3. Build a dependency graph: what must be understood before what.
4. Group concepts into chapters by explanatory dependency, not by source order.
5. Choose one primary learning objective per slide.
6. Split a slide into scenes when the visual state changes materially.
7. Map each scene to a narration beat.
8. Decide whether the scene needs motion, a static diagram, a comparison, or only typography.
9. Record sources and uncertainties.

## Decomposition Heuristics

- One slide explains one relationship or one step, not an entire chapter.
- If a slide has more than one unrelated visual focus, split it.
- If the viewer must remember a value while reading a second idea, split it.
- If the narration contains a transition (“because”, “next”, “in contrast”), consider a new scene or slide.
- If the visual would be identical before and after a passage, do not create a new slide just because the paragraph changed.
- If a process has more than five or six primary steps, group steps or split into scenes.
- For a static deck, plan one narration beat per meaningful visual phase. A continuous hero animation may have one beat; a long sequence may have five or more. Split the slide only when the phases are independent ideas.
- Mark which step first makes the visual argument legible; that is step 0, not an empty setup frame.

## Animation Necessity

Animate only when the viewer must perceive:

- order or sequence;
- causal flow;
- propagation or transfer;
- structural decomposition;
- change of state;
- comparison;
- scale or viewpoint;
- quantitative change.

Use a static visual when the concept is a definition, a list, a stable structure, or a single value. A simple reveal is enough when the only change is attention.

## Source Ledger

Each technical claim needs:

- a stable `sourceRef` ID;
- title and URL or citation;
- the claims it supports;
- a verification date;
- reviewer status.

Do not treat a generated visual as evidence. Do not invent numbers, dates, protocol fields, or performance claims.

## Quality Gate

- The knowledge structure can be explained without the slide deck.
- Every slide has a primary objective.
- Every scene has a visual reason to exist.
- Every animation has a stated purpose.
- Every technical claim has a source or is marked as an assumption.
